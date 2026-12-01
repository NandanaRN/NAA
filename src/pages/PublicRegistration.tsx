import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { navigate } from '../lib/router';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type Settings = {
  is_open: boolean;
  event_name: string;
  fee_inr: number;
  upi_id: string;
  qr_code_url: string;
  manager_whatsapp: string;
};
type Participant = {
  name: string;
  ageCategory: string;
  phone: string;
  email: string;
};

const fieldClass = 'w-full border border-[#B91C1C]/20 bg-white px-3 py-3 text-sm focus:border-[#D97706] focus:outline-none';
const buttonClass = 'inline-flex items-center justify-center gap-2 bg-[#B91C1C] px-5 py-3 text-xs font-bold uppercase tracking-[0.12em] text-white hover:bg-[#111111] disabled:cursor-not-allowed disabled:opacity-50';
const compressScreenshot = async (file: File) => {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml') {
    throw new Error('Upload a JPG, PNG or WebP screenshot.');
  }
  if (file.size > 12 * 1024 * 1024) throw new Error('Screenshot must be smaller than 12 MB.');
  const url = URL.createObjectURL(file);
  try {
    const image = await new Promise<HTMLImageElement>((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = () => reject(new Error('Could not read the screenshot.'));
      element.src = url;
    });
    const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image compression is unavailable in this browser.');
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not compress screenshot.')), 'image/jpeg', 0.82);
    });
  } finally {
    URL.revokeObjectURL(url);
  }
};

const PublicRegistration = () => {
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [step, setStep] = useState(1);
  const [participant, setParticipant] = useState<Participant>({ name: '', ageCategory: '', phone: '', email: '' });
  const [utr, setUtr] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedReference, setSavedReference] = useState('');
  const preview = useMemo(() => screenshot ? URL.createObjectURL(screenshot) : '', [screenshot]);

  useEffect(() => {
    return () => { if (preview) URL.revokeObjectURL(preview); };
  }, [preview]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setLoading(false);
      return;
    }
    let active = true;
    const load = async () => {
      const { data, error } = await supabase.from('registration_settings').select('is_open,event_name,fee_inr,upi_id,qr_code_url,manager_whatsapp').eq('id', 1).maybeSingle();
      if (!active) return;
      if (error) toast.error(error.message);
      else if (data) setSettings(data as Settings);
      setLoading(false);
    };
    void load();
    const channel = supabase.channel('public-registration-settings')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'registration_settings' }, () => void load())
      .subscribe();
    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const continueDetails = (event: React.FormEvent) => {
    event.preventDefault();
    if (!participant.name.trim() || !participant.ageCategory.trim() || !/^[+\d\s()-]{8,20}$/.test(participant.phone) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(participant.email)) {
      toast.error('Enter valid participant details to continue.');
      return;
    }
    setStep(2);
  };

  const submitRegistration = async (event: React.FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    if (!settings?.is_open) {
      toast.error('Registration is closed.');
      return;
    }
    if (!/^\d{12}$/.test(utr)) {
      toast.error('Enter the 12-digit UPI transaction ID (UTR).');
      return;
    }
    if (!screenshot) {
      toast.error('Upload the payment screenshot to continue.');
      return;
    }

    setSubmitting(true);
    const whatsappWindow = window.open('about:blank', '_blank');
    let screenshotPath = '';
    const registrationId = crypto.randomUUID();
    try {
      const blob = await compressScreenshot(screenshot);
      screenshotPath = `${registrationId}/${crypto.randomUUID()}.jpg`;
      const { error: uploadError } = await supabase.storage
        .from('payment-screenshots')
        .upload(screenshotPath, blob, { contentType: 'image/jpeg', upsert: false });
      if (uploadError) throw uploadError;

      const { error } = await supabase
        .from('event_registrations')
        .insert({
          id: registrationId,
          participant_name: participant.name.trim(),
          age_category: participant.ageCategory.trim(),
          phone: participant.phone.trim(),
          email: participant.email.trim().toLowerCase(),
          event_name: settings.event_name,
          utr,
          screenshot_path: screenshotPath,
          status: 'Pending Verification',
        });
      if (error) throw error;

      setSavedReference(registrationId);
      setStep(4);
      const message = [
        'New event registration',
        `Participant: ${participant.name}`,
        `Age/Category: ${participant.ageCategory}`,
        `Phone: ${participant.phone}`,
        `Email: ${participant.email}`,
        `Event: ${settings.event_name}`,
        `UTR: ${utr}`,
        `Secure payment evidence reference: ${registrationId}`,
        'Status: Pending Verification',
      ].join('\n');
      const whatsappUrl = `https://wa.me/${settings.manager_whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
      if (whatsappWindow && !whatsappWindow.closed) {
        whatsappWindow.location.href = whatsappUrl;
      } else {
        window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (error) {
      if (whatsappWindow && !whatsappWindow.closed) whatsappWindow.close();
      const message = error instanceof Error ? error.message : 'Registration could not be saved.';
      if (screenshotPath) {
        const { error: cleanupError } = await supabase.storage
          .from('payment-screenshots')
          .remove([screenshotPath]);
        toast.error(
          cleanupError
            ? `${message} The uploaded screenshot could not be cleaned up: ${cleanupError.message}`
            : message
        );
      } else {
        toast.error(message);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FDFBF7] px-4 py-10 text-[#111111]">
      <div className="mx-auto max-w-3xl">
        <button type="button" onClick={() => navigate('/')} className="mb-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-[#B91C1C]"><ArrowLeft size={15} /> Back to website</button>
        <div className="border border-[#B91C1C]/15 bg-white p-5 shadow-sm sm:p-8">
          <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-[#D97706]">Natyakshetra Arts Academy</p>
          <h1 className="mt-1 font-serif text-3xl font-black">Event Registration</h1>
          {loading ? <p className="mt-6 text-sm text-gray-500">Loading event details...</p>
            : !isSupabaseConfigured ? <p className="mt-6 border border-red-200 p-4 text-sm text-red-700">Online registration is not configured yet.</p>
            : !settings?.is_open ? <p className="mt-6 border border-[#D97706]/30 bg-[#D97706]/5 p-4 text-sm text-[#7C2D12]">Registrations are currently closed. Please check back later.</p>
            : savedReference ? (
              <div className="mt-8 border border-green-200 bg-green-50 p-5 text-green-900">
                <CheckCircle2 className="mb-2" /><h2 className="font-bold">Registration saved</h2>
                <p className="mt-2 text-sm">Your registration reference is {savedReference}. Payment verification is pending. WhatsApp should open to notify the Academy Manager; your registration is saved even if it does not.</p>
              </div>
            ) : settings ? (
              <>
                <ol className="my-6 grid grid-cols-4 gap-2 text-center text-[9px] font-bold uppercase tracking-[0.08em] sm:text-[10px]">
                  {['Details', 'Payment', 'Verification', 'Complete'].map((label, index) => <li key={label} className={`border-b-2 pb-2 ${step >= index + 1 ? 'border-[#B91C1C] text-[#B91C1C]' : 'border-gray-200 text-gray-400'}`}>{index + 1}. {label}</li>)}
                </ol>
                {step === 1 && (
                  <form onSubmit={continueDetails} className="space-y-4">
                    <h2 className="font-serif text-xl font-bold">{settings.event_name}</h2>
                    <label className="block text-xs font-bold">Full name<input required autoComplete="name" className={`${fieldClass} mt-1`} value={participant.name} onChange={(e) => setParticipant({ ...participant, name: e.target.value })} /></label>
                    <label className="block text-xs font-bold">Age / category<input required className={`${fieldClass} mt-1`} value={participant.ageCategory} onChange={(e) => setParticipant({ ...participant, ageCategory: e.target.value })} /></label>
                    <label className="block text-xs font-bold">Phone number<input required inputMode="tel" className={`${fieldClass} mt-1`} value={participant.phone} onChange={(e) => setParticipant({ ...participant, phone: e.target.value })} /></label>
                    <label className="block text-xs font-bold">Email<input required type="email" autoComplete="email" className={`${fieldClass} mt-1`} value={participant.email} onChange={(e) => setParticipant({ ...participant, email: e.target.value })} /></label>
                    <button className={buttonClass}>Continue to payment <ArrowRight size={15} /></button>
                  </form>
                )}
                {step === 2 && (
                  <div className="space-y-4">
                    <h2 className="font-serif text-xl font-bold">Payment details</h2>
                    <p className="text-sm">Registration fee: <strong>₹{settings.fee_inr}</strong></p>
                    <p className="text-sm">Academy UPI ID: <strong>{settings.upi_id}</strong></p>
                    {settings.qr_code_url && <img src={settings.qr_code_url} alt="Academy GPay payment QR code" className="mx-auto max-h-72 border p-2 object-contain" />}
                    <p className="text-sm text-gray-600">Scan the QR code or pay with GPay using the UPI ID. After paying, return here and enter the UTR from your payment confirmation.</p>
                    <a className={buttonClass} href={`upi://pay?pa=${encodeURIComponent(settings.upi_id)}&pn=${encodeURIComponent('Natyakshetra Arts Academy')}&am=${encodeURIComponent(settings.fee_inr)}&cu=INR&tn=${encodeURIComponent(settings.event_name)}`}>Pay with UPI / GPay <ArrowRight size={15} /></a>
                    <div className="flex gap-2"><button type="button" className="border px-4 py-3 text-xs" onClick={() => setStep(1)}>Back</button><button type="button" className={buttonClass} onClick={() => setStep(3)}>I have paid <ArrowRight size={15} /></button></div>
                  </div>
                )}
                {step === 3 && (
                  <form onSubmit={submitRegistration} className="space-y-4">
                    <h2 className="font-serif text-xl font-bold">Payment verification</h2>
                    <label className="block text-xs font-bold">12-digit UPI transaction ID (UTR)<input required inputMode="numeric" pattern="[0-9]{12}" maxLength={12} className={`${fieldClass} mt-1`} value={utr} onChange={(e) => setUtr(e.target.value.replace(/\D/g, '').slice(0, 12))} /></label>
                    <label className="block text-xs font-bold">Payment screenshot<input required type="file" accept="image/jpeg,image/png,image/webp" className={`${fieldClass} mt-1`} onChange={(e) => setScreenshot(e.target.files?.[0] ?? null)} /></label>
                    {preview && <img src={preview} alt="Payment screenshot preview" className="max-h-72 border object-contain" />}
                    <p className="text-xs text-gray-500">Your screenshot is stored privately and is visible only to authorized administrators.</p>
                    <div className="flex flex-wrap gap-2"><button type="button" className="border px-4 py-3 text-xs" onClick={() => setStep(2)}>Back</button><button disabled={submitting} className={buttonClass}><Upload size={14} /> {submitting ? 'Saving registration...' : 'Submit registration'}</button></div>
                  </form>
                )}
              </>
            ) : <p className="mt-6 text-sm text-gray-500">Event registration has not been configured.</p>}
        </div>
      </div>
    </main>
  );
};

export default PublicRegistration;

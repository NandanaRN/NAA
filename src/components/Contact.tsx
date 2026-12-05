import React, { useState } from 'react';
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  Navigation,
  Instagram,
  MessageCircle,
  Sparkles,
  ChevronDown,
  Send,
  CheckCircle2,
  type LucideIcon,
} from 'lucide-react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Label } from './ui/label';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

const WHATSAPP = 'https://wa.me/918073885917';
const INSTAGRAM = 'https://www.instagram.com/natyakshetra_arts_academy/?hl=en';
const PHONE = '+91 80738 85917';
const PHONE_TEL = 'tel:+918073885917';
const EMAIL = 'natyakshetraartsacademy.naa@gmail.com';
const MAPS =
  'https://www.google.com/maps/place/Natyakshetra+Arts+Academy/@12.7892049,77.7046933,17z/data=!4m6!3m5!1s0x3bae6fe7b6acebab:0xb2b0626b57c31c0a!8m2!3d12.7892049!4d77.7046933!16s%2Fg%2F11syz21gwg';

const ART_FORMS = [
  'Bharatanatyam',
  'Mohiniyattam',
  'Kathak',
  'Kalaripayattu',
];

const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Restarting', 'Advanced'];

type Channel = {
  label: string;
  value: string;
  href: string;
  Icon: LucideIcon;
  iconClass: string;
  external?: boolean;
};

const channels: Channel[] = [
  {
    label: 'Call Us',
    value: PHONE,
    href: PHONE_TEL,
    Icon: Phone,
    iconClass: 'bg-[#B91C1C] text-white',
  },
  {
    label: 'WhatsApp',
    value: 'Chat Now',
    href: WHATSAPP,
    Icon: MessageCircle,
    iconClass: 'bg-[#D97706] text-white',
    external: true,
  },
  {
    label: 'Instagram',
    value: '@natyakshetra_arts_academy',
    href: INSTAGRAM,
    Icon: Instagram,
    iconClass: 'bg-[#111111] text-white',
    external: true,
  },
  {
    label: 'Email',
    value: EMAIL,
    href: `mailto:${EMAIL}`,
    Icon: Mail,
    iconClass: 'bg-[#B91C1C]/10 text-[#B91C1C]',
  },
];

type EnquiryForm = {
  fullName: string;
  phone: string;
  email: string;
  trialDate: string;
  artForm: string;
  experience: string;
  message: string;
};

const EMPTY_FORM: EnquiryForm = {
  fullName: '',
  phone: '',
  email: '',
  trialDate: '',
  artForm: '',
  experience: '',
  message: '',
};

const inputClass =
  'h-12 rounded-none border-[#B91C1C]/15 bg-[#FDFBF7] px-4 text-sm text-[#111111] placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-[#D97706] focus-visible:ring-offset-0 focus-visible:border-[#D97706]';

const labelClass =
  'text-[10px] uppercase tracking-[0.2em] font-bold text-[#B91C1C] mb-2 block';

const Contact: React.FC = () => {
  const [form, setForm] = useState<EnquiryForm>(EMPTY_FORM);
  const [errors, setErrors] = useState<{
    fullName?: string;
    phone?: string;
    trialDate?: string;
  }>({});
  const [submitted, setSubmitted] = useState(false);

  const today = new Date().toISOString().split('T')[0];

  const update =
    (field: keyof EnquiryForm) =>
    (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
    ) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
      if (field === 'fullName' || field === 'phone' || field === 'trialDate') {
        setErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const nextErrors: { fullName?: string; phone?: string; trialDate?: string } = {};
    if (!form.fullName.trim()) nextErrors.fullName = 'Please enter your full name.';
    if (!form.phone.trim()) {
      nextErrors.phone = 'Please enter your phone number.';
    } else if (!/^[+\d][\d\s-]{6,}$/.test(form.phone.trim())) {
      nextErrors.phone = 'Please enter a valid phone number.';
    }
    if (!form.trialDate) {
      nextErrors.trialDate = 'Please select your preferred trial date.';
    } else if (form.trialDate < today) {
      nextErrors.trialDate = 'Please choose a date from today onwards.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const lines = [
      'Namaste! I would like to book a trial / make an enquiry.',
      `Full Name: ${form.fullName.trim()}`,
      `Phone Number: ${form.phone.trim()}`,
      form.email.trim() && `Email: ${form.email.trim()}`,
      `Preferred Trial Date: ${form.trialDate}`,
      form.artForm && `Interested Art Form: ${form.artForm}`,
      form.experience && `Experience Level: ${form.experience}`,
      form.message.trim() && `Message / Preferred Batch: ${form.message.trim()}`,
    ]
      .filter(Boolean)
      .join('\n');

    const whatsappUrl = `${WHATSAPP}?text=${encodeURIComponent(lines)}`;

    // Open WhatsApp synchronously (inside the click) so popup blockers allow it.
    const popup = window.open(whatsappUrl, '_blank');
    if (popup) popup.opener = null;

    // Save the enquiry and email it to the academy. Failures here never block
    // the WhatsApp hand-off, but they are logged.
    const payload = {
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      trialDate: form.trialDate,
      artForm: form.artForm,
      experience: form.experience,
      message: form.message.trim(),
    };

    const saveToDatabase = async () => {
      if (!isSupabaseConfigured) return;
      const { error } = await supabase.from('trial_requests').insert({
        full_name: payload.fullName,
        phone: payload.phone,
        email: payload.email,
        trial_date: payload.trialDate,
        art_form: payload.artForm,
        experience: payload.experience,
        message: payload.message,
      });
      if (error) throw error;
    };

    const sendEmail = async () => {
      const res = await fetch('/api/trial-request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        keepalive: true,
      });
      if (!res.ok) throw new Error(`Email request failed (${res.status})`);
    };

    const pending = Promise.allSettled([saveToDatabase(), sendEmail()]).then((results) => {
      results.forEach((r) => {
        if (r.status === 'rejected') console.error('Trial enquiry delivery problem:', r.reason);
      });
    });

    if (!popup) {
      // Popup blocked or unavailable (e.g. in-app browsers): let the saves
      // finish (max 4s), then continue to WhatsApp in this tab.
      await Promise.race([pending, new Promise((r) => setTimeout(r, 4000))]);
      window.location.href = whatsappUrl;
      return;
    }

    setSubmitted(true);
    setForm(EMPTY_FORM);
  };

  return (
    <section
      id="contact"
      className="relative overflow-hidden scroll-mt-24 bg-[#FDFBF7] py-16 md:py-24"
    >
      {/* Top hairline */}
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]"></div>

      {/* Soft gold glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[400px] bg-[#D97706]/10 blur-[120px] rounded-full pointer-events-none"></div>

      {/* Watermark */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[18vw] font-black text-[#111111]/[0.03] select-none pointer-events-none whitespace-nowrap leading-none">
        SAY HELLO
      </div>

      <div className="container mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-10 md:mb-14 px-2">
          <div className="inline-flex items-center gap-2 bg-[#B91C1C]/10 border border-[#B91C1C]/15 px-4 py-2 rounded-full mb-5">
            <Sparkles size={14} className="text-[#D97706]" />
            <span className="text-[#B91C1C] text-[10px] md:text-xs uppercase tracking-[0.35em] font-bold">
              Get In Touch
            </span>
          </div>

          <h2 className="text-[2.4rem] sm:text-5xl md:text-6xl lg:text-7xl font-black text-[#111111] leading-[0.95]">
            DROP US A <span className="text-fire">LINE</span>
          </h2>

          <div className="flex items-center justify-center gap-2.5 mt-5 mb-5">
            <span className="w-10 sm:w-16 h-px bg-gradient-to-r from-transparent to-[#B91C1C]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#D97706]"></span>
            <span className="w-2 h-2 bg-[#B91C1C] rotate-45"></span>
            <span className="w-10 sm:w-16 h-px bg-gradient-to-l from-transparent to-[#B91C1C]"></span>
          </div>

          <p className="text-gray-500 text-sm sm:text-base md:text-lg max-w-xl mx-auto leading-relaxed px-2">
            Questions, trial classes, collaborations — we’re all ears. Call, message
            or share a few details and we’ll get back to you.
          </p>
        </div>

        {/* Info + form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 max-w-6xl mx-auto items-start">
          {/* LEFT — direct contact & studio */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {channels.map(({ label, value, href, Icon, iconClass, external }) => (
                <a
                  key={label}
                  href={href}
                  {...(external
                    ? { target: '_blank', rel: 'noopener noreferrer' }
                    : {})}
                  className="group bg-white border border-[#B91C1C]/10 shadow-[0_8px_30px_rgba(185,28,28,0.05)] p-4 flex items-start gap-3 hover:border-[#D97706]/50 hover:shadow-[0_14px_40px_rgba(217,119,6,0.10)] hover:-translate-y-0.5 transition-all duration-300"
                >
                  <span
                    className={`w-10 h-10 shrink-0 flex items-center justify-center group-hover:rotate-0 rotate-[-4deg] transition-transform duration-300 ${iconClass}`}
                  >
                    <Icon size={18} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[9px] uppercase tracking-[0.22em] text-[#D97706] font-bold mb-1">
                      {label}
                    </span>
                    <span className="block text-[#111111] font-semibold text-sm leading-snug transition-colors group-hover:text-[#B91C1C] break-words">
                      {value}
                    </span>
                  </span>
                </a>
              ))}
            </div>

            {/* Studio location */}
            <div className="bg-white p-6 sm:p-7 border border-[#B91C1C]/10 shadow-[0_8px_40px_rgba(185,28,28,0.06)]">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-11 h-11 bg-[#B91C1C] text-white flex items-center justify-center">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.25em] text-gray-400 font-bold">
                    Find Us
                  </p>
                  <p className="text-[#111111] font-black text-lg leading-tight">
                    The Studio · Chandapura
                  </p>
                </div>
              </div>

              <p className="text-[15px] sm:text-base text-[#111111] font-medium leading-relaxed mb-5">
                4th Floor, Chinnareddy Bizpark, Iggalur,
                <br />
                Chandapura – Anekal Road, Byagadadenahalli,
                <br />
                Bengaluru, Karnataka 560099
              </p>

              <div className="flex gap-3 mb-5">
                <div className="w-9 h-9 shrink-0 bg-[#D97706]/15 flex items-center justify-center text-[#D97706]">
                  <Clock size={16} />
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-gray-400 font-bold mb-0.5">
                    Hours
                  </p>
                  <p className="text-sm text-[#111111] font-medium">
                    Mon – Sat: 4 PM – 8 PM · Sun: 9 AM onwards
                  </p>
                </div>
              </div>

              <a
                href={MAPS}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3.5 bg-[#111111] text-white text-[11px] uppercase tracking-[0.18em] font-bold flex items-center justify-center gap-2 hover:bg-[#B91C1C] transition-colors"
              >
                <Navigation size={15} /> Get Directions
              </a>
            </div>
          </div>

          {/* RIGHT — enquiry form */}
          <div className="lg:col-span-7">
            <div className="relative bg-white border border-[#B91C1C]/10 shadow-[0_8px_40px_rgba(185,28,28,0.06)] p-6 sm:p-8">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]"></div>

              <div className="mb-6">
                <p className="text-[10px] uppercase tracking-[0.3em] font-bold text-[#D97706] mb-1">
                  Talk to Us
                </p>
                <h3 className="text-2xl sm:text-3xl font-black text-[#111111] leading-tight">
                  Book a Trial
                </h3>
                <p className="text-gray-500 text-sm leading-relaxed mt-2">
                  Share a few details and we’ll help you find the right batch and
                  art form.
                </p>
              </div>

              {submitted ? (
                <div className="border border-[#D97706]/30 bg-[#D97706]/[0.06] p-6 text-center">
                  <CheckCircle2
                    size={36}
                    className="text-[#B91C1C] mx-auto mb-3"
                  />
                  <p className="font-serif font-bold text-[#111111] text-lg mb-1">
                    Your enquiry is ready
                  </p>
                  <p className="text-gray-600 text-sm leading-relaxed max-w-sm mx-auto">
                    We’ve opened WhatsApp with your details. Send the message and
                    our team will get back to you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="mt-5 inline-flex items-center gap-2 px-6 py-3 bg-[#B91C1C] text-white text-[10px] uppercase tracking-[0.18em] font-bold hover:bg-[#111111] transition-colors"
                  >
                    Send another enquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="fullName" className={labelClass}>
                        Full Name <span className="text-[#D97706]">*</span>
                      </Label>
                      <Input
                        id="fullName"
                        name="fullName"
                        value={form.fullName}
                        onChange={update('fullName')}
                        placeholder="Your full name"
                        autoComplete="name"
                        required
                        aria-invalid={Boolean(errors.fullName)}
                        className={`${inputClass} ${
                          errors.fullName ? 'border-[#B91C1C]' : ''
                        }`}
                      />
                      {errors.fullName && (
                        <p className="text-[#B91C1C] text-xs mt-1.5">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label htmlFor="phone" className={labelClass}>
                        Phone Number <span className="text-[#D97706]">*</span>
                      </Label>
                      <Input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={update('phone')}
                        placeholder="+91 00000 00000"
                        autoComplete="tel"
                        required
                        aria-invalid={Boolean(errors.phone)}
                        className={`${inputClass} ${
                          errors.phone ? 'border-[#B91C1C]' : ''
                        }`}
                      />
                      {errors.phone && (
                        <p className="text-[#B91C1C] text-xs mt-1.5">
                          {errors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="email" className={labelClass}>
                        Email <span className="text-gray-400 normal-case tracking-normal font-normal">(optional)</span>
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={form.email}
                        onChange={update('email')}
                        placeholder="you@example.com"
                        autoComplete="email"
                        className={inputClass}
                      />
                    </div>

                    <div>
                      <Label htmlFor="trialDate" className={labelClass}>
                        Preferred Trial Date <span className="text-[#D97706]">*</span>
                      </Label>
                      <Input
                        id="trialDate"
                        name="trialDate"
                        type="date"
                        min={today}
                        value={form.trialDate}
                        onChange={update('trialDate')}
                        required
                        aria-invalid={Boolean(errors.trialDate)}
                        className={`${inputClass} ${
                          errors.trialDate ? 'border-[#B91C1C]' : ''
                        }`}
                      />
                      {errors.trialDate && (
                        <p className="text-[#B91C1C] text-xs mt-1.5">
                          {errors.trialDate}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="artForm" className={labelClass}>
                        Interested Art Form
                      </Label>
                      <div className="relative">
                        <select
                          id="artForm"
                          name="artForm"
                          value={form.artForm}
                          onChange={update('artForm')}
                          className={`${inputClass} w-full appearance-none pr-10 cursor-pointer ${
                            form.artForm ? 'text-[#111111]' : 'text-gray-400'
                          }`}
                        >
                          <option value="">Select an art form</option>
                          {ART_FORMS.map((art) => (
                            <option key={art} value={art}>
                              {art}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#B91C1C]"
                        />
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="experience" className={labelClass}>
                        Experience Level
                      </Label>
                      <div className="relative">
                        <select
                          id="experience"
                          name="experience"
                          value={form.experience}
                          onChange={update('experience')}
                          className={`${inputClass} w-full appearance-none pr-10 cursor-pointer ${
                            form.experience ? 'text-[#111111]' : 'text-gray-400'
                          }`}
                        >
                          <option value="">Select your level</option>
                          {EXPERIENCE_LEVELS.map((level) => (
                            <option key={level} value={level}>
                              {level}
                            </option>
                          ))}
                        </select>
                        <ChevronDown
                          size={16}
                          className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-[#B91C1C]"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="message" className={labelClass}>
                      Message / Preferred Batch
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      value={form.message}
                      onChange={update('message')}
                      placeholder="Tell us about your preferred timing, batch or any questions..."
                      className="min-h-[120px] rounded-none border-[#B91C1C]/15 bg-[#FDFBF7] px-4 py-3 text-sm text-[#111111] placeholder:text-gray-400 focus-visible:ring-1 focus-visible:ring-[#D97706] focus-visible:ring-offset-0 focus-visible:border-[#D97706]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="group w-full py-4 bg-[#B91C1C] text-white text-[11px] uppercase tracking-[0.2em] font-bold flex items-center justify-center gap-2.5 hover:bg-[#111111] transition-colors duration-300"
                  >
                    <Send
                      size={15}
                      className="transition-transform duration-300 group-hover:translate-x-0.5"
                    />
                    Submit Enquiry
                  </button>

                  <p className="text-center text-[11px] text-gray-400 leading-relaxed">
                    Your enquiry opens in WhatsApp so you can send it directly to
                    the academy.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* Map */}
        <div className="relative mt-6 lg:mt-8 max-w-6xl mx-auto min-h-[280px] sm:min-h-[340px] overflow-hidden border border-[#B91C1C]/10 shadow-[0_8px_40px_rgba(185,28,28,0.06)]">
          <iframe
            src="https://www.google.com/maps?q=Natyakshetra+Arts+Academy&ll=12.7892049,77.7046933&z=17&output=embed"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen={true}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Natyakshetra Arts Academy location"
            className="absolute inset-0 w-full h-full"
          ></iframe>
        </div>
      </div>
    </section>
  );
};

export default Contact;

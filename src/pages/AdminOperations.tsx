import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Download, LogOut, Save, Trash2, Upload } from 'lucide-react';
import { toast } from 'sonner';
import { NewsPost, NewsCategory } from '../components/NewsUpdates';
import { adminLogout, deletePublicImage, uploadImage, verifyAdmin, type AdminSession } from '../lib/adminApi';
import { navigate } from '../lib/router';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

type RegistrationStatus = 'Pending Verification' | 'Verified' | 'Rejected';
type Registration = {
  id: string;
  participant_name: string;
  age_category: string;
  phone: string;
  email: string;
  event_name: string;
  utr: string;
  screenshot_path: string;
  created_at: string;
  status: RegistrationStatus;
};
type RegistrationSettings = {
  id: number;
  is_open: boolean;
  event_name: string;
  fee_inr: number;
  upi_id: string;
  qr_code_url: string;
  manager_whatsapp: string;
};

const categories: NewsCategory[] = ['Upcoming Performance', 'Announcement', 'Workshop', 'Achievement'];
const initialPost: Omit<NewsPost, 'id'> = {
  headline: '',
  date: new Date().toISOString().slice(0, 10),
  category: 'Announcement',
  description: '',
  image_url: '',
  action_label: null,
  action_url: null,
  pinned: false,
  published: false,
};
const emptySettings: RegistrationSettings = {
  id: 1,
  is_open: false,
  event_name: '',
  fee_inr: 0,
  upi_id: '',
  qr_code_url: '',
  manager_whatsapp: '',
};
const fieldClass = 'w-full border border-[#B91C1C]/20 bg-white px-3 py-2.5 text-sm focus:border-[#D97706] focus:outline-none';
const buttonClass = 'inline-flex items-center justify-center gap-2 bg-[#B91C1C] px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.12em] text-white hover:bg-[#111111] disabled:opacity-50';

const AdminOperations = () => {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [tab, setTab] = useState<'news' | 'registrations'>('news');
  const [posts, setPosts] = useState<NewsPost[]>([]);
  const [post, setPost] = useState<NewsPost | null>(null);
  const [settings, setSettings] = useState<RegistrationSettings>(emptySettings);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    void verifyAdmin().then(async (admin) => {
      if (!active) return;
      if (!admin) {
        navigate('/login', { replace: true });
        return;
      }
      if (admin.passwordChangeRequired) {
        navigate('/login?change=required', { replace: true });
        return;
      }
      setSession(admin);
      if (!isSupabaseConfigured) {
        setLoading(false);
        return;
      }
      const [newsResult, settingResult, registrationsResult] = await Promise.all([
        supabase.from('news_posts').select('*').order('date', { ascending: false }),
        supabase.from('registration_settings').select('*').eq('id', 1).maybeSingle(),
        supabase.from('event_registrations').select('*').order('created_at', { ascending: false }),
      ]);
      if (!active) return;
      if (newsResult.error) toast.error(newsResult.error.message);
      else setPosts((newsResult.data ?? []) as NewsPost[]);
      if (settingResult.error) toast.error(settingResult.error.message);
      else setSettings({ ...emptySettings, ...(settingResult.data ?? {}) });
      if (registrationsResult.error) toast.error(registrationsResult.error.message);
      else setRegistrations((registrationsResult.data ?? []) as Registration[]);
      setLoading(false);
    }).catch((error: unknown) => {
      toast.error(error instanceof Error ? error.message : 'Could not verify admin access.');
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  const visibleRegistrations = useMemo(
    () => registrations.filter((item) => {
      const matchesSearch = `${item.participant_name} ${item.email} ${item.phone} ${item.utr} ${item.event_name}`.toLowerCase().includes(search.toLowerCase());
      return matchesSearch && (statusFilter === 'All' || item.status === statusFilter);
    }),
    [registrations, search, statusFilter]
  );

  const savePost = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!post || !post.headline.trim() || !post.image_url) {
      toast.error('Add a headline and poster before saving.');
      return;
    }
    setSaving(true);
    const previousImage = post.id ? posts.find((item) => item.id === post.id)?.image_url : undefined;
    const payload = {
      ...post,
      id: post.id || crypto.randomUUID(),
      action_label: post.action_label || null,
      action_url: post.action_url || null,
      updated_at: new Date().toISOString(),
    };
    const { error } = await supabase.from('news_posts').upsert(payload);
    setSaving(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setPosts((current) => [payload as NewsPost, ...current.filter((item) => item.id !== payload.id)]);
    setPost(null);
    toast.success('News update saved.');
    if (previousImage && previousImage !== payload.image_url && !posts.some((item) => item.id !== payload.id && item.image_url === previousImage)) {
      try {
        await deletePublicImage(previousImage);
      } catch (cleanupError) {
        toast.error(cleanupError instanceof Error ? `Post saved, but old poster cleanup failed: ${cleanupError.message}` : 'Post saved, but old poster cleanup failed.');
      }
    }
  };

  const deletePost = async (item: NewsPost) => {
    if (!window.confirm(`Delete “${item.headline}”?`)) return;
    const { error } = await supabase.from('news_posts').delete().eq('id', item.id);
    if (error) toast.error(error.message);
    else {
      setPosts((current) => current.filter((entry) => entry.id !== item.id));
      toast.success('Post deleted.');
      if (!posts.some((entry) => entry.id !== item.id && entry.image_url === item.image_url)) {
        try {
          await deletePublicImage(item.image_url);
        } catch (cleanupError) {
          toast.error(cleanupError instanceof Error ? `Post deleted, but poster cleanup failed: ${cleanupError.message}` : 'Post deleted, but poster cleanup failed.');
        }
      }
    }
  };

  const saveSettings = async (event: React.FormEvent) => {
    event.preventDefault();
    if (
      settings.is_open &&
      (!settings.event_name.trim() ||
        settings.fee_inr <= 0 ||
        !/^[^@\s]+@[^@\s]+$/.test(settings.upi_id) ||
        !settings.qr_code_url ||
        !/^\+?[0-9]{8,15}$/.test(settings.manager_whatsapp.replace(/[\s()-]/g, '')))
    ) {
      toast.error('To open registration, enter an event, positive fee, valid UPI ID, QR image and manager number.');
      return;
    }
    setSaving(true);
    const { error } = await supabase.from('registration_settings').upsert({
      ...settings,
      id: 1,
      updated_at: new Date().toISOString(),
    });
    setSaving(false);
    if (error) toast.error(error.message);
    else toast.success('Registration settings updated.');
  };

  const updateStatus = async (item: Registration, status: RegistrationStatus) => {
    const { error } = await supabase.from('event_registrations').update({ status }).eq('id', item.id);
    if (error) toast.error(error.message);
    else {
      setRegistrations((current) => current.map((entry) => entry.id === item.id ? { ...entry, status } : entry));
      toast.success('Verification status updated.');
    }
  };

  const inspectScreenshot = async (path: string) => {
    const { data, error } = await supabase.storage.from('payment-screenshots').createSignedUrl(path, 60);
    if (error) toast.error(error.message);
    else window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const exportCsv = () => {
    const headers = ['Participant Name', 'Age/Category', 'Phone', 'Email', 'Event', 'UTR', 'Registration Date', 'Status'];
    const rows = visibleRegistrations.map((item) => [item.participant_name, item.age_category, item.phone, item.email, item.event_name, item.utr, item.created_at, item.status]);
    const escape = (value: string) => {
      const text = String(value);
      const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const csv = [headers, ...rows].map((row) => row.map(escape).join(',')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'event-registrations.csv';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const signOut = async () => {
    try {
      await adminLogout();
      navigate('/login', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Could not sign out.');
    }
  };

  if (loading) return <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7]">Loading admin tools...</div>;
  if (!session) return null;

  return (
    <main className="min-h-screen bg-[#FDFBF7] text-[#111111]">
      <header className="border-b border-[#B91C1C]/15 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[0.25em] text-[#D97706]">Admin Studio</p>
            <h1 className="font-serif text-2xl font-bold">News &amp; Registrations</h1>
          </div>
          <div className="flex gap-2">
            <button type="button" className={buttonClass} onClick={() => navigate('/admin')}><ArrowLeft size={14} /> Main dashboard</button>
            <button type="button" className="border border-[#B91C1C]/20 px-3 py-2 text-[10px] font-bold uppercase" onClick={() => void signOut()}><LogOut size={14} /></button>
          </div>
        </div>
        <div className="mx-auto flex max-w-7xl gap-2 px-4 pb-3">
          {(['news', 'registrations'] as const).map((value) => (
            <button key={value} type="button" onClick={() => setTab(value)} className={`px-4 py-2 text-xs font-bold uppercase ${tab === value ? 'bg-[#B91C1C] text-white' : 'border border-[#B91C1C]/20 text-[#B91C1C]'}`}>
              {value === 'news' ? 'News & Updates' : 'Registrations'}
            </button>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-7xl space-y-8 px-4 py-6">
        {!isSupabaseConfigured && <p className="border border-red-200 bg-white p-4 text-sm text-red-700">Configure Supabase to manage content and registrations.</p>}
        {tab === 'news' ? (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <section className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl font-bold">Posts</h2>
                <button type="button" className={buttonClass} onClick={() => setPost({ ...initialPost, id: '' } as NewsPost)}><Upload size={14} /> New post</button>
              </div>
              {posts.length === 0 && <p className="border border-[#B91C1C]/10 bg-white p-5 text-sm text-gray-500">No posts yet.</p>}
              {posts.map((item) => (
                <article key={item.id} className="flex flex-wrap items-center gap-4 border border-[#B91C1C]/10 bg-white p-4">
                  {item.image_url && <img src={item.image_url} alt="" className="h-20 w-20 object-cover" />}
                  <div className="min-w-[180px] flex-1">
                    <p className="font-semibold">{item.headline}</p>
                    <p className="text-xs text-gray-500">{item.category} · {item.date} · {item.published ? 'Published' : 'Draft'}{item.pinned ? ' · Pinned' : ''}</p>
                  </div>
                  <button type="button" className="border px-3 py-2 text-xs" onClick={() => setPost(item)}>Edit</button>
                  <button type="button" className="border px-3 py-2 text-red-700" aria-label="Delete post" onClick={() => void deletePost(item)}><Trash2 size={15} /></button>
                </article>
              ))}
            </section>
            {post && (
              <form onSubmit={savePost} className="h-fit space-y-3 border border-[#B91C1C]/15 bg-white p-5">
                <h2 className="font-serif text-xl font-bold">{post.id ? 'Edit post' : 'Create post'}</h2>
                <label className="block text-xs font-bold">Headline<input required className={`${fieldClass} mt-1`} value={post.headline} onChange={(e) => setPost({ ...post, headline: e.target.value })} /></label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-bold">Date<input required type="date" className={`${fieldClass} mt-1`} value={post.date} onChange={(e) => setPost({ ...post, date: e.target.value })} /></label>
                  <label className="text-xs font-bold">Category<select className={`${fieldClass} mt-1`} value={post.category} onChange={(e) => setPost({ ...post, category: e.target.value as NewsCategory })}>{categories.map((value) => <option key={value}>{value}</option>)}</select></label>
                </div>
                <label className="block text-xs font-bold">Description<textarea rows={4} className={`${fieldClass} mt-1`} value={post.description} onChange={(e) => setPost({ ...post, description: e.target.value })} /></label>
                <label className="block text-xs font-bold">Poster<input type="file" accept="image/*" className={`${fieldClass} mt-1`} onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  try { const image_url = await uploadImage(file); setPost((current) => current ? { ...current, image_url } : current); }
                  catch (error) { toast.error(error instanceof Error ? error.message : 'Image upload failed.'); }
                }} /></label>
                {post.image_url && <img src={post.image_url} alt="Poster preview" className="max-h-44 w-full object-contain" />}
                <label className="block text-xs font-bold">Action button label<input className={`${fieldClass} mt-1`} value={post.action_label ?? ''} onChange={(e) => setPost({ ...post, action_label: e.target.value || null })} /></label>
                <label className="block text-xs font-bold">Action button link<input type="url" className={`${fieldClass} mt-1`} value={post.action_url ?? ''} onChange={(e) => setPost({ ...post, action_url: e.target.value || null })} /></label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={post.pinned} onChange={(e) => setPost({ ...post, pinned: e.target.checked })} /> Pin to top</label>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={post.published} onChange={(e) => setPost({ ...post, published: e.target.checked })} /> Published</label>
                <div className="flex gap-2">
                  <button disabled={saving} className={buttonClass}><Save size={14} /> Save</button>
                  <button type="button" className="border px-4 py-2 text-xs" onClick={() => setPost(null)}>Cancel</button>
                </div>
              </form>
            )}
          </div>
        ) : (
          <div className="space-y-8">
            <form onSubmit={saveSettings} className="grid gap-4 border border-[#B91C1C]/15 bg-white p-5 md:grid-cols-2">
              <h2 className="font-serif text-xl font-bold md:col-span-2">Registration settings</h2>
              <label className="flex items-center gap-2 text-sm font-bold md:col-span-2"><input type="checkbox" checked={settings.is_open} onChange={(e) => setSettings({ ...settings, is_open: e.target.checked })} /> Registration open</label>
              <label className="text-xs font-bold">Event name<input required={settings.is_open} className={`${fieldClass} mt-1`} value={settings.event_name} onChange={(e) => setSettings({ ...settings, event_name: e.target.value })} /></label>
              <label className="text-xs font-bold">Fee (INR)<input required={settings.is_open} type="number" min="0" className={`${fieldClass} mt-1`} value={settings.fee_inr} onChange={(e) => setSettings({ ...settings, fee_inr: Number(e.target.value) })} /></label>
              <label className="text-xs font-bold">Academy UPI ID<input required={settings.is_open} className={`${fieldClass} mt-1`} value={settings.upi_id} onChange={(e) => setSettings({ ...settings, upi_id: e.target.value })} /></label>
              <label className="text-xs font-bold">Manager WhatsApp number<input required={settings.is_open} inputMode="tel" className={`${fieldClass} mt-1`} value={settings.manager_whatsapp} onChange={(e) => setSettings({ ...settings, manager_whatsapp: e.target.value })} /></label>
              <label className="text-xs font-bold md:col-span-2">GPay QR image<input type="file" accept="image/*" className={`${fieldClass} mt-1`} onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                try { const qr_code_url = await uploadImage(file); setSettings((value) => ({ ...value, qr_code_url })); }
                catch (error) { toast.error(error instanceof Error ? error.message : 'Image upload failed.'); }
              }} /></label>
              {settings.qr_code_url && <img src={settings.qr_code_url} alt="Payment QR preview" className="max-h-48 object-contain md:col-span-2" />}
              <button disabled={saving} className={`${buttonClass} md:col-span-2`}><Save size={14} /> Save settings</button>
            </form>
            <section className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-serif text-xl font-bold">Event registrations ({visibleRegistrations.length})</h2>
                <button type="button" onClick={exportCsv} className={buttonClass}><Download size={14} /> Export CSV</button>
              </div>
              <div className="flex flex-wrap gap-3">
                <input className={`${fieldClass} min-w-[220px] flex-1`} placeholder="Search name, email, phone, UTR..." value={search} onChange={(e) => setSearch(e.target.value)} />
                <select className={fieldClass} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>{['All', 'Pending Verification', 'Verified', 'Rejected'].map((value) => <option key={value}>{value}</option>)}</select>
              </div>
              <div className="overflow-x-auto border border-[#B91C1C]/15 bg-white">
                <table className="min-w-[1050px] w-full text-left text-xs">
                  <thead className="bg-[#B91C1C]/5 uppercase text-[#7F1D1D]"><tr>{['Participant', 'Age/category', 'Contact', 'Event', 'UTR', 'Screenshot', 'Date', 'Status'].map((label) => <th key={label} className="p-3">{label}</th>)}</tr></thead>
                  <tbody>{visibleRegistrations.map((item) => (
                    <tr key={item.id} className="border-t border-[#B91C1C]/10">
                      <td className="p-3 font-semibold">{item.participant_name}</td><td className="p-3">{item.age_category}</td>
                      <td className="p-3">{item.phone}<br />{item.email}</td><td className="p-3">{item.event_name}</td><td className="p-3">{item.utr}</td>
                      <td className="p-3"><button type="button" className="text-[#B91C1C] underline" onClick={() => void inspectScreenshot(item.screenshot_path)}>Inspect privately</button></td>
                      <td className="p-3">{new Date(item.created_at).toLocaleDateString()}</td>
                      <td className="p-3"><select className="border p-2" value={item.status} onChange={(e) => void updateStatus(item, e.target.value as RegistrationStatus)}>{['Pending Verification', 'Verified', 'Rejected'].map((value) => <option key={value}>{value}</option>)}</select></td>
                    </tr>
                  ))}</tbody>
                </table>
                {visibleRegistrations.length === 0 && <p className="p-5 text-gray-500">No matching registrations.</p>}
              </div>
            </section>
          </div>
        )}
      </div>
    </main>
  );
};

export default AdminOperations;

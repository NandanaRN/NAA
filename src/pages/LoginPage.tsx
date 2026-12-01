import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import logo from '../assets/logo.png';
import {
  adminLogin,
  changeAdminPassword,
  verifyAdmin,
  type AdminSession,
} from '../lib/adminApi';
import { isSupabaseConfigured } from '../lib/supabase';
import { navigate } from '../lib/router';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [session, setSession] = useState<AdminSession | null>(null);
  const [mustChange, setMustChange] = useState(false);
  const voluntary = new URLSearchParams(window.location.search).get('change') === 'voluntary';

  useEffect(() => {
    let alive = true;
    void verifyAdmin()
      .then((admin) => {
        if (!alive) return;
        if (admin) {
          setSession(admin);
          setMustChange(admin.passwordChangeRequired);
          if (!admin.passwordChangeRequired && !voluntary) {
            navigate('/admin', { replace: true });
          }
        } else if (new URLSearchParams(window.location.search).get('change') === 'required') {
          navigate('/login', { replace: true });
        }
      })
      .catch(() => {
        if (alive) setError('Could not verify the current session. Please try again.');
      })
      .finally(() => {
        if (alive) setChecking(false);
      });
    return () => {
      alive = false;
    };
  }, [voluntary]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      const signedIn = await adminLogin(email.trim(), password);
      if (signedIn.passwordChangeRequired) {
        setSession(signedIn);
        setMustChange(true);
        setPassword('');
      } else {
        navigate('/admin', { replace: true });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
    } finally {
      setLoading(false);
    }
  };

  const updatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    if (newPassword.length < 12) {
      setError('Choose a password with at least 12 characters.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('The passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      await changeAdminPassword(newPassword);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the password.');
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FDFBF7]">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B91C1C]">
          Checking access...
        </p>
      </div>
    );
  }

  const inputClass =
    'w-full h-12 rounded-none border border-[#B91C1C]/20 bg-white px-3.5 text-sm text-[#111111] placeholder:text-gray-400 focus:outline-none focus:border-[#D97706] focus:ring-1 focus:ring-[#D97706]';
  const changing = Boolean(session && (mustChange || voluntary));

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FDFBF7] px-4 py-16">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#B91C1C]/10 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-[-160px] right-[-80px] h-[360px] w-[360px] rounded-full bg-[#D97706]/10 blur-[110px]" />
      <div className="pointer-events-none absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.04]" />
      <div className="relative w-full max-w-md">
        <div className="mb-7 text-center">
          <img src={logo} alt="Natyakshetra Arts Academy" className="mx-auto mb-4 h-20 w-auto object-contain" />
          <p className="text-[10px] font-bold uppercase tracking-[0.4em] text-[#D97706]">
            Natyakshetra Arts Academy
          </p>
          <h1 className="mt-1 font-serif text-3xl font-black text-[#111111]">
            Admin <span className="text-fire">Studio</span>
          </h1>
          <p className="mt-2 text-sm text-gray-500">
            Authorised administrators and the academy founder only.
          </p>
        </div>

        {!isSupabaseConfigured && (
          <p className="mb-4 border border-[#B91C1C]/20 bg-white px-4 py-3 text-sm text-[#991B1B]">
            Supabase is not configured. Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY before signing in.
          </p>
        )}

        <form
          onSubmit={changing ? updatePassword : submit}
          className="relative border border-[#B91C1C]/15 bg-white p-6 shadow-[0_22px_70px_rgba(185,28,28,0.10)] sm:p-8"
        >
          <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]" />
          {changing && (
            <div className="mb-5 border border-[#D97706]/50 bg-[#D97706]/5 p-3 text-sm text-[#7C2D12]">
              {mustChange
                ? 'Your password must be changed before you can use the dashboard.'
                : 'Update your admin password.'}
            </div>
          )}
          <div className="space-y-4 pt-2">
            {!changing ? (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B91C1C]">Email</span>
                  <input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="admin@natyakshetra.com" className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B91C1C]">Password</span>
                  <div className="relative">
                    <input type={showPassword ? 'text' : 'password'} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Enter your password" className={`${inputClass} pr-12`} />
                    <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-[#B91C1C]/60 hover:text-[#B91C1C]">
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </label>
              </>
            ) : (
              <>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B91C1C]">New password</span>
                  <input type="password" autoComplete="new-password" minLength={12} required value={newPassword} onChange={(event) => setNewPassword(event.target.value)} className={inputClass} />
                </label>
                <label className="block">
                  <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B91C1C]">Confirm new password</span>
                  <input type="password" autoComplete="new-password" minLength={12} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className={inputClass} />
                </label>
              </>
            )}
            {error && (
              <p role="alert" className="flex items-start gap-2 border border-[#B91C1C]/20 bg-[#B91C1C]/5 px-3 py-2 text-xs text-[#B91C1C]">
                <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
              </p>
            )}
            <button type="submit" disabled={loading || !isSupabaseConfigured} className="flex w-full items-center justify-center gap-2 bg-[#B91C1C] py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#111111] disabled:opacity-60">
              {loading ? <Lock size={15} /> : <ShieldCheck size={15} />}
              {loading ? 'Please wait...' : changing ? 'Update password' : 'Sign in securely'}
            </button>
          </div>
        </form>

        {!mustChange && (
          <button type="button" onClick={() => navigate('/')} className="mx-auto mt-6 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400 transition-colors hover:text-[#B91C1C]">
            <ArrowLeft size={12} /> Back to website
          </button>
        )}
      </div>
    </div>
  );
};

export default LoginPage;

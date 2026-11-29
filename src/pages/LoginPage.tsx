import { useEffect, useState } from 'react';
import { AlertCircle, ArrowLeft, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react';
import logo from '../assets/logo.png';
import { adminLogin, verifyAdmin } from '../lib/adminApi';
import { navigate } from '../lib/router';

const LoginPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    let alive = true;
    void verifyAdmin().then((session) => {
      if (!alive) return;
      if (session) {
        navigate('/admin', { replace: true });
        return;
      }
      setChecking(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await adminLogin(email.trim(), password);
      navigate('/admin', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not sign in.');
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

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FDFBF7] px-4 py-16">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[420px] w-[420px] -translate-x-1/2 rounded-full bg-[#B91C1C]/10 blur-[110px]" />
      <div className="pointer-events-none absolute bottom-[-160px] right-[-80px] h-[360px] w-[360px] rounded-full bg-[#D97706]/10 blur-[110px]" />
      <div className="pointer-events-none absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.04]" />

      <div className="relative w-full max-w-md">
        <div className="mb-7 text-center">
          <img
            src={logo}
            alt="Natyakshetra Arts Academy"
            className="mx-auto mb-4 h-20 w-auto object-contain"
          />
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

        <form
          onSubmit={submit}
          className="relative border border-[#B91C1C]/15 bg-white p-6 shadow-[0_22px_70px_rgba(185,28,28,0.10)] sm:p-8"
        >
          <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-[#B91C1C] via-[#D97706] to-[#B91C1C]" />

          <div className="space-y-4 pt-2">
            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B91C1C]">
                Email
              </span>
              <input
                type="email"
                autoComplete="username"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="admin@natyakshetra.com"
                className={inputClass}
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.18em] text-[#B91C1C]">
                Password
              </span>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Enter your password"
                  className={`${inputClass} pr-12`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center text-[#B91C1C]/60 hover:text-[#B91C1C]"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {error && (
              <p className="flex items-start gap-2 border border-[#B91C1C]/20 bg-[#B91C1C]/5 px-3 py-2 text-xs text-[#B91C1C]">
                <AlertCircle size={14} className="mt-0.5 shrink-0" /> {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex w-full items-center justify-center gap-2 bg-[#B91C1C] py-3.5 text-[11px] font-bold uppercase tracking-[0.2em] text-white transition-colors hover:bg-[#111111] disabled:opacity-60"
            >
              {loading ? <Lock size={15} /> : <ShieldCheck size={15} />}
              {loading ? 'Signing in...' : 'Sign in securely'}
            </button>
          </div>
        </form>

        <button
          type="button"
          onClick={() => navigate('/')}
          className="mx-auto mt-6 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-gray-400 transition-colors hover:text-[#B91C1C]"
        >
          <ArrowLeft size={12} /> Back to website
        </button>
      </div>
    </div>
  );
};

export default LoginPage;

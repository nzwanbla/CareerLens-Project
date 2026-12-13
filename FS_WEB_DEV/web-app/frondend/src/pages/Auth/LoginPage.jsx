import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { FiMail, FiLock, FiArrowRight, FiAlertCircle, FiEye, FiEyeOff } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader';
import { useAuth } from '../../contexts/AuthContext';
import { isValidEmail, sanitizeTextInput } from '../../utils/session';

const LoginPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const redirectTo = location.state?.from || '/account/history';

  useEffect(() => {
    document.title = 'CareerLens - Masuk ke Akun';
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      navigate(redirectTo, { replace: true });
    }
  }, [isAuthenticated, navigate, redirectTo]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanEmail = sanitizeTextInput(email, 254).toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }
    if (!password) {
      setError('Masukkan password Anda.');
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: cleanEmail, password });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError(err.message || 'Email atau password tidak sesuai.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <PageHeader />

      <main className="grow flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 md:p-10">
          <div className="text-center mb-8">
            <span className="inline-block px-3 py-1 rounded-full bg-blue-50 text-[#000066] text-xs font-bold uppercase tracking-wider mb-3">
              Akun CareerLens
            </span>
            <h1 className="text-2xl md:text-3xl font-bold text-[#030b26]">Masuk ke Akun</h1>
            <p className="text-slate-500 text-sm mt-2">
              Akses riwayat analisis, karier tersimpan, dan progres belajar Anda dari perangkat mana saja.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-6 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm flex items-start gap-2.5"
            >
              <FiAlertCircle className="shrink-0 mt-0.5" size={16} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Alamat Email
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@email.com"
                  autoComplete="email"
                  disabled={submitting}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066] disabled:bg-slate-50"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs font-semibold text-blue-600 hover:text-[#000066]"
                >
                  Lupa password?
                </Link>
              </div>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={17} />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password Anda"
                  autoComplete="current-password"
                  disabled={submitting}
                  className="w-full pl-10 pr-11 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066] disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  aria-label="Tampilkan atau sembunyikan password"
                >
                  {showPassword ? <FiEyeOff size={17} /> : <FiEye size={17} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-60"
            >
              {submitting ? 'Memproses...' : 'Masuk'}
              {!submitting && <FiArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Belum punya akun?{' '}
              <Link to="/register" state={{ from: redirectTo }} className="font-bold text-[#000066] hover:text-blue-600">
                Daftar Sekarang
              </Link>
            </p>
            <button
              type="button"
              onClick={() => navigate('/metode')}
              className="text-xs font-semibold text-slate-500 hover:text-[#000066]"
            >
              Atau lanjutkan sebagai Tamu (Guest) →
            </button>
          </div>
        </div>
      </main>
    </div>
  );
};

export default LoginPage;

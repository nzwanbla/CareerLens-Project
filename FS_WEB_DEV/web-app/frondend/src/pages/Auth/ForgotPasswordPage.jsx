import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiMail, FiArrowRight, FiAlertCircle, FiCheckCircle } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader';
import { authApi } from '../../utils/api';
import { isValidEmail, sanitizeTextInput } from '../../utils/session';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    document.title = 'CareerLens - Lupa Password';
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = sanitizeTextInput(email, 254).toLowerCase();
    if (!isValidEmail(cleanEmail)) {
      setError('Masukkan alamat email yang valid.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await authApi.forgotPassword(cleanEmail);
      setSuccessMsg(
        res?.message ||
          'Jika email terdaftar di CareerLens, tautan reset password telah dikirim ke kotak masuk Anda.'
      );
      setEmail('');
    } catch (err) {
      setError(err.message || 'Gagal mengirim permintaan reset password.');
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
            <h1 className="text-2xl md:text-3xl font-bold text-[#030b26]">Lupa Password</h1>
            <p className="text-slate-500 text-sm mt-2">
              Masukkan alamat email akun Anda. Kami akan mengirimkan tautan untuk mengatur ulang password.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm flex items-start gap-2.5">
              <FiAlertCircle className="shrink-0 mt-0.5" size={16} />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs md:text-sm flex items-start gap-2.5">
              <FiCheckCircle className="shrink-0 mt-0.5 text-emerald-600" size={16} />
              <span>{successMsg}</span>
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
                  disabled={submitting}
                  className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl shadow-md transition-colors flex items-center justify-center gap-2 text-sm disabled:opacity-60"
            >
              {submitting ? 'Mengirim Tautan...' : 'Kirim Tautan Reset'}
              {!submitting && <FiArrowRight size={16} />}
            </button>
          </form>

          <div className="mt-6 pt-6 border-t border-slate-100 text-center">
            <Link to="/login" className="text-sm font-bold text-[#000066] hover:text-blue-600">
              ← Kembali ke Halaman Masuk
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
};

export default ForgotPasswordPage;

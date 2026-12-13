import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FiCheckCircle, FiAlertCircle, FiLoader } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader';
import { authApi } from '../../utils/api';
import { useAuth } from '../../contexts/AuthContext';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const { refresh } = useAuth();

  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('Memverifikasi token email Anda...');

  useEffect(() => {
    document.title = 'CareerLens - Verifikasi Email';

    if (!token || token.length < 32) {
      setStatus('error');
      setMessage('Token verifikasi email tidak ditemukan atau formatnya tidak valid.');
      return;
    }

    let cancelled = false;
    authApi
      .verifyEmail(token)
      .then((res) => {
        if (cancelled) return;
        setStatus('success');
        setMessage(res?.message || 'Email Anda berhasil diverifikasi!');
        refresh();
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus('error');
        setMessage(err.message || 'Token verifikasi tidak valid atau sudah kadaluarsa.');
      });

    return () => {
      cancelled = true;
    };
  }, [token, refresh]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <PageHeader />

      <main className="grow flex items-center justify-center px-6 py-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-200/80 shadow-[0_8px_30px_rgb(0,0,0,0.04)] p-8 md:p-10 text-center">
          {status === 'loading' && (
            <div className="py-4 space-y-4">
              <FiLoader className="animate-spin text-[#000066] mx-auto" size={40} />
              <h1 className="text-xl font-bold text-[#030b26]">Memverifikasi Email</h1>
              <p className="text-slate-500 text-sm">{message}</p>
            </div>
          )}

          {status === 'success' && (
            <div className="py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <FiCheckCircle size={36} />
              </div>
              <h1 className="text-2xl font-bold text-[#030b26]">Email Terverifikasi</h1>
              <p className="text-slate-600 text-sm">{message}</p>
              <div className="pt-3 flex flex-col gap-2.5">
                <Link
                  to="/account"
                  className="w-full py-3 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl text-sm"
                >
                  Ke Halaman Akun
                </Link>
                <Link
                  to="/metode"
                  className="w-full py-3 border border-slate-200 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-50"
                >
                  Mulai Analisis Karir
                </Link>
              </div>
            </div>
          )}

          {status === 'error' && (
            <div className="py-4 space-y-4">
              <div className="w-16 h-16 rounded-full bg-red-50 text-red-600 flex items-center justify-center mx-auto">
                <FiAlertCircle size={36} />
              </div>
              <h1 className="text-2xl font-bold text-[#030b26]">Verifikasi Gagal</h1>
              <p className="text-slate-600 text-sm">{message}</p>
              <div className="pt-3 flex flex-col gap-2.5">
                <Link
                  to="/account"
                  className="w-full py-3 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl text-sm"
                >
                  Buka Pengaturan Akun
                </Link>
                <Link
                  to="/login"
                  className="w-full py-3 border border-slate-200 text-slate-700 font-bold rounded-xl text-sm hover:bg-slate-50"
                >
                  Masuk ke Akun
                </Link>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default VerifyEmailPage;

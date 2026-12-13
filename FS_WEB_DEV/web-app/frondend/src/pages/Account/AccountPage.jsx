import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  FiCheckCircle,
  FiAlertTriangle,
  FiMail,
  FiUser,
  FiLock,
  FiClock,
  FiBookmark,
  FiCheckSquare,
  FiSend
} from 'react-icons/fi';
import AccountLayout from '../../components/AccountLayout';
import { useAuth } from '../../contexts/AuthContext';
import { authApi } from '../../utils/api';
import { sanitizeTextInput } from '../../utils/session';

const AccountPage = () => {
  const { user, updateUserState } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [profileMsg, setProfileMsg] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordMsg, setPasswordMsg] = useState(null);
  const [savingPassword, setSavingPassword] = useState(false);

  const [verifyMsg, setVerifyMsg] = useState(null);
  const [sendingVerify, setSendingVerify] = useState(false);

  useEffect(() => {
    document.title = 'CareerLens - Profil & Keamanan Akun';
  }, []);

  useEffect(() => {
    setName(user?.name || '');
  }, [user?.name]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg(null);
    const cleanName = sanitizeTextInput(name, 100);
    if (cleanName.length < 2) {
      setProfileMsg({ type: 'error', text: 'Nama minimal 2 karakter.' });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({ name: cleanName });
      if (res?.data?.user) {
        updateUserState(res.data.user);
      }
      setProfileMsg({ type: 'success', text: res?.message || 'Profil berhasil diperbarui.' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message || 'Gagal memperbarui profil.' });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordMsg(null);

    if (!currentPassword) {
      setPasswordMsg({ type: 'error', text: 'Masukkan password saat ini.' });
      return;
    }
    if (newPassword.length < 8 || !/^(?=.*[A-Za-z])(?=.*\d).+$/.test(newPassword)) {
      setPasswordMsg({
        type: 'error',
        text: 'Password baru minimal 8 karakter dan harus mengandung huruf serta angka.'
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: 'error', text: 'Konfirmasi password baru tidak cocok.' });
      return;
    }

    setSavingPassword(true);
    try {
      const res = await authApi.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword
      });
      setPasswordMsg({
        type: 'success',
        text: res?.message || 'Password berhasil diperbarui.'
      });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmNewPassword('');
    } catch (err) {
      setPasswordMsg({ type: 'error', text: err.message || 'Gagal mengganti password.' });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleResendVerification = async () => {
    setVerifyMsg(null);
    setSendingVerify(true);
    try {
      const res = await authApi.resendVerification();
      setVerifyMsg({
        type: res?.data?.emailSent ? 'success' : 'error',
        text: res?.message || 'Permintaan verifikasi telah diproses.'
      });
    } catch (err) {
      setVerifyMsg({ type: 'error', text: err.message || 'Gagal mengirim email verifikasi.' });
    } finally {
      setSendingVerify(false);
    }
  };

  return (
    <AccountLayout
      title="Profil & Keamanan Akun"
      subtitle="Kelola informasi akun, status verifikasi email, dan keamanan password Anda."
    >
      {/* Ringkasan Cepat */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Link
          to="/account/history"
          className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#000066] transition-all flex items-center gap-4 shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-blue-50 text-[#000066] flex items-center justify-center shrink-0">
            <FiClock size={20} />
          </div>
          <div>
            <p className="font-bold text-[#030b26] text-sm">Riwayat Analisis</p>
            <p className="text-xs text-slate-500">Lihat detail & unduh ulang PDF</p>
          </div>
        </Link>

        <Link
          to="/account/saved-careers"
          className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#000066] transition-all flex items-center gap-4 shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
            <FiBookmark size={20} />
          </div>
          <div>
            <p className="font-bold text-[#030b26] text-sm">Karier Tersimpan</p>
            <p className="text-xs text-slate-500">Kelola daftar role favorit Anda</p>
          </div>
        </Link>

        <Link
          to="/account/progress"
          className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-[#000066] transition-all flex items-center gap-4 shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <FiCheckSquare size={20} />
          </div>
          <div>
            <p className="font-bold text-[#030b26] text-sm">Progres Belajar</p>
            <p className="text-xs text-slate-500">Pantau skill & roadmap selesai</p>
          </div>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profil & Status Verifikasi */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#030b26] mb-1 flex items-center gap-2">
            <FiUser className="text-[#000066]" /> Informasi Akun
          </h2>
          <p className="text-xs text-slate-500 mb-6">Perbarui nama tampilan Anda di CareerLens.</p>

          {/* Status Verifikasi Email */}
          <div
            className={`mb-6 p-4 rounded-xl border ${
              user?.email_verified
                ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                : 'bg-amber-50/80 border-amber-200 text-amber-900'
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                {user?.email_verified ? (
                  <FiCheckCircle className="text-emerald-600 shrink-0 mt-0.5" size={18} />
                ) : (
                  <FiAlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={18} />
                )}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider">
                    {user?.email_verified ? 'Email Terverifikasi' : 'Email Belum Terverifikasi'}
                  </p>
                  <p className="text-xs mt-0.5 opacity-90">{user?.email}</p>
                </div>
              </div>

              {!user?.email_verified && (
                <button
                  type="button"
                  onClick={handleResendVerification}
                  disabled={sendingVerify}
                  className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold disabled:opacity-60"
                >
                  <FiSend size={12} />
                  {sendingVerify ? 'Mengirim...' : 'Kirim Ulang'}
                </button>
              )}
            </div>

            {verifyMsg && (
              <p
                className={`mt-2.5 text-xs font-medium ${
                  verifyMsg.type === 'success' ? 'text-emerald-700' : 'text-red-700'
                }`}
              >
                {verifyMsg.text}
              </p>
            )}
          </div>

          {profileMsg && (
            <div
              className={`mb-4 p-3 rounded-xl border text-xs font-medium ${
                profileMsg.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {profileMsg.text}
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={100}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Email Akun
              </label>
              <div className="relative">
                <FiMail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" size={15} />
                <input
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-2.5 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl text-sm transition-colors disabled:opacity-60"
            >
              {savingProfile ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </form>
        </div>

        {/* Ubah Password */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
          <h2 className="text-lg font-bold text-[#030b26] mb-1 flex items-center gap-2">
            <FiLock className="text-[#000066]" /> Keamanan & Password
          </h2>
          <p className="text-xs text-slate-500 mb-6">
            Mengganti password akan memperbarui sesi aktif Anda dan mengeluarkan sesi di perangkat lain.
          </p>

          {passwordMsg && (
            <div
              className={`mb-4 p-3 rounded-xl border text-xs font-medium ${
                passwordMsg.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-700'
              }`}
            >
              {passwordMsg.text}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Password Saat Ini
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                autoComplete="current-password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Password Baru
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Min. 8 karakter (huruf & angka)"
                autoComplete="new-password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                Konfirmasi Password Baru
              </label>
              <input
                type="password"
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                autoComplete="new-password"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066]"
              />
            </div>

            <button
              type="submit"
              disabled={savingPassword}
              className="px-6 py-2.5 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl text-sm transition-colors disabled:opacity-60"
            >
              {savingPassword ? 'Memperbarui...' : 'Perbarui Password'}
            </button>
          </form>
        </div>
      </div>
    </AccountLayout>
  );
};

export default AccountPage;

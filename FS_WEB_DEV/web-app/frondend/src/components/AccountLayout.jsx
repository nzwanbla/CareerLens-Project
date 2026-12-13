import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  FiUser,
  FiClock,
  FiBookmark,
  FiCheckSquare,
  FiLogOut,
  FiCompass,
  FiArrowLeft
} from 'react-icons/fi';
import LogoCareerLens from '../../assets/careerLens_logo_2.png';
import { useAuth } from '../contexts/AuthContext';
import ResultFooter from './ResultFooter';

const NAV_ITEMS = [
  { to: '/account', label: 'Profil & Keamanan', icon: FiUser, end: true },
  { to: '/account/history', label: 'Riwayat Analisis', icon: FiClock, end: false },
  { to: '/account/saved-careers', label: 'Karier Tersimpan', icon: FiBookmark, end: false },
  { to: '/account/progress', label: 'Progres Belajar', icon: FiCheckSquare, end: false }
];

const AccountLayout = ({ title, subtitle, children }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/', { replace: true });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <header className="w-full px-6 md:px-12 py-4 flex items-center justify-between bg-white border-b border-slate-200/80 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-500 hover:text-[#000066] text-sm font-medium transition-colors"
          >
            <FiArrowLeft size={18} />
            <span className="hidden sm:inline">Beranda</span>
          </button>
          <span className="h-5 w-px bg-slate-200 hidden sm:inline-block" />
          <img
            src={LogoCareerLens}
            alt="CareerLens"
            onClick={() => navigate('/')}
            className="h-7 object-contain cursor-pointer"
          />
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate('/metode')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-[#000066] hover:bg-blue-100 text-xs font-bold transition-colors"
          >
            <FiCompass size={15} />
            <span>Analisis Baru</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-red-600 hover:border-red-200 hover:bg-red-50 text-xs font-bold transition-colors"
          >
            <FiLogOut size={15} />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      <div className="grow max-w-6xl w-full mx-auto px-6 py-8 md:py-10">
        <div className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-blue-600 mb-1">
              Workspace Pribadi • {user?.name || user?.email}
            </p>
            <h1 className="text-2xl md:text-3xl font-bold text-[#030b26]">{title}</h1>
            {subtitle && <p className="text-slate-500 text-sm mt-1">{subtitle}</p>}
          </div>
          {user && !user.email_verified && (
            <button
              type="button"
              onClick={() => navigate('/account')}
              className="self-start md:self-auto px-3.5 py-2 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold hover:bg-amber-100 transition-colors"
            >
              Email belum terverifikasi • Verifikasi sekarang
            </button>
          )}
        </div>

        {/* Navigation Tabs */}
        <nav className="flex flex-wrap gap-2 mb-8 pb-2 border-b border-slate-200">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs md:text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-[#000066] text-white shadow-sm'
                      : 'bg-white text-slate-600 border border-slate-200 hover:border-slate-300 hover:text-[#000066]'
                  }`
                }
              >
                <Icon size={15} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {children}
      </div>

      <ResultFooter />
    </div>
  );
};

export default AccountLayout;

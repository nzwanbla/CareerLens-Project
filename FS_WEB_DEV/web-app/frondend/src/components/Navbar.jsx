import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiUser, FiChevronDown, FiClock, FiBookmark, FiCheckSquare, FiLogOut } from 'react-icons/fi';
import logoIcon from '../../assets/careerLens_logo_1.png';
import { useAuth } from '../contexts/AuthContext';

const Navbar = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  const [activeSection, setActiveSection] = useState('beranda');
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    const handleScroll = () => {
      const sections = ['beranda', 'industri', 'tentang'];
      const scrollPosition = window.scrollY + 100;

      for (const section of [...sections].reverse()) {
        const element = document.getElementById(section);
        if (element && scrollPosition >= element.offsetTop) {
          setActiveSection(section);
          break;
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const getNavStyle = (sectionId) => {
    return activeSection === sectionId
      ? 'text-[#030B26] font-bold border-b-2 border-[#0277B6] pb-1 transition-all'
      : 'text-slate-600 hover:text-[#030B26] font-medium border-b-2 border-transparent pb-1 transition-all';
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
  };

  return (
    <nav className="w-full px-6 md:px-16 py-4 flex items-center justify-between bg-white/90 backdrop-blur-sm fixed top-0 z-50 border-b border-slate-100">
      {/* KIRI: Logo */}
      <div className="flex items-center cursor-pointer w-auto" onClick={() => navigate('/')}>
        <img src={logoIcon} alt="CareerLens Logo" className="h-10 w-auto object-contain" />
      </div>

      {/* TENGAH: Menu Navigasi */}
      <div className="hidden md:flex items-center gap-10">
        <a
          href="#beranda"
          onClick={() => setActiveSection('beranda')}
          className={getNavStyle('beranda')}
        >
          Beranda
        </a>
        <a
          href="#industri"
          onClick={() => setActiveSection('industri')}
          className={getNavStyle('industri')}
        >
          Industri
        </a>
        <a
          href="#tentang"
          onClick={() => setActiveSection('tentang')}
          className={getNavStyle('tentang')}
        >
          Tentang
        </a>
      </div>

      {/* KANAN: Kontrol Akun (Guest / Registered User) */}
      <div className="flex items-center gap-2.5" ref={menuRef}>
        {isAuthenticated ? (
          <div className="relative">
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#000066] text-white hover:bg-[#00004d] text-xs md:text-sm font-bold transition-colors shadow-sm"
            >
              <FiUser size={15} />
              <span className="max-w-[120px] truncate">{user?.name || 'Akun Saya'}</span>
              <FiChevronDown size={15} />
            </button>

            {menuOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl border border-slate-200 shadow-xl py-2 z-50">
                <div className="px-4 py-2 border-b border-slate-100">
                  <p className="text-xs font-bold text-[#030b26] truncate">{user?.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">{user?.email}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/account');
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <FiUser size={14} className="text-[#000066]" /> Profil & Akun
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/account/history');
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <FiClock size={14} className="text-[#000066]" /> Riwayat Analisis
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/account/saved-careers');
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <FiBookmark size={14} className="text-[#000066]" /> Karier Tersimpan
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/account/progress');
                  }}
                  className="w-full px-4 py-2.5 text-left text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2.5"
                >
                  <FiCheckSquare size={14} className="text-[#000066]" /> Progres Belajar
                </button>
                <div className="border-t border-slate-100 mt-1 pt-1">
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="w-full px-4 py-2.5 text-left text-xs font-semibold text-red-600 hover:bg-red-50 flex items-center gap-2.5"
                  >
                    <FiLogOut size={14} /> Keluar
                  </button>
                </div>
              </div>
            )}
          </div>
        ) : (
          <>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="px-3.5 py-2 rounded-xl text-xs md:text-sm font-bold text-[#000066] hover:bg-blue-50 transition-colors"
            >
              Masuk
            </button>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="px-4 py-2 rounded-xl bg-[#000066] hover:bg-[#00004d] text-white text-xs md:text-sm font-bold transition-colors shadow-sm"
            >
              Daftar
            </button>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

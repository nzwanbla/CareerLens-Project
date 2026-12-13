// src/components/ResultHeader.jsx
import React from 'react';
import { FiArrowLeft, FiLayers, FiUser, FiLogIn } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';
import LogoCareerLens from '../../assets/careerLens_logo_2.png';
import { useAuth } from '../contexts/AuthContext';

const ResultHeader = ({ onBack }) => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  return (
    <header className="w-full px-6 md:px-12 py-4 flex items-center justify-between border-b border-slate-100 shrink-0 sticky top-0 bg-white/90 backdrop-blur-md z-20">
      {/* TOMBOL KEMBALI */}
      <button
        type="button"
        onClick={() => (onBack ? onBack() : navigate('/'))}
        className="flex items-center gap-2 text-slate-500 hover:text-[#000066] font-medium transition-colors"
      >
        <FiArrowLeft size={20} />
        <span className="hidden md:inline">{onBack ? 'Kembali' : 'Kembali ke Beranda'}</span>
      </button>

      {/* LOGO */}
      <div
        className="absolute left-1/2 -translate-x-1/2 cursor-pointer"
        onClick={() => navigate('/')}
      >
        <img
          src={LogoCareerLens}
          alt="CareerLens Logo"
          className="h-6 md:h-8 object-contain"
        />
      </div>

      {/* KANAN: Profil Terpadu & Akun */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/profil-karir')}
          className="flex items-center gap-1.5 text-xs md:text-sm font-bold text-[#000066] hover:text-blue-600 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-full transition-colors"
        >
          <FiLayers size={15} />
          <span className="hidden sm:inline">Profil Terpadu</span>
        </button>

        {isAuthenticated ? (
          <button
            type="button"
            onClick={() => navigate('/account/history')}
            className="flex items-center gap-1.5 text-xs md:text-sm font-bold text-white bg-[#000066] hover:bg-[#00004d] px-3 py-1.5 rounded-full transition-colors"
          >
            <FiUser size={14} />
            <span className="hidden md:inline max-w-[100px] truncate">{user?.name || 'Akun'}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="flex items-center gap-1.5 text-xs md:text-sm font-bold text-slate-700 hover:text-[#000066] border border-slate-200 hover:border-[#000066] px-3 py-1.5 rounded-full transition-colors"
          >
            <FiLogIn size={14} />
            <span className="hidden sm:inline">Masuk</span>
          </button>
        )}
      </div>
    </header>
  );
};

export default ResultHeader;

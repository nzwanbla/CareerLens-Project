import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiLayers, FiCheckCircle, FiArrowRight, FiRotateCcw, FiUserPlus } from 'react-icons/fi';
import PageHeader from '../../components/PageHeader';
import ResultFooter from '../../components/ResultFooter';
import { useAuth } from '../../contexts/AuthContext';
import { historyApi } from '../../utils/api';
import { getGuestSummary, resetAnalysisSession } from '../../utils/session';

const METHOD_LABELS = {
  interest: { title: 'Minat Karir', route: '/minat-karir' },
  skill: { title: 'Analisis Skill', route: '/analisis-skill' },
  riasec: { title: 'Tes Bakat RIASEC', route: '/tes-bakat' }
};

const ProfilKarir = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = useCallback(async () => {
    if (authLoading) return;
    setLoading(true);
    setError('');
    try {
      if (isAuthenticated) {
        const res = await historyApi.summary();
        setSummary(res?.data || null);
      } else {
        setSummary(getGuestSummary());
      }
    } catch (err) {
      setError(err.message || 'Gagal memuat ringkasan profil karir.');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, authLoading]);

  useEffect(() => {
    document.title = 'CareerLens - Profil Karir Terpadu';
    fetchSummary();
  }, [fetchSummary]);

  const handleReset = () => {
    resetAnalysisSession();
    fetchSummary();
  };

  const completed = summary?.completed_methods || [];
  const combined = summary?.combined_recommendations || [];

  return (
    <div className="min-h-screen bg-slate-50 font-sans flex flex-col">
      <PageHeader />

      <main className="grow max-w-6xl w-full mx-auto px-6 py-10 md:py-14">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50 px-3 py-1 rounded-full mb-3">
              <FiLayers size={14} /> {isAuthenticated ? 'Ringkasan Akun Anda' : 'Ringkasan Sesi Tamu'}
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-[#030b26]">
              Profil Karir Terpadu
            </h1>
            <p className="text-slate-500 text-sm md:text-base mt-2 max-w-2xl">
              {isAuthenticated
                ? 'Gabungan hasil dari Minat Karir, Analisis Skill, dan Tes Bakat RIASEC yang tersimpan di akun Anda.'
                : 'Gabungan hasil dari Minat Karir, Analisis Skill, dan Tes Bakat RIASEC selama sesi browser ini.'}
            </p>
          </div>

          {!isAuthenticated ? (
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2.5 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 font-bold text-xs md:text-sm flex items-center gap-2 transition-colors"
            >
              <FiRotateCcw size={14} /> Reset Data Sesi
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/account/history')}
              className="px-4 py-2.5 rounded-xl bg-[#000066] text-white hover:bg-[#00004d] font-bold text-xs md:text-sm transition-colors"
            >
              Kelola Riwayat Akun
            </button>
          )}
        </div>

        {!isAuthenticated && (
          <div className="mb-8 p-4 rounded-2xl bg-blue-50 border border-blue-200 flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs md:text-sm text-[#000066] font-medium">
              Hasil Mode Tamu hanya bertahan selama sesi tab ini aktif. Buat akun untuk menyimpan riwayat secara permanen!
            </p>
            <button
              type="button"
              onClick={() => navigate('/register')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#000066] text-white text-xs font-bold hover:bg-[#00004d]"
            >
              <FiUserPlus size={14} /> Daftar Akun
            </button>
          </div>
        )}

        {/* Status 3 Metode */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          {Object.entries(METHOD_LABELS).map(([key, info]) => {
            const isDone = completed.includes(key);
            const methodData = summary?.latest_by_method?.[key];
            return (
              <div
                key={key}
                className={`p-5 rounded-2xl border bg-white shadow-sm flex flex-col justify-between ${
                  isDone ? 'border-emerald-200' : 'border-slate-200'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="font-bold text-[#030b26]">{info.title}</h2>
                    {isDone ? (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                        <FiCheckCircle size={12} /> Selesai
                      </span>
                    ) : (
                      <span className="text-xs font-semibold text-slate-400">Belum dijalankan</span>
                    )}
                  </div>
                  {isDone && methodData?.top_roles?.length > 0 ? (
                    <ul className="text-xs text-slate-600 space-y-1 mt-2">
                      {methodData.top_roles.map((r, i) => (
                        <li key={i} className="truncate">
                          • {r.role_name}
                          {typeof r.match_pct === 'number' ? ` (${r.match_pct}%)` : ''}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-400 mt-2">
                      Jalankan tes ini untuk memperkaya profil karir terpadu Anda.
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => navigate(info.route)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#000066] hover:text-blue-600"
                >
                  {isDone ? 'Ulangi Tes' : 'Mulai Tes'} <FiArrowRight size={13} />
                </button>
              </div>
            );
          })}
        </div>

        {/* Hasil Gabungan */}
        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm">
          <h2 className="text-xl md:text-2xl font-bold text-[#030b26] mb-2">
            Rekomendasi Role Konsisten
          </h2>
          <p className="text-slate-500 text-sm mb-6">
            Role diurutkan berdasarkan jumlah metode yang merekomendasikannya dan rata-rata skor kecocokan.
          </p>

          {loading ? (
            <p className="text-sm text-slate-500">Memuat ringkasan profil karir...</p>
          ) : error ? (
            <p className="text-sm text-red-600">{error}</p>
          ) : combined.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-slate-500 text-sm mb-4">
                Belum ada hasil analisis pada sesi ini. Mulai salah satu tes terlebih dahulu.
              </p>
              <button
                type="button"
                onClick={() => navigate('/metode')}
                className="px-6 py-3 bg-[#000066] text-white rounded-xl font-bold text-sm hover:bg-[#00004d] transition-colors"
              >
                Pilih Metode Analisis
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {combined.map((role, idx) => (
                <div
                  key={role.role_id || idx}
                  className="p-5 rounded-2xl border border-slate-200 bg-slate-50/50 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="text-lg font-bold text-[#000066]">{role.role_name}</h3>
                      {typeof role.avg_match_pct === 'number' && (
                        <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#000066] text-white text-xs font-bold">
                          ~{role.avg_match_pct}%
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-600 line-clamp-3 mb-4 leading-relaxed">
                      {role.description || 'Role yang direkomendasikan untuk profil Anda.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200/70 text-xs">
                    <div className="flex flex-wrap gap-1.5">
                      {role.matched_methods.map((m) => (
                        <span
                          key={m}
                          className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 font-semibold border border-blue-200"
                        >
                          {METHOD_LABELS[m]?.title || m}
                        </span>
                      ))}
                    </div>
                    <span className="font-semibold text-slate-600">{role.salary_range}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>

      <ResultFooter />
    </div>
  );
};

export default ProfilKarir;

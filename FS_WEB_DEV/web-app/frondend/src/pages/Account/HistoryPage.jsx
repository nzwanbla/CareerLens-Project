import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiDownload, FiTrash2, FiEye, FiCalendar, FiLoader, FiCompass } from 'react-icons/fi';
import AccountLayout from '../../components/AccountLayout';
import { historyApi } from '../../utils/api';

const METHOD_META = {
  interest: { label: 'Minat Karir', badge: 'bg-blue-50 text-blue-700 border-blue-200' },
  skill: { label: 'Analisis Skill', badge: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  riasec: { label: 'Tes Bakat RIASEC', badge: 'bg-indigo-50 text-indigo-700 border-indigo-200' }
};

const HistoryPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [methodFilter, setMethodFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloadingId, setDownloadingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadHistory = useCallback(async (filter = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await historyApi.list(filter || null);
      setItems(res?.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat riwayat analisis.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'CareerLens - Riwayat Analisis';
    loadHistory(methodFilter);
  }, [methodFilter, loadHistory]);

  const handleDownloadPdf = async (id) => {
    setDownloadingId(id);
    try {
      await historyApi.downloadPdf(id);
    } catch (err) {
      alert(err.message || 'Gagal mengunduh PDF riwayat.');
    } finally {
      setDownloadingId(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Hapus riwayat analisis ini secara permanen?')) return;
    setDeletingId(id);
    try {
      await historyApi.remove(id);
      setItems((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      alert(err.message || 'Gagal menghapus riwayat.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <AccountLayout
      title="Riwayat Analisis Karir"
      subtitle="Buka kembali detail rekomendasi, roadmap, skill gap, dan unduh ulang laporan PDF Anda."
    >
      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap gap-2">
          {[
            { value: '', label: 'Semua Metode' },
            { value: 'interest', label: 'Minat Karir' },
            { value: 'skill', label: 'Analisis Skill' },
            { value: 'riasec', label: 'Tes Bakat RIASEC' }
          ].map((tab) => (
            <button
              key={tab.value || 'all'}
              type="button"
              onClick={() => setMethodFilter(tab.value)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                methodFilter === tab.value
                  ? 'bg-[#030b26] text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <span className="text-xs font-semibold text-slate-500">
          {items.length} riwayat ditemukan
        </span>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FiLoader className="animate-spin text-[#000066] mx-auto mb-3" size={28} />
          <p className="text-sm text-slate-500">Memuat riwayat analisis...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <FiCompass className="text-slate-300 mx-auto mb-4" size={44} />
          <h2 className="text-lg font-bold text-[#030b26] mb-2">Belum Ada Riwayat Analisis</h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
            Setiap analisis Minat Karir, Analisis Skill, atau Tes Bakat RIASEC yang Anda jalankan saat login akan otomatis tersimpan di sini.
          </p>
          <button
            type="button"
            onClick={() => navigate('/metode')}
            className="px-6 py-3 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl text-sm"
          >
            Mulai Analisis Pertama
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {items.map((item) => {
            const meta = METHOD_META[item.method] || {
              label: item.method,
              badge: 'bg-slate-100 text-slate-700 border-slate-200'
            };
            const formattedDate = item.created_at
              ? new Date(item.created_at).toLocaleDateString('id-ID', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })
              : '-';

            return (
              <div
                key={item.id}
                className="bg-white rounded-2xl border border-slate-200/80 p-5 md:p-6 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-slate-300 transition-colors"
              >
                <div className="space-y-2 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${meta.badge}`}>
                      {meta.label}
                    </span>
                    {typeof item.top_match_pct === 'number' && (
                      <span className="px-2.5 py-0.5 rounded-full bg-[#000066] text-white text-[11px] font-bold">
                        Match {item.top_match_pct}%
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                      <FiCalendar size={12} /> {formattedDate}
                    </span>
                  </div>

                  <h3 className="text-lg font-bold text-[#000066] truncate">
                    {item.top_role_name}
                  </h3>

                  <p className="text-xs text-slate-500 truncate">
                    Input: <span className="font-medium text-slate-700">{item.input_summary || '-'}</span> •{' '}
                    {item.recommendations_count} role direkomendasikan
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/account/history/${item.id}`)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#000066] hover:bg-[#00004d] text-white text-xs font-bold transition-colors"
                  >
                    <FiEye size={14} /> Lihat Detail
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadPdf(item.id)}
                    disabled={downloadingId === item.id}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 text-xs font-bold transition-colors disabled:opacity-60"
                  >
                    {downloadingId === item.id ? (
                      <FiLoader className="animate-spin" size={14} />
                    ) : (
                      <FiDownload size={14} />
                    )}
                    Unduh PDF
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    disabled={deletingId === item.id}
                    aria-label="Hapus riwayat"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors disabled:opacity-60"
                  >
                    <FiTrash2 size={14} /> Hapus
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </AccountLayout>
  );
};

export default HistoryPage;

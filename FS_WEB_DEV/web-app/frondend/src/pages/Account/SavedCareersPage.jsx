import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { FiBookmark, FiTrash2, FiCheckSquare, FiLoader, FiMap, FiBriefcase } from 'react-icons/fi';
import AccountLayout from '../../components/AccountLayout';
import { savedCareersApi } from '../../utils/api';

const SavedCareersPage = () => {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [removingRoleId, setRemovingRoleId] = useState(null);

  const loadSaved = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await savedCareersApi.list();
      setItems(res?.data || []);
    } catch (err) {
      setError(err.message || 'Gagal memuat karier tersimpan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'CareerLens - Karier Tersimpan';
    loadSaved();
  }, [loadSaved]);

  const handleRemove = async (roleId) => {
    if (!window.confirm('Hapus karier ini dari daftar favorit Anda?')) return;
    setRemovingRoleId(roleId);
    try {
      await savedCareersApi.remove(roleId);
      setItems((prev) => prev.filter((item) => item.role_id !== roleId));
    } catch (err) {
      alert(err.message || 'Gagal menghapus karier tersimpan.');
    } finally {
      setRemovingRoleId(null);
    }
  };

  return (
    <AccountLayout
      title="Karier Tersimpan (Favorit)"
      subtitle="Daftar peran karier target yang Anda simpan dari hasil analisis untuk dipelajari lebih lanjut."
    >
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FiLoader className="animate-spin text-[#000066] mx-auto mb-3" size={28} />
          <p className="text-sm text-slate-500">Memuat daftar karier favorit...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error}
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
          <FiBookmark className="text-slate-300 mx-auto mb-4" size={44} />
          <h2 className="text-lg font-bold text-[#030b26] mb-2">Belum Ada Karier Tersimpan</h2>
          <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
            Setelah menjalankan analisis, klik tombol &ldquo;Simpan Karier&rdquo; pada peran yang Anda minati untuk menambahkannya ke sini.
          </p>
          <button
            type="button"
            onClick={() => navigate('/metode')}
            className="px-6 py-3 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl text-sm"
          >
            Jelajahi Rekomendasi Karier
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {items.map((career) => (
            <div
              key={career.id}
              className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h2 className="text-xl font-bold text-[#000066]">{career.role_name}</h2>
                  {typeof career.match_pct === 'number' && (
                    <span className="shrink-0 px-2.5 py-1 rounded-full bg-[#000066] text-white text-xs font-bold">
                      {career.match_pct}% Match
                    </span>
                  )}
                </div>

                <p className="text-xs font-semibold text-emerald-700 mb-3">
                  Estimasi Gaji: {career.salary_range || 'Menyesuaikan'}
                </p>

                <p className="text-sm text-slate-600 leading-relaxed mb-4 line-clamp-3">
                  {career.description || 'Deskripsi karier belum tersedia.'}
                </p>

                {career.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {career.skills.slice(0, 6).map((skill, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 text-[11px] font-semibold capitalize"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {career.notes && (
                  <p className="text-xs italic text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-100 mb-4">
                    Catatan: {career.notes}
                  </p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-slate-500 font-medium">
                  <span className="inline-flex items-center gap-1">
                    <FiMap size={13} /> {career.roadmap_count} Materi
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <FiBriefcase size={13} /> {career.project_count} Proyek
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('/account/progress')}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-50 text-[#000066] hover:bg-blue-100 text-xs font-bold transition-colors"
                  >
                    <FiCheckSquare size={13} /> Pantau Progres
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(career.role_id)}
                    disabled={removingRoleId === career.role_id}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-red-600 hover:bg-red-50 text-xs font-bold transition-colors disabled:opacity-60"
                  >
                    <FiTrash2 size={13} /> Hapus
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AccountLayout>
  );
};

export default SavedCareersPage;

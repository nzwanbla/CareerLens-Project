import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FiCheckSquare,
  FiExternalLink,
  FiLoader,
  FiCheckCircle,
  FiCircle,
  FiPlus
} from 'react-icons/fi';
import AccountLayout from '../../components/AccountLayout';
import RoadmapChecklistBar from '../../components/RoadmapChecklistBar';
import { progressApi } from '../../utils/api';
import { sanitizeTextInput } from '../../utils/session';

const ProgressPage = () => {
  const navigate = useNavigate();
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [togglingKey, setTogglingKey] = useState(null);
  const [customSkills, setCustomSkills] = useState({});

  const loadProgress = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await progressApi.list();
      setProgressData(res?.data || null);
    } catch (err) {
      setError(err.message || 'Gagal memuat progres pengembangan karier.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'CareerLens - Progres Belajar & Skill';
    loadProgress();
  }, [loadProgress]);

  const handleToggleItem = async (role, itemType, item) => {
    const busyKey = `${role.role_id}:${itemType}:${item.item_key}`;
    setTogglingKey(busyKey);
    try {
      await progressApi.toggle({
        role_id: role.role_id,
        role_name: role.role_name,
        item_type: itemType,
        item_key: item.item_key,
        item_label: item.item_label,
        step_number: item.step_number || null,
        platform: item.platform || null,
        completed: !item.completed
      });
      await loadProgress();
    } catch (err) {
      alert(err.message || 'Gagal memperbarui progres.');
    } finally {
      setTogglingKey(null);
    }
  };

  const handleAddCustomSkill = async (e, role) => {
    e.preventDefault();
    const raw = customSkills[role.role_id] || '';
    const label = sanitizeTextInput(raw, 100);
    if (!label) return;

    const itemKey = label.toLowerCase();
    try {
      await progressApi.toggle({
        role_id: role.role_id,
        role_name: role.role_name,
        item_type: 'skill',
        item_key: itemKey,
        item_label: label,
        completed: true
      });
      setCustomSkills((prev) => ({ ...prev, [role.role_id]: '' }));
      await loadProgress();
    } catch (err) {
      alert(err.message || 'Gagal menambahkan skill ke progres.');
    }
  };

  const summary = progressData?.summary;
  const roles = progressData?.roles || [];

  return (
    <AccountLayout
      title="Progres Pengembangan Karier"
      subtitle="Tandai skill yang sudah Anda kuasai dan tahapan roadmap belajar yang telah diselesaikan."
    >
      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
          <FiLoader className="animate-spin text-[#000066] mx-auto mb-3" size={28} />
          <p className="text-sm text-slate-500">Memuat progres belajar...</p>
        </div>
      ) : error ? (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-sm text-red-700">
          {error}
        </div>
      ) : (
        <>
          {/* Ringkasan Statistik */}
          {summary && (
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Role Dipantau
                </p>
                <p className="text-2xl font-extrabold text-[#000066] mt-1">
                  {summary.tracked_roles_count}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Tahap Roadmap
                </p>
                <p className="text-2xl font-extrabold text-[#000066] mt-1">
                  {summary.roadmap_completed} / {summary.roadmap_total}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Skill Dikuasai
                </p>
                <p className="text-2xl font-extrabold text-[#000066] mt-1">
                  {summary.skills_completed} / {summary.skills_total}
                </p>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-emerald-200 shadow-sm">
                <p className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                  Progres Total
                </p>
                <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                  {summary.overall_pct}%
                </p>
              </div>
            </div>
          )}

          {roles.length === 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
              <FiCheckSquare className="text-slate-300 mx-auto mb-4" size={44} />
              <h2 className="text-lg font-bold text-[#030b26] mb-2">Belum Ada Target Progres</h2>
              <p className="text-slate-500 text-sm max-w-md mx-auto mb-6">
                Jalankan analisis karier atau simpan karier favorit terlebih dahulu untuk mulai menandai skill dan roadmap belajar Anda.
              </p>
              <button
                type="button"
                onClick={() => navigate('/metode')}
                className="px-6 py-3 bg-[#000066] hover:bg-[#00004d] text-white font-bold rounded-xl text-sm"
              >
                Mulai Analisis Sekarang
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {roles.map((role) => {
                const totalRoleItems = role.roadmap_total + role.skills_total;
                const doneRoleItems = role.roadmap_completed + role.skills_completed;

                return (
                  <div
                    key={role.role_id}
                    className="bg-white rounded-3xl border border-slate-200/80 p-6 md:p-8 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-[#000066]">
                          {role.source === 'saved'
                            ? 'Karier Favorit'
                            : role.source === 'history'
                            ? 'Dari Riwayat Analisis'
                            : 'Progres Tersimpan'}
                        </span>
                        <h2 className="text-xl md:text-2xl font-bold text-[#000066] mt-2">
                          {role.role_name}
                        </h2>
                      </div>
                      <span className="text-sm font-extrabold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full">
                        {role.completion_pct}% Selesai
                      </span>
                    </div>

                    <RoadmapChecklistBar completedCount={doneRoleItems} totalCount={totalRoleItems} />

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-4">
                      {/* Checklist Skill */}
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                          Daftar Skill ({role.skills_completed}/{role.skills_total})
                        </h3>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {role.skills.map((sk) => {
                            const isBusy = togglingKey === `${role.role_id}:skill:${sk.item_key}`;
                            return (
                              <button
                                key={sk.item_key}
                                type="button"
                                disabled={isBusy}
                                onClick={() => handleToggleItem(role, 'skill', sk)}
                                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-bold border transition-all capitalize ${
                                  sk.completed
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:border-[#000066]'
                                }`}
                              >
                                {sk.completed ? <FiCheckCircle size={14} /> : <FiCircle size={14} />}
                                <span>{sk.item_label}</span>
                              </button>
                            );
                          })}
                        </div>

                        <form
                          onSubmit={(e) => handleAddCustomSkill(e, role)}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            value={customSkills[role.role_id] || ''}
                            onChange={(e) =>
                              setCustomSkills((prev) => ({
                                ...prev,
                                [role.role_id]: e.target.value
                              }))
                            }
                            placeholder="Tambah skill yang sudah dikuasai..."
                            maxLength={100}
                            className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#000066]/20"
                          />
                          <button
                            type="submit"
                            className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#000066] text-white text-xs font-bold hover:bg-[#00004d]"
                          >
                            <FiPlus size={14} /> Tambah
                          </button>
                        </form>
                      </div>

                      {/* Checklist Tahapan Roadmap */}
                      <div>
                        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                          Tahapan Roadmap Belajar ({role.roadmap_completed}/{role.roadmap_total})
                        </h3>
                        {role.roadmap_steps.length === 0 ? (
                          <p className="text-xs text-slate-400 italic">
                            Belum ada tahapan roadmap terdata untuk role ini.
                          </p>
                        ) : (
                          <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                            {role.roadmap_steps.map((step) => {
                              const isBusy =
                                togglingKey === `${role.role_id}:roadmap_step:${step.item_key}`;
                              return (
                                <div
                                  key={step.item_key}
                                  className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition-colors ${
                                    step.completed
                                      ? 'bg-emerald-50/50 border-emerald-200'
                                      : 'bg-slate-50/60 border-slate-200'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => handleToggleItem(role, 'roadmap_step', step)}
                                    className="flex items-start gap-2.5 text-left min-w-0 flex-1"
                                  >
                                    {step.completed ? (
                                      <FiCheckCircle
                                        className="text-emerald-600 shrink-0 mt-0.5"
                                        size={17}
                                      />
                                    ) : (
                                      <FiCircle className="text-slate-400 shrink-0 mt-0.5" size={17} />
                                    )}
                                    <div className="min-w-0">
                                      <p
                                        className={`text-xs font-bold ${
                                          step.completed
                                            ? 'text-emerald-800 line-through'
                                            : 'text-[#030b26]'
                                        }`}
                                      >
                                        Step {step.step_number}: {step.item_label}
                                      </p>
                                      <p className="text-[11px] text-slate-500">{step.platform}</p>
                                    </div>
                                  </button>

                                  {step.link_course && step.link_course !== '#' && (
                                    <a
                                      href={step.link_course}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="shrink-0 p-1.5 text-[#000066] hover:text-blue-600"
                                      title="Buka materi"
                                    >
                                      <FiExternalLink size={15} />
                                    </a>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </>
      )}
    </AccountLayout>
  );
};

export default ProgressPage;

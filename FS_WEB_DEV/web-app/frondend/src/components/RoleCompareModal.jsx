import React, { useState, useEffect } from "react";
import { FiX, FiCheck } from "react-icons/fi";

const RoleCompareModal = ({ isOpen, onClose, recommendations = [] }) => {
  const [selectedIndices, setSelectedIndices] = useState([0, 1]);

  useEffect(() => {
    if (isOpen && recommendations.length >= 2) {
      setSelectedIndices(recommendations.length >= 3 ? [0, 1, 2] : [0, 1]);
    }
  }, [isOpen, recommendations.length]);

  if (!isOpen) return null;

  const toggleIndex = (idx) => {
    if (selectedIndices.includes(idx)) {
      if (selectedIndices.length <= 2) return;
      setSelectedIndices(selectedIndices.filter((i) => i !== idx));
    } else {
      if (selectedIndices.length >= 3) {
        setSelectedIndices([...selectedIndices.slice(1), idx]);
      } else {
        setSelectedIndices([...selectedIndices, idx]);
      }
    }
  };

  const comparedRoles = selectedIndices
    .map((idx) => recommendations[idx])
    .filter(Boolean);

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-4xl p-6 md:p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup perbandingan"
          className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 transition-colors"
        >
          <FiX size={24} />
        </button>

        <h3 className="text-xl md:text-2xl font-bold text-[#000066] mb-2 pr-8">
          Bandingkan Rekomendasi Role
        </h3>
        <p className="text-slate-500 text-sm mb-5">
          Pilih 2 hingga 3 role untuk membandingkan kecocokan, gaji, skill gap, dan beban roadmap secara berdampingan.
        </p>

        <div className="flex flex-wrap gap-2 mb-6">
          {recommendations.map((role, idx) => {
            const active = selectedIndices.includes(idx);
            return (
              <button
                key={role.role_id || idx}
                type="button"
                onClick={() => toggleIndex(idx)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-all flex items-center gap-1.5 ${
                  active
                    ? "bg-[#000066] text-white border-[#000066]"
                    : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100"
                }`}
              >
                {active && <FiCheck size={12} />}
                {role.role_name}
              </button>
            );
          })}
        </div>

        <div className="overflow-x-auto border border-slate-200 rounded-xl">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200">
                <th className="p-3.5 font-bold text-slate-500 uppercase text-[11px] tracking-wider w-44">
                  Kriteria
                </th>
                {comparedRoles.map((role, i) => (
                  <th key={i} className="p-3.5 font-bold text-[#000066] min-w-[180px]">
                    {role.role_name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-3.5 font-semibold text-slate-600">Kecocokan</td>
                {comparedRoles.map((role, i) => (
                  <td key={i} className="p-3.5 font-bold text-[#000066]">
                    {typeof role.match_pct === "number" ? `${role.match_pct}%` : "Sesuai Minat"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3.5 font-semibold text-slate-600">Estimasi Gaji</td>
                {comparedRoles.map((role, i) => (
                  <td key={i} className="p-3.5 text-slate-700">
                    {role.salary_range || "Menyesuaikan"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3.5 font-semibold text-slate-600">Skill Gap</td>
                {comparedRoles.map((role, i) => (
                  <td key={i} className="p-3.5 text-red-600 font-medium">
                    {role.skill_gap?.length ? `${role.skill_gap.length} skill perlu dipelajari` : "Tidak ada"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3.5 font-semibold text-slate-600">Skill Relevan</td>
                {comparedRoles.map((role, i) => (
                  <td key={i} className="p-3.5 text-slate-600 text-xs leading-relaxed">
                    {(role.skill_relevant || []).slice(0, 5).join(", ") || "-"}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3.5 font-semibold text-slate-600">Kursus Roadmap</td>
                {comparedRoles.map((role, i) => (
                  <td key={i} className="p-3.5 text-slate-700">
                    {role.roadmap?.learning_path?.length || 0} modul belajar
                  </td>
                ))}
              </tr>
              <tr>
                <td className="p-3.5 font-semibold text-slate-600">Proyek Praktik</td>
                {comparedRoles.map((role, i) => (
                  <td key={i} className="p-3.5 text-slate-700">
                    {role.roadmap?.dummy_projects?.length || 0} proyek
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RoleCompareModal;

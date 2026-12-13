import React, { useState, useEffect } from "react";
import { FiTrendingUp, FiCheck } from "react-icons/fi";

const WhatIfSkillSimulator = ({ activeRole }) => {
  const [simulatedSkills, setSimulatedSkills] = useState([]);
  const roleKey = activeRole?.role_id || activeRole?.role_name;

  useEffect(() => {
    setSimulatedSkills([]);
  }, [roleKey]);

  const skillGap = activeRole?.skill_gap || [];
  if (skillGap.length === 0 || typeof activeRole?.match_pct !== "number") {
    return null;
  }

  const toggleSkill = (skill) => {
    setSimulatedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const baseMatch = activeRole.match_pct;
  const ratio = simulatedSkills.length / skillGap.length;
  const projectedMatch = Math.min(
    99,
    Number((baseMatch + ratio * (100 - baseMatch) * 0.75).toFixed(1))
  );
  const delta = Number((projectedMatch - baseMatch).toFixed(1));

  return (
    <div className="mb-10 p-5 rounded-2xl bg-blue-50/70 border border-blue-200/80">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
        <div className="flex items-center gap-2">
          <FiTrendingUp className="text-[#000066]" size={18} />
          <h4 className="text-sm font-bold text-[#000066]">
            Simulasi "What-If" Skill Gap
          </h4>
        </div>
        <div className="text-xs font-bold px-3 py-1 rounded-full bg-white border border-blue-200 text-[#000066]">
          Proyeksi Kecocokan: {projectedMatch}%
          {delta > 0 && <span className="text-emerald-600 ml-1">(+{delta}%)</span>}
        </div>
      </div>
      <p className="text-xs text-slate-600 mb-3">
        Klik skill di bawah untuk menyimulasikan peningkatan kecocokan jika Anda menguasainya:
      </p>
      <div className="flex flex-wrap gap-2">
        {skillGap.map((skill, idx) => {
          const isPicked = simulatedSkills.includes(skill);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleSkill(skill)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all flex items-center gap-1.5 capitalize ${
                isPicked
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-sm"
                  : "bg-white text-red-600 border-red-200 hover:border-blue-400"
              }`}
            >
              {isPicked && <FiCheck size={12} />}
              {skill}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default WhatIfSkillSimulator;

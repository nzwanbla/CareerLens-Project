import React from "react";
import { FiCheckCircle } from "react-icons/fi";

const RoadmapChecklistBar = ({ completedCount, totalCount }) => {
  if (!totalCount) return null;
  const pct = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="mb-8 p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm max-w-5xl">
      <div className="flex items-center justify-between gap-4 mb-2">
        <span className="text-xs font-bold text-[#000066] uppercase tracking-wider flex items-center gap-2">
          <FiCheckCircle className="text-emerald-600" size={15} />
          Progres Belajar Anda
        </span>
        <span className="text-xs font-bold text-slate-600">
          {completedCount} / {totalCount} selesai ({pct}%)
        </span>
      </div>
      <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
        <div
          className="h-full bg-emerald-500 rounded-full transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};

export default RoadmapChecklistBar;

import React, { useState } from "react";
import {
  FiArrowLeft,
  FiExternalLink,
  FiMap,
  FiBriefcase,
  FiMenu,
  FiX
} from "react-icons/fi";
import { BiMoney } from "react-icons/bi";
import IconUang from "../../../assets/iconUang.png";
import ResultFooter from "../../components/ResultFooter.jsx";
import ResultHeader from "../../components/ResultHeader";
import EmailReportModal from "../../components/EmailReportModal";
import RoleCompareModal from "../../components/RoleCompareModal";
import ResultActionBar from "../../components/ResultActionBar";
import RoadmapChecklistBar from "../../components/RoadmapChecklistBar";
import { useRoadmapProgress } from "../../hooks/useRoadmapProgress";

const MinatResult = ({ resultData, reqData, savedToAccount = false, onBack, onRetake, onReset }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false); 
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const dataInti = resultData?.data?.data || resultData?.data || resultData;
  const recommendations = dataInti?.recommendations;
  const activeRole = recommendations?.[activeIndex] || null;
  const { completedItems, toggleCourse } = useRoadmapProgress(activeRole);

  if (!resultData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center text-slate-500 font-medium">
          Memuat hasil analisis dari AI...
        </div>
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <div className="text-center text-red-500 font-medium">
          Gagal memuat struktur rekomendasi dari server.
        </div>
        <button
          onClick={onRetake}
          className="px-6 py-2 bg-[#000066] text-white rounded-lg"
        >
          Kembali & Coba Lagi
        </button>
      </div>
    );
  }

  const totalCourses = activeRole?.roadmap?.learning_path?.length || 0;

  const groupedRoadmap =
    activeRole?.roadmap?.learning_path?.reduce((acc, course) => {
      if (!acc[course.step]) acc[course.step] = [];
      acc[course.step].push(course);
      return acc;
    }, {}) || {};

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 flex flex-col relative overflow-x-hidden">
      <ResultHeader onBack={onBack} />

      <main className="grow flex flex-col md:flex-row w-full items-stretch relative">
        
        {isMobileMenuOpen && (
          <div 
            className="fixed inset-0 bg-black/40 z-40 md:hidden backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}

        <aside 
          className={`
            fixed md:relative inset-y-0 left-0 z-50 w-[85%] sm:w-[320px] lg:w-85 
            bg-white md:bg-transparent shadow-2xl md:shadow-none
            transform transition-transform duration-300 ease-in-out
            ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
            shrink-0 flex flex-col pt-8 pb-8 pl-6 md:pl-8 pr-6 border-r border-slate-200/60 overflow-y-auto
          `}
        >
          <div className="flex items-center justify-between mb-5 pl-1">
            <h3 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase">
              Hasil Rekomendasi
            </h3>
            <button 
              className="md:hidden p-2 text-slate-400 hover:text-red-500 rounded-lg bg-slate-50"
              onClick={() => setIsMobileMenuOpen(false)}
            >
              <FiX size={20} />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {recommendations.map((rec, idx) => {
              const isActive = activeIndex === idx;
              return (
                <button
                  key={rec.role_id || idx}
                  onClick={() => {
                    setActiveIndex(idx);
                    setIsMobileMenuOpen(false);
                  }}
                  className={`p-4 rounded-xl transition-all duration-300 text-left w-full ${
                    isActive
                      ? "border-2 border-[#000066] bg-[#F8FAFE] shadow-sm"
                      : "border border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`font-bold text-[15px] block ${isActive ? "text-[#000066]" : "text-slate-700"}`}
                  >
                    {rec.role_name}
                  </span>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="w-full flex-1 flex flex-col">
          <div className="pt-8 pb-4 pl-6 md:pl-12 pr-6 md:pr-8">
            
            <div className="md:hidden mb-6">
              <button
                onClick={() => setIsMobileMenuOpen(true)}
                className="inline-flex items-center gap-2 p-2 bg-white border border-slate-200 rounded-lg shadow-sm text-[#000066] hover:bg-slate-50 transition-colors"
              >
                <FiMenu size={24} />
              </button>
            </div>

            <h1 className="text-4xl md:text-[2.75rem] font-bold text-[#000066] mb-5 tracking-tight">
              {activeRole.role_name}
            </h1>
            <p className="text-slate-500 text-base md:text-lg leading-relaxed max-w-4xl mb-8">
              {activeRole.description}
            </p>

            <div className="mb-8">
              <h3 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-4">
                Keahlian Relevan
              </h3>
              <div className="flex flex-wrap gap-2">
                {activeRole.skill_relevant?.map((skill, i) => (
                  <span
                    key={i}
                    className="px-4 py-2 bg-[#F7F9FB] text-[#464651] text-[13px] font-semibold rounded-full border border-slate-100 capitalize"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="inline-flex mb-8">
              <div className="flex items-center gap-5 p-4 rounded-2xl bg-[#F7F9FB] border border-slate-100">
                <div className="w-12 h-12 flex items-center justify-center shrink-0">
                  <img
                    src={IconUang}
                    alt="Ikon Uang"
                    className="w-8 h-8 object-contain"
                  />
                </div>
                <div className="pr-4">
                  <p className="text-[10px] font-bold text-[#464651] tracking-widest uppercase mb-0.5">
                    Gaji Estimasi
                  </p>
                  <p className="text-xl font-medium text-[#191C1E]">
                    {activeRole.salary_range || "Menyesuaikan"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-[#F7F9FB] flex-1 w-full pt-14 pb-12 pl-6 md:pl-12 pr-6 md:pr-8">
            <div className="mb-14">
              <div className="flex items-center gap-3 mb-6">
                <FiMap className="text-[#000066]" size={30} />
                <h2 className="text-3xl font-bold text-[#000066]">
                  Peta Jalan Belajar
                </h2>
              </div>

              <RoadmapChecklistBar completedCount={completedItems.length} totalCount={totalCourses} />

              <div className="relative border-l-2 border-slate-200 ml-4 md:ml-5 space-y-12 pb-4">
                {Object.keys(groupedRoadmap).map((stepNum) => (
                  <div key={stepNum} className="relative pl-8 md:pl-12">
                    <div className="absolute -left-4.25 md:-left-5.25 top-0 w-8 h-8 md:w-10 md:h-10 rounded-full bg-[#000066] text-white flex items-center justify-center font-bold text-sm md:text-base ring-4 ring-[#F7F9FB]">
                      {stepNum}
                    </div>

                    <h3 className="text-xl font-bold text-[#000066] mb-5 pt-1">
                      Step {stepNum}
                    </h3>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 max-w-5xl">
                      {groupedRoadmap[stepNum].map((course, idx) => {
                        const titleParts = course.nama_skill?.split(" - ") || [];
                        const hasCategory = titleParts.length > 1;
                        const categoryName = hasCategory ? titleParts[0] : null;
                        const courseName = hasCategory ? titleParts.slice(1).join(" - ") : course.nama_skill;

                        return (
                        <div
                          key={idx}
                          className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col hover:shadow-md transition-shadow"
                        >
                          <div className="flex flex-wrap md:flex-nowrap justify-between items-start mb-3 gap-2">
                            <div className="flex flex-col gap-1.5">
                              {categoryName && (
                                <span className="text-[#3b82f6] text-[11px] font-bold uppercase tracking-wider">
                                  {categoryName}
                                </span>
                              )}
                              <h4 className="font-bold text-[#000066] text-lg leading-tight">
                                {courseName}
                              </h4>
                            </div>
                            <span className="shrink-0 bg-slate-100 text-[#464651] text-[10px] font-bold px-2 py-1 rounded uppercase tracking-wider mt-1 md:mt-0">
                              {course.platform}
                            </span>
                          </div>
                          <p className="text-slate-500 text-sm mb-6 grow">
                            {course.tipe}
                          </p>
                          <div className="flex items-center justify-between gap-3 mt-auto pt-2">
                            <a
                              href={course.link_course}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-2 text-sm font-bold text-[#000066] hover:text-blue-600 transition-colors"
                            >
                              Lihat Kursus <FiExternalLink size={16} />
                            </a>
                            <button
                              type="button"
                              onClick={() => toggleCourse(stepNum, course)}
                              className={`px-3 py-1 rounded-full text-xs font-bold border transition-all ${
                                completedItems.includes(`${stepNum}:${course.nama_skill}`)
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                                  : "bg-slate-50 text-slate-500 border-slate-200 hover:border-[#000066]"
                              }`}
                            >
                              {completedItems.includes(`${stepNum}:${course.nama_skill}`) ? "✓ Selesai" : "Tandai Selesai"}
                            </button>
                          </div>
                        </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center gap-3 mb-8">
                <FiBriefcase className="text-[#000066]" size={28} />
                <h2 className="text-3xl font-bold text-[#000066]">
                  Proyek Rekomendasi
                </h2>
              </div>

              <div className="flex flex-col gap-6 max-w-5xl">
                {activeRole.roadmap?.dummy_projects?.map((proj, idx) => {
                  const instructionsList =
                    proj.instructions?.split(";").filter(Boolean) || [];
                  const toolsList =
                    proj.tools_used?.split(";").filter(Boolean) || [];

                  return (
                    <div
                      key={idx}
                      className="bg-white rounded-2xl p-8 border border-slate-100 shadow-sm"
                    >
                      <h3 className="text-2xl font-bold text-[#000066] mb-3">
                        {proj.judul}
                      </h3>
                      <p className="text-slate-500 mb-8 max-w-3xl leading-relaxed">
                        {proj.brief_case}
                      </p>

                      <div className="mb-8">
                        <h4 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-4">
                          Instruksi:
                        </h4>
                        <ul className="list-disc pl-5 space-y-2 text-slate-600 text-[15px]">
                          {instructionsList.map((inst, i) => (
                            <li key={i}>{inst.trim()}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <h4 className="text-[11px] font-bold text-slate-400 tracking-wider uppercase mb-4">
                          Tools:
                        </h4>
                        <div className="flex flex-wrap gap-2">
                          {toolsList.map((tool, i) => (
                            <span
                              key={i}
                              className="px-4 py-1.5 bg-[#F7F9FB] text-[#464651] text-[13px] font-semibold rounded-full border border-slate-100"
                            >
                              {tool.trim()}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* BOTTOM ACTION BAR */}
      <ResultActionBar
        pdfType="minat-karir"
        sourceMethod="interest"
        activeRole={activeRole}
        savedToAccount={savedToAccount}
        reqData={reqData}
        resultData={resultData}
        onReset={onReset}
        onRetake={onRetake}
        onOpenEmail={() => setIsEmailModalOpen(true)}
        onOpenCompare={() => setIsCompareModalOpen(true)}
        canCompare={(recommendations?.length || 0) >= 2}
      />

      <ResultFooter />

      <RoleCompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        recommendations={recommendations}
      />

      <EmailReportModal
        isOpen={isEmailModalOpen}
        onClose={() => setIsEmailModalOpen(false)}
        endpoint="/pdf/minat-karir"
        buildRequestBody={({ email, confirmEmail, consent, userId }) => ({
          email,
          confirmEmail,
          consent,
          reqData,
          resData: resultData,
          userId
        })}
      />

    </div>
  );
};

export default MinatResult;
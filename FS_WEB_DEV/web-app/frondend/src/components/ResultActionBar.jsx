import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiDownload,
  FiMail,
  FiColumns,
  FiRotateCcw,
  FiLoader,
  FiBookmark,
  FiCheckCircle,
  FiUserPlus,
  FiLogIn
} from "react-icons/fi";
import { downloadPdfReport } from "../utils/session";
import { useAuth } from "../contexts/AuthContext";
import { savedCareersApi, historyApi } from "../utils/api";

const ResultActionBar = ({
  pdfType,
  sourceMethod,
  reqData,
  resultData,
  activeRole,
  savedToAccount = false,
  onReset,
  onRetake,
  onOpenEmail,
  onOpenCompare,
  canCompare = false
}) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");
  const [savedRoleIds, setSavedRoleIds] = useState(new Set());
  const [isSavingCareer, setIsSavingCareer] = useState(false);
  const [careerFeedback, setCareerFeedback] = useState("");
  const [manualHistorySaved, setManualHistorySaved] = useState(savedToAccount);
  const [isSavingHistory, setIsSavingHistory] = useState(false);

  useEffect(() => {
    setManualHistorySaved(savedToAccount);
  }, [savedToAccount]);

  useEffect(() => {
    if (!isAuthenticated) {
      setSavedRoleIds(new Set());
      return;
    }
    let cancelled = false;
    savedCareersApi
      .list()
      .then((res) => {
        if (!cancelled) {
          const ids = new Set((res?.data || []).map((item) => item.role_id));
          setSavedRoleIds(ids);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated]);

  const handleDirectDownload = async () => {
    setDownloadError("");
    setIsDownloading(true);
    try {
      await downloadPdfReport({ type: pdfType, reqData, resData: resultData });
    } catch (err) {
      setDownloadError(err.message || "Gagal mengunduh PDF.");
    } finally {
      setIsDownloading(false);
    }
  };

  const activeRoleId = activeRole?.role_id;
  const isCareerSaved = activeRoleId ? savedRoleIds.has(activeRoleId) : false;

  const handleToggleSaveCareer = async () => {
    if (!isAuthenticated) {
      navigate("/register");
      return;
    }
    if (!activeRoleId) return;

    setCareerFeedback("");
    setIsSavingCareer(true);
    try {
      if (isCareerSaved) {
        await savedCareersApi.remove(activeRoleId);
        setSavedRoleIds((prev) => {
          const next = new Set(prev);
          next.delete(activeRoleId);
          return next;
        });
        setCareerFeedback("Dihapus dari karier favorit.");
      } else {
        await savedCareersApi.save({
          role_id: activeRoleId,
          source_method: sourceMethod || undefined,
          match_pct: typeof activeRole?.match_pct === "number" ? activeRole.match_pct : null
        });
        setSavedRoleIds((prev) => new Set(prev).add(activeRoleId));
        setCareerFeedback("Karier disimpan ke daftar favorit!");
      }
    } catch (err) {
      setCareerFeedback(err.message || "Gagal memperbarui karier tersimpan.");
    } finally {
      setIsSavingCareer(false);
    }
  };

  const handleManualSaveHistory = async () => {
    if (!isAuthenticated || !sourceMethod || !resultData) return;
    setIsSavingHistory(true);
    try {
      const unwrapped = resultData?.data?.data || resultData?.data || resultData;
      await historyApi.save({
        method: sourceMethod,
        test_payload: reqData?.payload || reqData || {},
        result_payload: unwrapped
      });
      setManualHistorySaved(true);
    } catch (err) {
      setDownloadError(err.message || "Gagal menyimpan riwayat.");
    } finally {
      setIsSavingHistory(false);
    }
  };

  return (
    <div className="w-full z-20 shrink-0">
      {/* Guest Invitation Banner vs Saved Status Banner */}
      {!isAuthenticated ? (
        <div className="w-full bg-blue-50 border-t border-blue-200 py-4 px-4 md:px-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="text-center md:text-left">
              <p className="text-sm font-bold text-[#000066]">
                Anda menggunakan Mode Tamu (Guest)
              </p>
              <p className="text-xs text-slate-600 mt-0.5">
                Hasil analisis ini tidak tersimpan otomatis di akun. Buat akun atau masuk untuk menyimpan riwayat analisis, karier favorit, dan progres belajar Anda.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => navigate("/login")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-[#000066] text-[#000066] hover:bg-blue-100 text-xs font-bold transition-colors"
              >
                <FiLogIn size={14} /> Masuk
              </button>
              <button
                type="button"
                onClick={() => navigate("/register")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#000066] hover:bg-[#00004d] text-white text-xs font-bold transition-colors shadow-sm"
              >
                <FiUserPlus size={14} /> Daftar untuk Simpan Hasil
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="w-full bg-emerald-50 border-t border-emerald-200 py-3 px-4 md:px-12">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
              <FiCheckCircle size={15} className="text-emerald-600" />
              {manualHistorySaved
                ? "Hasil analisis ini tersimpan di Riwayat Akun Anda."
                : "Anda sedang masuk. Simpan hasil analisis ini ke Riwayat Akun Anda."}
            </span>
            <div className="flex items-center gap-2">
              {!manualHistorySaved && sourceMethod && (
                <button
                  type="button"
                  onClick={handleManualSaveHistory}
                  disabled={isSavingHistory}
                  className="px-3 py-1 rounded-lg bg-[#000066] text-white font-bold hover:bg-[#00004d]"
                >
                  {isSavingHistory ? "Menyimpan..." : "Simpan ke Riwayat"}
                </button>
              )}
              <button
                type="button"
                onClick={() => navigate("/account/history")}
                className="font-bold text-emerald-800 underline hover:text-emerald-950"
              >
                Buka Riwayat Analisis →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Action Bar */}
      <div className="w-full bg-[#000066] text-white py-5 px-4 md:px-12">
        <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-4">
          <div className="text-center lg:text-left">
            <h2 className="text-lg md:text-xl font-bold mb-1">Hasil Analisis</h2>
            <p className="text-blue-200 text-xs md:text-sm">
              Unduh PDF langsung, kirim ke email, simpan karier favorit, atau bandingkan rekomendasi role.
            </p>
            {downloadError && (
              <p className="text-red-300 text-xs mt-1">{downloadError}</p>
            )}
            {careerFeedback && (
              <p className="text-emerald-300 text-xs mt-1">{careerFeedback}</p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-center lg:justify-end gap-2.5 w-full lg:w-auto">
            {onReset && (
              <button
                type="button"
                onClick={onReset}
                className="px-4 py-2.5 border border-red-300/60 text-red-100 hover:bg-red-500/20 rounded-xl font-bold transition-all duration-300 text-xs md:text-sm whitespace-nowrap flex items-center gap-1.5"
              >
                <FiRotateCcw size={14} /> Reset Data
              </button>
            )}

            {activeRoleId && (
              <button
                type="button"
                onClick={handleToggleSaveCareer}
                disabled={isSavingCareer}
                className={`px-4 py-2.5 rounded-xl font-bold transition-all duration-300 text-xs md:text-sm whitespace-nowrap flex items-center gap-1.5 border ${
                  isCareerSaved
                    ? "bg-amber-400 text-[#030b26] border-amber-300 hover:bg-amber-300"
                    : "border-amber-300/70 text-amber-100 hover:bg-white/10"
                }`}
              >
                <FiBookmark size={14} />
                {isAuthenticated
                  ? isCareerSaved
                    ? "Karier Tersimpan ✓"
                    : "Simpan Karier"
                  : "Daftar & Simpan Karier"}
              </button>
            )}

            {canCompare && onOpenCompare && (
              <button
                type="button"
                onClick={onOpenCompare}
                className="px-4 py-2.5 border border-blue-300/70 text-blue-50 hover:bg-white/10 rounded-xl font-bold transition-all duration-300 text-xs md:text-sm whitespace-nowrap flex items-center gap-1.5"
              >
                <FiColumns size={14} /> Bandingkan Role
              </button>
            )}

            <button
              type="button"
              onClick={onRetake}
              className="px-5 py-2.5 border border-blue-400 hover:bg-[#00004d] hover:border-[#00004d] rounded-xl font-bold transition-all duration-300 text-xs md:text-sm whitespace-nowrap"
            >
              Tes Ulang
            </button>

            <button
              type="button"
              onClick={handleDirectDownload}
              disabled={isDownloading}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl font-bold transition-all duration-300 shadow-md text-xs md:text-sm whitespace-nowrap flex items-center gap-1.5 disabled:opacity-60"
            >
              {isDownloading ? <FiLoader className="animate-spin" size={14} /> : <FiDownload size={14} />}
              {isDownloading ? "Menyiapkan..." : "Unduh PDF"}
            </button>

            <button
              type="button"
              onClick={onOpenEmail}
              className="px-5 py-2.5 bg-white text-[#000066] hover:bg-slate-100 rounded-xl font-bold transition-all duration-300 shadow-md text-xs md:text-sm whitespace-nowrap flex items-center gap-1.5"
            >
              <FiMail size={14} /> Kirim Email
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResultActionBar;

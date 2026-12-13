import React, { useState, useEffect } from "react";
import { FiX, FiCheckCircle, FiAlertCircle, FiShield, FiLoader } from "react-icons/fi";
import { isValidEmail, sanitizeTextInput } from "../utils/session";

const EmailReportModal = ({ isOpen, onClose, endpoint, buildRequestBody }) => {
  const [emailInput, setEmailInput] = useState("");
  const [confirmEmailInput, setConfirmEmailInput] = useState("");
  const [hasConsent, setHasConsent] = useState(false);
  const [isSendingPdf, setIsSendingPdf] = useState(false);
  const [statusMessage, setStatusMessage] = useState(null); // { type: 'success' | 'error', text: string }

  useEffect(() => {
    if (!isOpen) {
      setStatusMessage(null);
      setIsSendingPdf(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleClose = () => {
    if (isSendingPdf) return;
    setStatusMessage(null);
    onClose();
  };

  const handleConfirmEmail = async (e) => {
    e.preventDefault();
    setStatusMessage(null);

    const email = sanitizeTextInput(emailInput, 254).toLowerCase();
    const confirmEmail = sanitizeTextInput(confirmEmailInput, 254).toLowerCase();

    if (!isValidEmail(email)) {
      setStatusMessage({
        type: "error",
        text: "Harap masukkan alamat email yang valid (contoh: nama@domain.com)."
      });
      return;
    }

    if (email !== confirmEmail) {
      setStatusMessage({
        type: "error",
        text: "Konfirmasi alamat email tidak cocok. Pastikan kedua kolom email sama."
      });
      return;
    }

    if (!hasConsent) {
      setStatusMessage({
        type: "error",
        text: "Harap centang persetujuan sebelum mengirim laporan ke email Anda."
      });
      return;
    }

    setIsSendingPdf(true);
    try {
      const userId = localStorage.getItem("careerlens_user_id");
      const payload = buildRequestBody({ email, confirmEmail, consent: true, userId });

      const response = await fetch(`${import.meta.env.VITE_API_URL}${endpoint}`, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const jsonResponse = await response.json().catch(() => ({}));

      if (response.ok && jsonResponse.status === "success") {
        setStatusMessage({
          type: "success",
          text: `Laporan PDF berhasil dikirim ke ${email}. Periksa kotak masuk atau folder Spam/Promosi Anda.`
        });
        setEmailInput("");
        setConfirmEmailInput("");
        setHasConsent(false);
      } else {
        setStatusMessage({
          type: "error",
          text: jsonResponse.message || "Gagal mengirim email laporan. Silakan coba lagi."
        });
      }
    } catch {
      setStatusMessage({
        type: "error",
        text: "Terjadi kesalahan koneksi saat menghubungi server untuk pengiriman PDF."
      });
    } finally {
      setIsSendingPdf(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-md p-6 md:p-8 relative shadow-2xl max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={handleClose}
          disabled={isSendingPdf}
          aria-label="Tutup modal"
          className="absolute top-6 right-6 text-slate-400 hover:text-slate-700 transition-colors disabled:opacity-50"
        >
          <FiX size={24} />
        </button>

        <h3 className="text-[22px] font-bold text-[#000066] mb-2 pr-8">
          Kirim Laporan Analisis (PDF)
        </h3>
        <p className="text-slate-500 text-sm leading-relaxed mb-5">
          Masukkan dan konfirmasi alamat email Anda untuk menerima salinan laporan analisis karir dalam format PDF.
        </p>

        {statusMessage && (
          <div
            role="alert"
            className={`mb-5 p-3.5 rounded-xl border text-xs md:text-sm flex items-start gap-2.5 ${
              statusMessage.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-700"
            }`}
          >
            {statusMessage.type === "success" ? (
              <FiCheckCircle className="shrink-0 mt-0.5 text-emerald-600" size={16} />
            ) : (
              <FiAlertCircle className="shrink-0 mt-0.5 text-red-600" size={16} />
            )}
            <span>{statusMessage.text}</span>
          </div>
        )}

        <form onSubmit={handleConfirmEmail} noValidate>
          <div className="mb-4">
            <label className="block text-[11px] font-bold text-slate-500 tracking-wider uppercase mb-1.5">
              Alamat Email
            </label>
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="contoh@email.com"
              maxLength={254}
              disabled={isSendingPdf}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066] transition-all text-sm disabled:bg-slate-50"
            />
          </div>

          <div className="mb-4">
            <label className="block text-[11px] font-bold text-slate-500 tracking-wider uppercase mb-1.5">
              Konfirmasi Alamat Email
            </label>
            <input
              type="email"
              value={confirmEmailInput}
              onChange={(e) => setConfirmEmailInput(e.target.value)}
              placeholder="Ulangi alamat email Anda"
              maxLength={254}
              disabled={isSendingPdf}
              required
              className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#000066]/20 focus:border-[#000066] transition-all text-sm disabled:bg-slate-50"
            />
          </div>

          <div className="mb-4 p-3 rounded-xl bg-slate-50 border border-slate-200/80 text-xs text-slate-600 flex items-start gap-2">
            <FiShield className="shrink-0 mt-0.5 text-[#000066]" size={14} />
            <span>
              <strong>Privasi:</strong> Email hanya digunakan untuk mengirim laporan PDF ini dan tidak dibagikan ke pihak ketiga. File PDF sementara otomatis dihapus setelah pengiriman selesai.
            </span>
          </div>

          <label className="flex items-start gap-2.5 mb-6 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasConsent}
              onChange={(e) => setHasConsent(e.target.checked)}
              disabled={isSendingPdf}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#000066] focus:ring-[#000066]"
            />
            <span className="text-xs text-slate-600 leading-relaxed">
              Saya menyetujui pengiriman laporan hasil analisis CareerLens ke alamat email di atas.
            </span>
          </label>

          <div className="flex flex-col gap-2.5">
            <button
              type="submit"
              disabled={isSendingPdf || !hasConsent}
              className="w-full py-3.5 bg-[#000066] text-white font-bold rounded-xl hover:bg-[#00004d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isSendingPdf && <FiLoader className="animate-spin" size={16} />}
              {isSendingPdf ? "Mengirim Laporan..." : "Kirim Laporan PDF"}
            </button>
            <button
              type="button"
              onClick={handleClose}
              disabled={isSendingPdf}
              className="w-full py-3 bg-white border border-slate-200 text-slate-600 font-bold rounded-xl hover:bg-slate-50 transition-colors disabled:opacity-50"
            >
              Tutup
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmailReportModal;

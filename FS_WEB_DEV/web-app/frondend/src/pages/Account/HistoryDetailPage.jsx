import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiArrowLeft, FiDownload, FiLoader, FiAlertCircle } from 'react-icons/fi';
import { historyApi } from '../../utils/api';
import SkillResult from '../AnalisisSkill/SkillResult';
import MinatResult from '../MinatKarir/MinatResult';
import TesBakatResult from '../TesBakat/TesBakatResult';

const HistoryDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    document.title = 'CareerLens - Detail Riwayat Analisis';
    let cancelled = false;

    historyApi
      .detail(id)
      .then((res) => {
        if (!cancelled) {
          setDetail(res?.data || null);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Gagal memuat detail riwayat.');
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await historyApi.downloadPdf(id);
    } catch (err) {
      alert(err.message || 'Gagal mengunduh PDF.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center font-sans">
        <div className="text-center">
          <FiLoader className="animate-spin text-[#000066] mx-auto mb-3" size={32} />
          <p className="text-sm text-slate-500">Memuat detail hasil analisis...</p>
        </div>
      </div>
    );
  }

  if (error || !detail) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4">
          <FiAlertCircle className="text-red-500 mx-auto" size={36} />
          <h1 className="text-xl font-bold text-[#030b26]">Tidak Dapat Membuka Riwayat</h1>
          <p className="text-sm text-slate-500">{error || 'Riwayat tidak ditemukan.'}</p>
          <button
            type="button"
            onClick={() => navigate('/account/history')}
            className="px-6 py-2.5 bg-[#000066] text-white font-bold rounded-xl text-sm"
          >
            Kembali ke Riwayat
          </button>
        </div>
      </div>
    );
  }

  const formattedDate = detail.created_at
    ? new Date(detail.created_at).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      })
    : '';

  const banner = (
    <div className="bg-[#030b26] text-white px-6 md:px-12 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/account/history')}
          className="inline-flex items-center gap-1.5 font-bold text-blue-200 hover:text-white"
        >
          <FiArrowLeft size={15} /> Kembali ke Riwayat
        </button>
        <span className="text-slate-400 hidden sm:inline">|</span>
        <span className="text-slate-300 hidden sm:inline">Arsip Analisis: {formattedDate}</span>
      </div>
      <button
        type="button"
        onClick={handleDownloadPdf}
        disabled={downloading}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold disabled:opacity-60"
      >
        {downloading ? <FiLoader className="animate-spin" size={13} /> : <FiDownload size={13} />}
        Unduh PDF Riwayat
      </button>
    </div>
  );

  const goHistory = () => navigate('/account/history');

  if (detail.method === 'skill') {
    const skills = detail.test_payload?.skills || detail.test_payload?.selected_skills || [];
    return (
      <>
        {banner}
        <SkillResult
          resultData={detail.result_payload}
          inputtedSkills={skills}
          onBack={goHistory}
          onRetake={() => navigate('/analisis-skill')}
          savedToAccount={true}
        />
      </>
    );
  }

  if (detail.method === 'interest') {
    const interestId = detail.test_payload?.interest_id || detail.test_payload?.field_id || '';
    return (
      <>
        {banner}
        <MinatResult
          resultData={detail.result_payload}
          reqData={{ method: 'interest', payload: { interest_id: interestId } }}
          onBack={goHistory}
          onRetake={() => navigate('/minat-karir')}
          savedToAccount={true}
        />
      </>
    );
  }

  const scores = detail.test_payload?.riasec_scores || detail.test_payload?.scores || detail.test_payload || {};
  return (
    <>
      {banner}
      <TesBakatResult
        resultData={detail.result_payload}
        payloadScores={scores}
        onBack={goHistory}
        onRetake={() => navigate('/tes-bakat')}
        savedToAccount={true}
      />
    </>
  );
};

export default HistoryDetailPage;

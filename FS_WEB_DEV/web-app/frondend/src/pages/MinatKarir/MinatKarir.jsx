// src/pages/MinatKarir/MinatKarir.jsx
import React, { useState, useEffect } from 'react';
import MinatSelection from './MinatSelection';
import MinatResult from './MinatResult';
import { useAuth } from '../../contexts/AuthContext';
import { getOrCreateUserId, resetAnalysisSession, saveGuestSessionResult } from '../../utils/session';

const MinatKarir = () => {
  const { isAuthenticated } = useAuth();
  const [view, setView] = useState('selection');
  const [resultData, setResultData] = useState(null);
  const [reqData, setReqData] = useState(null);
  const [savedToAccount, setSavedToAccount] = useState(false);

  useEffect(() => {
    document.title = 'CareerLens - Minat karir';
  }, []);

  const handleSelectIndustry = async (industryId) => {
    setView('result');
    setSavedToAccount(false);

    try {
      const currentUserId = getOrCreateUserId();
      const reqPayload = {
        user_id: currentUserId,
        method: 'interest',
        payload: { interest_id: industryId }
      };
      setReqData(reqPayload);

      const response = await fetch(`${import.meta.env.VITE_API_URL}/recommendations`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(reqPayload)
      });

      const jsonResponse = await response.json();

      if (jsonResponse.status === 'success') {
        setResultData(jsonResponse.data);
        setSavedToAccount(Boolean(jsonResponse.saved_to_account));
        if (!isAuthenticated) {
          saveGuestSessionResult('interest', jsonResponse.data);
        }
      } else {
        alert('Gagal menganalisis: ' + jsonResponse.message);
        setView('selection');
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      alert('Terjadi kesalahan koneksi ke server.');
      setView('selection');
    }
  };

  const handleBackOrRetake = () => {
    setView('selection');
    setResultData(null);
    setReqData(null);
    setSavedToAccount(false);
  };

  const handleResetSession = () => {
    resetAnalysisSession();
    handleBackOrRetake();
  };

  return (
    <div className="min-h-screen bg-[#e2e8f0] font-sans flex flex-col">
      {view === 'selection' ? (
        <MinatSelection onSelect={handleSelectIndustry} />
      ) : (
        <MinatResult
          resultData={resultData}
          reqData={reqData}
          savedToAccount={savedToAccount}
          onBack={handleBackOrRetake}
          onRetake={handleBackOrRetake}
          onReset={!isAuthenticated ? handleResetSession : undefined}
        />
      )}
    </div>
  );
};

export default MinatKarir;
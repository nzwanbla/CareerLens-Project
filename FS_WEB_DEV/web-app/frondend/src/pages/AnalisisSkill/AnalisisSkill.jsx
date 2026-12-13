import React, { useState, useEffect } from 'react';
import SkillSelection from './SkillSelection';
import SkillResult from './SkillResult';
import { useAuth } from '../../contexts/AuthContext';
import { getOrCreateUserId, resetAnalysisSession, saveGuestSessionResult } from '../../utils/session';

const AnalisisSkill = () => {
  const { isAuthenticated } = useAuth();

  useEffect(() => {
    document.title = 'CareerLens - Analisis Skill';
  }, []);

  const [view, setView] = useState('selection');
  const [resultData, setResultData] = useState(null);
  const [savedToAccount, setSavedToAccount] = useState(false);

  // State untuk menyimpan skill yang diketik user
  const [inputtedSkills, setInputtedSkills] = useState([]);

  const handleAnalyzeSkill = async (skillsArray) => {
    setInputtedSkills(skillsArray);
    setView('result');
    setSavedToAccount(false);

    try {
      const currentUserId = getOrCreateUserId();

      const response = await fetch(`${import.meta.env.VITE_API_URL}/recommendations`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: currentUserId,
          method: 'skill',
          payload: { skills: skillsArray }
        })
      });

      const jsonResponse = await response.json();

      if (jsonResponse.status === 'success') {
        setResultData(jsonResponse.data);
        setSavedToAccount(Boolean(jsonResponse.saved_to_account));
        if (!isAuthenticated) {
          saveGuestSessionResult('skill', jsonResponse.data);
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
    setInputtedSkills([]);
    setSavedToAccount(false);
  };

  const handleResetSession = () => {
    resetAnalysisSession();
    handleBackOrRetake();
  };

  return (
    <div className="min-h-screen bg-[#e2e8f0] font-sans flex flex-col">
      {view === 'selection' ? (
        <SkillSelection onAnalyze={handleAnalyzeSkill} />
      ) : (
        <SkillResult
          resultData={resultData}
          inputtedSkills={inputtedSkills}
          savedToAccount={savedToAccount}
          onBack={handleBackOrRetake}
          onRetake={handleBackOrRetake}
          onReset={!isAuthenticated ? handleResetSession : undefined}
        />
      )}
    </div>
  );
};

export default AnalisisSkill;
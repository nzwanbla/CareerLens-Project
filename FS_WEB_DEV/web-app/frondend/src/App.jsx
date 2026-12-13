import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import LandingPage from './pages/LandingPage/LandingPage.jsx';
import MetodeAnalisis from './pages/MetodeAnalisis/MetodeAnalisis.jsx';
import MinatKarir from './pages/MinatKarir/MinatKarir.jsx';
import AnalisisSkill from './pages/AnalisisSkill/AnalisisSkill.jsx';
import TesBakat from './pages/TesBakat/TesBakat.jsx';
import ProfilKarir from './pages/ProfilKarir/ProfilKarir.jsx';

import LoginPage from './pages/Auth/LoginPage.jsx';
import RegisterPage from './pages/Auth/RegisterPage.jsx';
import ForgotPasswordPage from './pages/Auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/Auth/ResetPasswordPage.jsx';
import VerifyEmailPage from './pages/Auth/VerifyEmailPage.jsx';

import AccountPage from './pages/Account/AccountPage.jsx';
import HistoryPage from './pages/Account/HistoryPage.jsx';
import HistoryDetailPage from './pages/Account/HistoryDetailPage.jsx';
import SavedCareersPage from './pages/Account/SavedCareersPage.jsx';
import ProgressPage from './pages/Account/ProgressPage.jsx';

import RequireAuth from './components/RequireAuth.jsx';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />

        {/* jalur setelah user tekan tombol "mulai analisis" */}
        <Route path="/metode" element={<MetodeAnalisis />} />

        {/* jalur buat minat karir */}
        <Route path="/minat-karir" element={<MinatKarir />} />

        {/* jalur buat analisis skill */}
        <Route path="/analisis-skill" element={<AnalisisSkill />} />

        {/* jalur buat tes minat */}
        <Route path="/tes-bakat" element={<TesBakat />} />

        {/* ringkasan profil karir terpadu */}
        <Route path="/profil-karir" element={<ProfilKarir />} />

        {/* autentikasi pengguna */}
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* fitur akun terautentikasi */}
        <Route
          path="/account"
          element={
            <RequireAuth>
              <AccountPage />
            </RequireAuth>
          }
        />
        <Route
          path="/account/history"
          element={
            <RequireAuth>
              <HistoryPage />
            </RequireAuth>
          }
        />
        <Route
          path="/account/history/:id"
          element={
            <RequireAuth>
              <HistoryDetailPage />
            </RequireAuth>
          }
        />
        <Route
          path="/account/saved-careers"
          element={
            <RequireAuth>
              <SavedCareersPage />
            </RequireAuth>
          }
        />
        <Route
          path="/account/progress"
          element={
            <RequireAuth>
              <ProgressPage />
            </RequireAuth>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;

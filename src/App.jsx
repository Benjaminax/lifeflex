import { BrowserRouter, Routes, Route } from 'react-router-dom';
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CommitmentsPage from './pages/CommitmentsPage.jsx';
import ProtectionPage from './pages/ProtectionPage.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/commitments" element={<CommitmentsPage />} />
        <Route path="/protection" element={<ProtectionPage />} />
      </Routes>
    </BrowserRouter>
  );
}

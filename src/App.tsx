import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { LandingPage } from './pages/LandingPage';
import { SeniorSpace } from './pages/SeniorSpace';
import { SocialWorkerSpace } from './pages/SocialWorkerSpace';
import { CareStaffSpace } from './pages/CareStaffSpace';
import { FamilySpace } from './pages/FamilySpace';
import { ManagementSpace } from './pages/ManagementSpace';

export const App: React.FC = () => {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/space/senior" element={<SeniorSpace />} />
          <Route path="/space/social-worker" element={<SocialWorkerSpace />} />
          <Route path="/space/care-staff" element={<CareStaffSpace />} />
          <Route path="/space/family" element={<FamilySpace />} />
          <Route path="/space/management" element={<ManagementSpace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
};

export default App;

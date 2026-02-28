

import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';

// Layout Components
import { Header } from './components/layout/Header';
import { StudentSidebar } from './components/layout/StudentSidebar';
import { ProfessionalSidebar } from './components/layout/ProfessionalSidebar';
import { PublicSidebar } from './components/layout/PublicSidebar';

// Page Components
import { RoleSelectionPage } from './components/pages/RoleSelectionPage';
import { GeneralLoginPage } from './components/pages/GeneralLoginPage';
import { AdminLoginPage } from './components/pages/AdminLoginPage';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { MeetTheTeam } from './components/pages/MeetTheTeam';


// New Dashboard Components
import { StudentDashboard } from './components/dashboards/StudentDashboard';
import { ProfessionalDashboard } from './components/dashboards/ProfessionalDashboard';
import { PublicDashboard } from './components/dashboards/PublicDashboard';


// Feature Components
import { Dentforge } from './components/features/Dentforge';
import { Dentomedia } from './components/features/Dentomedia';
// FIX: Corrected import path casing to be consistent.
import { DentaHunt } from './components/features/DentaHunt';
import { Dentafeed } from './components/features/Dentafeed';
import { Dentaround } from './components/features/Dentaround';
import { Dentradar } from './components/features/Dentradar';
import { DentSync } from './components/features/DentSync';
import { DentStats } from './components/features/DentStats';
import { AiScanner } from './components/features/AiScanner';
import { DentalSearchEngine } from './components/features/DentalSearchEngine';
import { DentPrepHub } from './components/features/DentPrepHub';
import { DentaScribe } from './components/features/DentaScribe';
import { Settings } from './components/features/Settings';
import { DentaMart } from './components/features/DentaMart';
import { DentaLabConnect } from './components/features/DentaLabConnect';
// FIX: Corrected import path casing to be consistent.
import { DentaVersity } from './components/features/DentaVersity';
import { DentaVault } from './components/features/DentaVault';
import { DentalDiary } from './components/features/DentalDiary';
import { SymptomChecker } from './components/features/SymptomChecker';
import { MythBusters } from './components/features/MythBusters';
import { ProcedurePedia } from './components/features/ProcedurePedia';
import { InsuranceDecoder } from './components/features/InsuranceDecoder';
import { OralScreen } from './components/features/OralScreen';
import { TraumaCareCompanion } from './components/features/TraumaCareCompanion';
import { CartProvider } from './contexts/CartContext';
import { NotificationProvider } from './contexts/NotificationContext';
import { DentaAI } from './components/features/DentaAI';
import { PatientCompanion } from './components/features/PatientCompanion';
import { TeleDentAI } from './components/features/TeleDentAI';
import { DentaSim } from './components/features/DentaSim';
import { CdeAi } from './components/features/CdeAi';
import { DentaJourney } from './components/features/DentaJourney';
import { CommandPalette } from './components/common/CommandPalette';
import { DentaSlides } from './components/features/DentaSlides';
import { ThemeProvider } from './contexts/ThemeContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { DentaGuard } from './components/features/DentaGuard';
import { PharmaDex } from './components/features/PharmaDex';
import { FlashcardGenerator } from './components/features/FlashcardGenerator';
import { DentaDose } from './components/features/DentaDose';
import { RadixAI } from './components/features/RadixAI';

interface AppLayoutProps {
  SidebarComponent: React.FC<any>;
  children: React.ReactNode;
  rolePrefix: string;
}

const AppLayout: React.FC<AppLayoutProps> = ({ SidebarComponent, children, rolePrefix }) => {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const [isSidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isDentaAiOpen, setIsDentaAiOpen] = useState(false);
  const [isCommandPaletteOpen, setCommandPaletteOpen] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === 'k') {
        event.preventDefault();
        setCommandPaletteOpen(isOpen => !isOpen);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const getTitle = () => {
    const pathTitleMap: { [key: string]: string } = {
      '/dashboard': 'Dashboard',
      '/dentforge': 'DentForge - Dental Gen AI',
      '/dentomedia': 'DentoMedia - Social Hub',
      '/dentafeed': 'DentaFeed - News Briefs',
      '/dentahunt': 'DentaHunt - Job Recruitment',
      '/dentaround': 'DentAround - Events & CDE',
      '/dentradar': 'DentRadar',
      '/dentamart': 'DentaMart - E-Commerce',
      '/dentsync': 'DentSync - Practice Management',
      '/dentalab-connect': 'DentaLab Connect',
      '/dentstats': 'DentStats - Performance Analytics',
      '/dentaversity': 'Denta-versity - AI Learning Hub',
      '/dentavault': 'DentaVault - The Dental Study Hub',
      '/dentascribe': 'DentaScribe - AI Manuscript Writer',
      '/dentaslides': 'DentaSlides - AI Presentation Maker',
      '/flashcard-generator': 'AI Flashcard Generator',
      '/dentasim': 'DentaSim - AI Case Simulator',
      '/cde-ai': 'CDE-AI Planner',
      '/dentajourney': 'My Dental Wellness Journey',
      '/dental-diary': 'Clinical Diary - Personal Case Log',
      '/dentaguard': 'DentaGuard - Emergency Protocols',
      '/pharmadex': 'PharmaDex - Drug & Dosage AI',
      '/dentadose': 'DentaDose - AI Dosage Calculator',
      '/radix-ai': 'Radix AI - Radiograph Analyzer',
      '/ai-scanner': 'AI Scanner - Patient Tool',
      '/symptom-checker': 'AI Symptom Checker',
      '/myth-busters': 'Dental Myth Busters',
      '/procedure-pedia': 'ProcedurePedia - AI Explainer',
      '/insurance-decoder': 'Insurance Decoder',
      '/oralscreen': 'OralScreen AI',
      '/trauma-care': 'Trauma Care Companion',
      '/patient-companion': 'Patient Companion',
      '/search-engine': 'Dental Search Engine',
      '/prep-hub': 'Dent Prep Hub - Question Bank',
      '/settings': 'Settings',
      '/teledent-ai': 'Tele-Dent AI',
      '/': 'Dashboard'
    };
    
    const pathWithoutRole = location.pathname.replace(rolePrefix, '');
    const matchingKey = Object.keys(pathTitleMap)
        .sort((a, b) => b.length - a.length)
        .find(key => key !== '/' && pathWithoutRole.startsWith(key));

    return pathTitleMap[matchingKey || '/'] || 'DentAssist';
  };

  const toggleSidebar = () => {
    if (window.innerWidth < 768) {
      setSidebarOpen(!isSidebarOpen);
    } else {
      setSidebarCollapsed(!isSidebarCollapsed);
    }
  };

  const handleAiNavigate = (path: string) => {
    navigate(`${rolePrefix}${path}`);
  };
  
  return (
    <>
      <div className="flex h-screen bg-background-dark text-text-primary-dark font-sans">
        <SidebarComponent 
          isOpen={isSidebarOpen} 
          isCollapsed={isSidebarCollapsed} 
          setSidebarOpen={setSidebarOpen} 
        />
        <div className={`flex-1 flex flex-col overflow-hidden transition-all duration-300 ${isSidebarCollapsed ? 'md:ml-20' : 'md:ml-64'}`}>
          <Header 
              title={getTitle()}
              onMenuClick={toggleSidebar} 
              isSidebarCollapsed={isSidebarCollapsed}
              onDentaAiClick={() => setIsDentaAiOpen(true)}
              onCommandPaletteClick={() => setCommandPaletteOpen(true)}
              rolePrefix={rolePrefix}
          />
          <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background-dark">
             <div key={location.pathname} className="animate-slide-in-up p-6 sm:p-8 lg:p-10">
                {children}
            </div>
          </main>
        </div>
      </div>
      <DentaAI isOpen={isDentaAiOpen} onClose={() => setIsDentaAiOpen(false)} onNavigate={handleAiNavigate} />
      <CommandPalette 
        isOpen={isCommandPaletteOpen} 
        onClose={() => setCommandPaletteOpen(false)}
        rolePrefix={rolePrefix}
      />
    </>
  );
};

const StudentRoutes: React.FC = () => (
  <AppLayout SidebarComponent={StudentSidebar} rolePrefix="/student">
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<StudentDashboard />} />
      {/* Primary Features */}
      <Route path="dentforge" element={<Dentforge />} />
      <Route path="dentomedia" element={<Dentomedia />} />
      <Route path="dentafeed" element={<Dentafeed />} />
      <Route path="dentahunt" element={<DentaHunt />} />
      <Route path="dentaround" element={<Dentaround />} />
      <Route path="dentradar" element={<Dentradar />} />
      <Route path="dentamart" element={<DentaMart />} />
      
      {/* Student Tools */}
      <Route path="dentaversity" element={<DentaVersity />} />
      <Route path="dentavault" element={<DentaVault />} />
      <Route path="dentascribe" element={<DentaScribe />} />
      <Route path="dentaslides" element={<DentaSlides />} />
      <Route path="flashcard-generator" element={<FlashcardGenerator />} />
      <Route path="prep-hub" element={<DentPrepHub />} />
      <Route path="search-engine" element={<DentalSearchEngine />} />
      <Route path="dentasim" element={<DentaSim />} />
      <Route path="dentaguard" element={<DentaGuard />} />
      <Route path="pharmadex" element={<PharmaDex />} />
      
      <Route path="settings" element={<Settings />} />
    </Routes>
  </AppLayout>
);

const ProfessionalRoutes: React.FC = () => (
  <AppLayout SidebarComponent={ProfessionalSidebar} rolePrefix="/professional">
    <Routes>
        <Route path="/" element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<ProfessionalDashboard />} />
        <Route path="dentforge" element={<Dentforge />} />
        <Route path="dentomedia" element={<Dentomedia />} />
        <Route path="dentafeed" element={<Dentafeed />} />
        <Route path="dentahunt" element={<DentaHunt />} />
        <Route path="dentaround" element={<Dentaround />} />
        <Route path="dentradar" element={<Dentradar />} />
        <Route path="dentamart" element={<DentaMart />} />
        <Route path="dentsync/*" element={<DentSync />} />
        <Route path="dentalab-connect" element={<DentaLabConnect />} />
        <Route path="dentstats" element={<DentStats />} />
        <Route path="dental-diary" element={<DentalDiary />} />
        <Route path="dentaguard" element={<DentaGuard />} />
        <Route path="pharmadex" element={<PharmaDex />} />
        <Route path="dentadose" element={<DentaDose />} />
        <Route path="radix-ai" element={<RadixAI />} />
        <Route path="teledent-ai" element={<TeleDentAI />} />
        <Route path="cde-ai" element={<CdeAi />} />
        <Route path="settings" element={<Settings />} />
    </Routes>
  </AppLayout>
);

const PublicRoutes: React.FC = () => (
  <AppLayout SidebarComponent={PublicSidebar} rolePrefix="/public">
    <Routes>
      <Route path="/" element={<Navigate to="dashboard" replace />} />
      <Route path="dashboard" element={<PublicDashboard />} />
      <Route path="patient-companion" element={<PatientCompanion />} />
      <Route path="symptom-checker" element={<SymptomChecker />} />
      <Route path="ai-scanner" element={<AiScanner />} />
      <Route path="oralscreen" element={<OralScreen />} />
      <Route path="procedure-pedia" element={<ProcedurePedia />} />
      <Route path="myth-busters" element={<MythBusters />} />
      <Route path="insurance-decoder" element={<InsuranceDecoder />} />
      <Route path="trauma-care" element={<TraumaCareCompanion />} />
      <Route path="dentajourney" element={<DentaJourney />} />
      <Route path="dentradar" element={<Dentradar />} />
      <Route path="settings" element={<Settings />} />
    </Routes>
  </AppLayout>
);


const App: React.FC = () => {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <NotificationProvider>
          <CartProvider>
            <HashRouter>
              <Routes>
                <Route path="/" element={<RoleSelectionPage />} />
                <Route path="/login/:role" element={<GeneralLoginPage />} />
                <Route path="/admin-login" element={<AdminLoginPage />} />
                <Route path="/meet-the-team" element={<MeetTheTeam />} />
                <Route path="/student/*" element={<StudentRoutes />} />
                <Route path="/professional/*" element={<ProfessionalRoutes />} />
                <Route path="/public/*" element={<PublicRoutes />} />
                <Route path="/admin/*" element={<AdminDashboard />} />
                <Route path="/app/*" element={<Navigate to="/" replace />} />
              </Routes>
            </HashRouter>
          </CartProvider>
        </NotificationProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
};

export default App;
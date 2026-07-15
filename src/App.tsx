import React from 'react';
import { SecurityProvider, useSecurity } from './context/SecurityContext';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import SocAssistant from './components/SocAssistant';
import ReplayModal from './components/ReplayModal';
import AIExplainModal from './components/AIExplainModal';
import Dashboard from './pages/Dashboard';
import ThreatExplorer from './pages/ThreatExplorer';
import AttackTimeline from './pages/AttackTimeline';
import DigitalTwin from './pages/DigitalTwin';
import AIInvestigator from './pages/AIInvestigator';
import ThreatMapPage from './pages/ThreatMapPage';
import QuantumReadiness from './pages/QuantumReadiness';
import IncidentReports from './pages/IncidentReports';
import Settings from './pages/Settings';
import UploadPage from './pages/UploadPage';
import ExecutiveView from './pages/ExecutiveView';

// Inner component to access context
const AppContent: React.FC = () => {
  const { activePage } = useSecurity();

  const renderActivePage = () => {
    switch (activePage) {
      case 'dashboard':
        return <Dashboard />;
      case 'threat-explorer':
        return <ThreatExplorer />;
      case 'attack-timeline':
        return <AttackTimeline />;
      case 'digital-twin':
        return <DigitalTwin />;
      case 'ai-investigator':
        return <AIInvestigator />;
      case 'threat-map':
        return <ThreatMapPage />;
      case 'quantum-readiness':
        return <QuantumReadiness />;
      case 'incident-reports':
        return <IncidentReports />;
      case 'settings':
        return <Settings />;
      case 'upload-logs':
        return <UploadPage />;
      case 'executive-view':
        return <ExecutiveView />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-soc-bg text-soc-text font-sans flex antialiased">
      {/* Side Navigation panel */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 pl-64 flex flex-col min-h-screen">
        
        {/* Top controls navbar */}
        <Navbar />

        {/* Scrollable Dashboard Panel */}
        <main className="flex-1 mt-16 p-8 overflow-y-auto">
          {renderActivePage()}
        </main>
      </div>

      {/* Wow Features Overlay Modules */}
      <ReplayModal />
      <SocAssistant />
      <AIExplainModal />
    </div>
  );
};

export function App() {
  return (
    <SecurityProvider>
      <AppContent />
    </SecurityProvider>
  );
}

export default App;

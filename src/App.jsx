import React, { useState } from 'react';
import { ContactProvider, useContacts } from './context/ContactContext';
import LandingPage from './components/LandingPage';
import ApiKeySetup from './components/ApiKeySetup';
import TabNavigation from './components/TabNavigation';
import CSVUploadTab from './components/CSVUploadTab';
import CleanBotTab from './components/CleanBotTab';
import StandardizeBotTab from './components/StandardizeBotTab';
import AuditAgentTab from './components/AuditAgentTab';
import SummaryTab from './components/SummaryTab';
import { Upload, Sparkles, Wand2, BarChart3, CheckCircle2, Users } from 'lucide-react';

const tabs = [
  { id: 'upload', label: 'CSV Upload', icon: Upload },
  { id: 'clean', label: 'Clean Bot', icon: Sparkles },
  { id: 'standardize', label: 'Standardize Bot', icon: Wand2 },
  { id: 'audit', label: 'Audit Agent', icon: BarChart3 },
  { id: 'summary', label: 'Summary', icon: CheckCircle2 },
];

function AppContent() {
  const { isApiKeyValid, originalContacts, isLoading } = useContacts();
  const [activeTab, setActiveTab] = useState('upload');
  const [showLanding, setShowLanding] = useState(true);

  // Show landing page first
  if (showLanding) {
    return <LandingPage onGetStarted={() => setShowLanding(false)} />;
  }

  // Then show API key setup if not connected
  if (!isApiKeyValid) {
    return <ApiKeySetup onBack={() => setShowLanding(true)} />;
  }

  const renderTabContent = () => {
    switch (activeTab) {
      case 'upload':
        return <CSVUploadTab />;
      case 'clean':
        return <CleanBotTab />;
      case 'standardize':
        return <StandardizeBotTab />;
      case 'audit':
        return <AuditAgentTab />;
      case 'summary':
        return <SummaryTab />;
      default:
        return <CSVUploadTab />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-orange-50/30">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b border-slate-200/60 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-hubspot-orange to-hubspot-coral flex items-center justify-center shadow-lg shadow-hubspot-orange/20">
                <Users className="w-5 h-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-display font-bold text-hubspot-dark">HubSpot Contact Manager</h1>
                <p className="text-sm text-slate-500">Clean, standardize, and manage your contacts</p>
              </div>
            </div>
            
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 rounded-xl">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
                <span className="text-sm font-medium text-emerald-700">Connected</span>
              </div>
              <div className="px-4 py-2 bg-slate-100 rounded-xl">
                <span className="text-sm font-medium text-slate-600">
                  {originalContacts.length} contacts
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <TabNavigation tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="animate-fade-in">
          {renderTabContent()}
        </div>
      </main>

      {/* Loading Overlay */}
      {isLoading && (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm flex items-center justify-center z-[100]">
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-hubspot-orange/20 border-t-hubspot-orange rounded-full animate-spin"></div>
            <p className="text-slate-600 font-medium">Processing...</p>
          </div>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ContactProvider>
      <AppContent />
    </ContactProvider>
  );
}

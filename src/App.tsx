import { useState, useEffect } from 'react';
import { PRManager } from './components/PRManager';
import { PRDetail } from './components/PRDetail';
import { CheckIn } from './components/CheckIn';
import { DistanceConverter } from './components/DistanceConverter';
import { Settings } from './components/Settings';
import { Dumbbell, Award, Bike, ClipboardCheck, Settings as SettingsIcon, Plus } from 'lucide-react';

interface PR {
  id: string;
  name: string;
  weight: number;
  unit: 'kg' | 'lbs';
  date: string;
}

type Screen = 'prs' | 'checkin' | 'distance' | 'settings' | 'pr-detail';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('prs');
  const [selectedPR, setSelectedPR] = useState<PR | null>(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [prs, setPrs] = useState<PR[]>([]);

  // Load PRs from localStorage
  useEffect(() => {
    const savedPRs = localStorage.getItem('crossfit-prs');
    if (savedPRs) {
      setPrs(JSON.parse(savedPRs));
    }
  }, [currentScreen]); // Reload when screen changes

  const handleSelectPR = (pr: PR) => {
    setSelectedPR(pr);
    setCurrentScreen('pr-detail');
  };

  const handleUpdatePR = (updatedPR: PR) => {
    const updatedPRs = prs.map(pr => pr.id === updatedPR.id ? updatedPR : pr);
    setPrs(updatedPRs);
    localStorage.setItem('crossfit-prs', JSON.stringify(updatedPRs));
    setSelectedPR(updatedPR);
  };

  const handleBackToPRs = () => {
    setCurrentScreen('prs');
    setSelectedPR(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 pb-24">
      <div className="container max-w-5xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <Dumbbell className="w-10 h-10 text-orange-500" />
            <h1 className="text-white">CrossFit PR Tracker</h1>
          </div>
          <p className="text-slate-400">
            Gerencie seus Personal Records e acompanhe seus treinos
          </p>
        </div>

        {/* Main Content */}
        <div className="w-full">
          {currentScreen === 'prs' && (
            <PRManager 
              onOpenAddDialog={() => setIsAddDialogOpen(true)} 
              onSelectPR={handleSelectPR}
              isDialogOpen={isAddDialogOpen} 
              setIsDialogOpen={setIsAddDialogOpen} 
            />
          )}
          {currentScreen === 'pr-detail' && selectedPR && (
            <PRDetail 
              pr={selectedPR} 
              onBack={handleBackToPRs}
              onUpdate={handleUpdatePR}
            />
          )}
          {currentScreen === 'checkin' && <CheckIn />}
          {currentScreen === 'distance' && <DistanceConverter />}
          {currentScreen === 'settings' && <Settings />}
        </div>
      </div>

      {/* Fixed Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-700/50 shadow-2xl z-50">
        <div className="container max-w-5xl mx-auto px-2">
          <div className="flex items-center justify-between h-20">
            {/* PRs Tab */}
            <button
              onClick={() => setCurrentScreen('prs')}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                currentScreen === 'prs' || currentScreen === 'pr-detail'
                  ? 'text-orange-500' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Award className="w-6 h-6" />
              <span className="text-xs">PRs</span>
            </button>

            {/* Check-in Tab */}
            <button
              onClick={() => setCurrentScreen('checkin')}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                currentScreen === 'checkin' 
                  ? 'text-orange-500' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ClipboardCheck className="w-6 h-6" />
              <span className="text-xs">Check-in</span>
            </button>

            {/* Center Add Button - integrated */}
            <button
              onClick={() => setIsAddDialogOpen(true)}
              className="flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all"
            >
              <div className="w-14 h-14 rounded-full bg-gradient-to-br from-orange-500 to-orange-600 shadow-lg shadow-orange-500/30 flex items-center justify-center hover:shadow-xl hover:shadow-orange-500/40 transition-all hover:scale-105 active:scale-95">
                <Plus className="w-7 h-7 text-white" strokeWidth={3} />
              </div>
            </button>

            {/* Distance Tab */}
            <button
              onClick={() => setCurrentScreen('distance')}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                currentScreen === 'distance' 
                  ? 'text-orange-500' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Bike className="w-6 h-6" />
              <span className="text-xs">Conversão</span>
            </button>

            {/* Settings Tab */}
            <button
              onClick={() => setCurrentScreen('settings')}
              className={`flex flex-col items-center gap-1 px-3 py-2 rounded-lg transition-all ${
                currentScreen === 'settings' 
                  ? 'text-orange-500' 
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <SettingsIcon className="w-6 h-6" />
              <span className="text-xs">Config</span>
            </button>
          </div>
        </div>
      </nav>
    </div>
  );
}

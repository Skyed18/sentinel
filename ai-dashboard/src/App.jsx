import React, { useState } from 'react';
import Hero from './components/Hero';
import LaunchBar from './components/LaunchBar';
import HelixDashboard from './components/HelixDashboard';
import ParticleBackground from './components/ParticleBackground';
import Architecture3DView from './components/Architecture3DView';
import { usePipeline } from './hooks/usePipeline';

function App() {
  const {
    pipelineState,
    startHealing,
    resetPipeline,
    requestPause,
    requestRollback,
    requestApprove,
    modalOpen,
    modalAction,
    setModalOpen,
    confirmModalAction,
  } = usePipeline();

  // 'home' | 'architecture'
  const [currentView, setCurrentView] = useState('home');

  const handleViewArchitecture = () => {
    setCurrentView('architecture');
  };

  if (pipelineState.pipelineId || pipelineState.isActive) {
    return (
      <HelixDashboard
        state={pipelineState}
        onHome={resetPipeline}
        onRequestPause={requestPause}
        onRequestRollback={requestRollback}
        onApproveCandidate={requestApprove}
        modalOpen={modalOpen}
        modalAction={modalAction}
        onCloseModal={() => setModalOpen(false)}
        onConfirmModal={confirmModalAction}
      />
    );
  }

  return (
    <div className="relative min-h-screen bg-[#050508] text-cyber-text font-body selection:bg-cyber-green selection:text-black">
      {/* Global Background Layer */}
      {currentView === 'home' && (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
          <ParticleBackground />
        </div>
      )}

      {/* Persistent Top Bar */}
      <LaunchBar onStart={startHealing} />

      {/* View Router */}
      {currentView === 'home' && (
        <div className="relative z-10 max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 flex flex-col gap-12 pt-8 pb-32">
          <Hero onViewArchitecture={handleViewArchitecture} />
        </div>
      )}

      {currentView === 'architecture' && (
        <div className="fixed inset-0 z-50 w-full h-screen bg-black">
          <Architecture3DView onBack={() => setCurrentView('home')} />
        </div>
      )}
    </div>
  );
}

export default App;

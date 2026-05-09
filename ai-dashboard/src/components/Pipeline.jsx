import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Pause, RotateCcw } from 'lucide-react';

const stages = ['Detect', 'Correlate', 'Route', 'Patch', 'Validate', 'Deploy', 'Monitor'];

const Pipeline = ({ state, onPause, onRollback }) => {
  const { activeStageIndex, isPaused, isRolledBack, isActive, deploy } = state;
  const isDone = !isActive && !isRolledBack && deploy.healed;

  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    if (!isActive || isPaused || isRolledBack) return;
    const interval = setInterval(() => setElapsed(e => e + 1), 1000);
    return () => clearInterval(interval);
  }, [isActive, isPaused, isRolledBack, activeStageIndex]);

  useEffect(() => {
    // Reset elapsed on stage change
    setElapsed(0);
  }, [activeStageIndex]);

  return (
    <div className="bg-[#111827] rounded-xl border border-cyber-border p-6 shadow-lg shadow-black/40 relative overflow-hidden">
      {isDone && (
        <div className="absolute inset-0 pointer-events-none z-0 flex justify-center items-center opacity-30">
          <div className="w-full h-full bg-[url('https://cdn.jsdelivr.net/gh/tsparticles/tsparticles/demo/images/confetti.png')] animate-pulse bg-repeat"></div>
        </div>
      )}
      
      <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
        <div>
          <h2 className="text-xl font-bold flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyber-green animate-pulse"></span>
            Pipeline Visualizer
          </h2>
        </div>
        <div className="flex gap-2">
          <button onClick={onPause} disabled={!isActive || isPaused} className="px-3 py-1.5 rounded bg-[#111827] border border-cyber-muted text-cyber-muted hover:border-cyber-amber hover:text-cyber-amber disabled:opacity-30 text-sm flex items-center gap-2 transition-colors">
            <Pause size={14} /> Pause
          </button>
          <button onClick={onRollback} disabled={!isActive || isRolledBack} className="px-3 py-1.5 rounded bg-[#111827] border border-cyber-muted text-cyber-muted hover:border-cyber-red hover:text-cyber-red disabled:opacity-30 text-sm flex items-center gap-2 transition-colors">
            <RotateCcw size={14} /> Force Rollback
          </button>
        </div>
      </div>

      <div className="relative z-10 flex justify-between items-center w-full">
        <div className="absolute left-0 right-0 h-0.5 bg-cyber-border top-4 -z-10"></div>
        <div className="absolute left-0 h-0.5 bg-cyber-green top-4 -z-10 transition-all duration-700" style={{ width: `${(Math.max(0, activeStageIndex) / (stages.length - 1)) * 100}%` }}></div>

        {stages.map((stage, i) => {
          const isPassed = i < activeStageIndex || isDone;
          const isRunning = i === activeStageIndex && isActive && !isPaused && !isRolledBack;
          const isFailed = i === activeStageIndex && isRolledBack; // Simplify fail logic
          
          let pillClass = "bg-gray-800 text-gray-400 border border-gray-700"; // Pending
          if (isPassed) pillClass = "bg-cyber-green text-black border-cyber-green shadow-[0_0_10px_rgba(0,255,136,0.4)]";
          if (isRunning) pillClass = "bg-[#111827] text-cyber-cyan border border-cyber-cyan shadow-[0_0_15px_rgba(0,229,255,0.6)] animate-pulse";
          if (isFailed) pillClass = "bg-cyber-red text-white border-cyber-red shadow-[0_0_15px_rgba(239,68,68,0.6)]";
          if (isPaused && i === activeStageIndex) pillClass = "bg-[#111827] text-cyber-amber border border-cyber-amber";
          
          // Flash amber if rollback triggered on Deploy node
          if (isRolledBack && stage === 'Deploy') {
            pillClass = "bg-cyber-amber text-black border-cyber-amber animate-bounce shadow-[0_0_20px_rgba(245,158,11,0.8)]";
          }

          return (
            <div key={stage} className="flex flex-col items-center gap-2">
              <motion.div 
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all duration-500 ${pillClass}`}
                layout
              >
                {stage}
              </motion.div>
              {isRunning && (
                <span className="text-[10px] font-mono text-cyber-cyan">{elapsed}s</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Pipeline;

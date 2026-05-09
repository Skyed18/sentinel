import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';

const GateValidator = ({ gates, reward }) => {
  const allPass = gates.every(g => g.status === 'pass');
  const anyFail = gates.some(g => g.status === 'fail');
  const retryCount = anyFail ? 3 : 0;

  let panelBorder = 'border-cyber-border';
  if (allPass) panelBorder = 'border-cyber-green shadow-[0_0_15px_rgba(0,255,136,0.2)]';
  if (anyFail) panelBorder = 'border-[#EF4444] shadow-[0_0_15px_rgba(239,68,68,0.2)]';

  return (
    <div className={`bg-[#111827] rounded-xl border ${panelBorder} shadow-lg shadow-black/40 p-6 flex flex-col transition-all duration-500`}>
      <div className="flex justify-between items-center mb-6 border-b border-cyber-border pb-3">
        <h3 className="font-bold flex items-center gap-2">
          <ShieldCheck className="text-cyber-green" size={20} />
          5-Gate Validator
        </h3>
        <div className="flex items-center gap-4">
          <div className="font-mono text-xs">
            <span className="text-cyber-muted mr-2">RL Reward:</span>
            <span className="text-cyber-cyan font-bold text-lg">+{reward.toFixed(1)}</span>
          </div>
          {anyFail && (
            <span className="px-2 py-0.5 rounded bg-[#EF4444]/20 text-[#EF4444] text-xs font-bold border border-[#EF4444]/50">
              Retry: {retryCount}/3
            </span>
          )}
        </div>
      </div>

      {anyFail && retryCount >= 3 && (
        <div className="mb-4 p-3 bg-[#EF4444]/10 border border-[#EF4444] rounded text-[#EF4444] text-sm flex items-center gap-2">
          <AlertCircle size={16} />
          <span>Escalating to slow path — human review required</span>
        </div>
      )}

      <div className="flex flex-col gap-3">
        {gates.map((g, i) => {
          const isPass = g.status === 'pass';
          const isFail = g.status === 'fail';
          const isRunning = g.status === 'running';

          let chipClass = 'bg-gray-800 text-gray-400 border-gray-700';
          if (isPass) chipClass = 'bg-[#00ff88]/20 text-[#00ff88] border-[#00ff88]/50';
          if (isFail) chipClass = 'bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/50';
          if (isRunning) chipClass = 'bg-[#00e5ff]/20 text-[#00e5ff] border-[#00e5ff]/50 animate-pulse';

          return (
            <div key={g.id} className="flex items-center gap-4 p-3 rounded-lg bg-[#0A0E1A] border border-cyber-border">
              <div className="w-6 h-6 rounded bg-black flex items-center justify-center font-mono text-xs text-cyber-muted border border-cyber-border shrink-0">
                {i + 1}
              </div>
              <div className="w-32 font-bold text-sm text-white shrink-0">{g.name}</div>
              <div className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase border tracking-wider w-20 text-center shrink-0 ${chipClass}`}>
                {g.status}
              </div>
              <div className="text-xs text-gray-400 truncate">{g.desc}</div>
              <div className="ml-auto">
                {isPass ? <CheckCircle2 size={16} className="text-[#00ff88]" /> : 
                 isFail ? <AlertTriangle size={16} className="text-[#EF4444]" /> : 
                 <div className="w-4 h-4 rounded-full border-2 border-gray-600 border-t-cyber-cyan animate-spin"></div>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default GateValidator;

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, CheckCircle2, AlertTriangle, Lock, Copy } from 'lucide-react';

const DeployStatus = ({ state }) => {
  const { deploy } = state;

  return (
    <div className="bg-[#111827] rounded-xl border border-cyber-border shadow-lg shadow-black/40 p-6 flex flex-col">
      <div className="flex items-center gap-2 mb-6 border-b border-cyber-border pb-3">
        <Zap className="text-cyber-amber" size={20} />
        <h3 className="font-bold">Deploy Status & Rollback History</h3>
      </div>
      
      {/* 3 Metric Cards */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        <div className="bg-[#0A0E1A] border border-cyber-border rounded-lg p-3 text-center flex flex-col items-center">
          <div className="text-xs text-cyber-muted font-mono mb-1 uppercase">Healed</div>
          {deploy.healed ? (
            <span className="px-3 py-1 bg-[#00ff88]/20 text-[#00ff88] rounded-full text-xs font-bold border border-[#00ff88]/50">TRUE</span>
          ) : (
            <span className="px-3 py-1 bg-[#EF4444]/20 text-[#EF4444] rounded-full text-xs font-bold border border-[#EF4444]/50">FALSE</span>
          )}
        </div>
        <div className="bg-[#0A0E1A] border border-cyber-border rounded-lg p-3 text-center flex flex-col items-center">
          <div className="text-xs text-cyber-muted font-mono mb-1 uppercase">Deployed</div>
          {deploy.deployed ? (
            <span className="px-3 py-1 bg-[#00ff88]/20 text-[#00ff88] rounded-full text-xs font-bold border border-[#00ff88]/50">TRUE</span>
          ) : (
            <span className="px-3 py-1 bg-gray-800 text-gray-400 rounded-full text-xs font-bold border border-gray-600">FALSE</span>
          )}
        </div>
        <div className="bg-[#0A0E1A] border border-cyber-border rounded-lg p-3 text-center flex flex-col items-center">
          <div className="text-xs text-cyber-muted font-mono mb-1 uppercase">RL Reward</div>
          <span className="text-[#00e5ff] font-bold text-lg">{deploy.reward.toFixed(2)}</span>
        </div>
      </div>

      {/* Vertical Timeline */}
      <div className="relative pl-4 border-l border-cyber-border/50 space-y-6">
        <AnimatePresence>
          {deploy.events.length === 0 && (
            <div className="text-cyber-muted text-sm italic py-4">Awaiting deployment events...</div>
          )}
          {deploy.events.map((e, i) => {
            let Icon = CheckCircle2;
            let iconColor = 'text-[#00ff88] bg-[#00ff88]/10';
            let rowGlow = '';

            if (e.type === 'RollbackTriggered') {
              Icon = AlertTriangle;
              iconColor = 'text-[#F59E0B] bg-[#F59E0B]/10';
              rowGlow = 'bg-[#F59E0B]/10 border-[#F59E0B]/30';
            } else if (e.type === 'FreezeCritical') {
              Icon = Lock;
              iconColor = 'text-[#EF4444] bg-[#EF4444]/10';
              rowGlow = 'bg-[#EF4444]/10 border-[#EF4444]/30';
            }

            return (
              <motion.div 
                key={i}
                initial={{ opacity: 0, x: -20, backgroundColor: 'rgba(245, 158, 11, 0.5)' }}
                animate={{ opacity: 1, x: 0, backgroundColor: 'transparent' }}
                className={`relative p-3 rounded-lg border border-transparent transition-colors ${rowGlow}`}
              >
                <div className={`absolute -left-[27px] p-1 rounded-full border border-cyber-border bg-[#0A0E1A] ${iconColor}`}>
                  <Icon size={14} />
                </div>
                
                <div className="flex flex-wrap justify-between items-start gap-4 mb-1">
                  <div className="font-bold text-sm text-white">{e.type}</div>
                  <div className="text-xs font-mono text-cyber-muted">{e.time}</div>
                </div>
                
                <p className="text-sm text-gray-400 mb-2">{e.desc}</p>
                
                <div className="flex flex-wrap gap-3 font-mono text-xs">
                  <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded border border-cyber-border cursor-pointer hover:border-cyber-cyan group">
                    <span className="text-cyber-muted">Tx:</span>
                    <span className="text-cyber-cyan">{e.txHash}</span>
                    <Copy size={12} className="text-cyber-muted group-hover:text-cyber-cyan" />
                  </div>
                  <div className="flex items-center gap-1 bg-black/50 px-2 py-1 rounded border border-cyber-border">
                    <span className="text-cyber-muted">Block:</span>
                    <span className="text-white">{e.block}</span>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default DeployStatus;

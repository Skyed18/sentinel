import React, { useState } from 'react';
import { Database, RefreshCw } from 'lucide-react';

const KBHealth = ({ health }) => {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastUpdate, setLastUpdate] = useState(new Date().toLocaleTimeString());

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
      setLastUpdate(new Date().toLocaleTimeString());
    }, 800);
  };

  return (
    <div className="bg-[#111827] rounded-xl border border-cyber-border shadow-lg shadow-black/40 flex flex-col p-6">
      <div className="flex items-center justify-between mb-6 border-b border-cyber-border pb-3">
        <div className="flex items-center gap-2">
          <Database className="text-[#00e5ff]" size={20} />
          <h3 className="font-bold text-lg">KB Health</h3>
        </div>
        <button 
          onClick={handleRefresh} 
          disabled={isRefreshing}
          className="p-1.5 rounded hover:bg-black/50 text-cyber-muted hover:text-[#00e5ff] transition-colors"
        >
          <RefreshCw size={16} className={isRefreshing ? 'animate-spin text-[#00e5ff]' : ''} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4 flex-1">
        
        {/* Proven Patches */}
        <div className="bg-[#0A0E1A] border border-[#00ff88]/30 rounded-lg p-4 flex flex-col justify-between">
          <div className="text-xs font-mono text-[#00ff88] uppercase mb-2">Proven Patches</div>
          <div className="text-3xl font-bold text-white mb-2">{health.proven}</div>
          {/* Sparkline mock */}
          <div className="w-full h-4 flex items-end gap-0.5">
            {[4,6,3,7,9,12,15,10,18,22].map((v, i) => (
              <div key={i} className="flex-1 bg-[#00ff88]/50 rounded-t-sm" style={{ height: `${v * 4}%` }}></div>
            ))}
          </div>
        </div>

        {/* Rejected Patches */}
        <div className="bg-[#0A0E1A] border border-[#EF4444]/30 rounded-lg p-4 flex flex-col justify-between">
          <div className="text-xs font-mono text-[#EF4444] uppercase mb-2">Rejected</div>
          <div className={`text-3xl font-bold text-white ${health.rejected > 100 ? 'animate-pulse text-[#EF4444]' : ''}`}>
            {health.rejected}
          </div>
        </div>

        {/* Vuln Patterns */}
        <div className="bg-[#0A0E1A] border border-[#A855F7]/30 rounded-lg p-4 flex flex-col justify-between">
          <div className="text-xs font-mono text-[#A855F7] uppercase mb-2">Vuln Patterns</div>
          <div className="text-3xl font-bold text-white">{health.patterns}</div>
        </div>

        {/* Conflict Entries */}
        <div className="bg-[#0A0E1A] border border-[#F59E0B]/30 rounded-lg p-4 flex flex-col justify-between">
          <div className="text-xs font-mono text-[#F59E0B] uppercase mb-2">Conflicts</div>
          <div className="text-3xl font-bold text-white">{health.conflict}</div>
        </div>

        {/* Stale Entries */}
        <div className="bg-[#0A0E1A] border border-gray-600 rounded-lg p-4 flex flex-col justify-between">
          <div className="text-xs font-mono text-gray-400 uppercase mb-2">Stale Entries</div>
          <div className="text-3xl font-bold text-white">{health.stale}</div>
        </div>

        {/* Avg TTL */}
        <div className="bg-[#0A0E1A] border border-[#3B82F6]/30 rounded-lg p-4 flex flex-col justify-between">
          <div className="text-xs font-mono text-[#3B82F6] uppercase mb-2">Avg TTL</div>
          <div className="text-3xl font-bold text-white">{health.avgTtl} <span className="text-sm font-normal text-gray-500">days</span></div>
        </div>

      </div>

      <div className="mt-6 pt-3 border-t border-cyber-border text-xs font-mono text-gray-500 text-center">
        Last updated: {lastUpdate}
      </div>
    </div>
  );
};

export default KBHealth;

import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

const DiffViewer = ({ candidates }) => {
  const [selected, setSelected] = useState(1);

  const renderCode = (type) => {
    return (
      <div className="font-mono text-xs overflow-y-auto h-[250px] bg-black/50 p-4 rounded mt-4">
        <div className="text-gray-400">1  contract Vault {'{'}</div>
        <div className="text-gray-400">2    mapping(address =&gt; uint) public balances;</div>
        {type === 'orig' ? (
          <div className="bg-[#EF4444]/20 text-[#EF4444] px-1 block w-full">-3    function withdraw() public {'{'}</div>
        ) : (
          <div className="bg-[#00ff88]/20 text-[#00ff88] px-1 block w-full">+3    function withdraw() public nonReentrant {'{'}</div>
        )}
        <div className="text-gray-400">4      uint bal = balances[msg.sender];</div>
        <div className="text-gray-400">5      require(bal &gt; 0);</div>
        <div className="text-gray-400">6      (bool sent, ) = msg.sender.call{'{'}value: bal{'}'}("");</div>
        <div className="text-gray-400">7      require(sent);</div>
        <div className="text-gray-400">8      balances[msg.sender] = 0;</div>
        <div className="text-gray-400">9    {'}'}</div>
        <div className="text-gray-400">10 {'}'}</div>
      </div>
    );
  };

  return (
    <div className="bg-[#111827] rounded-xl border border-cyber-border shadow-lg shadow-black/40 overflow-hidden flex flex-col p-6">
      <h3 className="font-bold mb-4">Patch Synthesis (Diff Viewer)</h3>
      
      <div className="grid grid-cols-1 xl:grid-cols-4 gap-4 overflow-x-auto pb-4">
        {/* Original */}
        <div className="flex flex-col min-w-[300px]">
          <div className="p-3 bg-[#0A0E1A] border border-cyber-border rounded-lg h-[120px] flex flex-col justify-between">
            <div className="font-bold text-cyber-muted">Original Contract</div>
            <div className="text-xs text-gray-500">Read-only vulnerability trace</div>
          </div>
          {renderCode('orig')}
        </div>

        {/* Candidates */}
        {candidates.map(c => (
          <div key={c.id} onClick={() => !c.rejected && setSelected(c.id)} className={`flex flex-col min-w-[300px] relative cursor-pointer ${c.rejected ? 'opacity-40' : ''}`}>
            
            {c.rejected && (
              <div className="absolute inset-0 z-20 flex items-center justify-center pointer-events-none">
                <div className="text-[#EF4444] font-black text-4xl -rotate-12 border-4 border-[#EF4444] px-4 py-2 bg-black/50 backdrop-blur-sm rounded">REJECTED</div>
              </div>
            )}

            <div className={`p-3 bg-[#0A0E1A] border rounded-lg h-[120px] flex flex-col justify-between transition-all ${selected === c.id && !c.rejected ? 'border-cyber-cyan shadow-[0_0_10px_rgba(0,229,255,0.4)]' : 'border-cyber-border'}`}>
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-bold flex items-center gap-2 text-white">
                    {c.name}
                    {c.preCheck ? <CheckCircle size={14} className="text-cyber-green" /> : <XCircle size={14} className="text-[#EF4444]" />}
                  </div>
                  <div className="text-xs text-cyber-cyan mt-1">{c.strategy}</div>
                </div>
                <div className="text-xs font-mono bg-black/50 px-2 py-1 rounded">Δ {c.diffPct}</div>
              </div>
              
              <div className="flex justify-between items-end">
                {c.flagged ? <div className="text-[#F59E0B] text-xs flex items-center gap-1"><AlertTriangle size={12}/> Flagged</div> : <div></div>}
                <div className="flex gap-1">
                  {c.gates.map((g, i) => g ? <CheckCircle key={i} size={14} className="text-cyber-green"/> : <XCircle key={i} size={14} className="text-cyber-muted"/>)}
                </div>
              </div>
            </div>
            
            {renderCode('patch')}
          </div>
        ))}
      </div>
    </div>
  );
};

export default DiffViewer;

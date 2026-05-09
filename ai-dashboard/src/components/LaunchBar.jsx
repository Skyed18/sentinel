import React, { useState } from 'react';
import { Play, FlaskConical } from 'lucide-react';
import { SAMPLES } from '../sampleContracts';

const LaunchBar = ({ onStart }) => {
  const [solidity, setSolidity] = useState('');
  const [proxy, setProxy] = useState('');
  const [tvl, setTvl] = useState('');
  const [sampleKey, setSampleKey] = useState('');

  const ready = !!proxy.trim() && !!solidity.trim();

  const handleLaunch = () => {
    if (!ready) return;
    onStart({ solidity, proxy, tvl });
  };

  const loadSample = (key) => {
    setSampleKey(key);
    if (!key) return;
    const s = SAMPLES.find(x => x.key === key);
    if (!s) return;
    setSolidity(s.source);
    setProxy(s.proxy);
    setTvl(String(s.tvl));
  };

  return (
    <div className="sticky top-0 z-50 w-full bg-[#050508]/90 backdrop-blur-md border-b border-cyber-border py-4 px-6 shadow-lg shadow-black/50">
      <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center gap-6">

        {/* Left: Wordmark */}
        <div className="flex-shrink-0">
          <h1 className="font-mono text-2xl font-black text-cyber-cyan tracking-widest drop-shadow-[0_0_8px_rgba(0,229,255,0.6)]">
            SENTINEL
          </h1>
        </div>

        {/* Center: Inline Inputs */}
        <div className="flex-grow flex flex-col lg:flex-row gap-4 w-full">
          {/* Sample selector */}
          <div className="relative flex items-center w-full lg:w-56">
            <FlaskConical size={14} className="absolute left-3 text-cyber-cyan/70 pointer-events-none" />
            <select
              value={sampleKey}
              onChange={e => loadSample(e.target.value)}
              className="w-full pl-9 pr-3 py-2.5 bg-[#0d0d14] border border-cyber-border rounded-md
                         text-xs font-mono text-cyber-text focus:border-cyber-green focus:outline-none
                         appearance-none cursor-pointer"
              title="Load a vulnerable contract template"
            >
              <option value="">— Load template —</option>
              {SAMPLES.map(s => (
                <option key={s.key} value={s.key}>{s.label}</option>
              ))}
            </select>
          </div>

          <textarea
            className="flex-grow bg-[#0d0d14] border border-cyber-border rounded-md p-2.5 text-xs font-mono text-cyber-text focus:border-cyber-green focus:outline-none transition-colors h-10 resize-none min-w-[200px]"
            placeholder="Paste Solidity source..."
            value={solidity}
            onChange={e => { setSolidity(e.target.value); setSampleKey(''); }}
          />
          <input
            type="text"
            className="w-full lg:w-48 bg-[#0d0d14] border border-cyber-border rounded-md p-2.5 text-xs font-mono text-cyber-text focus:border-cyber-green focus:outline-none transition-colors"
            placeholder="0x..."
            value={proxy}
            onChange={e => setProxy(e.target.value)}
          />
          <input
            type="text"
            className="w-full lg:w-32 bg-[#0d0d14] border border-cyber-border rounded-md p-2.5 text-xs font-mono text-cyber-text focus:border-cyber-green focus:outline-none transition-colors"
            placeholder="TVL in USD"
            value={tvl}
            onChange={e => setTvl(e.target.value)}
          />
        </div>

        {/* Right: CTA */}
        <div className="flex-shrink-0">
          <button
            onClick={handleLaunch}
            disabled={!ready}
            className="flex items-center gap-2 px-6 py-2.5 bg-cyber-green text-black font-bold rounded-md hover:scale-[1.02] hover:box-glow-green transition-all disabled:opacity-50 disabled:hover:scale-100 disabled:hover:shadow-none"
          >
            <Play size={16} />
            ▶ Heal
          </button>
        </div>
      </div>
    </div>
  );
};

export default LaunchBar;

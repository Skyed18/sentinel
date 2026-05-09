import React from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Shield, Database, Activity, Cpu, Network, Zap, Lock, Eye, AlertTriangle, Layers } from 'lucide-react';

const Card = ({ title, subtitle, icon: Icon, children, className = "", delay = 0 }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.5, delay }}
    className={`bg-[#060a14]/60 backdrop-blur-md border border-[#14F195]/20 rounded-xl p-5 shadow-[0_4px_20px_rgba(0,0,0,0.3)] relative overflow-hidden group ${className}`}
  >
    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-[#14F195]/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
    <div className="flex items-center gap-3 mb-4 border-b border-white/5 pb-3">
      {Icon && <Icon className="text-[#14F195] w-5 h-5" />}
      <div>
        <h3 className="text-white font-bold text-sm tracking-widest uppercase">{title}</h3>
        {subtitle && <p className="text-cyber-muted text-xs font-mono mt-1">{subtitle}</p>}
      </div>
    </div>
    <div className="text-sm text-slate-300 font-body leading-relaxed">
      {children}
    </div>
  </motion.div>
);

const PhaseBadge = ({ phase, title }) => (
  <div className="flex flex-col items-center justify-center p-4 bg-[#14F195]/10 border border-[#14F195]/30 rounded-lg h-full text-center min-w-[140px]">
    <span className="text-[#14F195] font-bold text-lg mb-1">PHASE {phase}</span>
    <span className="text-white text-xs font-bold uppercase tracking-wider">{title}</span>
  </div>
);

const FlowArrow = () => (
  <div className="hidden md:flex items-center justify-center text-[#14F195]/40 mx-2">
    <ArrowRight size={20} />
  </div>
);

const ArchitectureView = ({ onBack }) => {
  return (
    <div className="min-h-screen bg-[#050508] text-cyber-text font-body pb-32">
      {/* Header */}
      <div className="sticky top-0 z-50 bg-[#050508]/80 backdrop-blur-xl border-b border-[#14F195]/20 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="flex items-center gap-2 text-cyber-muted hover:text-white transition-colors group bg-white/5 px-4 py-2 rounded-md border border-white/10 hover:border-white/20"
          >
            <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
            <span className="font-mono text-sm tracking-wider">BACK TO TERMINAL</span>
          </button>
        </div>
        <div className="text-center absolute left-1/2 -translate-x-1/2">
          <h1 className="text-white font-bold text-lg tracking-widest uppercase shadow-black drop-shadow-md">
            Smart Contract Healing v4.1
          </h1>
          <p className="text-[#14F195] text-xs font-mono mt-1">HARDENED AUTONOMOUS ARCHITECTURE</p>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="max-w-[1600px] mx-auto px-6 py-12 flex flex-col xl:flex-row gap-8">
        
        {/* Left Column: The 6 Phases */}
        <div className="flex-1 flex flex-col gap-6">
          
          {/* Phase 1 */}
          <div className="flex flex-col md:flex-row gap-4 h-full">
            <PhaseBadge phase="1" title="Admission & Intelligence" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card title="Priority Queue" subtitle="Redis Streams" delay={0.1}>
                Ingests contracts using backpressure-aware streams, prioritizing by TVL (Total Value Locked) to ensure high-stakes protocols are processed first.
              </Card>
              <Card title="Intel Agent" subtitle="Multi-Source Collection" delay={0.2}>
                Scrapes vulnerability databases, advisories, and historical exploits. Filters out noise using ≥2 source corroboration.
              </Card>
              <Card title="Threat Vector DB" subtitle="Knowledge Base" delay={0.3}>
                Vectorizes threat signatures and feeds embedded vulnerability patterns directly into the parallel detection matrix.
              </Card>
            </div>
          </div>

          {/* Phase 2 */}
          <div className="flex flex-col md:flex-row gap-4">
            <PhaseBadge phase="2" title="Pre-Filtered Detection" />
            <div className="flex-1 flex flex-col gap-4">
              <div className="flex gap-4">
                <Card className="flex-1" title="DOS Circuit Breaker" subtitle="Lightweight Pattern Hash Check" delay={0.4}>
                  Pre-filters obfuscation signatures and malicious payloads. Routes suspicious logic to quarantine if it causes timeouts (≥5 in 10m).
                </Card>
              </div>
              <Card title="Parallel Detection Matrix" subtitle="5-Agent System" delay={0.5}>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mt-4">
                  <div className="p-3 bg-black/40 rounded border border-white/5 text-center"><p className="text-xs text-white font-bold">Static</p><p className="text-[10px] text-cyber-muted mt-1">Slither, Securify</p></div>
                  <div className="p-3 bg-black/40 rounded border border-white/5 text-center"><p className="text-xs text-white font-bold">Symbolic</p><p className="text-[10px] text-cyber-muted mt-1">Mythril, Manticore</p></div>
                  <div className="p-3 bg-black/40 rounded border border-white/5 text-center"><p className="text-xs text-white font-bold">Semantic</p><p className="text-[10px] text-cyber-muted mt-1">GPT-4o, Code Llama</p></div>
                  <div className="p-3 bg-black/40 rounded border border-white/5 text-center"><p className="text-xs text-white font-bold">Behavioral</p><p className="text-[10px] text-cyber-muted mt-1">Anomaly Detection</p></div>
                  <div className="p-3 bg-black/40 rounded border border-white/5 text-center"><p className="text-xs text-white font-bold">Proxy</p><p className="text-[10px] text-cyber-muted mt-1">Upgradeability</p></div>
                </div>
              </Card>
            </div>
          </div>

          {/* Phase 3 */}
          <div className="flex flex-col md:flex-row gap-4">
            <PhaseBadge phase="3" title="Quorum & Tiered Routing" />
            <div className="flex-1 flex flex-col gap-4">
              <Card title="Correlation Engine" subtitle="Consensus & Path Selection" delay={0.6}>
                Aggregates findings from the Detection Matrix. Calculates a unified Confidence Score using Weighted Dissent Logic (Symbolic dissent {'>'} LLM dissent).
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-4">
                  <div className="p-3 border-l-2 border-[#14F195] bg-[#14F195]/5"><p className="text-xs font-bold text-[#14F195]">FAST PATH</p><p className="text-[10px] text-slate-400 mt-1">Confidence {'>'} 99%. Auto-deploy.</p></div>
                  <div className="p-3 border-l-2 border-[#F59E0B] bg-[#F59E0B]/5"><p className="text-xs font-bold text-[#F59E0B]">MEDIUM PATH</p><p className="text-[10px] text-slate-400 mt-1">High TVL. Semi-auto (30m window).</p></div>
                  <div className="p-3 border-l-2 border-[#EF4444] bg-[#EF4444]/5"><p className="text-xs font-bold text-[#EF4444]">SLOW PATH</p><p className="text-[10px] text-slate-400 mt-1">Novel Pattern. Human Review.</p></div>
                </div>
              </Card>
            </div>
          </div>

          {/* Phase 4 */}
          <div className="flex flex-col md:flex-row gap-4">
            <PhaseBadge phase="4" title="Dependency-Aware Repair" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title="Master Patch Agent" subtitle="Parallel Synthesis" delay={0.7}>
                Generates multiple patch candidates concurrently: Proven KB (Historical Success), Experimental KB (Novelty Bonus), and Pure LLM Synthesis (Diversity).
              </Card>
              <Card title="Security Pre-Check" subtitle="Impact & Blast Radius" delay={0.8}>
                Validates the synthesized patches using a Dependency Graph Scan. If bytecode change threshold exceeds 40%, the patch is immediately rejected.
              </Card>
            </div>
          </div>

          {/* Phase 5 */}
          <div className="flex flex-col md:flex-row gap-4">
            <PhaseBadge phase="5" title="Validated Deployment" />
            <div className="flex-1">
              <Card title="Five-Gate Validation Pipeline" subtitle="Adversarial Invariant Corpus Scoring" delay={0.9}>
                <div className="flex flex-wrap md:flex-nowrap justify-between gap-2 mt-4 text-center">
                  <div className="flex-1 p-2 bg-white/5 rounded border border-white/10"><p className="text-xs font-mono text-[#14F195]">Gate 1</p><p className="text-[10px] text-slate-300 mt-1">Vuln Removal</p></div>
                  <div className="flex-1 p-2 bg-white/5 rounded border border-white/10"><p className="text-xs font-mono text-[#14F195]">Gate 2</p><p className="text-[10px] text-slate-300 mt-1">Gas Efficiency</p></div>
                  <div className="flex-1 p-2 bg-white/5 rounded border border-white/10"><p className="text-xs font-mono text-[#14F195]">Gate 3</p><p className="text-[10px] text-slate-300 mt-1">Semantic Consistency</p></div>
                  <div className="flex-1 p-2 bg-white/5 rounded border border-white/10"><p className="text-xs font-mono text-[#F59E0B]">Gate 4</p><p className="text-[10px] text-slate-300 mt-1">Bad Fix Detection</p></div>
                  <div className="flex-1 p-2 bg-white/5 rounded border border-white/10"><p className="text-xs font-mono text-[#14F195]">Gate 5</p><p className="text-[10px] text-slate-300 mt-1">Fuzzing & Invariants</p></div>
                </div>
              </Card>
            </div>
          </div>

          {/* Phase 6 */}
          <div className="flex flex-col md:flex-row gap-4">
            <PhaseBadge phase="6" title="Deploy & Monitor" />
            <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card title="Deploy Agent" subtitle="Multisig / UUPS Proxy" delay={1.0}>
                Executes the upgrade transaction. Automatically records an immutable Health Cert snapshot for instantaneous rollback if needed.
              </Card>
              <Card title="Post-Deploy Monitor" subtitle="100-Block Window" delay={1.1}>
                Watches for gas spikes, balance drift, or failed calls. Anomalies feed directly back into the RL Agent & Knowledge Base.
              </Card>
            </div>
          </div>

          {/* Bottom Row: Cross Cutting */}
          <Card className="mt-4 border-[#38BDF8]/30" title="Cross-Cutting Safety & Optimization Layer" icon={Layers} delay={1.2}>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-2">
               <div><p className="text-xs font-bold text-white">Event Bus</p><p className="text-[10px] text-slate-400 mt-1">Kafka / NATS Async</p></div>
               <div><p className="text-xs font-bold text-white">Circuit Breaker</p><p className="text-[10px] text-slate-400 mt-1">Pause High-Risk Fns</p></div>
               <div><p className="text-xs font-bold text-white">Mainnet Shadow Fork</p><p className="text-[10px] text-slate-400 mt-1">Simulate vs Top 10 Protocols</p></div>
               <div><p className="text-xs font-bold text-white">Adversarial Corpus</p><p className="text-[10px] text-slate-400 mt-1">Red-Team Generated</p></div>
            </div>
          </Card>

        </div>

        {/* Right Column: Auxiliary Systems */}
        <div className="xl:w-[350px] flex flex-col gap-6">
          <Card title="Knowledge Base" subtitle="Vector DB" icon={Database} delay={0.4} className="border-[#38BDF8]/30">
            <ul className="text-xs space-y-3 mt-4 text-slate-300">
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]"></div> Vulnerability Patterns</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]"></div> Successful Patches</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]"></div> Failed / Bad Fixes</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]"></div> Exploit Signatures</li>
              <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-[#38BDF8]"></div> Historical Outcomes</li>
            </ul>
          </Card>

          <Card title="RL Agent" subtitle="Continuous Learning" icon={Cpu} delay={0.6} className="border-[#38BDF8]/30">
            <p className="text-xs text-slate-300 mb-3">Learns dynamically from post-deploy monitoring, failed patches, and validator scores.</p>
            <div className="space-y-2">
              <div className="bg-white/5 p-2 rounded text-[10px] text-cyber-muted"><strong className="text-white">Phase 1:</strong> Local Simulation</div>
              <div className="bg-white/5 p-2 rounded text-[10px] text-cyber-muted"><strong className="text-white">Phase 2:</strong> Shadow Mode (Suggestions)</div>
              <div className="bg-[#38BDF8]/10 border border-[#38BDF8]/20 p-2 rounded text-[10px] text-[#38BDF8]"><strong className="text-white">Phase 3:</strong> Controlled Prod Influence</div>
            </div>
          </Card>

          <Card title="Risk & Blast Radius Engine" subtitle="Economic Impact" icon={AlertTriangle} delay={0.8} className="border-[#F59E0B]/30">
             <ul className="text-xs space-y-2 text-slate-300 mt-2">
               <li>• TVL Impact Analysis</li>
               <li>• Dependency Depth</li>
               <li>• Oracle Exposure Risk</li>
               <li>• Governance Coupling</li>
               <li>• Liquidity Reach</li>
             </ul>
             <div className="mt-4 p-2 bg-[#F59E0B]/10 rounded border border-[#F59E0B]/20 text-center text-[10px] text-[#F59E0B] font-bold">
               Determines Path & Simulation Need
             </div>
          </Card>
        </div>

      </div>
    </div>
  );
};

export default ArchitectureView;

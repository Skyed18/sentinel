import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity, AlertTriangle, CheckCircle2, Database, Pause, RotateCcw,
  ShieldCheck, Terminal, Zap, Copy, Sparkles, GitBranch, ChevronDown, ChevronRight, UserCheck,
  Route, Eye, MinusCircle, Brain, ExternalLink, Loader2,
} from 'lucide-react';
import { injectAnomaly } from '../api';

// ---------------------------------------------------------------------------
// Small primitives
// ---------------------------------------------------------------------------

const SectionCard = ({ icon: Icon, title, accent = '#14F195', right, children }) => (
  <section
    className="rounded-xl border border-cyber-border bg-[#0b1220]/80 backdrop-blur-md
               shadow-[0_0_0_1px_rgba(20,241,149,0.04),0_8px_32px_rgba(0,0,0,0.55)]
               overflow-hidden"
  >
    <header className="flex items-center justify-between px-4 py-2.5 bg-black/40 border-b border-cyber-border/70">
      <div className="flex items-center gap-2">
        <Icon size={16} style={{ color: accent }} />
        <h3 className="font-mono text-[11px] tracking-[0.18em] uppercase text-cyber-muted">
          {title}
        </h3>
      </div>
      {right}
    </header>
    <div>{children}</div>
  </section>
);

const StatusPill = ({ status, paused, rolledBack }) => {
  let cls = 'bg-white/5 text-cyber-muted border-white/10';
  let label = String(status || 'idle').toUpperCase();
  if (rolledBack) { cls = 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40'; label = 'ROLLED BACK'; }
  else if (paused) { cls = 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40'; label = 'PAUSED'; }
  else if (status === 'running' || status === 'submitting') { cls = 'bg-[#14F195]/15 text-[#14F195] border-[#14F195]/40'; }
  else if (status === 'complete') { cls = 'bg-[#14F195]/15 text-[#14F195] border-[#14F195]/40'; }
  else if (status === 'error') { cls = 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40'; }
  return (
    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-mono tracking-widest ${cls}`}>
      {label}
    </span>
  );
};

const SeverityBadge = ({ sev }) => {
  const map = {
    CRIT:  'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40',
    HIGH:  'bg-[#F97316]/15 text-[#F97316] border-[#F97316]/40',
    WARN:  'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40',
    INFO:  'bg-[#14F195]/12 text-[#14F195] border-[#14F195]/40',
  };
  const sevKey = (sev || 'INFO').toUpperCase();
  const cls = map[sevKey] || map.INFO;
  return (
    <span className={`inline-block px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${cls}`}>
      {sevKey}
    </span>
  );
};

// ---------------------------------------------------------------------------
// Pipeline header
// ---------------------------------------------------------------------------

const PipelineHeader = ({ state, onPause, onRollback, onInject }) => {
  const pid = state.pipelineId ? `${state.pipelineId.slice(0, 8)}…${state.pipelineId.slice(-4)}` : '—';
  const route = (state.rawState?.route || '—').toUpperCase();
  const conf = state.rawState?.confidence_score != null
    ? `${Math.round((state.rawState.confidence_score > 1 ? state.rawState.confidence_score : state.rawState.confidence_score * 100))}%`
    : '—';

  const canPause    = state.isActive && !state.isPaused && !state.isRolledBack;
  const canRollback = (state.isActive || state.status === 'complete') && !state.isRolledBack;
  const canInject   = state.status === 'complete' && state.deploy.deployed && !state.isRolledBack;

  return (
    <SectionCard
      icon={Activity}
      title="Pipeline"
      accent="#14F195"
      right={<StatusPill status={state.status} paused={state.isPaused} rolledBack={state.isRolledBack} />}
    >
      <div className="px-4 py-3 grid grid-cols-3 gap-3 border-b border-cyber-border/40">
        <div>
          <div className="text-[10px] font-mono tracking-wider text-cyber-muted uppercase">Pipeline ID</div>
          <div className="font-mono text-xs text-cyber-cyan truncate">{pid}</div>
        </div>
        <div>
          <div className="text-[10px] font-mono tracking-wider text-cyber-muted uppercase">Route</div>
          <div className="font-mono text-xs text-white">{route}</div>
        </div>
        <div>
          <div className="text-[10px] font-mono tracking-wider text-cyber-muted uppercase">Confidence</div>
          <div className="font-mono text-xs text-[#14F195]">{conf}</div>
        </div>
      </div>

      <div className="px-3 py-2.5 flex items-center gap-2">
        <button
          onClick={onPause}
          disabled={!canPause}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-mono
                     border border-[#F59E0B]/40 text-[#F59E0B] bg-[#F59E0B]/8
                     hover:bg-[#F59E0B]/15 hover:border-[#F59E0B] transition
                     disabled:opacity-40 disabled:hover:bg-[#F59E0B]/8 disabled:hover:border-[#F59E0B]/40"
        >
          <Pause size={12} /> Pause
        </button>
        <button
          onClick={onRollback}
          disabled={!canRollback}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-mono
                     border border-[#EF4444]/40 text-[#EF4444] bg-[#EF4444]/8
                     hover:bg-[#EF4444]/15 hover:border-[#EF4444] transition
                     disabled:opacity-40 disabled:hover:bg-[#EF4444]/8 disabled:hover:border-[#EF4444]/40"
        >
          <RotateCcw size={12} /> Force Rollback
        </button>
        <button
          onClick={onInject}
          disabled={!canInject}
          title="Inject synthetic gas-spike anomaly to trigger auto-rollback (demo)"
          className="ml-auto flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-[11px] font-mono
                     border border-[#A855F7]/40 text-[#A855F7] bg-[#A855F7]/8
                     hover:bg-[#A855F7]/15 hover:border-[#A855F7] transition
                     disabled:opacity-40 disabled:hover:bg-[#A855F7]/8 disabled:hover:border-[#A855F7]/40"
        >
          <Sparkles size={12} /> Inject Anomaly
        </button>
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// Pipeline path — shows the LangGraph route the contract actually took
// ---------------------------------------------------------------------------

// detect → correlate → route → { patch → validate → deploy → monitor | clean | slow_path }
// + failed (deploy fail) + RollbackTriggered
const PATH_NODES = [
  { id: 'detect',    label: 'Detect' },
  { id: 'correlate', label: 'Correlate' },
  { id: 'route',     label: 'Route' },
];
const ROUTE_BRANCH = {
  patch:     [{ id: 'patch', label: 'Patch' }, { id: 'validate', label: 'Validate' }, { id: 'deploy', label: 'Deploy' }, { id: 'monitor', label: 'Monitor' }],
  clean:     [{ id: 'clean', label: 'Verified Safe' }],
  slow_path: [{ id: 'slow_path', label: 'Human Review' }],
  failed:    [{ id: 'failed', label: 'Failed' }],
  rollback:  [{ id: 'patch', label: 'Patch' }, { id: 'validate', label: 'Validate' }, { id: 'deploy', label: 'Deploy' }, { id: 'monitor', label: 'Monitor' }, { id: 'RollbackTriggered', label: 'Rolled Back' }],
};

function pickBranch(state) {
  if (state.terminalNode === 'rollback' || state.isRolledBack) return 'rollback';
  if (state.terminalNode === 'clean')     return 'clean';
  if (state.terminalNode === 'slow_path') return 'slow_path';
  if (state.terminalNode === 'failed')    return 'failed';
  // route field — what backend chose
  const r = state.rawState?.route;
  if (r === 'slow') return 'slow_path';
  // default while running
  if (state.pathTraversed?.includes('clean')) return 'clean';
  return 'patch';
}

const PathCard = ({ state }) => {
  const traversed = new Set(state.pathTraversed || []);
  const branch = pickBranch(state);
  const branchSteps = ROUTE_BRANCH[branch] || ROUTE_BRANCH.patch;
  const route = (state.rawState?.route || '').toUpperCase();

  const branchAccent = {
    patch:     '#14F195',
    rollback:  '#EF4444',
    slow_path: '#F59E0B',
    clean:     '#38BDF8',
    failed:    '#EF4444',
  }[branch] || '#14F195';

  const Step = ({ id, label, last, accent }) => {
    const visited = traversed.has(id);
    const dotCls = visited
      ? 'bg-[var(--accent)]/30 border-[var(--accent)] text-[var(--accent)]'
      : 'bg-white/3 border-white/15 text-cyber-muted';
    const lineCls = visited ? 'bg-[var(--accent)]/40' : 'bg-white/8';
    return (
      <div className="flex flex-col items-center min-w-0 flex-1" style={{ '--accent': accent }}>
        <div className={`w-7 h-7 rounded-full border flex items-center justify-center transition-colors ${dotCls}`}>
          {visited
            ? <CheckCircle2 size={12} />
            : <MinusCircle size={12} />}
        </div>
        <div className={`mt-1.5 text-[9px] font-mono uppercase tracking-wider text-center truncate w-full ${visited ? 'text-white' : 'text-cyber-muted'}`}>
          {label}
        </div>
        {!last && <div className={`absolute h-[2px] ${lineCls}`} style={{ display: 'none' }} />}
      </div>
    );
  };

  return (
    <SectionCard
      icon={Route}
      title="Pipeline Path"
      accent={branchAccent}
      right={<span className="font-mono text-[10px] text-cyber-muted">route: {route || '—'}</span>}
    >
      <div className="px-3 py-3">
        {/* Stage 1 — fixed prelude */}
        <div className="relative flex items-start justify-between gap-1">
          {PATH_NODES.map((n, i) => (
            <React.Fragment key={n.id}>
              <Step {...n} accent="#38BDF8" last={false} />
              {i < PATH_NODES.length - 1 && (
                <div className={`flex-shrink-0 mt-3 w-3 h-[2px] ${traversed.has(PATH_NODES[i + 1].id) ? 'bg-[#38BDF8]/50' : 'bg-white/10'}`} />
              )}
            </React.Fragment>
          ))}
          <div className={`flex-shrink-0 mt-3 w-3 h-[2px] ${traversed.has(branchSteps[0].id) ? 'bg-[var(--accent)]/50' : 'bg-white/10'}`} style={{ '--accent': branchAccent }} />
          {/* Stage 2 — branch */}
          {branchSteps.map((n, i) => (
            <React.Fragment key={n.id}>
              <Step {...n} accent={branchAccent} last={i === branchSteps.length - 1} />
              {i < branchSteps.length - 1 && (
                <div className={`flex-shrink-0 mt-3 w-3 h-[2px] ${traversed.has(branchSteps[i + 1].id) ? 'bg-[var(--accent)]/50' : 'bg-white/10'}`} style={{ '--accent': branchAccent }} />
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Branch explainer */}
        <div className="mt-3 pt-2 border-t border-cyber-border/30 text-[10px] font-mono text-cyber-muted">
          {branch === 'patch'     && '→ findings detected · patches synthesised · validated · deployed · monitoring on-chain'}
          {branch === 'clean'     && '→ no findings · contract verified safe · no patch needed'}
          {branch === 'slow_path' && '→ confidence too low or contract too complex · escalated to human review'}
          {branch === 'failed'    && '→ pipeline aborted · see error in console'}
          {branch === 'rollback'  && '→ deployed patch tripped a runtime anomaly · auto-reverted to prior implementation'}
        </div>
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// Live console
// ---------------------------------------------------------------------------

const ConsoleCard = ({ logs }) => {
  const ref = useRef(null);
  useEffect(() => { if (ref.current) ref.current.scrollTop = ref.current.scrollHeight; }, [logs]);

  return (
    <SectionCard
      icon={Terminal}
      title="AI Trace Console"
      accent="#38BDF8"
      right={<span className="font-mono text-[10px] text-cyber-muted">sse · live</span>}
    >
      <div ref={ref} className="px-3 py-2 h-[180px] overflow-y-auto font-mono text-[11px] leading-relaxed">
        <AnimatePresence initial={false}>
          {logs.length === 0 && (
            <div className="text-cyber-muted italic">Awaiting pipeline events…</div>
          )}
          {logs.map((log, i) => {
            let color = 'text-cyber-muted';
            if (log.type === 'error')   color = 'text-[#EF4444]';
            if (log.type === 'warn')    color = 'text-[#F59E0B]';
            if (log.type === 'success') color = 'text-[#14F195]';
            if (log.type === 'info')    color = 'text-[#38BDF8]';
            return (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                className={color}
              >
                <span className="text-cyber-muted/60 mr-2">[{log.time}]</span>{log.text}
              </motion.div>
            );
          })}
        </AnimatePresence>
        <div className="mt-1 inline-block w-[6px] h-[12px] bg-[#38BDF8] animate-pulse align-middle" />
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// Findings list
// ---------------------------------------------------------------------------

const FindingsCard = ({ findings }) => (
  <SectionCard
    icon={AlertTriangle}
    title="Live Findings"
    accent="#F59E0B"
    right={<span className="font-mono text-[10px] text-cyber-muted">{findings.length} found</span>}
  >
    <div className="max-h-[220px] overflow-y-auto divide-y divide-cyber-border/40">
      {findings.length === 0 && (
        <div className="px-4 py-6 text-center text-cyber-muted italic text-xs">No findings yet…</div>
      )}
      <AnimatePresence initial={false}>
        {findings.map((f, i) => (
          <motion.div
            key={f.id || i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="px-4 py-2.5 hover:bg-white/[0.03] transition-colors"
          >
            <div className="flex items-center gap-2 mb-1">
              <SeverityBadge sev={f.sev} />
              <span className="font-bold text-[12px] text-white truncate">{f.vuln}</span>
              <span className="ml-auto font-mono text-[10px] text-[#14F195]">{f.confidence}</span>
            </div>
            <div className="flex items-center gap-3 text-[10px] font-mono text-cyber-muted">
              {f.function && <span className="text-[#38BDF8]">{f.function}{String(f.function).endsWith(')') ? '' : '()'}</span>}
              {f.line && <span>L{f.line}</span>}
              {f.agent && <span className="ml-auto">via {f.agent}</span>}
            </div>
            {f.hint && (
              <div className="mt-1 text-[10px] text-cyber-muted/90 line-clamp-2">↳ {f.hint}</div>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  </SectionCard>
);

// ---------------------------------------------------------------------------
// Gates
// ---------------------------------------------------------------------------

const GatesCard = ({ gates, reward, terminalNode, error }) => {
  const allPass = gates.every(g => g.status === 'pass');
  const anyFail = gates.some(g => g.status === 'fail');
  const allPending = gates.every(g => g.status === 'pending');

  return (
    <SectionCard
      icon={ShieldCheck}
      title="5-Gate Validator"
      accent={allPass ? '#14F195' : anyFail ? '#EF4444' : '#38BDF8'}
      right={
        <span className="font-mono text-[10px]">
          <span className="text-cyber-muted mr-1">RL</span>
          <span className="text-[#38BDF8]">{(reward >= 0 ? '+' : '') + Number(reward).toFixed(2)}</span>
        </span>
      }
    >
      {allPending && terminalNode && terminalNode !== 'done' && (
        <div className="px-3 pt-3"><SkippedNotice terminalNode={terminalNode} error={error} defaultText="" /></div>
      )}
      <div className="px-3 py-3 grid grid-cols-1 gap-1.5">
        {gates.map((g, i) => {
          const isPass = g.status === 'pass';
          const isFail = g.status === 'fail';
          let chipClass;
          if (isPass) chipClass = 'bg-[#14F195]/15 text-[#14F195] border-[#14F195]/40';
          else if (isFail) chipClass = 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40';
          else chipClass = 'bg-[#38BDF8]/10 text-[#38BDF8] border-[#38BDF8]/30 animate-pulse';
          return (
            <div key={g.id} className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-black/30 border border-cyber-border/50">
              <span className="font-mono text-[10px] text-cyber-muted w-4 text-center">{i + 1}</span>
              <span className="text-[12px] text-white flex-1 truncate">{g.name}</span>
              <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono uppercase border w-16 text-center ${chipClass}`}>
                {g.status}
              </span>
              {isPass ? <CheckCircle2 size={12} className="text-[#14F195]" />
                : isFail ? <AlertTriangle size={12} className="text-[#EF4444]" />
                : <div className="w-2.5 h-2.5 rounded-full border border-cyber-muted/40 border-t-[#38BDF8] animate-spin" />}
            </div>
          );
        })}
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// Deploy timeline
// ---------------------------------------------------------------------------

const DeployCard = ({ deploy, terminalNode, error }) => {
  const [copied, setCopied] = useState('');
  const copy = (txt) => {
    if (!txt) return;
    try { navigator.clipboard.writeText(txt); setCopied(txt); setTimeout(() => setCopied(''), 1200); } catch { /* noop */ }
  };

  return (
    <SectionCard icon={Zap} title="Deploy & Rollback" accent="#F59E0B">
      <div className="px-4 py-3 grid grid-cols-3 gap-2 border-b border-cyber-border/40">
        <div className="text-center bg-black/30 rounded-md py-2 border border-cyber-border/50">
          <div className="text-[9px] font-mono text-cyber-muted uppercase">Healed</div>
          <div className={`mt-1 inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${deploy.healed ? 'bg-[#14F195]/15 text-[#14F195] border-[#14F195]/40' : 'bg-white/5 text-cyber-muted border-white/10'}`}>
            {deploy.healed ? 'TRUE' : 'FALSE'}
          </div>
        </div>
        <div className="text-center bg-black/30 rounded-md py-2 border border-cyber-border/50">
          <div className="text-[9px] font-mono text-cyber-muted uppercase">Deployed</div>
          <div className={`mt-1 inline-block px-2 py-0.5 rounded-full text-[10px] font-bold border ${deploy.deployed ? 'bg-[#14F195]/15 text-[#14F195] border-[#14F195]/40' : 'bg-white/5 text-cyber-muted border-white/10'}`}>
            {deploy.deployed ? 'TRUE' : 'FALSE'}
          </div>
        </div>
        <div className="text-center bg-black/30 rounded-md py-2 border border-cyber-border/50">
          <div className="text-[9px] font-mono text-cyber-muted uppercase">Reward</div>
          <div className="mt-1 font-mono text-[12px] font-bold text-[#38BDF8]">{Number(deploy.reward).toFixed(2)}</div>
        </div>
      </div>

      <div className="px-3 py-3 max-h-[180px] overflow-y-auto">
        {deploy.events.length === 0 ? (
          <SkippedNotice terminalNode={terminalNode} error={error} defaultText="Awaiting deployment events…" />
        ) : (
          <ol className="relative pl-3 border-l border-cyber-border/40 space-y-3">
            {deploy.events.map((e, i) => {
              const isRollback = e.type === 'RollbackTriggered';
              const ringCls = isRollback ? 'bg-[#EF4444]/15 text-[#EF4444]' : 'bg-[#14F195]/15 text-[#14F195]';
              return (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="relative pl-3"
                >
                  <span className={`absolute -left-[19px] top-0.5 w-3 h-3 rounded-full border border-cyber-border ${ringCls}`} />
                  <div className="flex items-center justify-between">
                    <span className={`font-mono text-[11px] font-bold ${isRollback ? 'text-[#EF4444]' : 'text-white'}`}>{e.type}</span>
                    <span className="font-mono text-[9px] text-cyber-muted">{e.time}</span>
                  </div>
                  {e.desc && <div className="text-[10px] text-cyber-muted mt-0.5">{e.desc}</div>}
                  {e.txHash && (
                    <button
                      onClick={() => copy(e.txHash)}
                      className="mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono
                                 bg-black/40 border border-cyber-border hover:border-cyber-cyan text-cyber-cyan"
                    >
                      <span className="truncate max-w-[140px]">{e.txHash}</span>
                      <Copy size={10} />
                      {copied === e.txHash && <span className="text-[9px] text-[#14F195] ml-1">✓</span>}
                    </button>
                  )}
                </motion.li>
              );
            })}
          </ol>
        )}
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// Candidate patches (manual approval)
// ---------------------------------------------------------------------------

const GATE_NAMES = ['Vuln Removal', 'Compile', 'Iface', 'KB Sim', 'Fuzz'];

// ---------- LCS-based side-by-side diff ----------

function buildLCS(a, b) {
  const A = a.slice(0, 400), B = b.slice(0, 400);
  const m = A.length, n = B.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] = A[i - 1] === B[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
  const lcs = [];
  let i = m, j = n;
  while (i > 0 && j > 0) {
    if (A[i - 1] === B[j - 1]) { lcs.unshift(A[i - 1]); i--; j--; }
    else if (dp[i - 1][j] > dp[i][j - 1]) i--; else j--;
  }
  return lcs;
}

// Produce row-aligned pairs: { left, leftNo, leftType, right, rightNo, rightType }
function alignedDiff(original, patched) {
  const A = (original || '').split('\n');
  const B = (patched  || '').split('\n');
  const lcs = buildLCS(A, B);
  const ops = [];
  let ai = 0, bi = 0, li = 0;
  while (ai < A.length || bi < B.length) {
    if (ai < A.length && bi < B.length && li < lcs.length &&
        A[ai] === lcs[li] && B[bi] === lcs[li]) {
      ops.push({ kind: 'same', a: A[ai], b: B[bi], aNo: ai + 1, bNo: bi + 1 });
      ai++; bi++; li++;
    } else if (bi < B.length && (li >= lcs.length || B[bi] !== lcs[li])) {
      ops.push({ kind: 'add', b: B[bi], bNo: bi + 1 });
      bi++;
    } else {
      ops.push({ kind: 'del', a: A[ai], aNo: ai + 1 });
      ai++;
    }
  }

  // Pair runs of consecutive del+add into modified rows; otherwise pad.
  const rows = [];
  let k = 0;
  while (k < ops.length) {
    if (ops[k].kind === 'same') {
      rows.push({ leftType: 'same', left: ops[k].a, leftNo: ops[k].aNo,
                  rightType: 'same', right: ops[k].b, rightNo: ops[k].bNo });
      k++;
    } else {
      const dels = [], adds = [];
      while (k < ops.length && ops[k].kind === 'del') { dels.push(ops[k]); k++; }
      while (k < ops.length && ops[k].kind === 'add') { adds.push(ops[k]); k++; }
      const max = Math.max(dels.length, adds.length);
      for (let i = 0; i < max; i++) {
        const d = dels[i], a = adds[i];
        rows.push({
          leftType:  d ? 'del'   : 'empty', left:  d ? d.a   : '',  leftNo:  d ? d.aNo  : '',
          rightType: a ? 'add'   : 'empty', right: a ? a.b   : '',  rightNo: a ? a.bNo  : '',
        });
      }
    }
  }
  return rows;
}

const DIFF_STATS = (rows) => {
  let added = 0, removed = 0;
  for (const r of rows) {
    if (r.leftType === 'del') removed++;
    if (r.rightType === 'add') added++;
  }
  return { added, removed };
};

const DiffRow = ({ row }) => {
  const cellBase = 'flex items-start gap-1 px-2 py-[2px] font-mono text-[12px] leading-[1.55] whitespace-pre';
  const lineNo = (n, t) => {
    const color = t === 'add' ? 'text-[#14F195]/80 bg-[#14F195]/10'
                : t === 'del' ? 'text-[#EF4444]/80 bg-[#EF4444]/10'
                : t === 'empty' ? 'text-transparent bg-black/50'
                : 'text-cyber-muted/60 bg-black/40';
    return (
      <span className={`select-none w-9 text-right pr-1.5 shrink-0 border-r border-cyber-border/30 ${color}`}>
        {n}
      </span>
    );
  };
  const sigil = (t) => {
    if (t === 'add')   return <span className="w-4 text-center font-bold text-[#14F195] shrink-0">+</span>;
    if (t === 'del')   return <span className="w-4 text-center font-bold text-[#EF4444] shrink-0">−</span>;
    if (t === 'empty') return <span className="w-4 shrink-0"> </span>;
    return <span className="w-4 text-center text-cyber-muted/40 shrink-0"> </span>;
  };
  const bg = (t) => t === 'add'   ? 'bg-[#14F195]/[0.18] border-l-2 border-[#14F195]'
                  : t === 'del'   ? 'bg-[#EF4444]/[0.18] border-l-2 border-[#EF4444]'
                  : t === 'empty' ? 'bg-black/50 border-l-2 border-transparent'
                  : 'border-l-2 border-transparent';
  const fg = (t) => t === 'add' ? 'text-[#5cffb1] font-medium'
                  : t === 'del' ? 'text-[#ff8a8a] font-medium'
                  : 'text-cyber-text/95';

  return (
    <div className="grid grid-cols-2 gap-px bg-cyber-border/50">
      <div className={`${cellBase} ${bg(row.leftType)}`}>
        {lineNo(row.leftNo, row.leftType)}
        {sigil(row.leftType === 'del' ? 'del' : row.leftType === 'empty' ? 'empty' : 'same')}
        <span className={fg(row.leftType)}>{row.left}</span>
      </div>
      <div className={`${cellBase} ${bg(row.rightType)}`}>
        {lineNo(row.rightNo, row.rightType)}
        {sigil(row.rightType === 'add' ? 'add' : row.rightType === 'empty' ? 'empty' : 'same')}
        <span className={fg(row.rightType)}>{row.right}</span>
      </div>
    </div>
  );
};

const DiffViewer = ({ originalSource, patchedSource }) => {
  if (!patchedSource) {
    return <div className="text-cyber-muted italic text-[11px] px-3 py-2">No patch source available</div>;
  }
  if (!originalSource) {
    const lines = patchedSource.split('\n').slice(0, 80);
    return (
      <pre className="text-[12px] font-mono leading-relaxed bg-black/70 border border-cyber-border/60 rounded-md p-2 max-h-[300px] overflow-auto whitespace-pre">
        {lines.map((ln, i) => (
          <div key={i} className="text-cyber-text/95">
            <span className="inline-block w-9 text-right pr-2 text-cyber-muted/50 select-none">{i + 1}</span>
            {ln}
          </div>
        ))}
      </pre>
    );
  }

  const rows = alignedDiff(originalSource, patchedSource);
  const { added, removed } = DIFF_STATS(rows);

  return (
    <div className="bg-[#06090f] border border-cyber-border/70 rounded-md overflow-hidden shadow-[0_0_0_1px_rgba(255,255,255,0.02)]">
      {/* Header strip */}
      <div className="grid grid-cols-2 gap-px bg-cyber-border/50 text-[10px] font-mono uppercase tracking-[0.15em]">
        <div className="px-3 py-1.5 bg-[#1a0d0d] text-[#ff8a8a] flex items-center gap-2 border-b-2 border-[#EF4444]/60">
          <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
          <span className="font-bold">Original</span>
          <span className="ml-auto px-1.5 py-0.5 rounded bg-[#EF4444]/20 text-[#EF4444] font-bold">−{removed}</span>
        </div>
        <div className="px-3 py-1.5 bg-[#0d1a13] text-[#5cffb1] flex items-center gap-2 border-b-2 border-[#14F195]/60">
          <span className="w-2 h-2 rounded-full bg-[#14F195]" />
          <span className="font-bold">Candidate (Patched)</span>
          <span className="ml-auto px-1.5 py-0.5 rounded bg-[#14F195]/20 text-[#14F195] font-bold">+{added}</span>
        </div>
      </div>
      {/* Diff body */}
      <div className="max-h-[420px] overflow-auto bg-[#06090f]">
        {rows.map((r, i) => <DiffRow key={i} row={r} />)}
      </div>
      {/* Footer summary */}
      <div className="px-3 py-1.5 bg-black/60 border-t border-cyber-border/40 flex items-center gap-3 text-[10px] font-mono text-cyber-muted">
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#14F195]" /> added</span>
        <span className="flex items-center gap-1"><span className="w-2 h-2 bg-[#EF4444]" /> removed</span>
        <span className="ml-auto">{rows.length} lines</span>
      </div>
    </div>
  );
};

const CandidateRow = ({ cand, busy, onApprove, originalSource }) => {
  const [open, setOpen] = useState(false);

  let stratColor = '#38BDF8';
  if (cand.strategy.includes('proven'))      stratColor = '#14F195';
  else if (cand.strategy.includes('experiment')) stratColor = '#F59E0B';
  else if (cand.strategy.includes('llm'))    stratColor = '#A855F7';
  else if (cand.strategy.includes('fallback')) stratColor = '#EF4444';

  const passCount = cand.gateStatus.filter(s => s === 'pass').length;
  const failCount = cand.gateStatus.filter(s => s === 'fail').length;
  const pendingCount = cand.gateStatus.filter(s => s === 'pending').length;

  return (
    <div className="border border-cyber-border/50 rounded-md bg-black/30 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-2.5 py-2 hover:bg-white/[0.03] transition-colors"
      >
        {open ? <ChevronDown size={12} className="text-cyber-muted" /> : <ChevronRight size={12} className="text-cyber-muted" />}
        <span className="font-mono text-[11px] text-white">{cand.name}</span>
        <span
          className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase border tracking-wider"
          style={{ color: stratColor, borderColor: `${stratColor}66`, background: `${stratColor}14` }}
        >
          {cand.strategy}
        </span>
        <div className="ml-auto flex items-center gap-1 font-mono text-[9px]">
          <span className="text-[#14F195]">{passCount}✓</span>
          {failCount > 0 && <span className="text-[#EF4444]">{failCount}✗</span>}
          {pendingCount > 0 && <span className="text-cyber-muted">{pendingCount}·</span>}
          <span className="text-cyber-muted ml-1">diff {cand.diffPct}</span>
        </div>
      </button>

      {open && (
        <div className="px-2.5 pb-3 space-y-2 border-t border-cyber-border/30">
          {/* Per-gate strip */}
          <div className="flex gap-1 mt-2">
            {cand.gateStatus.map((s, i) => {
              const cls = s === 'pass' ? 'bg-[#14F195]/15 text-[#14F195] border-[#14F195]/40'
                : s === 'fail' ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/40'
                : 'bg-white/5 text-cyber-muted border-white/10';
              return (
                <div
                  key={i}
                  className={`flex-1 px-1 py-0.5 rounded text-[9px] font-mono text-center border ${cls}`}
                  title={cand.gateReasons[`gate${i + 1}`] || GATE_NAMES[i]}
                >
                  {GATE_NAMES[i]}
                </div>
              );
            })}
          </div>

          {cand.flagged && (
            <div className="text-[10px] text-[#F59E0B] bg-[#F59E0B]/8 border border-[#F59E0B]/30 rounded px-2 py-1">
              ⚠ Flagged: {cand.flagReasons.length ? cand.flagReasons.join(', ') : 'manual review recommended'}
            </div>
          )}
          {cand.newVulns.length > 0 && (
            <div className="text-[10px] text-[#EF4444] bg-[#EF4444]/8 border border-[#EF4444]/30 rounded px-2 py-1">
              ✗ Introduced new vulns: {cand.newVulns.map(v => v.vuln_type || v).join(', ')}
            </div>
          )}
          {cand.addressedVulns.length > 0 && (
            <div className="text-[10px] text-cyber-muted">
              <span className="text-cyber-cyan">addresses:</span> {cand.addressedVulns.join(', ')}
            </div>
          )}
          {cand.explanation && (
            <div className="text-[10px] text-cyber-muted/90 italic">↳ {cand.explanation}</div>
          )}

          <DiffViewer originalSource={originalSource} patchedSource={cand.patchSource} />

          <button
            disabled={busy || !cand.patchSource}
            onClick={() => onApprove(cand)}
            className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-md text-[11px] font-mono
                       border border-[#14F195]/40 text-[#14F195] bg-[#14F195]/8
                       hover:bg-[#14F195]/15 hover:border-[#14F195] transition
                       disabled:opacity-40 disabled:hover:bg-[#14F195]/8"
          >
            <UserCheck size={12} /> Approve & Deploy
          </button>
        </div>
      )}
    </div>
  );
};

const SkippedNotice = ({ terminalNode, error, defaultText }) => {
  if (terminalNode === 'clean') {
    return <div className="px-3 py-3 text-[11px] text-[#38BDF8] bg-[#38BDF8]/8 border border-[#38BDF8]/30 rounded-md">
      ✓ Skipped — contract verified safe (no findings to patch).
    </div>;
  }
  if (terminalNode === 'slow_path') {
    return <div className="px-3 py-3 text-[11px] text-[#F59E0B] bg-[#F59E0B]/8 border border-[#F59E0B]/30 rounded-md">
      ⚠ Skipped — escalated to slow path (low confidence / cross-contract complexity). Awaiting human review.
    </div>;
  }
  if (terminalNode === 'failed') {
    return <div className="px-3 py-3 text-[11px] text-[#EF4444] bg-[#EF4444]/8 border border-[#EF4444]/30 rounded-md">
      ✗ Pipeline failed{error ? `: ${error}` : ''}.
    </div>;
  }
  return <div className="text-cyber-muted italic text-xs text-center py-2">{defaultText}</div>;
};

const CandidatesCard = ({ candidates, busy, onApprove, terminalNode, error, originalSource }) => (
  <SectionCard
    icon={GitBranch}
    title="Candidate Diff Viewer"
    accent="#A855F7"
    right={<span className="font-mono text-[10px] text-cyber-muted">{candidates.length} generated</span>}
  >
    <div className="px-3 py-3 space-y-2 max-h-[560px] overflow-y-auto">
      {candidates.length === 0 ? (
        <SkippedNotice terminalNode={terminalNode} error={error} defaultText="Awaiting patch synthesis…" />
      ) : (
        candidates.map((c) => (
          <CandidateRow key={c.id} cand={c} busy={busy} onApprove={onApprove} originalSource={originalSource} />
        ))
      )}
    </div>
  </SectionCard>
);

// ---------------------------------------------------------------------------
// KB Health
// ---------------------------------------------------------------------------

const KbCard = ({ health }) => {
  const cells = [
    { label: 'Proven',   value: health.proven,   accent: '#14F195' },
    { label: 'Rejected', value: health.rejected, accent: '#EF4444' },
    { label: 'Patterns', value: health.patterns, accent: '#A855F7' },
    { label: 'Conflict', value: health.conflict, accent: '#F59E0B' },
    { label: 'Stale',    value: health.stale,    accent: '#94a3b8' },
    { label: 'Avg TTL',  value: `${health.avgTtl}d`, accent: '#38BDF8' },
  ];
  return (
    <SectionCard icon={Database} title="Knowledge Base" accent="#A855F7">
      <div className="px-3 py-3 grid grid-cols-3 gap-2">
        {cells.map((c) => (
          <div
            key={c.label}
            className="bg-black/30 border border-cyber-border/50 rounded-md p-2 text-center"
            style={{ boxShadow: `inset 0 0 0 1px ${c.accent}10` }}
          >
            <div className="text-[9px] font-mono uppercase tracking-wider" style={{ color: c.accent }}>
              {c.label}
            </div>
            <div className="font-mono text-[15px] text-white font-bold mt-0.5">{c.value}</div>
          </div>
        ))}
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// Live monitor — block-by-block scans with anomaly thresholds
// ---------------------------------------------------------------------------

const MonitorCard = ({ state }) => {
  const monitor = state.monitor || { armed: false, scans: [], duration_blocks: 100, anomaly: false };
  const baseline = state.rawState?.baseline_metrics || {};
  const fns = Object.keys(baseline);
  const accent = monitor.anomaly ? '#EF4444' : monitor.armed ? '#38BDF8' : '#94a3b8';
  const statusLabel = monitor.anomaly
    ? 'ANOMALY · ROLLBACK FIRED'
    : monitor.armed
      ? (monitor.scans.length >= 12 ? 'WATCH COMPLETE' : 'SCANNING…')
      : 'IDLE';

  return (
    <SectionCard
      icon={Eye}
      title="Post-Deploy Monitor"
      accent={accent}
      right={<span className="font-mono text-[10px]" style={{ color: accent }}>{statusLabel}</span>}
    >
      {/* Watcher params */}
      <div className="px-3 pt-3 pb-2 grid grid-cols-3 gap-2 text-center">
        <div className="bg-black/30 border border-cyber-border/40 rounded-md py-1.5">
          <div className="text-[9px] font-mono text-cyber-muted uppercase">Window</div>
          <div className="font-mono text-[12px] text-white">{monitor.duration_blocks} blocks</div>
        </div>
        <div className="bg-black/30 border border-cyber-border/40 rounded-md py-1.5">
          <div className="text-[9px] font-mono text-cyber-muted uppercase">Gas spike</div>
          <div className="font-mono text-[12px] text-white">&gt; p95 × 1.5</div>
        </div>
        <div className="bg-black/30 border border-cyber-border/40 rounded-md py-1.5">
          <div className="text-[9px] font-mono text-cyber-muted uppercase">Revert spike</div>
          <div className="font-mono text-[12px] text-white">+ 50pp</div>
        </div>
      </div>

      {/* Baseline table */}
      {fns.length > 0 && (
        <div className="px-3 pb-2">
          <div className="text-[9px] font-mono text-cyber-muted uppercase tracking-wider mb-1">Pre-patch baseline</div>
          <div className="bg-black/30 border border-cyber-border/40 rounded-md overflow-hidden">
            <table className="w-full text-[10px] font-mono">
              <thead className="bg-black/40 text-cyber-muted">
                <tr>
                  <th className="text-left px-2 py-1">fn</th>
                  <th className="text-right px-2 py-1">avg gas</th>
                  <th className="text-right px-2 py-1">p95</th>
                  <th className="text-right px-2 py-1">revert</th>
                </tr>
              </thead>
              <tbody className="text-cyber-text">
                {fns.slice(0, 4).map(fn => {
                  const m = baseline[fn] || {};
                  return (
                    <tr key={fn} className="border-t border-cyber-border/20">
                      <td className="px-2 py-1 text-[#38BDF8] truncate">{fn}</td>
                      <td className="px-2 py-1 text-right">{(m.avg_gas ?? 0).toLocaleString()}</td>
                      <td className="px-2 py-1 text-right">{(m.p95_gas ?? 0).toLocaleString()}</td>
                      <td className="px-2 py-1 text-right">{((m.revert_rate ?? 0) * 100).toFixed(1)}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Streaming scans */}
      <div className="px-3 pb-3">
        <div className="text-[9px] font-mono text-cyber-muted uppercase tracking-wider mb-1">Live scan feed</div>
        <div className="max-h-[180px] overflow-y-auto bg-black/30 border border-cyber-border/40 rounded-md">
          <AnimatePresence initial={false}>
            {monitor.scans.length === 0 ? (
              <div className="px-3 py-3 text-cyber-muted italic text-[11px]">
                {state.terminalNode === 'rollback'
                  ? 'Rollback triggered before window completed.'
                  : state.deploy?.deployed
                    ? 'Arming watcher…'
                    : 'No deployment to monitor.'}
              </div>
            ) : (
              monitor.scans.map((s) => (
                <motion.div
                  key={s.block}
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="px-2.5 py-1.5 border-b border-cyber-border/15 last:border-b-0 flex items-center gap-2 text-[10px] font-mono"
                >
                  {s.ok
                    ? <CheckCircle2 size={11} className="text-[#14F195] shrink-0" />
                    : <AlertTriangle size={11} className="text-[#EF4444] shrink-0" />}
                  <span className="text-cyber-muted">block</span>
                  <span className="text-white">{s.block}</span>
                  <span className="text-[#38BDF8] truncate max-w-[80px]">{s.fn}</span>
                  <span className="ml-auto text-cyber-muted">gas</span>
                  <span className={s.ok ? 'text-cyber-text' : 'text-[#EF4444]'}>{s.avgGas.toLocaleString()}</span>
                  <span className="text-cyber-muted">≤</span>
                  <span className="text-cyber-muted">{s.p95Threshold.toLocaleString()}</span>
                </motion.div>
              ))
            )}
          </AnimatePresence>
        </div>
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// LangSmith trace card — real LLM I/O recorded for this pipeline run
// ---------------------------------------------------------------------------

const SpanRow = ({ span }) => {
  const [open, setOpen] = useState(false);
  const isLLM = (span.run_type || '') === 'llm' || (span.run_type || '') === 'chat_model';
  const accent = span.status === 'error' ? '#EF4444' : isLLM ? '#A855F7' : '#38BDF8';
  const tokens = (span.tokens_in || 0) + (span.tokens_out || 0);
  return (
    <div className="border border-cyber-border/40 rounded-md bg-black/30 overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center gap-2 px-2.5 py-1.5 hover:bg-white/[0.03] transition-colors"
      >
        {open ? <ChevronDown size={11} className="text-cyber-muted" /> : <ChevronRight size={11} className="text-cyber-muted" />}
        <span className="font-mono text-[11px] text-white truncate flex-1 text-left">{span.name || '(unnamed)'}</span>
        <span
          className="px-1.5 py-0.5 rounded text-[9px] font-mono uppercase border tracking-wider"
          style={{ color: accent, borderColor: `${accent}66`, background: `${accent}14` }}
        >
          {span.run_type || 'span'}
        </span>
        <span className="font-mono text-[9px] text-cyber-muted shrink-0">{span.latency_ms}ms</span>
        {tokens > 0 && (
          <span className="font-mono text-[9px] text-[#38BDF8] shrink-0">
            {span.tokens_in || 0}↑ {span.tokens_out || 0}↓
          </span>
        )}
      </button>
      {open && (
        <div className="px-2.5 pb-2 space-y-1.5 border-t border-cyber-border/30 pt-2">
          {span.error && (
            <div className="text-[10px] text-[#EF4444] bg-[#EF4444]/8 border border-[#EF4444]/30 rounded px-2 py-1 font-mono">
              {span.error}
            </div>
          )}
          {span.prompt && (
            <div>
              <div className="text-[9px] font-mono text-cyber-muted uppercase tracking-wider mb-0.5">Prompt</div>
              <pre className="text-[10px] font-mono leading-relaxed bg-black/60 border border-cyber-border/40 rounded p-2 max-h-[160px] overflow-auto whitespace-pre-wrap text-cyber-text/90">
                {span.prompt}
              </pre>
            </div>
          )}
          {span.response && (
            <div>
              <div className="text-[9px] font-mono text-cyber-muted uppercase tracking-wider mb-0.5">Response</div>
              <pre className="text-[10px] font-mono leading-relaxed bg-black/60 border border-cyber-border/40 rounded p-2 max-h-[160px] overflow-auto whitespace-pre-wrap text-[#14F195]/90">
                {span.response}
              </pre>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const TraceCard = ({ trace }) => {
  const status = trace?.status || 'idle';
  const accent = status === 'ready' ? '#A855F7' : status === 'unavailable' ? '#94a3b8' : '#38BDF8';
  return (
    <SectionCard
      icon={Brain}
      title="LangSmith Trace"
      accent={accent}
      right={
        <div className="flex items-center gap-2">
          {status === 'ready' && trace.total_tokens > 0 && (
            <span className="font-mono text-[10px] text-[#38BDF8]">{trace.total_tokens.toLocaleString()} tok</span>
          )}
          {trace.url && (
            <a
              href={trace.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono
                         border border-[#A855F7]/40 text-[#A855F7] bg-[#A855F7]/8
                         hover:bg-[#A855F7]/15 hover:border-[#A855F7]"
            >
              Open <ExternalLink size={10} />
            </a>
          )}
        </div>
      }
    >
      <div className="px-3 py-3">
        {status === 'idle' && (
          <div className="text-cyber-muted italic text-[11px] text-center py-2">Trace will appear once pipeline finishes.</div>
        )}
        {status === 'loading' && (
          <div className="flex items-center gap-2 text-[#38BDF8] text-[11px] font-mono py-2">
            <Loader2 size={12} className="animate-spin" /> Fetching trace from LangSmith…
          </div>
        )}
        {status === 'unavailable' && (
          <div className="text-[11px] text-cyber-muted bg-white/[0.02] border border-cyber-border/40 rounded-md px-2.5 py-2">
            Tracing not configured. Set <span className="text-cyber-cyan font-mono">LANGSMITH_TRACING=true</span> and <span className="text-cyber-cyan font-mono">LANGSMITH_API_KEY</span> in the backend <span className="font-mono">.env</span>, then restart.
          </div>
        )}
        {status === 'error' && (
          <div className="text-[11px] text-[#EF4444] bg-[#EF4444]/8 border border-[#EF4444]/30 rounded-md px-2.5 py-2 font-mono">
            ✗ {trace.error || 'Trace fetch failed'}
          </div>
        )}
        {status === 'ready' && (
          <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1">
            {(trace.spans || []).length === 0 ? (
              <div className="text-cyber-muted italic text-[11px] text-center py-2">No spans recorded.</div>
            ) : (
              trace.spans.map((s, i) => <SpanRow key={s.run_id || i} span={s} />)
            )}
          </div>
        )}
      </div>
    </SectionCard>
  );
};

// ---------------------------------------------------------------------------
// SidePanel container
// ---------------------------------------------------------------------------

const SidePanel = ({ state, onPause, onRollback, onApproveCandidate }) => {
  const onInject = async () => {
    if (!state.pipelineId) return;
    try { await injectAnomaly(state.pipelineId); } catch { /* surface via SSE/error log on backend */ }
  };

  return (
    <aside
      className="h-full w-[420px] xl:w-[480px] 2xl:w-[520px] shrink-0
                 border-l border-cyber-border/70 bg-gradient-to-b from-[#060a14] to-[#040711]
                 overflow-y-auto"
    >
      {/* Top accent bar */}
      <div className="h-[3px] w-full bg-gradient-to-r from-[#14F195] via-[#38BDF8] to-transparent" />
      <div className="p-4 space-y-3">
        <PipelineHeader
          state={state}
          onPause={onPause}
          onRollback={onRollback}
          onInject={onInject}
        />
        <PathCard state={state} />
        <ConsoleCard logs={state.logs || []} />
        <FindingsCard findings={state.findings || []} />
        <TraceCard trace={state.trace} />
        <CandidatesCard
          candidates={state.candidates || []}
          busy={!!state.manualDeployBusy}
          onApprove={onApproveCandidate}
          terminalNode={state.terminalNode}
          error={state.error}
          originalSource={state.rawState?.contract_source || ''}
        />
        <GatesCard
          gates={state.gates || []}
          reward={state.deploy?.reward || 0}
          terminalNode={state.terminalNode}
          error={state.error}
        />
        <DeployCard
          deploy={state.deploy || { healed: false, deployed: false, reward: 0, events: [] }}
          terminalNode={state.terminalNode}
          error={state.error}
        />
        <MonitorCard state={state} />
        <KbCard health={state.kbHealth || { proven: 0, rejected: 0, patterns: 0, conflict: 0, stale: 0, avgTtl: 0 }} />
      </div>
    </aside>
  );
};

export default SidePanel;

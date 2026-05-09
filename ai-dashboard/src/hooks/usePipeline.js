import { useState, useEffect, useCallback } from 'react';

const STAGES = ['Detect', 'Correlate', 'Route', 'Patch', 'Validate', 'Deploy', 'Monitor'];

export const usePipeline = () => {
  const [pipelineState, setPipelineState] = useState({
    isActive: false,
    isPaused: false,
    isRolledBack: false,
    pipelineId: null,
    activeStageIndex: -1,
    logs: [],
    findings: [],
    candidates: [
      { id: 1, name: 'Candidate 1', strategy: 'Proven KB', preCheck: true, diffPct: '12%', flagged: false, rejected: false, gates: [true, true, true, true, true] },
      { id: 2, name: 'Candidate 2', strategy: 'Experimental', preCheck: true, diffPct: '18%', flagged: true, rejected: false, gates: [true, true, false, true, true] },
      { id: 3, name: 'Candidate 3', strategy: 'Pure LLM', preCheck: false, diffPct: '45%', flagged: true, rejected: true, gates: [false, false, false, false, false] }
    ],
    gates: [
      { id: 'ast', name: 'AST Semantics', status: 'pending', desc: 'Syntax and tree structural validity' },
      { id: 'symbolic', name: 'Symbolic Exec', status: 'pending', desc: 'Mathematical constraint solver' },
      { id: 'fuzzing', name: 'Fuzzing', status: 'pending', desc: '10,000 randomized state insertions' },
      { id: 'gas', name: 'Gas Profiling', status: 'pending', desc: 'Execution cost regression check' },
      { id: 'logic', name: 'Logic Proof', status: 'pending', desc: 'Formal verification of invariants' }
    ],
    deploy: {
      healed: false,
      deployed: false,
      reward: 0.0,
      events: []
    },
    kbHealth: {
      proven: 8432,
      rejected: 124,
      patterns: 2405,
      conflict: 12,
      stale: 89,
      avgTtl: 4.2
    }
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [modalAction, setModalAction] = useState('');

  const startHealing = useCallback((payload) => {
    setPipelineState(prev => ({
      ...prev,
      isActive: true,
      isPaused: false,
      isRolledBack: false,
      pipelineId: `pipe-${Math.random().toString(36).substr(2, 9)}`,
      activeStageIndex: 0,
      logs: [{ time: new Date().toLocaleTimeString(), text: 'Pipeline initialized.', type: 'info' }],
      findings: [],
      deploy: { healed: false, deployed: false, reward: 0.0, events: [] },
      gates: prev.gates.map(g => ({ ...g, status: 'pending' }))
    }));
  }, []);

  const requestPause = useCallback(() => {
    setModalAction('pause');
    setModalOpen(true);
  }, []);

  const resetPipeline = useCallback(() => {
    setPipelineState(prev => ({
      ...prev,
      isActive: false,
      isPaused: false,
      isRolledBack: false,
      pipelineId: null,
      activeStageIndex: -1,
      logs: [],
      findings: [],
      deploy: { healed: false, deployed: false, reward: 0.0, events: [] },
      gates: prev.gates.map(g => ({ ...g, status: 'pending' }))
    }));
  }, []);

  const requestRollback = useCallback(() => {
    setModalAction('rollback');
    setModalOpen(true);
  }, []);

  const confirmModalAction = useCallback(() => {
    setModalOpen(false);
    if (modalAction === 'pause') {
      setPipelineState(prev => ({ ...prev, isPaused: true, logs: [...prev.logs, { time: new Date().toLocaleTimeString(), text: 'Pipeline paused by approvers.', type: 'warn' }] }));
    } else if (modalAction === 'rollback') {
      triggerRollback();
    }
  }, [modalAction]);

  const triggerRollback = () => {
    setPipelineState(prev => ({
      ...prev,
      isRolledBack: true,
      isActive: false,
      deploy: { 
        ...prev.deploy, 
        events: [
          { type: 'RollbackTriggered', time: new Date().toLocaleTimeString(), desc: 'Auto-rollback triggered by validation failure.', txHash: '0xdeadbeef...', block: 14294022 },
          ...prev.deploy.events
        ]
      },
      logs: [...prev.logs, { time: new Date().toLocaleTimeString(), text: 'FORCE ROLLBACK TRIGGERED.', type: 'error' }]
    }));
  };

  // Simulate SSE stream progression
  useEffect(() => {
    if (!pipelineState.isActive || pipelineState.isPaused || pipelineState.isRolledBack) return;

    if (pipelineState.activeStageIndex >= STAGES.length - 1) {
      setPipelineState(prev => ({ 
        ...prev, 
        isActive: false, 
        deploy: { 
          ...prev.deploy, 
          healed: true, 
          deployed: true, 
          events: [
            { type: 'HealingComplete', time: new Date().toLocaleTimeString(), desc: 'Patch deployed successfully via shadow proxy.', txHash: '0xabc123...def9', block: 14294030 },
            ...prev.deploy.events
          ]
        } 
      }));
      return;
    }

    const timer = setTimeout(() => {
      setPipelineState(prev => {
        const nextStage = prev.activeStageIndex + 1;
        const newLogs = [...prev.logs];
        const newFindings = [...prev.findings];
        let newGates = [...prev.gates];
        let newReward = prev.deploy.reward;
        let events = [...prev.deploy.events];
        let rolledBack = false;

        if (nextStage === 1) { 
          newFindings.push({ id: 1, severity: 'Critical', vuln: 'Reentrancy', function: 'withdraw()', line: '42-45', confidence: '98%', agent: 'Agent-7', hint: 'Add nonReentrant modifier' });
          newLogs.push({ time: new Date().toLocaleTimeString(), text: 'Detected Reentrancy vulnerability.', type: 'error' });
        }
        if (nextStage === 4) { 
          newGates = newGates.map(g => ({ ...g, status: 'pass' }));
          newReward = 1.4;
          newLogs.push({ time: new Date().toLocaleTimeString(), text: 'All 5 validation gates passed.', type: 'success' });
        }
        if (nextStage === 5) {
          // DEMO MOMENT: Simulate rollback trigger randomly or consistently?
          // Let's make it consistent for the demo effect to show off the RollbackTriggered animation
          if (Math.random() > 0.8) {
            rolledBack = true;
            events.unshift({ type: 'RollbackTriggered', time: new Date().toLocaleTimeString(), desc: 'Runtime anomaly detected post-deploy.', txHash: '0xbadc0de...', block: 14294025 });
          } else {
            newLogs.push({ time: new Date().toLocaleTimeString(), text: 'Deploying to shadow fork.', type: 'info' });
          }
        }

        if (rolledBack) {
          return { ...prev, activeStageIndex: nextStage, isRolledBack: true, isActive: false, logs: [...newLogs, { time: new Date().toLocaleTimeString(), text: 'ROLLBACK TRIGGERED.', type: 'error' }], deploy: { ...prev.deploy, events, reward: newReward } };
        }

        return { ...prev, activeStageIndex: nextStage, logs: newLogs, findings: newFindings, gates: newGates, deploy: { ...prev.deploy, reward: newReward, events } };
      });
    }, 2500);

    return () => clearTimeout(timer);
  }, [pipelineState.isActive, pipelineState.isPaused, pipelineState.isRolledBack, pipelineState.activeStageIndex]);

  return { pipelineState, startHealing, requestPause, requestRollback, resetPipeline, modalOpen, setModalOpen, confirmModalAction };
};

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShieldAlert, X } from 'lucide-react';

const TITLES = {
  pause:         '2-Approver: Pause Pipeline',
  rollback:      '2-Approver: Force Rollback',
  manual_deploy: '2-Approver: Approve & Deploy Patch',
};

const ApproverModal = ({ isOpen, onClose, onConfirm, action }) => {
  const [app1, setApp1] = useState('');
  const [app2, setApp2] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!app1 || !app2) {
      setError('2 approvers required');
      return;
    }
    if (!confirmed) {
      setError('Must confirm authorization');
      return;
    }
    if (app1.trim() === app2.trim()) {
      setError('Approvers must be different people');
      return;
    }
    setError('');
    onConfirm({ approver_1: app1.trim(), approver_2: app2.trim() });
    // Reset
    setApp1(''); setApp2(''); setConfirmed(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-[#111827] border border-cyber-border rounded-xl shadow-2xl shadow-black max-w-md w-full overflow-hidden"
        >
          <div className="flex items-center justify-between p-4 border-b border-cyber-border bg-black/40">
            <div className="flex items-center gap-2 text-cyber-amber">
              <ShieldAlert size={20} />
              <h3 className="font-bold">{TITLES[action] || '2-Approver Authorization'}</h3>
            </div>
            <button onClick={onClose} className="text-cyber-muted hover:text-white"><X size={20} /></button>
          </div>
          
          <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4">
            {error && <div className="text-cyber-red text-sm font-mono bg-cyber-red/10 p-2 rounded border border-cyber-red/30">{error}</div>}
            
            <div>
              <label className="block text-xs font-mono text-cyber-muted mb-1">Approver 1 Email</label>
              <input type="email" value={app1} onChange={e => setApp1(e.target.value)} className="w-full bg-black/50 border border-cyber-border rounded-lg p-2.5 text-sm focus:border-cyber-amber outline-none" placeholder="secops@sentinel.io" />
            </div>
            
            <div>
              <label className="block text-xs font-mono text-cyber-muted mb-1">Approver 2 Email</label>
              <input type="email" value={app2} onChange={e => setApp2(e.target.value)} className="w-full bg-black/50 border border-cyber-border rounded-lg p-2.5 text-sm focus:border-cyber-amber outline-none" placeholder="lead@sentinel.io" />
            </div>

            <label className="flex items-center gap-2 mt-2 cursor-pointer">
              <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="accent-cyber-amber w-4 h-4" />
              <span className="text-sm text-cyber-muted">I confirm this action is authorized</span>
            </label>

            <button type="submit" disabled={!app1 || !app2 || !confirmed} className="mt-4 w-full py-3 rounded-lg bg-cyber-amber/20 text-cyber-amber border border-cyber-amber font-bold hover:bg-cyber-amber hover:text-black disabled:opacity-50 disabled:hover:bg-cyber-amber/20 disabled:hover:text-cyber-amber transition-colors">
              Authorize Action
            </button>
          </form>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default ApproverModal;

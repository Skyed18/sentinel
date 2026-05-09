import React from 'react';
import { ShieldAlert, CheckCircle2, AlertTriangle, Cpu, Database, Link, Zap, Shield, FileWarning } from 'lucide-react';
import { motion } from 'framer-motion';

const StatusBoard = ({ state }) => {
  const { findings, gates, deploy, kbHealth } = state;

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Findings Table */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel p-6 flex flex-col h-full"
        >
          <div className="flex items-center gap-2 mb-6 border-b border-cyber-border pb-3">
            <FileWarning className="text-cyber-red" size={20} />
            <h3 className="text-xl font-bold">Findings Table</h3>
          </div>
          
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left font-mono text-sm">
              <thead>
                <tr className="text-cyber-muted border-b border-cyber-border/50">
                  <th className="pb-2">Vulnerability</th>
                  <th className="pb-2">Severity</th>
                  <th className="pb-2">Fix Hint</th>
                </tr>
              </thead>
              <tbody>
                {findings.length === 0 ? (
                  <tr>
                    <td colSpan="3" className="py-8 text-center text-cyber-muted italic">Scanning AST for vulnerabilities...</td>
                  </tr>
                ) : (
                  findings.map(f => (
                    <tr key={f.id} className="border-b border-cyber-border/30">
                      <td className="py-3 text-cyber-text">{f.vuln}</td>
                      <td className="py-3">
                        <span className={`px-2 py-1 rounded text-xs ${f.severity === 'CRITICAL' ? 'bg-cyber-red/20 text-cyber-red' : 'bg-cyber-amber/20 text-cyber-amber'}`}>
                          {f.severity}
                        </span>
                      </td>
                      <td className="py-3 text-cyber-cyan text-xs">{f.hint}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* 5-Gate Validator */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel p-6 flex flex-col h-full"
        >
          <div className="flex items-center gap-2 mb-6 border-b border-cyber-border pb-3">
            <ShieldCheck className="text-cyber-green" size={20} />
            <h3 className="text-xl font-bold">5-Gate Validator</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(gates).map(([key, status]) => {
              const labels = { ast: 'AST Semantics', symbolic: 'Symbolic Exec', fuzzing: 'Fuzzing', gas: 'Gas Profiling', logic: 'Logic Proof' };
              const isPass = status === 'pass';
              const isPending = status === 'pending';
              const isFail = status === 'fail';
              
              return (
                <div key={key} className={`p-3 rounded-lg border flex items-center justify-between ${isPass ? 'bg-cyber-green/10 border-cyber-green' : isFail ? 'bg-cyber-red/10 border-cyber-red' : 'bg-black/40 border-cyber-border'}`}>
                  <span className="font-mono text-sm capitalize">{labels[key]}</span>
                  {isPass ? <CheckCircle2 className="text-cyber-green" size={18} /> : 
                   isFail ? <AlertTriangle className="text-cyber-red" size={18} /> : 
                   <div className="w-4 h-4 rounded-full border-2 border-cyber-muted border-t-cyber-cyan animate-spin"></div>}
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Deploy Status */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel p-6 flex flex-col h-full"
        >
          <div className="flex items-center gap-2 mb-6 border-b border-cyber-border pb-3">
            <Zap className="text-cyber-amber" size={20} />
            <h3 className="text-xl font-bold">Deploy Status</h3>
          </div>
          
          <div className="flex flex-col gap-4 font-mono text-sm">
            <div className="flex justify-between items-center p-3 bg-black/40 border border-cyber-border rounded-lg">
              <span className="text-cyber-muted">Status</span>
              <span className={`font-bold ${deploy.status === 'deployed' ? 'text-cyber-green' : deploy.status === 'rolled_back' ? 'text-cyber-red' : 'text-cyber-amber'}`}>
                {deploy.status.toUpperCase()}
              </span>
            </div>
            <div className="flex justify-between items-center p-3 bg-black/40 border border-cyber-border rounded-lg">
              <span className="text-cyber-muted">Rollback Target</span>
              <span className="text-cyber-text truncate max-w-[200px]">{deploy.rollbackTarget || '---'}</span>
            </div>
            <div className="flex justify-between items-center p-3 bg-black/40 border border-cyber-border rounded-lg">
              <span className="text-cyber-muted">Tx Hash</span>
              <span className="text-cyber-cyan truncate max-w-[200px]">{deploy.txHash || '---'}</span>
            </div>
          </div>
        </motion.div>

        {/* KB Health */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-panel p-6 flex flex-col h-full"
        >
          <div className="flex items-center gap-2 mb-6 border-b border-cyber-border pb-3">
            <Database className="text-cyber-cyan" size={20} />
            <h3 className="text-xl font-bold">Knowledge Base Health</h3>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-black/40 border border-cyber-border rounded-lg text-center">
              <div className="text-3xl font-bold text-cyber-green mb-1">{kbHealth.proven}</div>
              <div className="text-xs font-mono text-cyber-muted uppercase">Proven Patterns</div>
            </div>
            <div className="p-4 bg-black/40 border border-cyber-border rounded-lg text-center">
              <div className="text-3xl font-bold text-cyber-red mb-1">{kbHealth.rejected}</div>
              <div className="text-xs font-mono text-cyber-muted uppercase">Rejected Patches</div>
            </div>
            <div className="p-4 bg-black/40 border border-cyber-border rounded-lg text-center col-span-2 flex justify-between items-center">
              <div className="text-left">
                <div className="text-xs font-mono text-cyber-muted uppercase">Active Signatures</div>
                <div className="text-2xl font-bold text-cyber-cyan">{kbHealth.patterns}</div>
              </div>
              <Link className="text-cyber-cyan/50" size={32} />
            </div>
          </div>
        </motion.div>
      </div>

    </div>
  );
};

export default StatusBoard;

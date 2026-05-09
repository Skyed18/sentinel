import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Filter, Search } from 'lucide-react';

const FindingsTable = ({ findings }) => {
  const [expandedRow, setExpandedRow] = useState(null);

  const getSeverityColor = (sev) => {
    switch (sev.toLowerCase()) {
      case 'critical': return 'bg-[#EF4444] text-white';
      case 'high': return 'bg-[#F97316] text-white';
      case 'medium': return 'bg-[#F59E0B] text-black';
      case 'low': return 'bg-[#6B7280] text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  return (
    <div className="bg-[#111827] rounded-xl border border-cyber-border shadow-lg shadow-black/40 overflow-hidden flex flex-col">
      <div className="p-4 border-b border-cyber-border flex justify-between items-center bg-black/20">
        <h3 className="font-bold">Live Findings Table</h3>
        <div className="flex gap-2">
          <div className="flex items-center bg-black/40 border border-cyber-border rounded px-2">
            <Filter size={14} className="text-cyber-muted mr-2" />
            <select className="bg-transparent text-xs text-cyber-muted outline-none py-1.5 cursor-pointer">
              <option>All Severities</option>
              <option>Critical</option>
              <option>High</option>
            </select>
          </div>
          <div className="flex items-center bg-black/40 border border-cyber-border rounded px-2">
            <Search size={14} className="text-cyber-muted mr-2" />
            <select className="bg-transparent text-xs text-cyber-muted outline-none py-1.5 cursor-pointer">
              <option>All Agents</option>
              <option>Agent-7</option>
            </select>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#0A0E1A] text-cyber-muted text-xs uppercase font-mono">
            <tr>
              <th className="px-4 py-3">Severity</th>
              <th className="px-4 py-3">Vuln Type</th>
              <th className="px-4 py-3">Function</th>
              <th className="px-4 py-3">Line Range</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Agent</th>
              <th className="px-4 py-3">Fix Hint</th>
            </tr>
          </thead>
          <tbody className="font-mono text-xs">
            <AnimatePresence>
              {findings.map((f, i) => (
                <React.Fragment key={f.id}>
                  <motion.tr 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="border-b border-cyber-border/30 hover:bg-[#1f2937] cursor-pointer transition-colors"
                    onClick={() => setExpandedRow(expandedRow === f.id ? null : f.id)}
                  >
                    <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded ${getSeverityColor(f.severity)}`}>{f.severity}</span></td>
                    <td className="px-4 py-3 text-white">{f.vuln}</td>
                    <td className="px-4 py-3 text-cyber-cyan">{f.function}</td>
                    <td className="px-4 py-3 text-gray-400">{f.line}</td>
                    <td className="px-4 py-3 text-cyber-green">{f.confidence}</td>
                    <td className="px-4 py-3 text-gray-400">{f.agent}</td>
                    <td className="px-4 py-3 text-gray-400 truncate max-w-[150px]">{f.hint}</td>
                  </motion.tr>
                  {expandedRow === f.id && (
                    <tr className="bg-[#0A0E1A] border-b border-cyber-border">
                      <td colSpan="7" className="p-4">
                        <div className="p-4 rounded border border-cyber-border bg-[#111827]">
                          <div className="font-bold text-cyber-cyan mb-2">Evidence & Fix Recommendation</div>
                          <p className="text-gray-400 text-sm mb-2">{f.hint}</p>
                          <code className="text-cyber-green">apply modifier nonReentrant to {f.function}</code>
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </AnimatePresence>
            {findings.length === 0 && (
              <tr><td colSpan="7" className="text-center py-8 text-cyber-muted italic">Awaiting findings stream...</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default FindingsTable;

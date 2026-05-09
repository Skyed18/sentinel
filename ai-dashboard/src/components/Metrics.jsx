import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  LineChart, Line, XAxis, YAxis, Tooltip as RechartsTooltip, ResponsiveContainer,
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, Cell
} from 'recharts';
import ScrambledText from './ScrambledText';

const timelineData = [
  { time: '00:00', threats: 12 }, { time: '04:00', threats: 19 },
  { time: '08:00', threats: 15 }, { time: '12:00', threats: 28 },
  { time: '16:00', threats: 22 }, { time: '20:00', threats: 34 },
  { time: '24:00', threats: 18 }
];

const consensusData = [
  { subject: 'Static Analysis', A: 100, fullMark: 100 },
  { subject: 'Fuzzing', A: 98, fullMark: 100 },
  { subject: 'Symbolic Exec', A: 86, fullMark: 100 },
  { subject: 'Gas Optim', A: 99, fullMark: 100 },
  { subject: 'Logic Valid', A: 95, fullMark: 100 },
];

const successData = [
  { name: 'Mon', success: 98 }, { name: 'Tue', success: 99 },
  { name: 'Wed', success: 97 }, { name: 'Thu', success: 100 },
  { name: 'Fri', success: 98 }, { name: 'Sat', success: 99 },
  { name: 'Sun', success: 100 },
];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div className="glass-badge p-3 !bg-cyber-bg/90">
        <p className="text-cyber-muted text-xs mb-1">{label}</p>
        <p className="text-cyber-green font-bold font-mono">
          {payload[0].value} {payload[0].name}
        </p>
      </div>
    );
  }
  return null;
};

const Heatmap = () => {
  const [cells, setCells] = useState(Array(7 * 24).fill(0));

  useEffect(() => {
    const updateCells = () => {
      setCells(prev => prev.map(() => Math.random()));
    };
    updateCells();
    const interval = setInterval(updateCells, 3000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="grid grid-cols-[repeat(24,minmax(0,1fr))] gap-1 h-full w-full py-4">
      {cells.map((val, i) => {
        let bgColor = 'bg-cyber-surface';
        if (val > 0.9) bgColor = 'bg-cyber-red';
        else if (val > 0.7) bgColor = 'bg-cyber-amber';
        else if (val > 0.4) bgColor = 'bg-cyber-green/50';
        else if (val > 0.1) bgColor = 'bg-cyber-green/20';

        return (
          <motion.div 
            key={i} 
            animate={{ backgroundColor: bgColor === 'bg-cyber-surface' ? '#0d0d14' : bgColor.includes('red') ? '#ff3b5c' : bgColor.includes('amber') ? '#f59e0b' : bgColor.includes('50') ? 'rgba(0,255,136,0.5)' : 'rgba(0,255,136,0.2)' }}
            transition={{ duration: 1.5 }}
            className={`rounded-sm w-full h-full aspect-square ${bgColor}`}
          />
        );
      })}
    </div>
  );
};

const Metrics = () => {
  return (
    <motion.section 
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="w-full mx-auto"
    >
      <div className="mb-10">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">Observability & Metrics</h2>
        <ScrambledText 
          as="p"
          text="System-wide performance and threat landscape analysis."
          className="text-cyber-muted text-lg"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Threat Timeline */}
        <div className="glass-panel p-6 h-[300px] flex flex-col">
          <h3 className="text-sm text-cyber-muted font-semibold uppercase tracking-wider mb-4">Threat Detection Timeline</h3>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData}>
                <XAxis dataKey="time" stroke="rgba(240,240,240,0.2)" fontSize={12} tickMargin={10} />
                <YAxis stroke="rgba(240,240,240,0.2)" fontSize={12} tickMargin={10} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="threats" 
                  stroke="#00ff88" 
                  strokeWidth={3}
                  dot={{ r: 4, fill: "#000", stroke: "#00ff88", strokeWidth: 2 }}
                  activeDot={{ r: 6, fill: "#00ff88", boxShadow: "0 0 10px #00ff88" }}
                  style={{ filter: "drop-shadow(0px 0px 6px rgba(0, 255, 136, 0.6))" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Agent Consensus */}
        <div className="glass-panel p-6 h-[300px] flex flex-col">
          <h3 className="text-sm text-cyber-muted font-semibold uppercase tracking-wider mb-4">Agent Consensus Graph</h3>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={consensusData}>
                <PolarGrid stroke="rgba(0, 229, 255, 0.2)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'rgba(240,240,240,0.6)', fontSize: 12 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Consensus" dataKey="A" stroke="#00e5ff" fill="#00e5ff" fillOpacity={0.3} style={{ filter: "drop-shadow(0px 0px 8px rgba(0, 229, 255, 0.6))" }} />
                <RechartsTooltip content={<CustomTooltip />} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Patch Success */}
        <div className="glass-panel p-6 h-[300px] flex flex-col">
          <h3 className="text-sm text-cyber-muted font-semibold uppercase tracking-wider mb-4">Patch Success Rate</h3>
          <div className="flex-1 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={successData}>
                <XAxis dataKey="name" stroke="rgba(240,240,240,0.2)" fontSize={12} tickMargin={10} />
                <YAxis domain={[90, 100]} stroke="rgba(240,240,240,0.2)" fontSize={12} tickMargin={10} />
                <RechartsTooltip content={<CustomTooltip />} />
                <Bar dataKey="success" radius={[4, 4, 0, 0]}>
                  {successData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.success === 100 ? '#00e5ff' : '#00ff88'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Heatmap */}
        <div className="glass-panel p-6 h-[300px] flex flex-col">
          <h3 className="text-sm text-cyber-muted font-semibold uppercase tracking-wider mb-2">Network Activity Heatmap</h3>
          <div className="flex-1 w-full relative overflow-hidden flex items-center">
            <Heatmap />
          </div>
          <div className="flex justify-end gap-3 mt-2 text-xs font-mono text-cyber-muted">
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-cyber-surface"></span> Idle</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-cyber-green/50"></span> Active</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-cyber-amber"></span> High</div>
            <div className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-cyber-red"></span> Alert</div>
          </div>
        </div>

      </div>
    </motion.section>
  );
};

export default Metrics;

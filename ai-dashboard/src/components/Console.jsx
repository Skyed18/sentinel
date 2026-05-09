import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ScrambledText from './ScrambledText';

const Console = ({ logs }) => {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <motion.section 
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className="w-full mx-auto"
    >
      <div className="mb-8">
        <h2 className="text-3xl md:text-4xl font-bold mb-4">AI Trace Console</h2>
        <ScrambledText 
          as="p"
          text="Live system telemetry and agent reasoning logs via SSE stream."
          className="text-cyber-muted text-lg"
        />
      </div>

      <div className="glass-panel h-[350px] relative overflow-hidden flex flex-col box-glow-cyan">
        <div className="bg-black/60 px-4 py-2 border-b border-cyber-border flex items-center gap-2">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-cyber-red"></div>
            <div className="w-3 h-3 rounded-full bg-cyber-amber"></div>
            <div className="w-3 h-3 rounded-full bg-cyber-green"></div>
          </div>
          <span className="font-mono text-xs text-cyber-muted ml-2">sys/ai_operator_trace.log</span>
        </div>

        <div className="flex-1 p-4 overflow-y-auto font-mono text-sm relative scanline" ref={scrollRef}>
          <AnimatePresence>
            {logs.map((log, i) => {
              let color = 'text-cyber-muted';
              if (log.type === 'error') color = 'text-cyber-red';
              if (log.type === 'warn') color = 'text-cyber-amber';
              if (log.type === 'success') color = 'text-cyber-green';
              if (log.type === 'info') color = 'text-cyber-cyan';

              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`mb-2 ${color}`}
                >
                  <span className="text-cyber-muted mr-3">[{log.time}]</span>
                  {log.text}
                </motion.div>
              );
            })}
          </AnimatePresence>
          <div className="flex items-center gap-2 mt-2">
            <span className="w-2 h-4 bg-cyber-cyan animate-pulse"></span>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default Console;

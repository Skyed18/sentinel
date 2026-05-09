import { motion } from "framer-motion";
import Particles from "react-tsparticles";
import { loadSlim } from "tsparticles-slim";

export default function PhaseCard({ onClose, data }) {
  const particlesInit = async (engine) => {
    await loadSlim(engine);
  };

  if (!data) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm overflow-hidden">
      {/* PARTICLES */}
      <Particles
        id="tsparticles"
        init={particlesInit}
        options={{
          background: {
            color: "transparent",
          },
          particles: {
            number: {
              value: 60,
            },
            color: {
              value: ["#00F5FF", "#00FFC6"],
            },
            links: {
              enable: true,
              color: "#00F5FF",
              opacity: 0.2,
            },
            move: {
              enable: true,
              speed: 1,
            },
            opacity: {
              value: 0.5,
            },
            size: {
              value: { min: 1, max: 4 },
            },
          },
        }}
        className="absolute inset-0 pointer-events-none"
      />

      {/* CARD */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        whileHover={{ scale: 1.02 }}
        className="relative z-10 w-[600px] rounded-[28px]
        bg-[#030a14]/80 backdrop-blur-xl
        border border-cyan-400/30
        shadow-[0_0_40px_rgba(0,255,255,0.15)]
        p-8 overflow-hidden group"
      >
        {/* Glow Sweep */}
        <motion.div
          animate={{ x: ["-100%", "200%"] }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute top-0 left-0 w-40 h-full
          bg-gradient-to-r from-transparent
          via-cyan-300/20 to-transparent
          skew-x-12 pointer-events-none"
        />

        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-cyan-400 hover:text-white transition-colors"
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="18" y1="6" x2="6" y2="18"></line>
            <line x1="6" y1="6" x2="18" y2="18"></line>
          </svg>
        </button>

        <p className="text-cyan-300 uppercase tracking-[0.3em] text-sm mb-2 font-mono">
          {data.label}
        </p>

        <h1 className="text-white text-5xl font-bold mb-6 tracking-tight">
          {data.title}
        </h1>

        <div className="flex flex-wrap gap-3 mt-8">
          {data.tags.map((item) => (
            <motion.div
              whileHover={{ scale: 1.05, backgroundColor: "rgba(34, 211, 238, 0.2)" }}
              key={item}
              className="px-4 py-2 rounded-full
              bg-cyan-400/10 border border-cyan-300/30
              text-cyan-200 font-medium font-mono text-sm shadow-[0_0_10px_rgba(34,211,238,0.1)]"
            >
              {item}
            </motion.div>
          ))}
        </div>
        
        {/* Decorative Grid Lines */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] bg-[linear-gradient(rgba(255,255,255,1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,1)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
      </motion.div>
    </div>
  );
}

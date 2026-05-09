import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import CountUpNumber from './CountUpNumber';
import ScrambledText from './ScrambledText';
import { ArrowRight, Box } from 'lucide-react';
import { animate, stagger } from 'animejs';

const Hero = ({ onViewArchitecture }) => {
  useEffect(() => {
    // We animate strokeDashoffset directly since createDrawable is optimized for paths, 
    // but we are using a real 3D text font here.
    animate('.line', {
      strokeDashoffset: [1500, 0],
      ease: 'inOutQuad',
      duration: 3000,
      delay: stagger(250)
    });
  }, []);

  return (
    <section className="min-h-screen flex flex-col justify-center items-center pt-20 relative">



      {/* Headline (Animated 3D Text in iOS Glass Card) */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full max-w-5xl mx-4 flex justify-center mb-10 px-8 py-10 bg-[#060a14]/40 backdrop-blur-2xl border border-[#14F195]/20 rounded-[2.5rem] shadow-[0_16px_40px_rgba(0,0,0,0.5)] relative overflow-hidden"
      >
        {/* Subtle top glare/highlight for iOS glass effect */}
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent opacity-50"></div>
        
        <svg viewBox="0 0 800 150" className="w-full h-auto text-cyber-green drop-shadow-[0_0_15px_rgba(0,255,136,0.4)] relative z-10">
          <defs>
            <linearGradient id="cyber-gradient" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#00ff88" />
              <stop offset="100%" stopColor="#00e5ff" />
            </linearGradient>
            <style>
              {`
                .text-3d-bg {
                  font-family: 'Space Grotesk', sans-serif;
                  font-weight: 800;
                  font-size: 130px;
                  fill: rgba(0, 255, 136, 0.15);
                  stroke: rgba(0, 255, 136, 0.3);
                  stroke-width: 1px;
                }
                .line {
                  font-family: 'Space Grotesk', sans-serif;
                  font-weight: 800;
                  font-size: 130px;
                  fill: transparent;
                  stroke: url(#cyber-gradient);
                  stroke-width: 3px;
                  stroke-dasharray: 1500;
                  stroke-dashoffset: 1500;
                  stroke-linecap: round;
                  stroke-linejoin: round;
                }
              `}
            </style>
          </defs>
          <g transform="translate(400, 110)">
            {/* 3D Background / Extrusion */}
            <text className="text-3d-bg" textAnchor="middle" dx="8" dy="8">SENTINEL</text>
            <text className="text-3d-bg" textAnchor="middle" dx="6" dy="6">SENTINEL</text>
            <text className="text-3d-bg" textAnchor="middle" dx="4" dy="4">SENTINEL</text>
            <text className="text-3d-bg" textAnchor="middle" dx="2" dy="2">SENTINEL</text>
            
            {/* Top Border Animation */}
            <text className="line" textAnchor="middle">SENTINEL</text>
          </g>
        </svg>
      </motion.div>

      {/* Subheadline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.6, ease: "easeOut" }}
      >
        <ScrambledText
          as="p"
          text="AI agents continuously detect vulnerabilities, synthesize security patches, validate via multi-agent consensus, and deploy hardened contracts without human intervention."
          className="text-lg md:text-xl text-white font-medium drop-shadow-md text-center max-w-2xl mb-10"
        />
      </motion.div>

      {/* CTAs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.8, ease: "easeOut" }}
        className="flex flex-col sm:flex-row gap-4 mb-20"
      >

        <button 
          onClick={onViewArchitecture}
          className="px-8 py-3 rounded-lg glass-panel hover:bg-white/5 transition-colors text-white font-medium flex items-center gap-2 cursor-pointer"
        >
          <Box size={18} className="text-cyber-cyan" />
          View Architecture
        </button>
      </motion.div>



    </section>
  );
};

export default Hero;

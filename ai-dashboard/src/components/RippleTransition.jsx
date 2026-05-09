import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const RippleTransition = ({ active, position, onComplete }) => {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{ 
            scale: 0, 
            opacity: 1, 
            borderRadius: '40% 60% 70% 30% / 40% 50% 60% 50%' 
          }}
          animate={{ 
            scale: 250, // Massive scale to cover the screen
            rotate: 720,
            borderRadius: ['40% 60% 70% 30%', '60% 40% 30% 70%', '50% 50% 50% 50%'] 
          }}
          exit={{ opacity: 0, transition: { duration: 0.6, ease: "easeOut" } }}
          transition={{ duration: 1.4, ease: [0.6, 0.01, -0.05, 0.95] }}
          onAnimationComplete={onComplete}
          style={{
            position: 'fixed',
            left: position?.x || '50%',
            top: position?.y || '50%',
            width: '2vw',
            height: '2vw',
            marginLeft: '-1vw',
            marginTop: '-1vw',
            background: 'radial-gradient(circle at center, #14F195 0%, #050508 80%)',
            boxShadow: '0 0 100px #14F195, inset 0 0 50px #00e5ff',
            pointerEvents: 'none',
            zIndex: 9999, // Extremely high z-index to cover everything
            transformOrigin: 'center center'
          }}
        />
      )}
    </AnimatePresence>
  );
};

export default RippleTransition;

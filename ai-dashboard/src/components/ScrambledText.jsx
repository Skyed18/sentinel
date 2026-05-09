import React, { useRef, useEffect } from 'react';
import { useInView } from 'framer-motion';
import { animate, scrambleText } from 'animejs';

const ScrambledText = ({ 
  text, 
  as: Component = 'span', 
  className = '', 
  loop = false, 
  loopDelay = 1000 
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: !loop, margin: "0px 0px -50px 0px" });

  useEffect(() => {
    if (isInView && ref.current) {
      const animation = animate(ref.current, {
        innerHTML: scrambleText({ 
          text: text,
          chars: 'A-Za-z0-9!%#_',
          revealRate: 50,
          settleDuration: 300,
          from: 'left'
        }),
        duration: 1500,
        loop: loop,
        loopDelay: loopDelay,
      });

      return () => {
        if (animation) animation.pause();
      };
    }
  }, [isInView, text, loop, loopDelay]);

  return <Component ref={ref} className={className}>{text}</Component>;
};

export default ScrambledText;

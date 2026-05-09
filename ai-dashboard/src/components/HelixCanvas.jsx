import React, { useRef, useEffect } from 'react';

const HelixCanvas = ({ stageIndex, status, progress, findings }) => {
  const canvasRef = useRef(null);
  const stateRef = useRef({ stageIndex, status, progress });

  useEffect(() => {
    stateRef.current = { stageIndex, status, progress };
  }, [stageIndex, status, progress]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let animationId;
    
    let rotation = 0;
    let time = 0;
    
    // Spark particles for transition
    let sparks = [];
    // Stream particles for loading
    let streamParticles = [];
    // Rung flash states
    let rungFlashes = Array(40).fill(0);
    let lastRungFlashTime = 0;
    
    // Shudder animation state
    let shudderTime = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent.clientWidth;
      canvas.height = parent.clientHeight;
    };
    window.addEventListener('resize', resize);
    resize();

    const render = () => {
      time += 16; // approx 16ms per frame
      const { stageIndex, status, progress } = stateRef.current;
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;

      ctx.clearRect(0, 0, width, height);

      // Handle Shudder
      let shudderOffsetX = 0;
      if (status === 'failed') {
        shudderTime += 16;
        if (shudderTime < 400) {
          // decaying oscillation
          const decay = 1 - (shudderTime / 400);
          shudderOffsetX = Math.sin(shudderTime * 0.05) * 3 * decay;
        }
      } else {
        shudderTime = 0;
      }

      ctx.save();
      ctx.translate(shudderOffsetX, 0);

      // Determine rotation speed
      let targetSpeed = 0.005; // 6 seconds per rotation ~ 2*PI / (6000/16)
      if (status === 'loading') targetSpeed = 0.001; // 20% speed
      if (status === 'transitioning') targetSpeed = 0.015; // 3x speed
      if (status === 'rolling_back') targetSpeed = -0.015;

      // Smoothly approach target speed (basic ease)
      // Actually, let's just snap for simplicity or interpolate
      rotation += targetSpeed * 16; 

      // Helix configuration
      const numSegments = 40;
      const helixRadius = width * 0.15;
      const helixHeight = height * 1.2;
      const segmentHeight = helixHeight / numSegments;
      const startY = -helixHeight / 2;
      const twists = 2.5; // full rotations from top to bottom

      // Pre-calculate 3D points
      const points = [];
      for (let i = 0; i <= numSegments; i++) {
        const y = startY + (i * segmentHeight);
        const thetaOffset = (i / numSegments) * Math.PI * 2 * twists;
        
        // Strand 1
        const theta1 = rotation + thetaOffset;
        const x1 = Math.cos(theta1) * helixRadius;
        const z1 = Math.sin(theta1) * helixRadius;
        
        // Strand 2
        const theta2 = theta1 + Math.PI;
        const x2 = Math.cos(theta2) * helixRadius;
        const z2 = Math.sin(theta2) * helixRadius;

        // Is this rung a mount? (Every 7th rung, offset so it maps nicely to stages)
        // Let's say stage mounts are at specific indices
        const isMount = i > 0 && i < numSegments && i % 5 === 0;
        const mountStageIndex = isMount ? Math.floor(i / 5) - 1 : -1;

        points.push({
          y,
          s1: { x: x1, y, z: z1 },
          s2: { x: x2, y, z: z2 },
          isMount,
          mountStageIndex,
          i
        });
      }

      // Sort points by z for simple depth sorting
      // Actually we sort the segments, rungs, and mounts
      const renderQueue = [];

      // Add Rungs
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        const zCenter = (p.s1.z + p.s2.z) / 2;
        renderQueue.push({ type: 'rung', p, z: zCenter });
      }

      // Add Strand Segments
      for (let i = 0; i < points.length - 1; i++) {
        const p1 = points[i];
        const p2 = points[i + 1];
        
        const z1 = (p1.s1.z + p2.s1.z) / 2;
        renderQueue.push({ type: 'strand', strand: 1, p1: p1.s1, p2: p2.s1, index: i, z: z1 });
        
        const z2 = (p1.s2.z + p2.s2.z) / 2;
        renderQueue.push({ type: 'strand', strand: 2, p1: p1.s2, p2: p2.s2, index: i, z: z2 });
      }

      // Add Mounts
      for (let i = 0; i < points.length; i++) {
        const p = points[i];
        if (p.isMount) {
          const zCenter = (p.s1.z + p.s2.z) / 2;
          renderQueue.push({ type: 'mount', p, z: zCenter });
        }
      }

      renderQueue.sort((a, b) => a.z - b.z);

      // Perspective projection helper
      const fov = 800;
      const project = (x, y, z) => {
        const scale = fov / (fov + z + 200); // add offset to z so we don't divide by 0
        return {
          px: cx + x * scale,
          py: cy + y * scale,
          scale
        };
      };

      // Shimmer logic
      if (time - lastRungFlashTime > 2000 && status === 'idle') {
        // start shimmer bottom up
        // simplistic implementation: just light them up based on time
      }

      const activeColor = status === 'failed' ? '#EF4444' : '#14F195';
      const activeColorRGB = status === 'failed' ? '239,68,68' : '20,241,149';

      // Draw Queue
      renderQueue.forEach(item => {
        if (item.type === 'strand') {
          const { px: px1, py: py1, scale: s1 } = project(item.p1.x, item.p1.y, item.p1.z);
          const { px: px2, py: py2, scale: s2 } = project(item.p2.x, item.p2.y, item.p2.z);
          
          ctx.beginPath();
          ctx.moveTo(px1, py1);
          ctx.lineTo(px2, py2);
          
          // Base style
          ctx.lineWidth = 4 * ((s1+s2)/2);
          ctx.strokeStyle = `rgba(20, 241, 149, ${0.1 + ((s1+s2)/2)*0.2})`;
          
          // Pulse if active loading
          // Need to know if this segment is near the active mount
          // Simplification: just pulse the whole strand if loading
          if (status === 'loading') {
            const pulse = (Math.sin(time / 200) + 1) / 2; // 0 to 1
            ctx.strokeStyle = `rgba(${activeColorRGB}, ${0.4 + pulse * 0.6})`;
          }
          if (status === 'failed') {
            const pulse = (Math.sin(time / 100) + 1) / 2;
            ctx.strokeStyle = `rgba(239, 68, 68, ${0.4 + pulse * 0.6})`;
          }

          ctx.stroke();

          // Hash marks (micro-detail)
          ctx.lineWidth = 1 * ((s1+s2)/2);
          ctx.strokeStyle = `rgba(${activeColorRGB}, 0.2)`;
          const dx = px2 - px1;
          const dy = py2 - py1;
          const len = Math.sqrt(dx*dx + dy*dy);
          for(let d=0; d<len; d+=12 * ((s1+s2)/2)) {
            const hx = px1 + (dx * d/len);
            const hy = py1 + (dy * d/len);
            // perpendicular vector
            const nx = -dy/len * 4 * ((s1+s2)/2);
            const ny = dx/len * 4 * ((s1+s2)/2);
            ctx.beginPath();
            ctx.moveTo(hx, hy);
            ctx.lineTo(hx + nx, hy + ny);
            ctx.stroke();
          }

        } else if (item.type === 'rung') {
          const { px: px1, py: py1, scale: s1 } = project(item.p.s1.x, item.p.s1.y, item.p.s1.z);
          const { px: px2, py: py2, scale: s2 } = project(item.p.s2.x, item.p.s2.y, item.p.s2.z);
          
          const s = (s1+s2)/2;
          ctx.lineWidth = 2 * s;
          
          // Pulse logic
          let rungColor = '#38BDF8';
          let rungAlpha = 0.3 * s;
          
          // Sequential flash
          if (status === 'transitioning') {
            const flashIdx = Math.floor(((time % 900) / 900) * numSegments);
            if (item.p.i === numSegments - flashIdx) {
              rungColor = '#14F195';
              rungAlpha = 1.0;
            }
          } else if (status === 'rolling_back') {
            const flashIdx = Math.floor(((time % 900) / 900) * numSegments);
            if (item.p.i === flashIdx) {
              rungColor = '#F59E0B';
              rungAlpha = 1.0;
            }
          } else {
            // Idle bottom-up shimmer
            const flashPhase = (time % 2000) / 2000;
            const myPhase = 1 - (item.p.i / numSegments);
            if (Math.abs(flashPhase - myPhase) < 0.1) {
              rungAlpha = 0.8 * s;
            }
          }

          ctx.strokeStyle = `rgba(56, 189, 248, ${rungAlpha})`; // fallback
          if (rungAlpha > 0.5) {
             ctx.shadowBlur = 10;
             ctx.shadowColor = rungColor;
             ctx.strokeStyle = rungColor;
          }

          // I-beam shape (3 parallel lines)
          const dx = px2 - px1;
          const dy = py2 - py1;
          const len = Math.sqrt(dx*dx + dy*dy);
          const nx = -dy/len * 3 * s;
          const ny = dx/len * 3 * s;

          ctx.beginPath();
          ctx.moveTo(px1, py1); ctx.lineTo(px2, py2);
          ctx.moveTo(px1 + nx, py1 + ny); ctx.lineTo(px2 + nx, py2 + ny);
          ctx.moveTo(px1 - nx, py1 - ny); ctx.lineTo(px2 - nx, py2 - ny);
          ctx.stroke();

          ctx.shadowBlur = 0;

        } else if (item.type === 'mount') {
          const cx_m = (item.p.s1.x + item.p.s2.x)/2;
          const cz_m = (item.p.s1.z + item.p.s2.z)/2;
          
          // Rise animation if active
          let myY = item.p.s1.y;
          if (item.p.mountStageIndex === stageIndex) {
            // translate Y -8px if transitioning (oversimplified)
          }

          const { px, py, scale } = project(cx_m, myY, cz_m);
          
          // Backing plate
          const isActive = item.p.mountStageIndex === stageIndex;
          const radius = isActive ? 30 * scale : 20 * scale;
          
          ctx.beginPath();
          for (let i = 0; i < 6; i++) {
            const a = (Math.PI * 2 / 6) * i + (rotation*2); // spin backing plate slightly
            const hx = px + Math.cos(a) * radius;
            const hy = py + Math.sin(a) * radius;
            if (i===0) ctx.moveTo(hx, hy);
            else ctx.lineTo(hx, hy);
          }
          ctx.closePath();
          ctx.fillStyle = isActive ? `rgba(${activeColorRGB}, 0.1)` : 'rgba(20, 241, 149, 0.05)';
          ctx.fill();
          ctx.strokeStyle = isActive ? `rgba(${activeColorRGB}, 0.8)` : 'rgba(20, 241, 149, 0.3)';
          ctx.lineWidth = 1.5 * scale;
          ctx.stroke();

          // If active and loading, draw amber arc
          if (isActive && (status === 'loading' || status === 'failed')) {
            const arcColor = status === 'failed' ? '#EF4444' : '#F59E0B';
            ctx.beginPath();
            const startAngle = -Math.PI / 2;
            const endAngle = startAngle + (progress * Math.PI * 2);
            ctx.arc(px, py, radius + 10 * scale, startAngle, endAngle);
            ctx.strokeStyle = arcColor;
            ctx.lineWidth = 3 * scale;
            ctx.shadowBlur = 10;
            ctx.shadowColor = arcColor;
            ctx.stroke();
            ctx.shadowBlur = 0;
            
            // Comet tail effect could be done with multiple fading arcs, 
            // simplified here for performance
          }

          // Transition flash
          if (isActive && status === 'transitioning') {
            // Simplistic expanding ring
            const tProgress = (time % 900) / 900;
            if (tProgress < 0.3) { // first 300ms
              const ringRadius = radius + 10 * scale + (tProgress * 100 * scale);
              ctx.beginPath();
              ctx.arc(px, py, ringRadius, 0, Math.PI * 2);
              ctx.strokeStyle = `rgba(20, 241, 149, ${1 - (tProgress/0.3)})`;
              ctx.lineWidth = 2;
              ctx.stroke();
            }
          }
        }
      });

      ctx.restore();

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <div className="absolute inset-0 bg-[#0A0E1A] overflow-hidden">
      <canvas ref={canvasRef} className="w-full h-full block" />
      {/* Overlay gradient to blend edges if needed */}
      <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[#0A0E1A] to-transparent" />
    </div>
  );
};

export default HelixCanvas;

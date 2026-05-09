import React, { useEffect, useRef } from 'react';

const ParticleBackground = () => {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d'); 
    let animationFrameId;
    
    const CELL_SIZE = 28;
    let cols, rows;
    
    const resizeCanvas = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      cols = Math.ceil(canvas.width / CELL_SIZE);
      rows = Math.ceil(canvas.height / CELL_SIZE);
    };
    
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    // Active illuminated squares
    const squares = [];
    const maxSquares = 350; // Dense matrix
    
    // Theme Colors: Cyber Teal, Cyan, and deep muted variations
    const colors = ['#14F195', '#38BDF8', '#064e3b', '#0f766e', '#14F195', '#14F195'];

    // Initialize random squares
    for (let i = 0; i < maxSquares; i++) {
      squares.push({
        c: Math.floor(Math.random() * 200), // temporary, will wrap
        r: Math.floor(Math.random() * 200),
        color: colors[Math.floor(Math.random() * colors.length)],
        speed: (Math.random() * 0.02) + 0.008,
        phase: Math.random() * Math.PI * 2,
        hasLines: Math.random() > 0.65,
        lineDir: Math.floor(Math.random() * 4) // 0: right, 1: down, 2: left, 3: up
      });
    }

    const animate = () => {
      // Clear canvas (reveals parent #050508 background)
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      // Draw very faint global grid lines for structure
      ctx.strokeStyle = 'rgba(20, 241, 149, 0.02)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for(let i = 0; i <= cols; i++) {
        ctx.moveTo(i * CELL_SIZE, 0);
        ctx.lineTo(i * CELL_SIZE, canvas.height);
      }
      for(let j = 0; j <= rows; j++) {
        ctx.moveTo(0, j * CELL_SIZE);
        ctx.lineTo(canvas.width, j * CELL_SIZE);
      }
      ctx.stroke();
      
      // Update and draw illuminated squares
      squares.forEach(sq => {
        sq.phase += sq.speed;
        
        // When phase completes a full sine cycle, randomly move it to a new location
        if (sq.phase > Math.PI * 2) {
          sq.phase = 0;
          if (Math.random() > 0.4) {
            sq.c = Math.floor(Math.random() * cols);
            sq.r = Math.floor(Math.random() * rows);
            sq.color = colors[Math.floor(Math.random() * colors.length)];
          }
        }
        
        // Sine wave opacity (0 to 1)
        const currentOpacity = (Math.sin(sq.phase - Math.PI/2) + 1) / 2;
        
        if (currentOpacity > 0.02) {
          const x = sq.c * CELL_SIZE;
          const y = sq.r * CELL_SIZE;
          
          // Draw Solid Square
          ctx.globalAlpha = currentOpacity * 0.8;
          ctx.fillStyle = sq.color;
          // Add a tiny 1px gap padding so they don't bleed into grid lines perfectly
          ctx.fillRect(x + 2, y + 2, CELL_SIZE - 4, CELL_SIZE - 4);
          
          // Draw glowing circuit lines branching off
          if (sq.hasLines) {
             ctx.globalAlpha = currentOpacity * 0.4;
             ctx.strokeStyle = sq.color;
             ctx.lineWidth = 1.5;
             ctx.beginPath();
             
             // Trace a line outside the cell based on random direction
             if (sq.lineDir === 0) { // Right
               ctx.moveTo(x + CELL_SIZE, y + CELL_SIZE / 2);
               ctx.lineTo(x + CELL_SIZE * 2, y + CELL_SIZE / 2);
             } else if (sq.lineDir === 1) { // Down
               ctx.moveTo(x + CELL_SIZE / 2, y + CELL_SIZE);
               ctx.lineTo(x + CELL_SIZE / 2, y + CELL_SIZE * 2);
             } else if (sq.lineDir === 2) { // Left
               ctx.moveTo(x, y + CELL_SIZE / 2);
               ctx.lineTo(x - CELL_SIZE, y + CELL_SIZE / 2);
             } else { // Up
               ctx.moveTo(x + CELL_SIZE / 2, y);
               ctx.lineTo(x + CELL_SIZE / 2, y - CELL_SIZE);
             }
             
             ctx.stroke();
          }
        }
      });
      
      // Create a 3D space / void behind the SENTINEL logo by erasing the center
      const centerX = canvas.width / 2;
      // Logo is approximately at 35% of the screen height
      const centerY = canvas.height * 0.35; 
      
      ctx.globalCompositeOperation = 'destination-out';
      
      // Elliptical gradient to match the wide text
      const gradient = ctx.createRadialGradient(centerX, centerY, 50, centerX, centerY, 500);
      gradient.addColorStop(0, 'rgba(0,0,0,1)');   // Fully erase the center
      gradient.addColorStop(0.5, 'rgba(0,0,0,0.8)'); // Heavily faded
      gradient.addColorStop(1, 'rgba(0,0,0,0)');   // Normal matrix
      
      ctx.fillStyle = gradient;
      ctx.beginPath();
      // Draw a wide ellipse covering the logo area
      ctx.ellipse(centerX, centerY, 600, 250, 0, 0, Math.PI * 2);
      ctx.fill();
      
      // Restore default blending
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1.0;
      
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
};

export default ParticleBackground;

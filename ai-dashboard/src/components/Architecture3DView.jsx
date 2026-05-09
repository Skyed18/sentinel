import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { ArrowLeft } from 'lucide-react';
import PhaseCard from './PhaseCard';

const Architecture3DView = ({ onBack }) => {
  const mountRef = useRef(null);
  const [activeCard, setActiveCard] = useState(null);

  const phaseDetails = {
    p1: { label: 'Phase 1', title: 'Admission', tags: ['Redis Streams', 'TVL Queue', 'Backpressure'] },
    p2: { label: 'Phase 2', title: 'Detection Matrix', tags: ['Static', 'Symbolic', 'LLM', 'Behavioral', 'Proxy'] },
    p3: { label: 'Phase 3', title: 'Routing', tags: ['Confidence Score', 'Fast Path', 'Medium Path', 'Slow Path'] },
    p4: { label: 'Phase 4', title: 'Synthesis', tags: ['Parallel Patches', 'Blast-Radius Filter'] },
    p5: { label: 'Phase 5', title: 'Validation', tags: ['Vuln Removal', 'Gas Limits', 'Semantic Check'] },
    p6: { label: 'Phase 6', title: 'Deployment', tags: ['UUPS Proxy', 'Post-Deploy Monitor'] },
    kb: { label: 'Phase 7', title: 'Knowledge Sync', tags: ['Vector DB', 'Exploit Signatures', 'Verified Patches'], color: '#00e5ff' },
    rl: { label: 'System', title: 'RL Agent', tags: ['Continuous Learning', 'Policy Optimization'], color: '#00e5ff' },
    risk: { label: 'System', title: 'Blast Radius Engine', tags: ['TVL Impact', 'Oracle Exposure', 'Liquidity Reach'], color: '#00e5ff' },
    safe: { label: 'System', title: 'Safety Layer', tags: ['Event Bus', 'Health Certs', 'Rollbacks'] },
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // SCENE SETUP
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#030108'); // deep cosmic black
    scene.fog = new THREE.FogExp2('#030108', 0.001);

    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 1, 4000);
    camera.position.set(-100, 50, 350);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.05;
    controls.maxDistance = 2000;

    // ATOMIC ENVIRONMENT
    const ambient = new THREE.AmbientLight(0x404040, 2);
    scene.add(ambient);

    // 1. BACKGROUND WAVES (Interactive Particle Ocean)
    const wSegs = 250;
    const hSegs = 250;
    const bgCount = wSegs * hSegs;
    const bgGeo = new THREE.BufferGeometry();
    const bgPos = new Float32Array(bgCount * 3);
    
    let idx = 0;
    for (let i = 0; i < wSegs; i++) {
      for (let j = 0; j < hSegs; j++) {
        let x = (i / wSegs - 0.5) * 16000;
        let y = (j / hSegs - 0.5) * 16000;
        let z = -1000; // Deep backdrop plane

        bgPos[idx*3] = x;
        bgPos[idx*3+1] = y;
        bgPos[idx*3+2] = z;
        idx++;
      }
    }
    bgGeo.setAttribute('position', new THREE.BufferAttribute(bgPos, 3));

    const canvas = document.createElement('canvas');
    canvas.width = 32; canvas.height = 32;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(16,16,0, 16,16,16);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(0.2, 'rgba(255,255,255,0.6)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0,0,32,32);
    const pTex = new THREE.CanvasTexture(canvas);

    const bgMat = new THREE.ShaderMaterial({
      uniforms: { 
        time: { value: 0 }, 
        pointTexture: { value: pTex },
        uMouse: { value: new THREE.Vector3(0, 0, -1000) }
      },
      vertexShader: `
        uniform float time;
        uniform vec3 uMouse;
        varying vec3 vColor;
        
        void main() {
          vec3 pos = position;
          
          // Massive slow background ocean waves
          float t = time * 0.5;
          float wave = sin(pos.x * 0.001 + t) * cos(pos.y * 0.001 + t * 0.8);
          float wave2 = sin(pos.x * 0.002 - t * 1.2) * 0.5;
          
          pos.z += (wave + wave2) * 300.0; // Huge waves
          
          // Mouse interaction (repel/pull)
          float dist = distance(pos.xy, uMouse.xy);
          float interaction = smoothstep(1500.0, 0.0, dist);
          pos.z += interaction * 800.0; // Rise up immensely towards camera

          // Color based on height (Deep space to purple/cyan peaks)
          float h = clamp((pos.z + 1000.0) / 800.0, 0.0, 1.0); // normalized height
          
          vec3 baseColor = vec3(0.01, 0.08, 0.20); // Bright cyber blue background
          vec3 peakColor = vec3(0.6, 0.0, 1.0); // Bright purple 
          vec3 highlight = vec3(0.0, 1.0, 1.0); // Cyan tip
          
          vec3 mixed = mix(baseColor, peakColor, h);
          if (h > 0.6) {
             mixed = mix(mixed, highlight, (h - 0.6) * 2.5);
          }
          vColor = mixed;

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          
          // Ensure points are always visible even when zoomed far out
          float size = 15.0 * (500.0 / -mvPosition.z);
          gl_PointSize = clamp(size, 3.0, 20.0); // Minimum 3px!
          
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D pointTexture;
        varying vec3 vColor;
        void main() {
          gl_FragColor = vec4(vColor, 1.0) * texture2D(pointTexture, gl_PointCoord);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    const bgSystem = new THREE.Points(bgGeo, bgMat);
    scene.add(bgSystem);

    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Custom animation values mapping
    let activeAnimations = [];
    const animateValue = (start, end, duration, onUpdate, easing = x => x) => {
      const startTime = performance.now();
      activeAnimations.push({ start, end, duration, startTime, onUpdate, easing });
    };

    const easeOutExpo = x => x === 1 ? 1 : 1 - Math.pow(2, -10 * x);

    // Intro State
    mainGroup.rotation.z = -Math.PI / 2;
    mainGroup.position.x = 300;
    mainGroup.position.z = -500;
    let currentSpinSpeed = 0.08;

    setTimeout(() => {
      animateValue(-Math.PI / 2, 0, 1800, v => mainGroup.rotation.z = v, easeOutExpo);
      animateValue(300, 0, 1800, v => mainGroup.position.x = v, easeOutExpo);
      animateValue(-500, 0, 1800, v => mainGroup.position.z = v, easeOutExpo);
      animateValue(0.08, 0.005, 2400, v => currentSpinSpeed = v, easeOutExpo);
    }, 100);

    // 2. VOLUMETRIC SEPTAGON (7-Sided Prism Plasma Crystal)
    const pCount = 150000;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    const pCol = new Float32Array(pCount * 3);
    
    for (let i = 0; i < pCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const N = 7; // Septagon
      
      // Calculate radius for a perfect 7-sided polygon (rotated so a point is at the top)
      const offsetTheta = theta - Math.PI / 2;
      const angle = offsetTheta - (2 * Math.PI / N) * Math.floor((N * offsetTheta + Math.PI) / (2 * Math.PI));
      const r2d = 180 * Math.cos(Math.PI / N) / Math.cos(angle);

      // 70% particles on the outer shell, 30% filling the volume for dense glow
      let r = r2d;
      if (Math.random() < 0.3) {
        r = r2d * Math.sqrt(Math.random());
      }

      pPos[i*3] = r * Math.cos(theta); // X
      pPos[i*3+1] = r * Math.sin(theta); // Y
      pPos[i*3+2] = (Math.random() - 0.5) * 120; // Z thickness (thick coin/prism shape)

      // Base color mix
      const color = new THREE.Color();
      if (Math.random() > 0.5) {
        color.lerpColors(new THREE.Color(0x00e5ff), new THREE.Color(0x14f195), Math.random());
      } else {
        color.lerpColors(new THREE.Color(0x0a0514), new THREE.Color(0x00e5ff), Math.random());
      }

      pCol[i*3] = color.r;
      pCol[i*3+1] = color.g;
      pCol[i*3+2] = color.b;
    }
    
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

    // Custom Shader Material for Plasma Ball movement
    const pMat = new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 },
        pointTexture: { value: pTex }
      },
      vertexShader: `
        uniform float time;
        attribute vec3 color;
        varying vec3 vColor;
        
        void main() {
          vColor = color;
          vec3 pos = position;
          
          // Plasma surface flow: physically move particles organically
          float t = time * 0.8;
          vec3 shift = vec3(
            sin(pos.y * 0.03 + t) * cos(pos.z * 0.02 + t),
            cos(pos.z * 0.03 + t) * sin(pos.x * 0.02 + t),
            sin(pos.x * 0.03 + t) * cos(pos.y * 0.02 + t)
          );
          
          // Apply gentle shift to maintain the sharp Septagon geometric shape
          pos += shift * 10.0; 

          vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
          gl_PointSize = 3.0 * (300.0 / -mvPosition.z);
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        uniform sampler2D pointTexture;
        varying vec3 vColor;
        void main() {
          gl_FragColor = vec4(vColor, 1.0) * texture2D(pointTexture, gl_PointCoord);
        }
      `,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
    
    const particleSystem = new THREE.Points(pGeo, pMat);
    mainGroup.add(particleSystem);

    // Intense ambient light from the core
    const coreLight = new THREE.PointLight(0x00e5ff, 10, 2500);
    mainGroup.add(coreLight);

    // ARCHITECTURE NODES (True Glass Cards - Scaled Down Extra)
    const createNode = (id, title, details, pos, hexColor) => {
      const w = 160;
      const h = 90;
      
      const c = document.createElement('canvas');
      c.width = w * 2;
      c.height = h * 2;
      const ct = c.getContext('2d');
      ct.scale(2, 2);

      // Top Border Accent
      ct.fillStyle = hexColor;
      ct.beginPath();
      ct.roundRect(0, 0, w, 3, [8, 8, 0, 0]);
      ct.fill();

      // Outer crisp white rim
      ct.strokeStyle = 'rgba(255,255,255,0.3)';
      ct.lineWidth = 1;
      ct.beginPath();
      ct.roundRect(0, 0, w, h, 8);
      ct.stroke();

      // Text Title
      ct.fillStyle = '#FFFFFF';
      ct.font = 'bold 12px Inter, sans-serif';
      ct.fillText(title, 12, 20);

      // Text Details
      ct.fillStyle = '#cbd5e1';
      ct.font = '8px Inter, sans-serif';
      const words = details.split(' ');
      let line = '';
      let startY = 35;
      for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + ' ';
        let metrics = ct.measureText(testLine);
        if (metrics.width > w - 24 && n > 0) {
          ct.fillText(line, 12, startY);
          line = words[n] + ' ';
          startY += 12;
        } else {
          line = testLine;
        }
      }
      ct.fillText(line, 12, startY);

      const tex = new THREE.CanvasTexture(c);
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      
      const uiMat = new THREE.MeshBasicMaterial({ 
        map: tex, 
        transparent: true, 
        side: THREE.DoubleSide,
        depthWrite: false
      });
      const uiMesh = new THREE.Mesh(new THREE.PlaneGeometry(w/2, h/2), uiMat);

      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x0f172a,
        transmission: 1.0,
        opacity: 1.0,
        transparent: true,
        roughness: 0.1,
        metalness: 0.1,
        clearcoat: 1.0,
        clearcoatRoughness: 0.1,
        ior: 1.5,
        thickness: 2.0
      });
      const glassMesh = new THREE.Mesh(new THREE.BoxGeometry(w/2, h/2, 2), glassMat);
      
      const group = new THREE.Group();
      uiMesh.position.z = 1.1;
      group.add(glassMesh);
      group.add(uiMesh);
      group.position.copy(pos);
      
      // Store userData for raycasting
      glassMesh.userData = { id: id, isNode: true };
      uiMesh.userData = { id: id, isNode: true };

      mainGroup.add(group);
      return group;
    };

    // SEPTAGON LAYOUT FOR 7 PHASES (Ultra Tight to the Corners)
    const N_NODES = 7;
    const R_layout = 220; 
    const hexZ = 60; 

    const corner = (index) => {
      // Align perfectly with the actual pointy corners of the Septagon!
      const angle = (index * 2 * Math.PI) / N_NODES + Math.PI / 2 + Math.PI / N_NODES;
      return new THREE.Vector3(R_layout * Math.cos(angle), R_layout * Math.sin(angle), hexZ);
    };

    const nodesData = [
      // 7 Corners of the Septagon!
      { id: 'p1', title: 'Phase 1: Admission', desc: 'Redis Streams, TVL priority queue. Ingests and routes contracts via Backpressure.', pos: corner(0), color: '#14F195' },
      { id: 'p2', title: 'Phase 2: Detection', desc: 'Parallel Detection Matrix (5 Agents: Static, Symbolic, LLM, Behavioral, Proxy).', pos: corner(1), color: '#14F195' },
      { id: 'p3', title: 'Phase 3: Routing', desc: 'Correlation Engine calculates Confidence Score. Determines Fast, Medium, or Slow path.', pos: corner(2), color: '#14F195' },
      { id: 'p4', title: 'Phase 4: Synthesis', desc: 'Master Patch Agent generates parallel patches. Filters via blast-radius engine.', pos: corner(3), color: '#14F195' },
      { id: 'p5', title: 'Phase 5: Validation', desc: '5-Gate Pipeline: Vuln removal, Gas limits, Semantic consistency.', pos: corner(4), color: '#14F195' },
      { id: 'p6', title: 'Phase 6: Deployment', desc: 'Deploy Agent executes UUPS Proxy upgrade. Post-Deploy Monitor watches window.', pos: corner(5), color: '#14F195' },
      { id: 'kb', title: 'Phase 7: Knowledge Sync', desc: 'Vector DB stores Exploit Signatures, feeds all layers continuously with verified patches.', pos: corner(6), color: '#00e5ff' },
      
      // Outer Auxiliary Nodes
      { id: 'rl', title: 'RL Agent', desc: 'Continuous learning system. Optimizes patch selection policies based on outcomes.', pos: new THREE.Vector3(R_layout*1.6, 0, -50), color: '#00e5ff' },
      { id: 'risk', title: 'Blast Radius Engine', desc: 'Evaluates TVL impact, Oracle Exposure, and Liquidity reach to enforce invariants.', pos: new THREE.Vector3(-R_layout*1.6, 0, -50), color: '#00e5ff' },
      { id: 'safe', title: 'Safety Layer', desc: 'Asynchronous event bus, health cert rollbacks, and Mainnet shadow fork simulation.', pos: new THREE.Vector3(0, -R_layout*1.6, -50), color: '#14F195' }
    ];

    const nodes = {};
    nodesData.forEach(data => {
      nodes[data.id] = createNode(data.id, data.title, data.desc, data.pos, data.color);
    });

    // PARTICLE BASED DIRECTIONAL FLOW
    const activeFlows = [];
    const createFlow = (fromId, toId, colorHex) => {
      const p1 = nodesData.find(n => n.id === fromId).pos;
      const p2 = nodesData.find(n => n.id === toId).pos;
      
      // Arc curve organically around the septagon
      const mid = new THREE.Vector3().addVectors(p1, p2).multiplyScalar(0.5);
      mid.normalize().multiplyScalar( Math.max(p1.length(), p2.length()) * 1.15 ); 
      
      const curve = new THREE.QuadraticBezierCurve3(p1, mid, p2);
      
      // Faint underlying track
      const trackGeo = new THREE.BufferGeometry().setFromPoints(curve.getPoints(20));
      const trackMat = new THREE.LineBasicMaterial({ 
        color: new THREE.Color(colorHex), 
        transparent: true, 
        opacity: 0.1 
      });
      mainGroup.add(new THREE.Line(trackGeo, trackMat));

      // Particle Stream
      const particleCount = 8;
      const particles = [];
      const pGeo = new THREE.SphereGeometry(2.5, 8, 8);
      const pMat = new THREE.MeshBasicMaterial({ 
        color: new THREE.Color(colorHex),
        transparent: true,
        opacity: 0.9,
        blending: THREE.AdditiveBlending
      });
      
      for (let i=0; i<particleCount; i++) {
         const mesh = new THREE.Mesh(pGeo, pMat);
         mainGroup.add(mesh);
         particles.push({ mesh, offset: i / particleCount });
      }

      activeFlows.push({ curve, particles, speed: 0.002 + Math.random() * 0.001 });
    };

    // Sequential Phase Flow (Green) - Septagon Ring!
    createFlow('p1', 'p2', '#14F195');
    createFlow('p2', 'p3', '#14F195');
    createFlow('p3', 'p4', '#14F195');
    createFlow('p4', 'p5', '#14F195');
    createFlow('p5', 'p6', '#14F195');
    createFlow('p6', 'kb', '#14F195'); 
    createFlow('kb', 'p1', '#14F195'); // Closes the 7-sided loop!

    // Auxiliary Data Feeds (Cyan)
    createFlow('rl', 'p3', '#00e5ff');
    createFlow('rl', 'p4', '#00e5ff');
    createFlow('risk', 'p3', '#00e5ff');
    createFlow('risk', 'p4', '#00e5ff');
    createFlow('safe', 'p5', '#14F195');
    createFlow('safe', 'p6', '#14F195');

    // Mouse Interaction for Ocean & Raycasting
    const uMouse = new THREE.Vector3(0, 0, -1000);
    const targetMouse = new THREE.Vector3(0, 0, -1000);
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();
    let hoveredNode = null;
    
    const handleMouseMove = (e) => {
      const mx = (e.clientX / window.innerWidth) * 2 - 1;
      const my = -(e.clientY / window.innerHeight) * 2 + 1;
      
      mouse.x = mx;
      mouse.y = my;

      const vec = new THREE.Vector3(mx, my, 0.5);
      vec.unproject(camera);
      vec.sub(camera.position).normalize();
      
      // Intersect with Z = -1000 plane
      if (vec.z !== 0) {
        const distance = (-1000 - camera.position.z) / vec.z;
        if (distance > 0) {
          targetMouse.copy(camera.position).add(vec.multiplyScalar(distance));
        }
      }

      // Raycast for nodes
      raycaster.setFromCamera(mouse, camera);
      
      // Collect all node meshes
      const nodeMeshes = [];
      Object.values(nodes).forEach(group => {
        group.children.forEach(child => {
          if (child.userData && child.userData.isNode) {
            nodeMeshes.push(child);
          }
        });
      });

      const intersects = raycaster.intersectObjects(nodeMeshes);
      if (intersects.length > 0) {
        const object = intersects[0].object;
        if (object.userData && object.userData.id) {
          container.style.cursor = 'pointer';
          hoveredNode = object.userData.id;
        } else {
          container.style.cursor = 'default';
          hoveredNode = null;
        }
      } else {
        container.style.cursor = 'default';
        hoveredNode = null;
      }
    };

    const handleClick = () => {
      if (hoveredNode && phaseDetails[hoveredNode]) {
        setActiveCard(hoveredNode);
      }
    };

    renderer.domElement.addEventListener('mousemove', handleMouseMove);
    renderer.domElement.addEventListener('click', handleClick);

    // ANIMATION LOOP
    let time = 0;
    let animationFrameId;

    const animate = () => {
      time += 0.005;

      const now = performance.now();
      for (let i = activeAnimations.length - 1; i >= 0; i--) {
        const anim = activeAnimations[i];
        const rawT = Math.min(1.0, (now - anim.startTime) / anim.duration);
        const t = anim.easing(rawT);
        anim.onUpdate(anim.start + (anim.end - anim.start) * t);
        if (rawT === 1.0) activeAnimations.splice(i, 1);
      }

      // Slowly rotate the complex particle core
      particleSystem.rotation.y += currentSpinSpeed;

      // Update plasma shader time uniform
      if (pMat.uniforms) {
        pMat.uniforms.time.value = time;
      }
      if (bgMat.uniforms) {
        bgMat.uniforms.time.value = time;
        // Smooth cursor follow
        uMouse.lerp(targetMouse, 0.05);
        bgMat.uniforms.uMouse.value.copy(uMouse);
      }

      // Animate flowing particle streams
      activeFlows.forEach(flow => {
        flow.particles.forEach(p => {
          p.offset += flow.speed;
          if (p.offset > 1) p.offset -= 1;
          const pos = flow.curve.getPointAt(p.offset);
          p.mesh.position.copy(pos);
          
          // Make particles fade in at start and out at end
          const distFromEnds = Math.min(p.offset, 1 - p.offset);
          p.mesh.scale.setScalar( Math.min(1, distFromEnds * 4) );
        });
      });

      // Bobbing animation for nodes
      Object.values(nodes).forEach((mesh, idx) => {
        mesh.position.y += Math.sin(time * 2 + idx) * 0.15;
        // Make nodes always face camera
        mesh.quaternion.copy(camera.quaternion);
      });

      controls.update();
      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('mousemove', handleMouseMove);
      renderer.domElement.removeEventListener('click', handleClick);
      cancelAnimationFrame(animationFrameId);
      container.removeChild(renderer.domElement);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative w-full h-screen overflow-hidden">
      <div ref={mountRef} className="absolute inset-0" />
      
      {/* HUD UI */}
      <div className="absolute top-6 left-8 z-10 flex items-center gap-4">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 bg-black/40 backdrop-blur-md border border-white/20 rounded-md text-white hover:bg-white/10 transition-colors group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span className="font-mono text-sm tracking-wider">RETURN</span>
        </button>
      </div>

      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 pointer-events-none text-center">
        <p className="font-mono text-[#14F195] text-sm tracking-widest bg-black/40 backdrop-blur-md px-6 py-2 rounded-full border border-[#14F195]/30">
          LEFT CLICK TO ROTATE • SCROLL TO ZOOM • CLICK ANY NODE TO EXPAND
        </p>
      </div>

      {activeCard && phaseDetails[activeCard] && (
        <PhaseCard 
          data={phaseDetails[activeCard]} 
          onClose={() => setActiveCard(null)} 
        />
      )}
    </div>
  );
};

export default Architecture3DView;

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import SidePanel from './SidePanel';
import ApproverModal from './ApproverModal';

const DEFAULT_STAGES = [
  {
    phase: 'PHASE 00 · ADMISSION', name: 'Contract Admission', desc: 'TVL-ranked, Redis queue, backpressure control',
    findings: [{ sev:'INFO', text:'Contract queued', conf:'100%' }],
    gates: [1,0,0,0,0], rl: '+0.00'
  },
  {
    phase: 'PHASE 01 · DETECTION MATRIX', name: 'Detection Matrix', desc: '5 agents running in parallel, evaluating control flow',
    findings: [
      { sev:'CRIT', text:'Reentrancy in withdraw()', conf:'98%' },
      { sev:'HIGH', text:'Missing access control setOwner()', conf:'95%' },
      { sev:'WARN', text:'Flash loan exposure borrow()', conf:'82%' }
    ],
    gates: [1,0,0,0,0], rl: '+0.30'
  },
  {
    phase: 'PHASE 02 · CORRELATION', name: 'Correlation Agent', desc: 'Quorum gate, weighted dissent, confidence scored',
    findings: [
      { sev:'INFO', text:'Route selected: MEDIUM', conf:'91%' },
      { sev:'WARN', text:'Conflict flag: nonReentrant + onlyOwner', conf:'78%' }
    ],
    gates: [1,1,0,0,0], rl: '+0.30'
  },
  {
    phase: 'PHASE 03 · PATCH SYNTHESIS', name: 'Patch Synthesis', desc: '3 candidates generated in parallel, pre-check run',
    findings: [
      { sev:'INFO', text:'Candidate 1: Proven KB', conf:'96%' },
      { sev:'WARN', text:'Candidate 2: Pre-rejected, new vuln', conf:'—' },
      { sev:'INFO', text:'Candidate 3: Pure LLM', conf:'88%' }
    ],
    gates: [1,1,1,0,0], rl: '+0.30'
  },
  {
    phase: 'PHASE 04 · VALIDATION', name: '5-Gate Validator', desc: 'All gates running, zero tolerance enforcement',
    findings: [
      { sev:'INFO', text:'Gate 1–3 passed', conf:'100%' },
      { sev:'WARN', text:'Gate 4 KB similarity scan', conf:'—' },
      { sev:'INFO', text:'Gate 5 Fuzzing running', conf:'—' }
    ],
    gates: [1,1,1,1,0], rl: '+0.60'
  },
  {
    phase: 'PHASE 05 · DEPLOY', name: 'Deploy Agent', desc: 'UUPS proxy upgrade, multisig, tx hash emitted',
    findings: [
      { sev:'INFO', text:'HealingComplete event emitted', conf:'100%' },
      { sev:'INFO', text:'Rollback target stored', conf:'100%' }
    ],
    gates: [1,1,1,1,1], rl: '+0.80'
  },
  {
    phase: 'PHASE 06 · MONITOR', name: 'Post-Deploy Monitor', desc: '100-block watch, anomaly detection, RL reward issued',
    findings: [
      { sev:'INFO', text:'Gas within baseline', conf:'100%' },
      { sev:'INFO', text:'No balance drift detected', conf:'100%' }
    ],
    gates: [1,1,1,1,1], rl: '+1.30'
  }
];

const HelixDashboard = ({
  state,
  onHome,
  onRequestPause,
  onRequestRollback,
  onApproveCandidate,
  modalOpen,
  modalAction,
  onCloseModal,
  onConfirmModal,
}) => {
  const mountRef = useRef(null);
  const [currentStage, setCurrentStage] = useState(0);

  // Live, prop-driven stage data. The 3D effect reads from this ref so we
  // never tear down/rebuild the scene; texture updates flow through refreshCardRef.
  const stagesData = (state && state.helixStages && state.helixStages.length === 7)
    ? state.helixStages
    : DEFAULT_STAGES;
  const stagesRef = useRef(stagesData);

  // Expose advance function to React controls
  const advanceRef = useRef(null);
  const goToRef = useRef(null);
  const resetRef = useRef(null);
  const refreshCardRef = useRef(null);

  useEffect(() => {
    if (!mountRef.current) return;
    const container = mountRef.current;
    
    // Setup Scene
    const scene = new THREE.Scene();
    
    // Canvas handles left 75%. Let's get actual dimensions.
    const w = container.clientWidth;
    const h = container.clientHeight;
    
    const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 2000);
    camera.position.set(0, 0, 320);
    camera.lookAt(0, 0, 0);
    
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(w, h);
    renderer.setPixelRatio(window.devicePixelRatio);
    renderer.setClearColor(0x060a14, 0); // Transparent, CSS handles bg
    container.appendChild(renderer.domElement);

    // Lighting
    scene.add(new THREE.AmbientLight(0x0a1628, 0.5));
    
    const leftLight = new THREE.PointLight(0x14F195, 1.5, 400);
    leftLight.position.set(-180, 0, 150);
    scene.add(leftLight);
    
    const rightLight = new THREE.PointLight(0x38BDF8, 0.9, 400);
    rightLight.position.set(180, 80, 100);
    scene.add(rightLight);
    
    const topLight = new THREE.PointLight(0xffffff, 0.4, 300);
    topLight.position.set(0, 280, 180);
    scene.add(topLight);

    const activeMountLight = new THREE.PointLight(0x14F195, 2.5, 100, 2);

    // Helix Group
    const helixGroup = new THREE.Group();
    scene.add(helixGroup);
    
    const cardsGroup = new THREE.Group();
    scene.add(cardsGroup);

    // Organic Volumetric Particle Helix
    const particleCount = 60000;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(particleCount * 3);
    const col = new Float32Array(particleCount * 3);

    const RADIUS = 90; 
    const PITCH = 140;
    const TOTAL_HEIGHT = 1600;
    const TURNS = TOTAL_HEIGHT / PITCH;

    const colorTeal = new THREE.Color(0x14F195);
    const colorPurple = new THREE.Color(0x6b21a8); // deep organic purple
    const colorBlue = new THREE.Color(0x38BDF8);

    for (let i = 0; i < particleCount; i++) {
      const strand = i % 2;
      const t = Math.random(); 
      const angle = t * Math.PI * 2 * TURNS + (strand * Math.PI);
      const y = -TOTAL_HEIGHT/2 + t * TOTAL_HEIGHT;
      
      // Gaussian-like noise for thick organic clouds
      const rNoise = (Math.random() - 0.5) * 80 + (Math.random() - 0.5) * 80;
      const r = RADIUS + rNoise;
      
      const x = r * Math.cos(angle) + (Math.random() - 0.5) * 40;
      const z = r * Math.sin(angle) + (Math.random() - 0.5) * 40;

      pos[i*3] = x;
      pos[i*3+1] = y;
      pos[i*3+2] = z;

      // Color mixing for depth
      const mixCol = new THREE.Color().lerpColors(
        strand === 0 ? colorTeal : colorPurple,
        colorBlue,
        Math.random() * 0.6
      );

      col[i*3] = mixCol.r;
      col[i*3+1] = mixCol.g;
      col[i*3+2] = mixCol.b;
    }

    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    // Soft glowing particle texture
    const pCanvas = document.createElement('canvas');
    pCanvas.width = 32; pCanvas.height = 32;
    const pCtx = pCanvas.getContext('2d');
    const pGrad = pCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    pGrad.addColorStop(0, 'rgba(255,255,255,1)');
    pGrad.addColorStop(0.2, 'rgba(255,255,255,0.8)');
    pGrad.addColorStop(1, 'rgba(255,255,255,0)');
    pCtx.fillStyle = pGrad;
    pCtx.fillRect(0,0,32,32);
    const pTex = new THREE.CanvasTexture(pCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 5,
      vertexColors: true,
      map: pTex,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    const organicHelix = new THREE.Points(geo, particleMat);
    helixGroup.add(organicHelix);

    // Subtle Mount Rings instead of solid hex discs
    const mounts = [];
    const mountGeo = new THREE.RingGeometry(110, 112, 64);
    mountGeo.rotateX(Math.PI / 2);
    
    for (let i = 0; i < 7; i++) {
      const mountY = -480 + i * 160;
      const mat = new THREE.MeshBasicMaterial({ 
        color: 0x14F195, transparent: true, opacity: (i === 0) ? 0.6 : 0.05, 
        side: THREE.DoubleSide, blending: THREE.AdditiveBlending 
      });
      
      const mesh = new THREE.Mesh(mountGeo, mat);
      mesh.position.set(0, mountY, 0);
      helixGroup.add(mesh);
      mounts.push(mesh);
    }
    
    // Attach dynamic light to first mount
    mounts[0].add(activeMountLight);

    // Generate Glass Background Texture
    const createGlassTexture = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 1000;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 800, 1000);

      // Premium Glass Texture background (30% opaque)
      const grad = ctx.createLinearGradient(0, 0, 800, 1000);
      // Bright glare at top left
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.15)'); 
      // Deep cyber blue at 30% opacity for the main body
      grad.addColorStop(0.5, 'rgba(6, 15, 30, 0.3)'); 
      grad.addColorStop(1, 'rgba(2, 5, 10, 0.4)'); 
      
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(0, 0, 800, 1000, 32);
      ctx.fill();

      // Sharp inner white highlight (iOS glass edge)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.roundRect(1, 1, 798, 998, 32);
      ctx.stroke();

      // Very faint cyber green inner glow
      ctx.strokeStyle = 'rgba(20, 241, 149, 0.15)';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(4, 4, 792, 992, 30);
      ctx.stroke();

      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return tex;
    };

    const sharedGlassTex = createGlassTexture();
    const sharedGlassMat = new THREE.MeshPhysicalMaterial({ 
      map: sharedGlassTex, 
      transparent: true, 
      transmission: 0.9, // High transmission for optical glass
      opacity: 1.0,      // Keep at 1.0 so the 30% alpha in the texture isn't washed out
      roughness: 0.1,    // Slightly frosted
      metalness: 0.1,    // Subtle premium reflection
      clearcoat: 1.0,
      clearcoatRoughness: 0.1,
      ior: 1.6,
      thickness: 4.0
    });
    // Volumetric 3D Glass Block
    const sharedGlassGeo = new THREE.BoxGeometry(160, 200, 3);
    const sharedGeo = new THREE.PlaneGeometry(160, 200);

    // Animated Border Setup
    const borderCanvas = document.createElement('canvas');
    borderCanvas.width = 800;
    borderCanvas.height = 1000;
    const borderCtx = borderCanvas.getContext('2d');
    const borderTex = new THREE.CanvasTexture(borderCanvas);
    borderTex.minFilter = THREE.LinearFilter;
    borderTex.magFilter = THREE.LinearFilter;
    borderTex.generateMipmaps = false;
    const borderMat = new THREE.MeshBasicMaterial({
      map: borderTex,
      transparent: true,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });

    // Generate UI Texture via 2D Canvas (Text and glowing accents only)
    const createUITexture = (stageData) => {
      const canvas = document.createElement('canvas');
      canvas.width = 800;
      canvas.height = 1000;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, 800, 1000); // MUST be completely transparent

      // Top accent bar
      ctx.fillStyle = '#14F195';
      ctx.beginPath();
      ctx.roundRect(0, 0, 800, 6, [32, 32, 0, 0]);
      ctx.fill();

      // Left edge accent stripe
      ctx.fillStyle = 'rgba(20, 241, 149, 0.35)';
      ctx.fillRect(0, 6, 5, 994);

      // Phase Label with Glow
      ctx.shadowColor = 'rgba(20, 241, 149, 0.8)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = '#14F195';
      ctx.font = '600 24px "Courier New", monospace';
      ctx.letterSpacing = '3px';
      ctx.fillText(stageData.phase, 48, 80);
      ctx.letterSpacing = '0px';
      ctx.shadowBlur = 0;

      // Stage Name with intense white glow
      const nameLength = stageData.name.length;
      ctx.font = nameLength > 18 ? '800 50px Inter, Arial, sans-serif' : '900 60px Inter, Arial, sans-serif';
      ctx.shadowColor = 'rgba(255, 255, 255, 0.4)';
      ctx.shadowBlur = 15;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(stageData.name, 48, 150);
      ctx.shadowBlur = 0;

      // Description line
      ctx.fillStyle = '#E2E8F0';
      ctx.font = '500 26px Inter, Arial, sans-serif';
      ctx.fillText(stageData.desc, 48, 200, 710);

      // Divider
      ctx.strokeStyle = 'rgba(20, 241, 149, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(48, 230);
      ctx.lineTo(752, 230);
      ctx.stroke();

      // Findings rows
      let currentY = 260;
      stageData.findings.forEach(f => {
        let bg, border, badgeBg, badgeStroke, col;
        if (f.sev === 'CRIT') {
          bg = 'rgba(239, 68, 68, 0.15)'; border = 'rgba(239,68,68,0.5)';
          badgeBg = 'rgba(239, 68, 68, 0.3)'; badgeStroke = 'rgba(239, 68, 68, 0.8)'; col = '#EF4444';
        } else if (f.sev === 'HIGH') {
          bg = 'rgba(234, 88, 12, 0.15)'; border = 'rgba(234,88,12,0.5)';
          badgeBg = 'rgba(234, 88, 12, 0.3)'; badgeStroke = 'rgba(234, 88, 12, 0.8)'; col = '#EA580C';
        } else if (f.sev === 'WARN') {
          bg = 'rgba(245, 158, 11, 0.15)'; border = 'rgba(245,158,11,0.5)';
          badgeBg = 'rgba(245, 158, 11, 0.3)'; badgeStroke = 'rgba(245, 158, 11, 0.8)'; col = '#F59E0B';
        } else {
          bg = 'rgba(20, 241, 149, 0.12)'; border = 'rgba(20,241,149,0.4)';
          badgeBg = 'rgba(20, 241, 149, 0.3)'; badgeStroke = 'rgba(20, 241, 149, 0.8)'; col = '#14F195';
        }

        ctx.fillStyle = bg;
        ctx.strokeStyle = border;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(40, currentY, 720, 76, 12);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.roundRect(40, currentY, 6, 76, [12, 0, 0, 12]);
        ctx.fill();

        ctx.fillStyle = badgeBg;
        ctx.strokeStyle = badgeStroke;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(58, currentY + 20, 90, 36, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = col;
        ctx.font = 'bold 22px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(f.sev, 58 + 45, currentY + 38);
        ctx.textBaseline = 'alphabetic';

        ctx.textAlign = 'left';
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '600 26px Inter, Arial, sans-serif';
        ctx.fillText(f.text, 166, currentY + 48);

        ctx.textAlign = 'right';
        ctx.fillStyle = '#14F195';
        ctx.font = 'bold 26px "Courier New", monospace';
        ctx.fillText(f.conf, 720, currentY + 48);

        ctx.textAlign = 'left';
        currentY += 100;
      });

      // Gate bar
      const startX = 48;
      for (let i = 0; i < 5; i++) {
        const x = startX + i * 134;
        let fillCol = 'rgba(255,255,255,0.1)';
        let strokeCol = 'rgba(255,255,255,0.2)';
        if (stageData.gates[i] === 1) { fillCol = '#14F195'; strokeCol = 'rgba(20,241,149,0.8)'; }
        else if (stageData.gates[i] === 2) { fillCol = '#F59E0B'; strokeCol = 'rgba(245,158,11,0.8)'; }
        else if (stageData.gates[i] === -1) { fillCol = '#EF4444'; strokeCol = 'rgba(239,68,68,0.8)'; }
        
        ctx.fillStyle = fillCol;
        ctx.strokeStyle = strokeCol;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(x, 840, 124, 14, 7);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#94a3b8';
        ctx.font = '500 18px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`G${i+1}`, x + 62, 868);
        ctx.textAlign = 'left';
      }

      // Removed RL REWARD text as requested

      const tex = new THREE.CanvasTexture(canvas);
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      return tex;
    };

    // Cards
    const cards = [];
    const uiMaterials = [];
    for (let i = 0; i < 7; i++) {
      const cardGroup = new THREE.Group();

      const glassMesh = new THREE.Mesh(sharedGlassGeo, sharedGlassMat);

      const uiTex = createUITexture(stagesRef.current[i]);
      const uiMat = new THREE.MeshBasicMaterial({
        map: uiTex,
        transparent: true,
        side: THREE.FrontSide, // UI only visible on the front face
        depthWrite: false
      });
      uiMaterials.push(uiMat);
      const uiMesh = new THREE.Mesh(sharedGeo, uiMat);
      uiMesh.position.z = 1.6; // Slightly above 3D glass surface

      const borderMesh = new THREE.Mesh(sharedGeo, borderMat);
      borderMesh.position.z = 1.55; // Between glass surface and UI

      cardGroup.add(glassMesh);
      cardGroup.add(borderMesh);
      cardGroup.add(uiMesh);

      // CENTER THE CARD
      cardGroup.position.set(0, -480 + i * 160, 30);
      cardsGroup.add(cardGroup);
      cards.push(cardGroup);
    }

    // Allow React effects to swap a card's UI texture in-place (no scene rebuild).
    refreshCardRef.current = (idx) => {
      if (idx < 0 || idx >= 7) return;
      const stage = stagesRef.current[idx];
      if (!stage) return;
      const newTex = createUITexture(stage);
      const oldTex = uiMaterials[idx].map;
      uiMaterials[idx].map = newTex;
      uiMaterials[idx].needsUpdate = true;
      if (oldTex && oldTex.dispose) oldTex.dispose();
    };

    // Loading Arc
    const arcGeo = new THREE.BufferGeometry();
    const arcPoints = new Float32Array(128 * 3);
    arcGeo.setAttribute('position', new THREE.BufferAttribute(arcPoints, 3));
    const arcMat = new THREE.LineBasicMaterial({ color: 0xF59E0B, transparent: true });
    const arcLine = new THREE.Line(arcGeo, arcMat);
    helixGroup.add(arcLine);

    const updateArc = (progress, mountY) => {
      arcLine.position.set(0, mountY, 0);
      arcLine.rotation.x = Math.PI / 2; // flat around Y
      const pts = arcLine.geometry.attributes.position.array;
      const totalPts = Math.floor(progress * 128);
      for (let i = 0; i < 128; i++) {
        if (i < totalPts) {
          const theta = (i / 128) * Math.PI * 2;
          pts[i*3] = 28 * Math.cos(theta);
          pts[i*3+1] = 28 * Math.sin(theta);
          pts[i*3+2] = 0;
        } else {
          pts[i*3] = pts[i*3+1] = pts[i*3+2] = 0;
        }
      }
      arcLine.geometry.attributes.position.needsUpdate = true;
    };



    // Animation State
    let rotationSpeed = 0.0015;
    let isTransitioning = false;
    let rungPhase = 0;
    let activeStageIndex = 0;
    let stageProgress = 0;
    let currentHelixY = 480;
    helixGroup.position.y = currentHelixY;
    cardsGroup.position.y = currentHelixY;
    
    // Intro state
    let introCardOpacity = 0.0;
    let introCardZFactor = 0.0;
    helixGroup.rotation.z = -Math.PI / 2; // Flat horizontal
    helixGroup.position.x = 250; // Start offscreen right

    // Custom animation values mapping
    let activeAnimations = [];
    const animateValue = (start, end, duration, onUpdate, easing = x => x) => {
      const startTime = performance.now();
      activeAnimations.push({ start, end, duration, startTime, onUpdate, easing });
    };

    const easeOutExpo = x => x === 1 ? 1 : 1 - Math.pow(2, -10 * x);
    const easeInOutCubic = x => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;

    // Trigger Intro Sequence
    setTimeout(() => {
      // Helix rolls and slides in
      animateValue(-Math.PI / 2, 0, 1800, v => helixGroup.rotation.z = v, easeOutExpo);
      animateValue(250, 0, 1800, v => helixGroup.position.x = v, easeOutExpo);
      
      // Fast spin during roll in
      rotationSpeed = 0.06;
      animateValue(0.06, 0.0015, 2200, v => rotationSpeed = v, easeOutExpo);

      // Pop out cards as it gets vertical
      setTimeout(() => {
        animateValue(0.0, 1.0, 600, v => introCardOpacity = v, easeOutExpo);
        animateValue(0.0, 1.0, 1200, v => introCardZFactor = v, easeOutExpo);
      }, 1000); // Trigger slightly earlier to sync with vertical arrival 
    }, 100);

    const advanceStage = (targetIndex) => {
      if (isTransitioning) return;
      const nextIndex = (typeof targetIndex === 'number')
        ? Math.max(0, Math.min(6, targetIndex))
        : (activeStageIndex + 1) % 7;
      if (nextIndex === activeStageIndex) return;
      isTransitioning = true;

      // Impulsive switch
      mounts[activeStageIndex].material.opacity = 0.05;
      mounts[activeStageIndex].remove(activeMountLight);

      activeStageIndex = nextIndex;
      setCurrentStage(activeStageIndex); // update react state
      
      mounts[activeStageIndex].material.opacity = 0.6;
      mounts[activeStageIndex].add(activeMountLight);

      // Translate helix impulsively to bring new stage to center
      const targetY = 480 - activeStageIndex * 160;
      animateValue(currentHelixY, targetY, 1200, v => {
         currentHelixY = v;
         helixGroup.position.y = v;
         cardsGroup.position.y = v;
      }, easeOutExpo);
      
      // Rev up rotation aggressively
      animateValue(rotationSpeed, 0.04, 300, v => rotationSpeed = v, easeOutExpo);
      
      // Coast down rotation smoothly
      setTimeout(() => {
        animateValue(0.04, 0.0015, 900, v => rotationSpeed = v, easeOutExpo);
      }, 300);
      
      setTimeout(() => {
        isTransitioning = false;
        stageProgress = 0;
      }, 1200);
    };

    const resetStage = () => {
      if (isTransitioning) return;
      activeStageIndex = 0;
      setCurrentStage(0);
      stageProgress = 0;
      currentHelixY = 480;
      helixGroup.position.y = currentHelixY;
      cardsGroup.position.y = currentHelixY;
      mounts.forEach((m, i) => {
        m.material.opacity = (i === 0) ? 0.6 : 0.05;
        if (i === 0) m.add(activeMountLight);
        else m.remove(activeMountLight);
      });
      helixGroup.rotation.y = 0;
    };

    advanceRef.current = advanceStage;
    goToRef.current = (idx) => advanceStage(idx);
    resetRef.current = resetStage;

    const animate = (time) => {
      requestAnimationFrame(animate);

      // Update Animated Border
      borderCtx.clearRect(0, 0, 800, 1000);
      const grad = borderCtx.createLinearGradient(
        400 + Math.cos(time * 0.0015) * 400, 
        500 + Math.sin(time * 0.0015) * 500, 
        400 - Math.cos(time * 0.0015) * 400, 
        500 - Math.sin(time * 0.0015) * 500
      );
      grad.addColorStop(0, 'rgba(20, 241, 149, 1)'); // Intense cyber green
      grad.addColorStop(0.15, 'rgba(56, 189, 248, 0.4)'); // Cyan trail
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0)'); // Fade to transparent
      
      borderCtx.strokeStyle = grad;
      borderCtx.lineWidth = 5;
      borderCtx.beginPath();
      borderCtx.roundRect(2, 2, 796, 996, 34);
      borderCtx.stroke();
      borderTex.needsUpdate = true;

      // Process animations
      for (let i = activeAnimations.length - 1; i >= 0; i--) {
        const anim = activeAnimations[i];
        const rawT = Math.min(1.0, (time - anim.startTime) / anim.duration);
        const t = anim.easing(rawT);
        anim.onUpdate(anim.start + (anim.end - anim.start) * t);
        if (rawT === 1.0) activeAnimations.splice(i, 1);
      }

      if (!isTransitioning) {
        helixGroup.rotation.y += rotationSpeed;
        stageProgress = Math.min(1.0, stageProgress + 0.002);
      } else {
        helixGroup.rotation.y += rotationSpeed; // always rotate, speed is controlled by animateValue
      }


      // Cards Fade & Spin
      cards.forEach(cardGroup => {
        const worldPos = new THREE.Vector3();
        cardGroup.getWorldPosition(worldPos);
        
        // Distance fade
        const distFromCenter = worldPos.y; 
        const absDist = Math.abs(distFromCenter);
        
        let op = 1.0 - (absDist / 160);
        op = Math.max(0.0, Math.min(1.0, op));
        op *= introCardOpacity;
        
        // Materialize Pop-out effect
        const baseScale = 0.7 + (op * 0.3);
        const finalScale = baseScale * (0.01 + introCardZFactor * 0.99); // Scale up rapidly
        cardGroup.scale.set(finalScale, finalScale, finalScale);
        
        // Pop out physically from the glowing node
        cardGroup.position.z = 30 * introCardZFactor;

        // Materialise in parts: Layers converge to form the final solid card
        if (cardGroup.children.length >= 3) {
           const glassMesh = cardGroup.children[0];
           const borderMesh = cardGroup.children[1];
           const uiMesh = cardGroup.children[2];
           
           glassMesh.position.z = 0;
           // Layers fly in from the front and settle onto the glass block
           borderMesh.position.z = 1.55 + 20 * (1.0 - introCardZFactor);
           uiMesh.position.z = 1.6 + 40 * (1.0 - introCardZFactor);
           
           glassMesh.material.opacity = op;
           borderMesh.material.opacity = op * introCardZFactor;
           uiMesh.material.opacity = op * Math.pow(introCardZFactor, 2); // UI fades in last
        } else {
           cardGroup.children.forEach(mesh => {
              if (mesh.material) mesh.material.opacity = op;
           });
        }
        
        // Revolve entry/exit: rotate around Y axis based on distance from center
        cardGroup.rotation.y = (distFromCenter / 160) * (Math.PI / 2.5); // spin approx 72 degrees
      });

      // Arc
      updateArc(stageProgress, -480 + activeStageIndex * 160);

      renderer.render(scene, camera);
    };

    requestAnimationFrame(animate);

    const handleResize = () => {
      const nw = container.clientWidth;
      const nh = container.clientHeight;
      if (nw === 0 || nh === 0) return;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);
    // Track layout changes (sidebar mount, container resize) too.
    const ro = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(handleResize) : null;
    if (ro) ro.observe(container);

    return () => {
      window.removeEventListener('resize', handleResize);
      if (ro) ro.disconnect();
      try { container.removeChild(renderer.domElement); } catch { /* already detached */ }
      renderer.dispose();
    };
  }, []);

  // Refresh card UI textures whenever the per-stage data updates (live SSE).
  // We hash each stage's contents so we only redraw cards that actually changed.
  const lastHashRef = useRef([]);
  useEffect(() => {
    stagesRef.current = stagesData;
    const refresh = refreshCardRef.current;
    if (!refresh) return;
    for (let i = 0; i < 7; i++) {
      const h = JSON.stringify(stagesData[i] || {});
      if (lastHashRef.current[i] !== h) {
        lastHashRef.current[i] = h;
        refresh(i);
      }
    }
  }, [stagesData]);

  // Follow the externally-driven active stage (from real backend events).
  const target = (state && typeof state.activeStageIndex === 'number') ? state.activeStageIndex : -1;
  useEffect(() => {
    if (target < 0 || target > 6) return;
    if (target === currentStage) return;
    const tick = () => { goToRef.current && goToRef.current(target); };
    // Slight delay to let intro animation arm itself on first mount.
    const t = setTimeout(tick, 50);
    return () => clearTimeout(t);
  }, [target, currentStage]);

  return (
    <div className="fixed inset-0 z-50 bg-[#060a14] overflow-hidden flex font-body">

      {/* Helix canvas region (left) — keeps full 3D animation; resizes via observer */}
      <div className="relative flex-1 min-w-0 h-full">
        <div className="absolute inset-0" ref={mountRef} />

        {/* Subtle radial glow behind helix */}
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(20,241,149,0.06),transparent_60%)]" />

        {/* Top-left: EXIT + wordmark */}
        <div className="absolute top-6 left-8 flex items-center gap-6 z-10">
          <button
            onClick={onHome}
            className="flex items-center gap-2 text-cyber-muted hover:text-white transition-colors group"
          >
            <svg className="w-5 h-5 group-hover:-translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            <span className="font-mono text-sm tracking-wider">EXIT</span>
          </button>
          <div className="w-px h-6 bg-white/10" />
          <div className="font-mono text-[15px] text-[#14F195] tracking-[0.15em] font-bold">SENTINEL</div>
        </div>

        {/* Top-right of helix area: current stage label */}
        <div className="absolute top-6 right-6 z-10 flex flex-col items-end gap-1">
          <div className="font-mono text-[10px] tracking-[0.25em] text-cyber-muted uppercase">
            {stagesData[Math.max(0, currentStage)]?.phase || ''}
          </div>
          <div className="font-mono text-[13px] text-white">
            {stagesData[Math.max(0, currentStage)]?.name || ''}
          </div>
        </div>

        {/* Progress dots (bottom-center of helix area) */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-3 z-10">
          {stagesData.map((_, i) => {
            const isDone = i < currentStage;
            const isActive = i === currentStage;
            return (
              <div
                key={i}
                className={`w-[8px] h-[8px] rounded-full border transition-all duration-300 ${
                  isDone ? 'bg-[#14F195] border-[#14F195]' :
                  isActive ? 'bg-[#14F195] border-[#14F195] scale-[1.4] shadow-[0_0_8px_#14F195]' :
                  'bg-[rgba(255,255,255,0.12)] border-[rgba(255,255,255,0.08)]'
                }`}
              />
            );
          })}
        </div>
      </div>

      {/* Right side panel — live data cards */}
      <SidePanel
        state={state}
        onPause={onRequestPause}
        onRollback={onRequestRollback}
        onApproveCandidate={onApproveCandidate}
      />

      {/* 2-approver modal for pause / force-rollback / manual deploy */}
      <ApproverModal
        isOpen={!!modalOpen}
        action={modalAction}
        onClose={onCloseModal}
        onConfirm={onConfirmModal}
      />
    </div>
  );
};

export default HelixDashboard;

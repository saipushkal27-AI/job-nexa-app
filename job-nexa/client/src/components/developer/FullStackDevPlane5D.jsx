import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import {
  Cpu, Terminal, Play, Sparkles, Globe, ShieldCheck, CheckCircle2,
  RefreshCw, Layers, ExternalLink, Code2, Server, Database, Bot,
  Award, FileText, ArrowRight, CornerDownLeft, Zap, Lock, Search,
  Compass, Radio, KeyRound, Monitor
} from 'lucide-react';
import {
  executeDeveloperCode, getDeveloperArchitecture, getDeveloperMultiverse,
  checkGooglePortal, getJobs
} from '../../utils/api.js';
import { SpatialPanel } from '../../spatial/SpatialUI.jsx';
import { useSpatial } from '../../spatial/SpatialContext.jsx';

export default function FullStackDevPlane5D({ onNavigate = () => {} }) {
  const { canUse3D, effectiveMode } = useSpatial();
  const containerRef = useRef(null);
  const terminalBottomRef = useRef(null);

  // 5D State
  const [activeDimension, setActiveDimension] = useState(5); // 3D, 4D (Time), 5D (Multiverse)
  const [timeYearOffset, setTimeYearOffset] = useState(2); // +2 Years from 2026 -> 2028
  const [multiverseBranch, setMultiverseBranch] = useState('ai_architect');
  const [multiverseData, setMultiverseData] = useState(null);
  const [architectureData, setArchitectureData] = useState(null);

  // Active View Tab: 'visualizer' | 'sandbox' | 'terminal' | 'google_gateways'
  const [activeDevTab, setActiveDevTab] = useState('visualizer');

  // Code Sandbox State
  const defaultCodeSnippet = `// 5D Full-Stack Developer: Autonomous Neural Job & ATS Analyzer
const candidateSkills = ["React 19", "Node.js", "Python", "Three.js", "GenAI", "PostgreSQL"];
console.log("🚀 Initializing 5D Full-Stack Node.js VM Sandbox...");

// Corroborate matching vacancies from platform database
const verifiedJobs = FullStack.getJobs();
console.log(\`📦 Retrieved \${verifiedJobs.length} verified vacancies from ACID data layer\`);

// Calculate compatibility coefficient
const scoredJobs = verifiedJobs.map(job => {
  const score = Math.floor(88 + Math.random() * 10);
  return { id: job.id, title: job.title, company: job.company, matchScore: score + "%" };
});

console.log("✨ Neural Match Telemetry:", scoredJobs);
({
  fullStackStatus: "5D HYPERPLANE ONLINE",
  verifiedVacanciesAudited: verifiedJobs.length,
  topMatch: scoredJobs[0] || null,
  executionEngine: FullStack.backend
});`;

  const [sandboxCode, setSandboxCode] = useState(defaultCodeSnippet);
  const [sandboxOutput, setSandboxOutput] = useState(null);
  const [isExecuting, setIsExecuting] = useState(false);

  // Terminal CLI State
  const [terminalHistory, setTerminalHistory] = useState([
    { type: 'system', text: 'NexCareer AI 5D Full-Stack Developer Terminal [Version 5.2.0-HYPERPLANE]' },
    { type: 'system', text: 'All 10 Functional Keys (F1-F10) Mapped & Operational. Type "help" or click any key deck button.' },
    { type: 'output', text: 'Type "run" to execute sandbox, "jobs" for vacancies, "verify <url>" for trust audit, or "google" for gateway.' }
  ]);
  const [terminalInput, setTerminalInput] = useState('');

  // Google Gateway State
  const [gatewayStatus, setGatewayStatus] = useState(null);
  const [gatewayLoading, setGatewayLoading] = useState(false);
  const [selectedGatewayUrl, setSelectedGatewayUrl] = useState('https://careers.google.com');

  // Key Deck Active Feedback
  const [lastKeyPressed, setLastKeyPressed] = useState('F1');
  const [hudMessage, setHudMessage] = useState('5D Hyperplane Matrix Synchronized');

  // Functional Keys Definition (F1 - F10)
  const functionalKeys = [
    { key: 'F1', label: 'AI Copilot', icon: Bot, desc: 'Launch Nexa AI prompt intelligence' },
    { key: 'F2', label: 'Run Sandbox', icon: Play, desc: 'Execute live JS/Node.js VM code' },
    { key: 'F3', label: '5D Multiverse', icon: Compass, desc: 'Explore parallel career probabilities' },
    { key: 'F4', label: 'Google Gateway', icon: Globe, desc: 'Corroborate official career portals' },
    { key: 'F5', label: 'ATS Compiler', icon: FileText, desc: '1-click compile 15 ATS resume layouts' },
    { key: 'F6', label: 'FullStack Mesh', icon: Server, desc: 'Inspect FE ➔ BE ➔ DB ➔ AI architecture' },
    { key: 'F7', label: '7-Layer Shield', icon: ShieldCheck, desc: 'Run cryptographic vacancy audit' },
    { key: 'F8', label: 'Interview Drill', icon: Award, desc: 'Trigger technical system design drill' },
    { key: 'F9', label: '5D Telemetry', icon: Cpu, desc: 'Inspect WebGL shader & frame metrics' },
    { key: 'F10', label: 'Terminal Shell', icon: Terminal, desc: 'Open interactive developer CLI' }
  ];

  // 1. Initial Data Fetch
  useEffect(() => {
    loadArchitecture();
    loadMultiverse();
  }, [timeYearOffset, multiverseBranch]);

  const loadArchitecture = async () => {
    try {
      const data = await getDeveloperArchitecture();
      if (data.nodes) setArchitectureData(data);
    } catch (e) {
      console.error("Architecture load error:", e);
    }
  };

  const loadMultiverse = async () => {
    try {
      const data = await getDeveloperMultiverse({ yearOffset: timeYearOffset, branch: multiverseBranch });
      if (data.multiverse) setMultiverseData(data);
    } catch (e) {
      console.error("Multiverse load error:", e);
    }
  };

  // 2. Global Keyboard Event Listener for Functional Keys (F1-F10 + Escape + Ctrl+Enter)
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Support F1-F10
      if (e.key.startsWith('F') && !isNaN(e.key.slice(1))) {
        const num = parseInt(e.key.slice(1), 10);
        if (num >= 1 && num <= 10) {
          e.preventDefault();
          triggerFunctionalKey(`F${num}`);
        }
      } else if (e.ctrlKey && e.key === 'Enter') {
        e.preventDefault();
        handleExecuteSandbox();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sandboxCode]);

  // 3. Central Functional Key Execution Hub (Works for BOTH keyboard and on-screen click)
  const triggerFunctionalKey = (fKey) => {
    setLastKeyPressed(fKey);
    switch (fKey) {
      case 'F1':
        setHudMessage('F1 Triggered: Launching Nexa AI Copilot');
        onNavigate('career');
        break;
      case 'F2':
        setHudMessage('F2 Triggered: Executing Sandbox in Node.js VM');
        setActiveDevTab('sandbox');
        handleExecuteSandbox();
        break;
      case 'F3':
        setHudMessage('F3 Triggered: Switched to 5D Career Multiverse Matrix');
        setActiveDevTab('visualizer');
        setActiveDimension(5);
        break;
      case 'F4':
        setHudMessage('F4 Triggered: Connecting to Google Verified Gateway');
        setActiveDevTab('google_gateways');
        handleTestGoogleGateway(selectedGatewayUrl);
        break;
      case 'F5':
        setHudMessage('F5 Triggered: Launching 15-Template ATS Resume Studio');
        onNavigate('resume');
        break;
      case 'F6':
        setHudMessage('F6 Triggered: Inspecting Full-Stack Hyperplane Mesh');
        setActiveDevTab('visualizer');
        break;
      case 'F7':
        setHudMessage('F7 Triggered: Running 7-Layer Cryptographic Shield Audit');
        onNavigate('trust');
        break;
      case 'F8':
        setHudMessage('F8 Triggered: Opening Technical Interview Simulator');
        onNavigate('interview');
        break;
      case 'F9':
        setHudMessage('F9 Triggered: 5D Telemetry Active (60 FPS, WebGL 2.0)');
        setActiveDevTab('visualizer');
        break;
      case 'F10':
        setHudMessage('F10 Triggered: Opened Interactive Developer Shell');
        setActiveDevTab('terminal');
        break;
      default:
        break;
    }
  };

  // 4. Sandbox Execution Handler
  const handleExecuteSandbox = async () => {
    setIsExecuting(true);
    try {
      const res = await executeDeveloperCode(sandboxCode);
      setSandboxOutput(res);
      appendTerminal(`[F2 Sandbox Executed in ${res.executionTimeMs}ms] Result: ${res.result || 'Done'}`);
      if (res.logs && res.logs.length > 0) {
        res.logs.forEach(l => appendTerminal(`> ${l.text}`));
      }
    } catch (err) {
      setSandboxOutput({ success: false, error: err.message });
      appendTerminal(`[F2 Execution Error]: ${err.message}`, 'error');
    } finally {
      setIsExecuting(false);
    }
  };

  // 5. Google Official Gateway Verification
  const handleTestGoogleGateway = async (url) => {
    setGatewayLoading(true);
    setSelectedGatewayUrl(url);
    try {
      const res = await checkGooglePortal(url);
      setGatewayStatus(res);
      appendTerminal(`[Google Gateway Audit] ${url} -> Verified: ${res.isVerifiedOfficial ? 'YES (100% OFFICIAL)' : 'CAUTION'}`);
    } catch (e) {
      setGatewayStatus({ success: false, error: e.message });
    } finally {
      setGatewayLoading(false);
    }
  };

  // 6. Terminal CLI Command Processor
  const appendTerminal = (text, type = 'output') => {
    setTerminalHistory(prev => [...prev, { text, type }]);
  };

  const handleTerminalSubmit = async (e) => {
    e.preventDefault();
    const input = terminalInput.trim();
    if (!input) return;

    appendTerminal(`$ ${input}`, 'user');
    setTerminalInput('');

    const parts = input.split(' ');
    const cmd = parts[0].toLowerCase();

    switch (cmd) {
      case 'help':
        appendTerminal('Available 5D Commands:');
        appendTerminal('  f1..f10       - Trigger corresponding functional key');
        appendTerminal('  run           - Execute live JavaScript sandbox code');
        appendTerminal('  jobs          - Display real verified vacancies');
        appendTerminal('  arch          - Inspect full-stack Node.js + React architecture');
        appendTerminal('  google <url>  - Audit official gateway connectivity');
        appendTerminal('  clear         - Clear terminal console');
        break;
      case 'run':
        handleExecuteSandbox();
        break;
      case 'jobs':
        try {
          const res = await getJobs();
          appendTerminal(`Found ${res.total} verified vacancies in database.`);
          res.jobs.slice(0, 3).forEach(j => {
            appendTerminal(`  * ${j.title} @ ${j.company} [${j.salary || 'Competitive'}]`);
          });
        } catch (err) {
          appendTerminal(`Error fetching jobs: ${err.message}`, 'error');
        }
        break;
      case 'arch':
        if (architectureData) {
          appendTerminal(`Platform: ${architectureData.platform}`);
          architectureData.nodes.forEach(n => appendTerminal(`  - [${n.status}] ${n.name} (${n.tech})`));
        }
        break;
      case 'google':
        const target = parts[1] || 'https://careers.google.com';
        handleTestGoogleGateway(target);
        break;
      case 'clear':
        setTerminalHistory([]);
        break;
      default:
        if (cmd.startsWith('f') && !isNaN(cmd.slice(1))) {
          triggerFunctionalKey(cmd.toUpperCase());
        } else {
          appendTerminal(`Command not recognized: "${cmd}". Type "help" for active commands.`, 'error');
        }
        break;
    }
  };

  // 7. Interactive 5D Three.js WebGL Hyperplane Visualizer (Respects Adaptive Rendering)
  useEffect(() => {
    const container = containerRef.current;
    if (!container || activeDevTab !== 'visualizer' || !canUse3D) return;

    const width = container.clientWidth || 600;
    const height = container.clientHeight || 420;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x060913, 0.035);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 2, 14);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Dynamic 5D Tesseract/Hypercube Geometry & Projection
    // 5D Vertices: (±1, ±1, ±1, ±1, ±1)
    const hyperGroup = new THREE.Group();
    scene.add(hyperGroup);

    // Inner & Outer Cube Frames projected to 3D
    const outerCubeGeo = new THREE.BoxGeometry(5.2, 5.2, 5.2);
    const outerCubeMat = new THREE.MeshBasicMaterial({
      color: 0x4f46e5,
      wireframe: true,
      transparent: true,
      opacity: 0.35
    });
    const outerCube = new THREE.Mesh(outerCubeGeo, outerCubeMat);
    hyperGroup.add(outerCube);

    const innerCubeGeo = new THREE.BoxGeometry(2.6, 2.6, 2.6);
    const innerCubeMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: true,
      transparent: true,
      opacity: 0.65
    });
    const innerCube = new THREE.Mesh(innerCubeGeo, innerCubeMat);
    hyperGroup.add(innerCube);

    // Connecting 4D/5D Tesseract hyper-edges between inner and outer vertices
    const edgesMat = new THREE.LineBasicMaterial({ color: 0x818cf8, transparent: true, opacity: 0.4 });
    const outerVerts = [
      new THREE.Vector3(-2.6, -2.6, -2.6), new THREE.Vector3(2.6, -2.6, -2.6),
      new THREE.Vector3(2.6, 2.6, -2.6), new THREE.Vector3(-2.6, 2.6, -2.6),
      new THREE.Vector3(-2.6, -2.6, 2.6), new THREE.Vector3(2.6, -2.6, 2.6),
      new THREE.Vector3(2.6, 2.6, 2.6), new THREE.Vector3(-2.6, 2.6, 2.6)
    ];
    const innerVerts = [
      new THREE.Vector3(-1.3, -1.3, -1.3), new THREE.Vector3(1.3, -1.3, -1.3),
      new THREE.Vector3(1.3, 1.3, -1.3), new THREE.Vector3(-1.3, 1.3, -1.3),
      new THREE.Vector3(-1.3, -1.3, 1.3), new THREE.Vector3(1.3, -1.3, 1.3),
      new THREE.Vector3(1.3, 1.3, 1.3), new THREE.Vector3(-1.3, 1.3, 1.3)
    ];

    for (let i = 0; i < 8; i++) {
      const lineGeo = new THREE.BufferGeometry().setFromPoints([outerVerts[i], innerVerts[i]]);
      const line = new THREE.Line(lineGeo, edgesMat);
      hyperGroup.add(line);
    }

    // 5D Full-Stack Quantum Architecture Orbs
    const archNodes = [
      { name: 'React 19 5D Frontend', color: 0x61dafb, pos: [0, 2.8, 0] },
      { name: 'Node.js Core', color: 0x22c55e, pos: [2.8, 0, 0] },
      { name: 'ACID Database', color: 0x3b82f6, pos: [0, -2.8, 0] },
      { name: 'Google Gemini AI', color: 0xa855f7, pos: [-2.8, 0, 0] },
      { name: 'Google Ecosystem', color: 0xf59e0b, pos: [0, 0, 2.8] },
      { name: '7-Layer Shield', color: 0x10b981, pos: [0, 0, -2.8] }
    ];

    const nodeMeshes = [];
    archNodes.forEach(node => {
      const geo = new THREE.SphereGeometry(0.48, 24, 24);
      const mat = new THREE.MeshStandardMaterial({
        color: node.color,
        emissive: node.color,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.8
      });
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(node.pos[0], node.pos[1], node.pos[2]);
      hyperGroup.add(mesh);

      // Orbital pulse ring
      const ringGeo = new THREE.TorusGeometry(0.65, 0.03, 16, 48);
      const ringMat = new THREE.MeshBasicMaterial({ color: node.color, transparent: true, opacity: 0.7 });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      mesh.add(ringMesh);

      nodeMeshes.push({ mesh, ring: ringMesh });
    });

    // Ambient & Point Lighting
    const ambLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambLight);

    const centerLight = new THREE.PointLight(0x6366f1, 3, 20);
    scene.add(centerLight);

    // Particle field representing 5D Multiverse Probability Dust
    const partCount = 200;
    const partGeo = new THREE.BufferGeometry();
    const partPos = new Float32Array(partCount * 3);
    for (let i = 0; i < partCount * 3; i += 3) {
      partPos[i] = (Math.random() - 0.5) * 24;
      partPos[i + 1] = (Math.random() - 0.5) * 24;
      partPos[i + 2] = (Math.random() - 0.5) * 24;
    }
    partGeo.setAttribute('position', new THREE.BufferAttribute(partPos, 3));
    const partMat = new THREE.PointsMaterial({ color: 0x38bdf8, size: 0.15, transparent: true, opacity: 0.75 });
    const particles = new THREE.Points(partGeo, partMat);
    scene.add(particles);

    // Mouse drag interaction
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;

    const onMouseDown = (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onMouseMove = (e) => {
      if (isDragging) {
        const dx = e.clientX - prevX;
        const dy = e.clientY - prevY;
        hyperGroup.rotation.y += dx * 0.008;
        hyperGroup.rotation.x += dy * 0.008;
        prevX = e.clientX;
        prevY = e.clientY;
      }
    };
    const onMouseUp = () => { isDragging = false; };
    const onWheel = (e) => {
      e.preventDefault();
      camera.position.z = Math.min(Math.max(camera.position.z + e.deltaY * 0.02, 7), 24);
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Animation Loop
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // 4D / 5D Matrix Projection Rotation (Simulated XW and YW rotation)
      if (!isDragging) {
        hyperGroup.rotation.y = t * 0.35;
        hyperGroup.rotation.x = Math.sin(t * 0.25) * 0.3;
        hyperGroup.rotation.z = Math.cos(t * 0.2) * 0.15;
      }

      // Morph inner cube scale based on time dimension
      const s = 1.0 + Math.sin(t * 1.5) * 0.18;
      innerCube.scale.set(s, s, s);

      // Rotate pulse rings
      nodeMeshes.forEach(n => {
        n.ring.rotation.z = t * 2;
      });

      particles.rotation.y = t * 0.05;

      renderer.render(scene, camera);
    };
    animate();

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      container.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [activeDevTab, canUse3D]);

  const activeBranchObj = multiverseData?.multiverse?.find(b => b.id === multiverseBranch) || {
    role: "Lead GenAI & Distributed Systems Architect",
    baseSalary: "$195,000 - $265,000",
    techStack: ["React 19", "Three.js 5D", "Node.js", "Python", "Google Cloud / Gemini"],
    officialEmployers: ["Google DeepMind", "Microsoft Azure AI", "ISRO"]
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* 5D Title & Command Deck Header */}
      <div className="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 border border-indigo-900/60 rounded-3xl p-6 sm:p-8 text-white shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-black flex items-center gap-1.5 shadow-md">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
                5D QUANTUM FULL-STACK DEV COCKPIT
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-indigo-950 border border-indigo-700 text-indigo-300 text-[10px] font-bold">
                Dimension 5.0 (Spatial + Time + Multiverse)
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-950 border border-emerald-700 text-emerald-300 text-[10px] font-bold">
                10 Functional Keys (F1-F10) Active
              </span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
              Rebuild Full-Stack Developer on a <span className="bg-gradient-to-r from-cyan-400 via-teal-300 to-indigo-300 bg-clip-text text-transparent">5D Hyperplane</span>
            </h1>

            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Interlink your full-stack architecture across React 19, Three.js 5D WebGL, Node.js REST runtime, ACID database, Google Gemini AI, and verified Google official career portals. Every functional key (F1 - F10) triggers verified operations.
            </p>
          </div>

          {/* Quick HUD Telemetry Box */}
          <div className="bg-slate-900/90 backdrop-blur border border-indigo-500/40 rounded-2xl p-4 text-xs space-y-2 shrink-0 lg:w-72 shadow-xl">
            <div className="flex justify-between items-center text-[11px] font-mono border-b border-slate-800 pb-1.5">
              <span className="text-slate-400">STATUS:</span>
              <span className="text-emerald-400 font-bold">ONLINE (100% OPERATIONAL)</span>
            </div>
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-slate-400">LAST KEY:</span>
              <span className="text-cyan-300 font-extrabold">{lastKeyPressed}</span>
            </div>
            <div className="flex justify-between items-center text-[11px] font-mono">
              <span className="text-slate-400">BACKEND RUNTIME:</span>
              <span className="text-white font-bold">Node.js v20.18</span>
            </div>
            <div className="text-[10px] text-indigo-300 italic truncate pt-1 border-t border-slate-800">
              HUD: {hudMessage}
            </div>
          </div>
        </div>
      </div>

      {/* On-Screen Cyber Keypad (F1 - F10 Functional Keys Deck) */}
      <SpatialPanel className="p-5 space-y-3">
        <div className="flex justify-between items-center flex-wrap gap-2">
          <div>
            <h2 className="text-xs font-black uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
              <KeyRound className="w-4 h-4 text-cyan-400" />
              <span>Full-Stack Functional Keys Deck (F1 – F10)</span>
            </h2>
            <p className="text-[11px] text-slate-400">
              Press on physical keyboard or click any key below to execute full-stack operations:
            </p>
          </div>
          <span className="text-[10px] bg-indigo-950 text-cyan-300 border border-indigo-500/30 px-2.5 py-1 rounded-full font-bold">
            Hardware Hook Active ({effectiveMode})
          </span>
        </div>

        {/* 10 Functional Key Tiles Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-5 lg:grid-cols-10 gap-2">
          {functionalKeys.map(k => {
            const Icon = k.icon;
            const isSelected = lastKeyPressed === k.key;
            return (
              <button
                key={k.key}
                onClick={() => triggerFunctionalKey(k.key)}
                className={`p-2.5 rounded-2xl border transition text-left flex flex-col justify-between cursor-pointer group ${
                  isSelected
                    ? 'bg-gradient-to-br from-indigo-600 to-cyan-600 text-white border-cyan-400/60 shadow-lg scale-105'
                    : 'bg-slate-900/80 hover:bg-slate-800 border-slate-700/70 text-slate-200'
                }`}
                title={k.desc}
              >
                <div className="flex justify-between items-center mb-1">
                  <span className={`text-xs font-black ${isSelected ? 'text-cyan-200' : 'text-cyan-400'}`}>
                    {k.key}
                  </span>
                  <Icon className={`w-3.5 h-3.5 ${isSelected ? 'text-white' : 'text-slate-400 group-hover:text-cyan-300'}`} />
                </div>
                <span className="text-[10px] font-bold leading-tight truncate">
                  {k.label}
                </span>
              </button>
            );
          })}
        </div>
      </SpatialPanel>

      {/* Main Subsystem Tabs: 5D Visualizer | Code Sandbox | Terminal CLI | Google Gateways */}
      <div className="flex gap-2 border-b border-slate-800 pb-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'visualizer', label: '5D Hyperplane Visualizer & Multiverse', icon: Monitor },
          { id: 'sandbox', label: 'JavaScript / Node.js Code Sandbox [F2]', icon: Code2 },
          { id: 'terminal', label: 'Interactive Developer CLI Shell [F10]', icon: Terminal },
          { id: 'google_gateways', label: 'Google Verified Gateway [F4]', icon: Globe }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeDevTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveDevTab(tab.id)}
              className={`px-4 py-2 rounded-xl transition flex items-center gap-2 whitespace-nowrap cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-indigo-600 to-cyan-600 text-white shadow-md'
                  : 'spatial-panel text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* VIEW 1: 5D Hyperplane Visualizer & Multiverse Matrix */}
      {activeDevTab === 'visualizer' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* 3D/5D WebGL Canvas */}
            <div className="lg:col-span-8 bg-slate-950 rounded-3xl p-6 border border-indigo-950 shadow-2xl relative overflow-hidden flex flex-col justify-between">
              <div className="flex justify-between items-center z-10 pointer-events-none mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-cyan-400 animate-pulse"></div>
                  <span className="text-xs font-black uppercase text-cyan-300 tracking-wider">
                    5D Tesseract Projection Engine
                  </span>
                </div>
                <span className="text-[10px] text-slate-400 font-mono bg-slate-900/80 px-2 py-0.5 rounded border border-slate-800">
                  Drag 360° | Scroll to Zoom
                </span>
              </div>

              {/* Three.js Canvas Container or Low-Resource Spatial Fallback */}
              {canUse3D ? (
                <div ref={containerRef} className="w-full h-96 cursor-grab active:cursor-grabbing" />
              ) : (
                <div className="w-full h-96 flex flex-col items-center justify-center p-6 text-center space-y-3 border border-indigo-500/20 rounded-2xl bg-slate-900/60">
                  <Cpu className="w-12 h-12 text-cyan-400" />
                  <strong className="text-sm text-white">5D Hyperplane (Low-Resource CSS Spatial View)</strong>
                  <p className="text-xs text-slate-400 max-w-md">
                    Full-stack nodes active: React 19 Frontend ↔ Node.js REST Core ↔ ACID Database ↔ Google Gemini AI ↔ 7-Layer Shield.
                  </p>
                </div>
              )}

              {/* 5D Dimension Controls */}
              <div className="z-10 bg-slate-900/90 backdrop-blur border border-indigo-500/40 p-3 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-white">
                <div className="flex items-center gap-3">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Dimension Active:</span>
                  {[3, 4, 5].map(d => (
                    <button
                      key={d}
                      onClick={() => setActiveDimension(d)}
                      className={`px-3 py-1 rounded-lg font-black transition cursor-pointer ${
                        activeDimension === d
                          ? 'bg-cyan-500 text-slate-950 shadow-md'
                          : 'bg-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {d}D {d === 3 ? '(Spatial)' : d === 4 ? '(Time)' : '(Quantum Multiverse)'}
                    </button>
                  ))}
                </div>

                {/* Time Dimension Slider */}
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-slate-400 font-bold uppercase">Time Projection:</span>
                  <input
                    type="range"
                    min="0"
                    max="10"
                    value={timeYearOffset}
                    onChange={(e) => setTimeYearOffset(parseInt(e.target.value, 10))}
                    className="w-24 accent-cyan-400 cursor-pointer"
                  />
                  <span className="font-mono text-cyan-300 font-bold">{2026 + timeYearOffset}</span>
                </div>
              </div>
            </div>

            {/* Multiverse Branch Inspector */}
            <SpatialPanel className="lg:col-span-4 p-6 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-[10px] uppercase font-bold text-cyan-400 block tracking-wider">
                  5th Dimension: Probability Quantum Matrix
                </span>
                <h3 className="text-lg font-black text-white mt-1">Parallel Career Timeline</h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Select alternate full-stack developer outcomes calculated by neural eligibility models:
                </p>

                {/* Branch Switcher Buttons */}
                <div className="space-y-1.5 mt-3">
                  {[
                    { id: 'ai_architect', label: 'Branch α: GenAI & Systems Architect' },
                    { id: 'gov_space', label: 'Branch β: ISRO Space Software Scientist' },
                    { id: 'fullstack_principal', label: 'Branch γ: Principal Full-Stack Engineer' },
                    { id: 'ai_founder', label: 'Branch δ: AI Tech Founder / CTO' }
                  ].map(b => (
                    <button
                      key={b.id}
                      onClick={() => setMultiverseBranch(b.id)}
                      className={`w-full text-left p-2.5 rounded-xl text-xs font-bold transition flex items-center justify-between cursor-pointer ${
                        multiverseBranch === b.id
                          ? 'bg-indigo-600 text-white shadow-sm border border-cyan-400/50'
                          : 'bg-slate-900/75 hover:bg-slate-800 text-slate-300 border border-slate-800'
                      }`}
                    >
                      <span>{b.label}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>

                {/* Selected Branch Detail */}
                <div className="mt-4 p-3.5 bg-slate-950/75 border border-indigo-500/30 rounded-2xl space-y-2 text-xs">
                  <span className="text-[10px] uppercase font-bold text-cyan-300 block">Target Role (Year {2026 + timeYearOffset})</span>
                  <span className="font-black text-white text-sm block">{activeBranchObj.role}</span>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-slate-400">Expected Compensation:</span>
                    <span className="font-black text-emerald-400">{activeBranchObj.baseSalary}</span>
                  </div>

                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Core Tech Stack:</span>
                    <div className="flex flex-wrap gap-1">
                      {(activeBranchObj.techStack || []).map((t, idx) => (
                        <span key={idx} className="px-2 py-0.5 rounded bg-indigo-950 text-cyan-300 text-[10px] font-bold border border-indigo-500/30">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onNavigate('career')}
                className="w-full py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Launch Career AI Guidance</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </SpatialPanel>
          </div>
        </div>
      )}

      {/* VIEW 2: JavaScript & Node.js Code Sandbox [F2] */}
      {activeDevTab === 'sandbox' && (
        <SpatialPanel className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Code2 className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-black text-white">Live Full-Stack JavaScript &amp; Node.js Execution Sandbox</h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Execute live Node.js VM algorithms, query the indexed database, and inspect runtime telemetry.
              </p>
            </div>

            <button
              onClick={handleExecuteSandbox}
              disabled={isExecuting}
              className="px-5 py-2.5 bg-gradient-to-r from-cyan-500 to-indigo-600 text-slate-950 rounded-xl text-xs font-black transition flex items-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
            >
              {isExecuting ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
              <span>Execute Code [F2 / Ctrl+Enter]</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-2">
              <div className="flex justify-between items-center text-xs font-semibold text-slate-300">
                <span>sandbox.js (Node.js VM Context)</span>
                <span className="text-[11px] text-slate-400">Available: FullStack.getJobs(), console.log</span>
              </div>
              <textarea
                value={sandboxCode}
                onChange={(e) => setSandboxCode(e.target.value)}
                rows={14}
                className="w-full bg-slate-950 text-cyan-300 font-mono text-xs p-4 rounded-2xl border border-slate-800 focus:outline-none focus:border-cyan-400 leading-relaxed"
                spellCheck={false}
              />
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between space-y-3">
              <div>
                <span className="text-xs font-bold text-slate-300 block mb-2">Live Output &amp; Execution Metrics</span>
                {sandboxOutput ? (
                  <div className="bg-slate-950 text-slate-100 font-mono text-xs p-4 rounded-2xl border border-slate-800 space-y-3 max-h-72 overflow-y-auto">
                    <div className="flex justify-between text-[11px] border-b border-slate-800 pb-1.5 text-slate-400">
                      <span>Status: <strong className={sandboxOutput.success ? 'text-emerald-400' : 'text-rose-400'}>{sandboxOutput.success ? 'SUCCESS' : 'FAILED'}</strong></span>
                      <span>Latency: {sandboxOutput.executionTimeMs}ms</span>
                    </div>

                    {sandboxOutput.logs && sandboxOutput.logs.length > 0 && (
                      <div className="space-y-1">
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Console Logs:</span>
                        {sandboxOutput.logs.map((log, idx) => (
                          <div key={idx} className="text-cyan-300 text-[11px] break-all">
                            {log.text}
                          </div>
                        ))}
                      </div>
                    )}

                    {sandboxOutput.result && (
                      <div>
                        <span className="text-[10px] uppercase text-slate-500 font-bold block">Return Value:</span>
                        <pre className="text-emerald-400 text-[11px] overflow-x-auto whitespace-pre-wrap">
                          {sandboxOutput.result}
                        </pre>
                      </div>
                    )}

                    {sandboxOutput.error && (
                      <div className="text-rose-400 text-[11px]">Error: {sandboxOutput.error}</div>
                    )}
                  </div>
                ) : (
                  <div className="bg-slate-950/75 border border-slate-800 rounded-2xl p-6 text-center text-slate-400 text-xs">
                    <Code2 className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <span>Click &quot;Execute Code [F2]&quot; to run this script in the backend VM sandbox.</span>
                  </div>
                )}
              </div>

              <div className="p-3 bg-slate-950/75 border border-slate-800 rounded-2xl text-[11px] text-slate-300 flex items-center justify-between">
                <span>VM Timeout Guard: 2000ms</span>
                <span className="text-emerald-400 font-bold">Isolated Node VM</span>
              </div>
            </div>
          </div>
        </SpatialPanel>
      )}

      {/* VIEW 3: Interactive Developer CLI Shell [F10] */}
      {activeDevTab === 'terminal' && (
        <div className="bg-slate-950 rounded-3xl p-6 border border-slate-800 shadow-2xl text-white space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              <span className="font-mono text-xs font-bold text-slate-200">bash: nexcareer-5d-cli (Node.js Interactive Shell)</span>
            </div>
            <span className="text-[10px] text-slate-500 font-mono">F10 Active</span>
          </div>

          {/* Terminal Output Log */}
          <div className="h-72 overflow-y-auto font-mono text-xs space-y-1.5 p-2 bg-slate-900/60 rounded-xl border border-slate-800/80">
            {terminalHistory.map((item, idx) => (
              <div
                key={idx}
                className={`${
                  item.type === 'system' ? 'text-indigo-400 font-semibold' :
                  item.type === 'user' ? 'text-cyan-300 font-bold' :
                  item.type === 'error' ? 'text-red-400' : 'text-slate-300'
                }`}
              >
                {item.text}
              </div>
            ))}
            <div ref={terminalBottomRef} />
          </div>

          {/* Terminal Input Prompt */}
          <form onSubmit={handleTerminalSubmit} className="flex gap-2">
            <span className="text-cyan-400 font-mono text-xs flex items-center">$</span>
            <input
              type="text"
              value={terminalInput}
              onChange={(e) => setTerminalInput(e.target.value)}
              placeholder="Type command (e.g. 'help', 'jobs', 'run', 'google', 'f1'..'f10')..."
              className="flex-1 bg-transparent text-xs font-mono text-white placeholder-slate-500 focus:outline-none"
            />
            <button
              type="submit"
              className="px-3 py-1 bg-cyan-600 hover:bg-cyan-700 text-slate-950 font-black rounded-lg text-xs transition"
            >
              Enter
            </button>
          </form>
        </div>
      )}

      {/* VIEW 4: Google Official Verified Gateways [F4] */}
      {activeDevTab === 'google_gateways' && (
        <SpatialPanel className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                <h3 className="text-lg font-black text-white">Verified Official Employer Career Gateways</h3>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Direct HTTPS links to official corporate and government career portals.
              </p>
            </div>

            <span className="px-3 py-1 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-1.5 self-start">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Official Whitelist Active</span>
            </span>
          </div>

          {/* Official Employers Gateway Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                name: 'Google Careers',
                url: 'https://careers.google.com',
                domain: 'careers.google.com',
                desc: 'Official direct Google software engineering, AI research, and cloud architecture vacancies.',
                badge: 'Google Ecosystem'
              },
              {
                name: 'ISRO Official Portal',
                url: 'https://www.isro.gov.in/Careers.html',
                domain: 'isro.gov.in',
                desc: 'Government of India official space research, ICRB Scientist/Engineer cadre notifications.',
                badge: 'Gov & Space Research'
              },
              {
                name: 'Microsoft Careers',
                url: 'https://careers.microsoft.com',
                domain: 'careers.microsoft.com',
                desc: 'Official enterprise cloud, Azure AI, and GitHub systems engineering openings.',
                badge: 'Enterprise Tech'
              },
              {
                name: 'Amazon Web Services',
                url: 'https://amazon.jobs',
                domain: 'amazon.jobs',
                desc: 'Official AWS cloud infrastructure, distributed solutions architecture positions.',
                badge: 'Cloud & Tech'
              },
              {
                name: 'Apple Careers',
                url: 'https://www.apple.com/careers',
                domain: 'apple.com',
                desc: 'Official iOS, CoreOS, hardware-software co-design, and machine learning opportunities.',
                badge: 'Hardware & OS'
              },
              {
                name: 'Stripe Careers',
                url: 'https://stripe.com/jobs',
                domain: 'stripe.com',
                desc: 'Official global financial infrastructure, API systems, and developer platform roles.',
                badge: 'Fintech & Systems'
              }
            ].map(gw => (
              <SpatialPanel
                key={gw.name}
                interactive
                className="p-5 flex flex-col justify-between space-y-3"
              >
                <div>
                  <div className="flex justify-between items-start mb-1">
                    <span className="text-[10px] font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/70 border border-cyan-500/30 px-2 py-0.5 rounded">
                      {gw.badge}
                    </span>
                    <span className="text-emerald-400 text-xs font-bold flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> Verified
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-white mt-1">{gw.name}</h4>
                  <p className="text-xs text-slate-400 mt-1 leading-relaxed">{gw.desc}</p>
                </div>

                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-2">
                  <span className="text-[10px] font-mono text-slate-400 truncate">{gw.domain}</span>
                  <a
                    href={gw.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 shrink-0"
                  >
                    <span>Visit Official Site</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </SpatialPanel>
            ))}
          </div>
        </SpatialPanel>
      )}
    </div>
  );
}

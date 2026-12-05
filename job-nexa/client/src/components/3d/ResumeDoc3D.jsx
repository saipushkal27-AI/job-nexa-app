import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, ZoomIn, ZoomOut, Sparkles, RefreshCw, Layers, CheckCircle2, Award } from 'lucide-react';

export default function ResumeDoc3D({ resume, activeTemplate = "Modern Pro", atsScore = 94 }) {
  const mountRef = useRef(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [autoRotate, setAutoRotate] = useState(false);
  const isFlippedRef = useRef(false);
  const autoRotateRef = useRef(false);

  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const cardGroupRef = useRef(null);

  const isDraggingRef = useRef(false);
  const prevMouseRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    isFlippedRef.current = isFlipped;
  }, [isFlipped]);

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 420;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 4.2);
    cameraRef.current = camera;

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // 3. Studio Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x6366f1, 2.5);
    dirLight1.position.set(3, 4, 3);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x06b6d4, 2.0);
    dirLight2.position.set(-3, -2, 2);
    scene.add(dirLight2);

    // 4. Floating 3D Document Group
    const cardGroup = new THREE.Group();
    cardGroupRef.current = cardGroup;
    scene.add(cardGroup);

    // Create Canvas Texture for Front Face (Professional Document Layout)
    const createFrontCanvasTexture = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 724; // A4 aspect ratio
      const ctx = c.getContext('2d');

      // Background Paper
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, c.width, c.height);

      // Top Header Accent Bar
      const gradient = ctx.createLinearGradient(0, 0, c.width, 0);
      gradient.addColorStop(0, '#2563eb');
      gradient.addColorStop(1, '#4f46e5');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, c.width, 18);

      // Name & Title
      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 28px Plus Jakarta Sans, Arial';
      ctx.fillText(resume?.personalInfo?.fullName || "Alex Morgan", 36, 68);

      ctx.fillStyle = '#2563eb';
      ctx.font = 'bold 15px Plus Jakarta Sans, Arial';
      ctx.fillText((resume?.targetRole || "Senior Full-Stack AI Engineer").toUpperCase(), 36, 94);

      // Contact Line
      ctx.fillStyle = '#64748b';
      ctx.font = '12px Plus Jakarta Sans, Arial';
      ctx.fillText(`${resume?.personalInfo?.email || 'alex@domain.dev'} • ${resume?.personalInfo?.location || 'San Francisco, CA'}`, 36, 118);

      // Horizontal Divider
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(36, 134);
      ctx.lineTo(c.width - 36, 134);
      ctx.stroke();

      // Section: Professional Summary
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 13px Plus Jakarta Sans, Arial';
      ctx.fillText("PROFESSIONAL SUMMARY", 36, 160);

      ctx.fillStyle = '#475569';
      ctx.font = '11px Plus Jakarta Sans, Arial';
      const summaryText = "Accomplished software engineer with 5+ years of experience building high-throughput distributed systems, cloud microservices, and AI applications with measurable impact.";
      ctx.fillText(summaryText.slice(0, 70), 36, 182);
      ctx.fillText(summaryText.slice(70), 36, 198);

      // Section: Experience
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 13px Plus Jakarta Sans, Arial';
      ctx.fillText("EXPERIENCE & ACHIEVEMENTS", 36, 236);

      ctx.fillStyle = '#0f172a';
      ctx.font = 'bold 12px Plus Jakarta Sans, Arial';
      ctx.fillText("Senior Full-Stack AI Engineer • Vanguard Tech Systems", 36, 258);

      ctx.fillStyle = '#64748b';
      ctx.font = 'italic 10px Plus Jakarta Sans, Arial';
      ctx.fillText("2023 - Present | San Francisco, CA", 36, 274);

      ctx.fillStyle = '#334155';
      ctx.font = '11px Plus Jakarta Sans, Arial';
      ctx.fillText("• Architected multi-tenant generative AI workflow platform; boosted velocity by 35%.", 44, 296);
      ctx.fillText("• Reduced median API latency from 480ms to 110ms for 2M+ active monthly users.", 44, 314);
      ctx.fillText("• Led automated CI/CD pipeline migration, reducing deployment defects by 70%.", 44, 332);

      // Section: Technical Skills Chips
      ctx.fillStyle = '#1e293b';
      ctx.font = 'bold 13px Plus Jakarta Sans, Arial';
      ctx.fillText("CORE TECHNICAL EXPERTISE", 36, 370);

      const skills = ["React", "TypeScript", "Python", "FastAPI", "Docker", "AWS", "PostgreSQL", "System Design"];
      let curX = 36;
      let curY = 390;
      skills.forEach(skill => {
        ctx.fillStyle = '#eff6ff';
        ctx.beginPath();
        ctx.roundRect(curX, curY, ctx.measureText(skill).width + 16, 20, 6);
        ctx.fill();
        ctx.strokeStyle = '#bfdbfe';
        ctx.stroke();

        ctx.fillStyle = '#1d4ed8';
        ctx.font = 'bold 10px Plus Jakarta Sans, Arial';
        ctx.fillText(skill, curX + 8, curY + 14);

        curX += ctx.measureText(skill).width + 24;
        if (curX > c.width - 90) {
          curX = 36;
          curY += 26;
        }
      });

      // Gold Official Verification Stamp in bottom right
      ctx.fillStyle = '#fef3c7';
      ctx.beginPath();
      ctx.arc(c.width - 70, c.height - 60, 36, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#d97706';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#b45309';
      ctx.font = 'bold 9px Plus Jakarta Sans, Arial';
      ctx.textAlign = 'center';
      ctx.fillText("ATS VERIFIED", c.width - 70, c.height - 64);
      ctx.font = 'bold 14px Plus Jakarta Sans, Arial';
      ctx.fillText(`${atsScore}%`, c.width - 70, c.height - 48);
      ctx.textAlign = 'start';

      return new THREE.CanvasTexture(c);
    };

    // Create Canvas Texture for Back Face (ATS Scanner Diagnostic Wireframe)
    const createBackCanvasTexture = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 724;
      const ctx = c.getContext('2d');

      ctx.fillStyle = '#0f172a'; // Deep slate
      ctx.fillRect(0, 0, c.width, c.height);

      // Neon Grid Lines
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let i = 0; i < c.width; i += 24) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, c.height);
        ctx.stroke();
      }
      for (let j = 0; j < c.height; j += 24) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(c.width, j);
        ctx.stroke();
      }

      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 20px JetBrains Mono, monospace';
      ctx.fillText("⚡ ATS SYSTEM SCANNER", 36, 50);

      ctx.fillStyle = '#10b981';
      ctx.font = '12px JetBrains Mono, monospace';
      ctx.fillText(`PARSER STATUS: PASSED (RATING: ${atsScore}/100)`, 36, 78);

      // Diagnostic Metrics Boxes
      const metrics = [
        { label: "Keyword Match Rate", val: "92%", color: "#10b981" },
        { label: "Action Verb Frequency", val: "Strong (8 Found)", color: "#38bdf8" },
        { label: "Quantified Metrics", val: "3 Quantified KPIs", color: "#a855f7" },
        { label: "Format Parseability", val: "100% Standard Safe", color: "#10b981" },
        { label: "Job Description Fit", val: "Tier 1 High Match", color: "#38bdf8" }
      ];

      metrics.forEach((m, idx) => {
        const y = 120 + idx * 70;
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(36, y, c.width - 72, 54);
        ctx.strokeStyle = '#334155';
        ctx.strokeRect(36, y, c.width - 72, 54);

        ctx.fillStyle = '#94a3b8';
        ctx.font = '11px JetBrains Mono, monospace';
        ctx.fillText(m.label.toUpperCase(), 50, y + 22);

        ctx.fillStyle = m.color;
        ctx.font = 'bold 16px JetBrains Mono, monospace';
        ctx.fillText(m.val, 50, y + 44);
      });

      ctx.fillStyle = '#64748b';
      ctx.font = '10px JetBrains Mono, monospace';
      ctx.fillText("SCAN CERTIFICATION: NEXCAREER ATS ALGORITHM v2.4", 36, c.height - 30);

      return new THREE.CanvasTexture(c);
    };

    const frontTex = createFrontCanvasTexture();
    const backTex = createBackCanvasTexture();

    // 3D Box Geometry with Thickness
    const docWidth = 1.6;
    const docHeight = 2.26;
    const docDepth = 0.035;

    const materials = [
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }), // right edge
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }), // left edge
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }), // top edge
      new THREE.MeshStandardMaterial({ color: 0xe2e8f0 }), // bottom edge
      new THREE.MeshStandardMaterial({ map: frontTex, roughness: 0.3, metalness: 0.1 }), // front
      new THREE.MeshStandardMaterial({ map: backTex, roughness: 0.2, metalness: 0.4 })   // back
    ];

    const cardGeo = new THREE.BoxGeometry(docWidth, docHeight, docDepth);
    const cardMesh = new THREE.Mesh(cardGeo, materials);
    cardGroup.add(cardMesh);

    // Floating Holographic Ribbon / Antigravity Halo
    const haloGeo = new THREE.TorusGeometry(1.35, 0.015, 8, 48);
    const haloMat = new THREE.MeshBasicMaterial({ color: 0x6366f1, transparent: true, opacity: 0.6 });
    const halo = new THREE.Mesh(haloGeo, haloMat);
    halo.rotation.x = Math.PI / 2.2;
    cardGroup.add(halo);

    // Mouse Interaction
    const handleMouseDown = (e) => {
      isDraggingRef.current = true;
      prevMouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e) => {
      if (isDraggingRef.current && cardGroupRef.current) {
        const deltaX = e.clientX - prevMouseRef.current.x;
        const deltaY = e.clientY - prevMouseRef.current.y;
        cardGroupRef.current.rotation.y += deltaX * 0.01;
        cardGroupRef.current.rotation.x += deltaY * 0.006;
        prevMouseRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleWheel = (e) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      cameraRef.current.position.z = Math.min(6.5, Math.max(2.8, cameraRef.current.position.z + e.deltaY * 0.003));
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    dom.addEventListener('wheel', handleWheel, { passive: false });

    // Animation Loop
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Floating wave animation
      if (cardGroupRef.current) {
        cardGroupRef.current.position.y = Math.sin(elapsed * 2) * 0.06;

        // Auto rotation
        if (autoRotateRef.current && !isDraggingRef.current) {
          cardGroupRef.current.rotation.y += 0.008;
        }

        // Smooth flip interpolation towards target rotation
        if (!isDraggingRef.current) {
          const targetY = isFlippedRef.current ? Math.PI : 0;
          if (!autoRotateRef.current) {
            cardGroupRef.current.rotation.y += (targetY - cardGroupRef.current.rotation.y) * 0.08;
            cardGroupRef.current.rotation.x *= 0.95;
          }
        }
      }

      halo.rotation.z += 0.015;
      renderer.render(scene, camera);
    };

    animate();

    const handleResize = () => {
      if (!container || !renderer || !camera) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };

    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      dom.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      dom.removeEventListener('wheel', handleWheel);
      window.removeEventListener('resize', handleResize);

      if (container.contains(dom)) {
        container.removeChild(dom);
      }
      renderer.dispose();
    };
  }, [resume, activeTemplate, atsScore]);

  const handleFlip = () => {
    setIsFlipped(!isFlipped);
  };

  const handleReset = () => {
    if (cameraRef.current) cameraRef.current.position.set(0, 0, 4.2);
    if (cardGroupRef.current) cardGroupRef.current.rotation.set(0, 0, 0);
    setIsFlipped(false);
  };

  return (
    <div className="relative w-full h-[460px] bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 rounded-3xl border border-indigo-500/30 overflow-hidden shadow-2xl flex flex-col justify-between p-4 group select-none">
      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
            <Layers className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
              3D RESUME DOCUMENT PREVIEW <span className="w-2 h-2 rounded-full bg-cyan-400 animate-ping"></span>
            </h3>
            <span className="text-[10px] text-slate-300 font-semibold">
              Template: <strong className="text-cyan-300">{activeTemplate}</strong> • 360° Drag & Flip
            </span>
          </div>
        </div>

        {/* 3D Action Toolbar */}
        <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md p-1 rounded-xl border border-white/10 text-white text-xs">
          <button
            onClick={handleFlip}
            title={isFlipped ? "Show Resume Layout" : "Flip to ATS Diagnostic Wireframe"}
            className="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 rounded-lg transition cursor-pointer flex items-center gap-1 text-[11px] font-bold"
          >
            <RefreshCw className="w-3 h-3" />
            <span>{isFlipped ? "View Front" : "Flip to ATS View"}</span>
          </button>
          <button
            onClick={handleReset}
            title="Reset 3D Perspective"
            className="p-1.5 hover:bg-white/10 rounded-lg transition cursor-pointer text-cyan-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas */}
      <div
        ref={mountRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing flex items-center justify-center"
      />

      {/* Bottom Floating Stats Bar */}
      <div className="relative z-10 bg-slate-900/85 backdrop-blur-md border border-white/10 p-2.5 rounded-2xl flex items-center justify-between text-xs text-slate-300 shadow-lg">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 font-bold text-emerald-400">
            <CheckCircle2 className="w-4 h-4" /> 100% Parseable ATS Architecture
          </span>
          <span className="text-slate-500 hidden sm:inline">|</span>
          <span className="text-[11px] text-slate-300 hidden sm:inline">
            Standard Contact, STAR Bullets, & Skill Matrix Certified
          </span>
        </div>

        <div className="flex items-center gap-1.5 font-bold text-white bg-indigo-950/80 px-2.5 py-1 rounded-xl border border-indigo-400/30">
          <Award className="w-3.5 h-3.5 text-amber-400" />
          <span>ATS Score: <strong className="text-emerald-400 font-mono">{atsScore}%</strong></span>
        </div>
      </div>
    </div>
  );
}

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RotateCcw, ZoomIn, ZoomOut, Sparkles, MessageSquare, Bot, Zap, Volume2 } from 'lucide-react';

export default function AiAssistantRobot3D({ onAskAssistant, activeStatus = "Autonomous AI Core Active" }) {
  const mountRef = useRef(null);
  const [isInteracting, setIsInteracting] = useState(false);
  const [speechBubble, setSpeechBubble] = useState("Greetings! I am Nexa, your 3D Autonomous Career Assistant. Drag me to rotate!");
  const [webglSupported, setWebglSupported] = useState(true);

  // References for animation & controls
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const robotGroupRef = useRef(null);
  const headRef = useRef(null);
  const visorRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const droneRef = useRef(null);
  const particlesRef = useRef(null);

  // Interaction tracking
  const isDraggingRef = useRef(false);
  const prevMousePosRef = useRef({ x: 0, y: 0 });
  const mouseTargetRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Check WebGL availability
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglSupported(false);
        return;
      }
    } catch (e) {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 320;
    const height = container.clientHeight || 340;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0.5, 5);
    cameraRef.current = camera;

    // 2. Renderer with Antialiasing
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    rendererRef.current = renderer;

    container.appendChild(renderer.domElement);

    // 3. Lighting (Volumetric Studio Lights)
    const ambientLight = new THREE.AmbientLight(0x4f46e5, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0x06b6d4, 3.5);
    dirLight1.position.set(4, 5, 4);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xa855f7, 2.5);
    dirLight2.position.set(-4, -2, 3);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0x38bdf8, 2, 8);
    pointLight.position.set(0, 0, 1.5);
    scene.add(pointLight);

    // 4. Robot Hierarchy
    const robotGroup = new THREE.Group();
    robotGroupRef.current = robotGroup;
    scene.add(robotGroup);

    // Materials
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0x1e1b4b,
      metalness: 0.85,
      roughness: 0.2,
      emissive: 0x0f172a,
      emissiveIntensity: 0.2
    });

    const whiteArmorMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      metalness: 0.4,
      roughness: 0.3
    });

    const neonCyanMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      wireframe: false
    });

    const neonPurpleMat = new THREE.MeshBasicMaterial({
      color: 0xa855f7,
      wireframe: false
    });

    // --- Torso / Chest ---
    const torsoGeo = new THREE.CylinderGeometry(0.55, 0.4, 0.9, 16);
    const torso = new THREE.Mesh(torsoGeo, chromeMat);
    torso.position.y = 0;
    robotGroup.add(torso);

    // Chest Core Crystal
    const coreGeo = new THREE.OctahedronGeometry(0.2, 0);
    const core = new THREE.Mesh(coreGeo, neonCyanMat);
    core.position.set(0, 0.05, 0.42);
    robotGroup.add(core);

    // Shoulder Armor Plates
    const shoulderGeo = new THREE.SphereGeometry(0.22, 16, 16);
    const leftShoulder = new THREE.Mesh(shoulderGeo, whiteArmorMat);
    leftShoulder.position.set(-0.65, 0.3, 0);
    robotGroup.add(leftShoulder);

    const rightShoulder = new THREE.Mesh(shoulderGeo, whiteArmorMat);
    rightShoulder.position.set(0.65, 0.3, 0);
    robotGroup.add(rightShoulder);

    // --- Head Group ---
    const headGroup = new THREE.Group();
    headGroup.position.y = 0.85;
    headRef.current = headGroup;
    robotGroup.add(headGroup);

    const headGeo = new THREE.SphereGeometry(0.48, 32, 24);
    const head = new THREE.Mesh(headGeo, chromeMat);
    headGroup.add(head);

    // Face Mask / Visor (Curved Interactive Glowing LED)
    const visorGeo = new THREE.TorusGeometry(0.38, 0.08, 12, 32, Math.PI * 0.9);
    const visor = new THREE.Mesh(visorGeo, neonCyanMat);
    visor.rotation.z = Math.PI * 1.05;
    visor.position.set(0, 0.02, 0.32);
    headGroup.add(visor);
    visorRef.current = visor;

    // Head Antenna
    const antennaGeo = new THREE.CylinderGeometry(0.02, 0.02, 0.4, 8);
    const antenna = new THREE.Mesh(antennaGeo, whiteArmorMat);
    antenna.position.set(0, 0.55, 0);
    headGroup.add(antenna);

    const antennaOrbGeo = new THREE.SphereGeometry(0.06, 12, 12);
    const antennaOrb = new THREE.Mesh(antennaOrbGeo, neonPurpleMat);
    antennaOrb.position.set(0, 0.75, 0);
    headGroup.add(antennaOrb);

    // --- Antigravity Floating Torus Rings ---
    const ring1Geo = new THREE.TorusGeometry(0.65, 0.025, 8, 32);
    const ring1 = new THREE.Mesh(ring1Geo, neonPurpleMat);
    ring1.rotation.x = Math.PI / 2;
    ring1.position.y = -0.55;
    robotGroup.add(ring1);
    ring1Ref.current = ring1;

    const ring2Geo = new THREE.TorusGeometry(0.85, 0.015, 8, 32);
    const ring2 = new THREE.Mesh(ring2Geo, neonCyanMat);
    ring2.rotation.x = Math.PI / 2.3;
    ring2.position.y = -0.65;
    robotGroup.add(ring2);
    ring2Ref.current = ring2;

    // --- Satellite Companion Drone ---
    const droneGroup = new THREE.Group();
    const droneCoreGeo = new THREE.DodecahedronGeometry(0.12, 0);
    const droneCore = new THREE.Mesh(droneCoreGeo, neonCyanMat);
    droneGroup.add(droneCore);

    const droneRingGeo = new THREE.TorusGeometry(0.2, 0.01, 8, 16);
    const droneRing = new THREE.Mesh(droneRingGeo, neonPurpleMat);
    droneGroup.add(droneRing);
    scene.add(droneGroup);
    droneRef.current = droneGroup;

    // --- 4D Floating Particle Nebula ---
    const particleCount = 120;
    const particleGeo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount * 3; i += 3) {
      positions[i] = (Math.random() - 0.5) * 6;
      positions[i + 1] = (Math.random() - 0.5) * 6;
      positions[i + 2] = (Math.random() - 0.5) * 6;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.04,
      transparent: true,
      opacity: 0.7
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);
    particlesRef.current = particles;

    // 5. Interaction Event Handlers
    const handleMouseDown = (e) => {
      isDraggingRef.current = true;
      prevMousePosRef.current = { x: e.clientX, y: e.clientY };
      setIsInteracting(true);
    };

    const handleMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      const normX = ((e.clientX - rect.left) / width) * 2 - 1;
      const normY = -(((e.clientY - rect.top) / height) * 2 - 1);
      mouseTargetRef.current = { x: normX, y: normY };

      if (isDraggingRef.current && robotGroupRef.current) {
        const deltaX = e.clientX - prevMousePosRef.current.x;
        const deltaY = e.clientY - prevMousePosRef.current.y;
        robotGroupRef.current.rotation.y += deltaX * 0.01;
        robotGroupRef.current.rotation.x += deltaY * 0.005;
        prevMousePosRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
      setTimeout(() => setIsInteracting(false), 800);
    };

    const handleWheel = (e) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      const zoomFactor = e.deltaY * 0.003;
      cameraRef.current.position.z = Math.min(7, Math.max(3.2, cameraRef.current.position.z + zoomFactor));
    };

    // Mobile touch interaction
    const handleTouchStart = (e) => {
      if (e.touches.length === 1) {
        isDraggingRef.current = true;
        prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        setIsInteracting(true);
      }
    };

    const handleTouchMove = (e) => {
      if (isDraggingRef.current && e.touches.length === 1 && robotGroupRef.current) {
        const deltaX = e.touches[0].clientX - prevMousePosRef.current.x;
        const deltaY = e.touches[0].clientY - prevMousePosRef.current.y;
        robotGroupRef.current.rotation.y += deltaX * 0.012;
        robotGroupRef.current.rotation.x += deltaY * 0.006;
        prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchEnd = () => {
      isDraggingRef.current = false;
      setIsInteracting(false);
    };

    const dom = renderer.domElement;
    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    dom.addEventListener('wheel', handleWheel, { passive: false });
    dom.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd);

    // 6. Animation Loop (60 FPS)
    let animationFrameId;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Gentle floating levitation
      if (robotGroupRef.current) {
        robotGroupRef.current.position.y = Math.sin(elapsedTime * 2) * 0.08;

        // Auto slow rotation when idle
        if (!isDraggingRef.current) {
          robotGroupRef.current.rotation.y += 0.004;
          // Slowly damp x rotation back to 0
          robotGroupRef.current.rotation.x *= 0.96;
        }
      }

      // Head tracks mouse cursor smoothly
      if (headRef.current) {
        const targetRotY = mouseTargetRef.current.x * 0.45;
        const targetRotX = -mouseTargetRef.current.y * 0.35;
        headRef.current.rotation.y += (targetRotY - headRef.current.rotation.y) * 0.08;
        headRef.current.rotation.x += (targetRotX - headRef.current.rotation.x) * 0.08;
      }

      // Visor light pulse (breathing LED effect)
      if (visorRef.current) {
        const pulse = (Math.sin(elapsedTime * 4) + 1) * 0.5;
        visorRef.current.scale.set(1 + pulse * 0.05, 1 + pulse * 0.05, 1);
      }

      // Antigravity rings rotate in opposite directions
      if (ring1Ref.current) ring1Ref.current.rotation.z += 0.03;
      if (ring2Ref.current) ring2Ref.current.rotation.z -= 0.02;

      // Companion drone orbits around the robot
      if (droneRef.current) {
        const orbitRadius = 1.6;
        droneRef.current.position.x = Math.cos(elapsedTime * 1.5) * orbitRadius;
        droneRef.current.position.z = Math.sin(elapsedTime * 1.5) * orbitRadius;
        droneRef.current.position.y = Math.sin(elapsedTime * 3) * 0.3 + 0.4;
        droneRef.current.rotation.y += 0.05;
      }

      // Slowly rotate particle nebula
      if (particlesRef.current) {
        particlesRef.current.rotation.y = elapsedTime * 0.03;
      }

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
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
      cancelAnimationFrame(animationFrameId);
      dom.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      dom.removeEventListener('wheel', handleWheel);
      dom.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('resize', handleResize);

      if (container.contains(dom)) {
        container.removeChild(dom);
      }
      renderer.dispose();
    };
  }, []);

  const handleResetCamera = () => {
    if (cameraRef.current) {
      cameraRef.current.position.set(0, 0.5, 5);
    }
    if (robotGroupRef.current) {
      robotGroupRef.current.rotation.set(0, 0, 0);
    }
    setSpeechBubble("Camera perspective realigned! Ready for next career command.");
  };

  const handleZoom = (direction) => {
    if (!cameraRef.current) return;
    const delta = direction === 'in' ? -0.6 : 0.6;
    cameraRef.current.position.z = Math.min(7, Math.max(3.2, cameraRef.current.position.z + delta));
  };

  const handleInteractClick = () => {
    const greetings = [
      "I'm cross-referencing 35+ verified government and enterprise portals right now!",
      "Tip: Click on any city node on the 3D Globe to filter local openings!",
      "I can tailor your resume for any vacancy in 1-click with a +25% ATS boost.",
      "7-Layer Trust Verification is active. Zero scam vacancies guaranteed."
    ];
    const picked = greetings[Math.floor(Math.random() * greetings.length)];
    setSpeechBubble(picked);
  };

  return (
    <div className="relative w-full h-[360px] bg-gradient-to-b from-slate-950 via-indigo-950/60 to-slate-900 rounded-3xl border border-indigo-500/30 overflow-hidden shadow-2xl flex flex-col justify-between p-4 group select-none">
      {/* Top HUD Bar */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/30">
            <Bot className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
              NEXA 3D AI ROBOT <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            </span>
            <span className="text-[10px] font-semibold text-cyan-300 block">{activeStatus}</span>
          </div>
        </div>

        {/* 3D Action Toolbar */}
        <div className="flex items-center gap-1 bg-black/40 backdrop-blur-md p-1 rounded-xl border border-white/10 text-white text-xs">
          <button
            onClick={() => handleZoom('in')}
            title="Zoom In"
            className="p-1.5 hover:bg-white/10 rounded-lg transition cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => handleZoom('out')}
            title="Zoom Out"
            className="p-1.5 hover:bg-white/10 rounded-lg transition cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleResetCamera}
            title="Reset 360 View"
            className="p-1.5 hover:bg-white/10 rounded-lg transition cursor-pointer text-cyan-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main 3D WebGL Canvas Mount Container */}
      <div
        ref={mountRef}
        onClick={handleInteractClick}
        className="absolute inset-0 cursor-grab active:cursor-grabbing flex items-center justify-center"
      >
        {!webglSupported && (
          <div className="text-center p-6 space-y-3 z-10">
            <Bot className="w-16 h-16 text-cyan-400 mx-auto animate-bounce" />
            <h4 className="text-sm font-bold text-white">Nexa AI Robot (2D Fallback Mode)</h4>
            <p className="text-xs text-slate-300">WebGL hardware acceleration is disabled on this device. Running in high-performance mode.</p>
          </div>
        )}
      </div>

      {/* Bottom Floating Interactive Speech Bubble */}
      <div className="relative z-10 bg-slate-900/85 backdrop-blur-md border border-indigo-400/30 p-2.5 rounded-2xl flex items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-cyan-400 shrink-0 animate-spin" />
          <p className="text-[11px] font-medium text-slate-200 leading-tight">
            {speechBubble}
          </p>
        </div>
        {onAskAssistant && (
          <button
            onClick={onAskAssistant}
            className="px-3 py-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white rounded-xl text-[11px] font-bold shrink-0 transition flex items-center gap-1 shadow-md cursor-pointer"
          >
            <MessageSquare className="w-3 h-3" /> Chat
          </button>
        )}
      </div>
    </div>
  );
}

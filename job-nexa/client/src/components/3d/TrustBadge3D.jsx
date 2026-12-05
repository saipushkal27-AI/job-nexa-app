import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { ShieldCheck, Sparkles, RotateCw, Check } from 'lucide-react';

export default function TrustBadge3D({
  className = "w-full h-64",
  verifiedCount = 35,
  isAuditing = false
}) {
  const containerRef = useRef(null);
  const [webglSupported, setWebglSupported] = useState(true);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl') || testCanvas.getContext('experimental-webgl');
      if (!gl) {
        setWebglSupported(false);
        return;
      }
    } catch (e) {
      setWebglSupported(false);
      return;
    }

    const width = container.clientWidth || 300;
    const height = container.clientHeight || 240;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 7.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0x34d399, 2.5);
    keyLight.position.set(4, 5, 6);
    scene.add(keyLight);

    const backLight = new THREE.PointLight(0x3b82f6, 2.0, 20);
    backLight.position.set(-4, -3, 3);
    scene.add(backLight);

    const badgeGroup = new THREE.Group();
    scene.add(badgeGroup);

    // Shield Shape
    const shieldShape = new THREE.Shape();
    shieldShape.moveTo(0, 2.2);
    shieldShape.bezierCurveTo(1.4, 2.2, 1.8, 1.6, 1.8, 0.8);
    shieldShape.bezierCurveTo(1.8, -0.6, 1.0, -1.8, 0, -2.4);
    shieldShape.bezierCurveTo(-1.0, -1.8, -1.8, -0.6, -1.8, 0.8);
    shieldShape.bezierCurveTo(-1.8, 1.6, -1.4, 2.2, 0, 2.2);

    const extrudeSettings = {
      depth: 0.35,
      bevelEnabled: true,
      bevelSegments: 4,
      steps: 1,
      bevelSize: 0.08,
      bevelThickness: 0.08
    };

    // Outer Metallic Shield
    const shieldGeo = new THREE.ExtrudeGeometry(shieldShape, extrudeSettings);
    const shieldMat = new THREE.MeshStandardMaterial({
      color: 0x064e3b,
      emissive: 0x047857,
      emissiveIntensity: 0.3,
      metalness: 0.85,
      roughness: 0.2
    });
    const shieldMesh = new THREE.Mesh(shieldGeo, shieldMat);
    shieldMesh.position.z = -0.18;
    badgeGroup.add(shieldMesh);

    // Inner Glowing Shield Bezel
    const innerShieldShape = new THREE.Shape();
    innerShieldShape.moveTo(0, 1.8);
    innerShieldShape.bezierCurveTo(1.1, 1.8, 1.4, 1.3, 1.4, 0.6);
    innerShieldShape.bezierCurveTo(1.4, -0.5, 0.8, -1.4, 0, -1.9);
    innerShieldShape.bezierCurveTo(-0.8, -1.4, -1.4, -0.5, -1.4, 0.6);
    innerShieldShape.bezierCurveTo(-1.4, 1.3, -1.1, 1.8, 0, 1.8);

    const innerGeo = new THREE.ExtrudeGeometry(innerShieldShape, { depth: 0.1, bevelEnabled: false });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x059669,
      emissive: 0x10b981,
      emissiveIntensity: 0.6,
      metalness: 0.7,
      roughness: 0.3
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    innerMesh.position.z = 0.22;
    badgeGroup.add(innerMesh);

    // Checkmark 3D Geometry
    const checkShape = new THREE.Shape();
    checkShape.moveTo(-0.7, 0.1);
    checkShape.lineTo(-0.2, -0.6);
    checkShape.lineTo(0.8, 0.7);
    checkShape.lineTo(0.65, 0.85);
    checkShape.lineTo(-0.2, -0.3);
    checkShape.lineTo(-0.55, 0.25);
    checkShape.closePath();

    const checkGeo = new THREE.ExtrudeGeometry(checkShape, { depth: 0.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04 });
    const checkMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xffffff,
      emissiveIntensity: 0.5,
      metalness: 0.9,
      roughness: 0.1
    });
    const checkMesh = new THREE.Mesh(checkGeo, checkMat);
    checkMesh.position.set(0, 0, 0.35);
    badgeGroup.add(checkMesh);

    // Orbiting 7 Security Layer Rings
    const layerRings = [];
    for (let i = 0; i < 3; i++) {
      const ringGeo = new THREE.TorusGeometry(2.3 + i * 0.3, 0.02, 16, 64);
      const ringMat = new THREE.MeshBasicMaterial({
        color: 0x34d399,
        transparent: true,
        opacity: 0.4 - i * 0.1
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2.5 + i * 0.3;
      ringMesh.rotation.y = i * 0.5;
      badgeGroup.add(ringMesh);
      layerRings.push(ringMesh);
    }

    // Interactive Drag Rotation
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;

    const onMouseDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };
    const onMouseMove = (e) => {
      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        badgeGroup.rotation.y += deltaX * 0.01;
        badgeGroup.rotation.x += deltaY * 0.01;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      }
    };
    const onMouseUp = () => {
      isDragging = false;
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    // Animation Loop
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (!isDragging) {
        badgeGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.35;
        badgeGroup.rotation.x = Math.cos(elapsed * 0.6) * 0.15;
      }

      // Rotate protective rings
      layerRings.forEach((ring, idx) => {
        ring.rotation.z = elapsed * (0.3 + idx * 0.2);
      });

      // Pulse checkmark when auditing
      if (isAuditing) {
        const pulse = 1.0 + Math.sin(elapsed * 8) * 0.2;
        checkMesh.scale.set(pulse, pulse, pulse);
      } else {
        checkMesh.scale.set(1, 1, 1);
      }

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isAuditing]);

  if (!webglSupported) {
    return (
      <div className={`${className} bg-slate-900 rounded-2xl flex flex-col items-center justify-center p-4 text-white text-center`}>
        <ShieldCheck className="w-12 h-12 text-emerald-400 mb-2" />
        <span className="text-sm font-extrabold text-emerald-300">7-LAYER SHIELD ACTIVE</span>
        <span className="text-xs text-slate-400 mt-1">{verifiedCount} Real Jobs Audited</span>
      </div>
    );
  }

  return (
    <div className={`relative bg-gradient-to-b from-slate-950 via-slate-900 to-emerald-950 rounded-2xl overflow-hidden border border-emerald-900/50 shadow-xl ${className}`}>
      {/* 3D Canvas */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating HUD Tag */}
      <div className="absolute top-3 left-3 pointer-events-none">
        <div className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur border border-emerald-500/40 text-emerald-300 text-[10px] font-bold flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>7-Layer Cryptographic Trust Shield</span>
        </div>
      </div>

      {/* Bottom Status Ribbon */}
      <div className="absolute bottom-2 left-2 right-2 flex items-center justify-between bg-slate-950/80 backdrop-blur border border-emerald-900/40 px-3 py-1.5 rounded-xl pointer-events-none text-xs">
        <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          REAL JOB POLICY ENFORCED
        </span>
        <span className="text-[10px] text-emerald-400 font-extrabold uppercase">
          Zero Fake Vacancies
        </span>
      </div>
    </div>
  );
}

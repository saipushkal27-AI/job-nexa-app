import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Gauge, Sparkles, CheckCircle2 } from 'lucide-react';

export default function AtsGauge3D({
  score = 88,
  className = "w-full h-64",
  showControls = true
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
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 1000);
    camera.position.set(0, 0, 8.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const directLight = new THREE.DirectionalLight(0x60a5fa, 2.0);
    directLight.position.set(3, 5, 5);
    scene.add(directLight);

    const gaugeGroup = new THREE.Group();
    scene.add(gaugeGroup);

    // Gauge Backplate / Bezel
    const bezelGeo = new THREE.TorusGeometry(2.4, 0.22, 24, 64);
    const bezelMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.9,
      roughness: 0.2
    });
    const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
    gaugeGroup.add(bezelMesh);

    // Gauge Background Arc (-140 to +140 deg)
    const arcRadius = 2.1;
    const arcGeo = new THREE.RingGeometry(arcRadius - 0.2, arcRadius + 0.05, 48, 1, THREE.MathUtils.degToRad(-130), THREE.MathUtils.degToRad(260));
    const arcMat = new THREE.MeshBasicMaterial({
      color: 0x334155,
      side: THREE.DoubleSide
    });
    const arcMesh = new THREE.Mesh(arcGeo, arcMat);
    arcMesh.position.z = 0.02;
    gaugeGroup.add(arcMesh);

    // Active Progress Arc based on score
    const scoreFrac = Math.min(Math.max(score / 100, 0), 1);
    const activeAngle = scoreFrac * 260;
    const scoreColor = score >= 85 ? 0x10b981 : score >= 70 ? 0x3b82f6 : score >= 50 ? 0xf59e0b : 0xef4444;

    const activeArcGeo = new THREE.RingGeometry(arcRadius - 0.2, arcRadius + 0.05, 48, 1, THREE.MathUtils.degToRad(-130), THREE.MathUtils.degToRad(activeAngle));
    const activeArcMat = new THREE.MeshBasicMaterial({
      color: scoreColor,
      side: THREE.DoubleSide
    });
    const activeArcMesh = new THREE.Mesh(activeArcGeo, activeArcMat);
    activeArcMesh.position.z = 0.04;
    gaugeGroup.add(activeArcMesh);

    // Tick Marks around dial
    for (let i = 0; i <= 10; i++) {
      const angle = THREE.MathUtils.degToRad(-130 + (i / 10) * 260);
      const tickGeo = new THREE.BoxGeometry(0.08, 0.25, 0.05);
      const tickMat = new THREE.MeshBasicMaterial({ color: 0x94a3b8 });
      const tickMesh = new THREE.Mesh(tickGeo, tickMat);
      tickMesh.position.x = Math.cos(angle) * (arcRadius - 0.35);
      tickMesh.position.y = Math.sin(angle) * (arcRadius - 0.35);
      tickMesh.position.z = 0.05;
      tickMesh.rotation.z = angle - Math.PI / 2;
      gaugeGroup.add(tickMesh);
    }

    // Center Hub Pivot
    const hubGeo = new THREE.CylinderGeometry(0.35, 0.45, 0.3, 32);
    const hubMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      metalness: 0.9,
      roughness: 0.1
    });
    const hubMesh = new THREE.Mesh(hubGeo, hubMat);
    hubMesh.rotation.x = Math.PI / 2;
    hubMesh.position.z = 0.15;
    gaugeGroup.add(hubMesh);

    // Indicator Needle
    const needleGroup = new THREE.Group();
    needleGroup.position.z = 0.25;

    const needleShape = new THREE.Shape();
    needleShape.moveTo(-0.06, 0);
    needleShape.lineTo(0.06, 0);
    needleShape.lineTo(0.015, 1.8);
    needleShape.lineTo(-0.015, 1.8);
    needleShape.closePath();

    const extrudeSettings = { depth: 0.06, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.02, bevelThickness: 0.02 };
    const needleGeo = new THREE.ExtrudeGeometry(needleShape, extrudeSettings);
    const needleMat = new THREE.MeshStandardMaterial({
      color: 0xef4444,
      emissive: 0xdc2626,
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.2
    });
    const needleMesh = new THREE.Mesh(needleGeo, needleMat);
    needleMesh.position.z = -0.03;
    needleGroup.add(needleMesh);
    gaugeGroup.add(needleGroup);

    // Target needle angle based on score (-130 to +130 deg)
    const targetAngle = THREE.MathUtils.degToRad(-130 + scoreFrac * 260) - Math.PI / 2;
    let currentAngle = THREE.MathUtils.degToRad(-130) - Math.PI / 2;

    // Orbiting spark particles
    const sparksGeo = new THREE.BufferGeometry();
    const sparksCount = 40;
    const sparksPos = new Float32Array(sparksCount * 3);
    for (let i = 0; i < sparksCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const r = 2.4 + (Math.random() - 0.5) * 0.4;
      sparksPos[i * 3] = Math.cos(theta) * r;
      sparksPos[i * 3 + 1] = Math.sin(theta) * r;
      sparksPos[i * 3 + 2] = (Math.random() - 0.5) * 0.5;
    }
    sparksGeo.setAttribute('position', new THREE.BufferAttribute(sparksPos, 3));
    const sparksMat = new THREE.PointsMaterial({
      color: scoreColor,
      size: 0.12,
      transparent: true,
      opacity: 0.8
    });
    const sparks = new THREE.Points(sparksGeo, sparksMat);
    gaugeGroup.add(sparks);

    // Interactive mouse drag tilt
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
        gaugeGroup.rotation.y += deltaX * 0.01;
        gaugeGroup.rotation.x += deltaY * 0.01;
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

      // Smooth needle sweep to target
      currentAngle += (targetAngle - currentAngle) * 0.06;
      needleGroup.rotation.z = currentAngle;

      // Slight idle wobble
      if (!isDragging) {
        gaugeGroup.rotation.y = Math.sin(elapsed * 0.8) * 0.12;
        gaugeGroup.rotation.x = Math.cos(elapsed * 0.6) * 0.08;
      }

      sparks.rotation.z = elapsed * 0.2;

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
  }, [score]);

  const ratingLabel = score >= 90 ? 'ELITE ATS MATCH' : score >= 80 ? 'ATS OPTIMIZED' : score >= 65 ? 'PASSING (GOOD)' : 'NEEDS OPTIMIZATION';
  const ratingBadgeColor = score >= 85 ? 'text-emerald-400 border-emerald-500/40 bg-emerald-950/60' : score >= 70 ? 'text-blue-400 border-blue-500/40 bg-blue-950/60' : 'text-amber-400 border-amber-500/40 bg-amber-950/60';

  if (!webglSupported) {
    return (
      <div className={`${className} bg-slate-900 rounded-2xl flex flex-col items-center justify-center p-4 text-white`}>
        <div className="text-4xl font-black text-emerald-400">{score}/100</div>
        <div className="text-xs uppercase tracking-wider text-slate-300 font-bold mt-1">{ratingLabel}</div>
      </div>
    );
  }

  return (
    <div className={`relative bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 rounded-2xl overflow-hidden border border-slate-800 shadow-xl ${className}`}>
      {/* 3D Canvas */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating Score Readout Overlay */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-3">
        <span className="text-4xl font-black text-white tracking-tight drop-shadow-md">
          {score}
          <span className="text-lg text-slate-400 font-semibold">/100</span>
        </span>
        <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full border mt-1 ${ratingBadgeColor}`}>
          {ratingLabel}
        </span>
      </div>

      {/* Bottom Hint */}
      {showControls && (
        <div className="absolute bottom-2 left-0 right-0 text-center pointer-events-none">
          <span className="text-[9px] text-slate-400 font-medium bg-slate-900/60 px-2 py-0.5 rounded-full border border-slate-800">
            Drag to inspect 3D Bezel
          </span>
        </div>
      )}
    </div>
  );
}

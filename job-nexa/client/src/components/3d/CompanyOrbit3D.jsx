import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Building2, Sparkles, RotateCw, ExternalLink } from 'lucide-react';

export default function CompanyOrbit3D({
  onSelectCompany = () => {},
  className = "w-full h-72"
}) {
  const containerRef = useRef(null);
  const [activeCompany, setActiveCompany] = useState(null);
  const [isRotating, setIsRotating] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);

  const companies = [
    { name: 'Google', domain: 'careers.google.com', color: 0x4285f4, type: 'Enterprise Tech', vacancies: '12 Verified Jobs' },
    { name: 'Microsoft', domain: 'careers.microsoft.com', color: 0x00a4ef, type: 'Enterprise Tech', vacancies: '15 Verified Jobs' },
    { name: 'Amazon', domain: 'amazon.jobs', color: 0xff9900, type: 'Cloud & Commerce', vacancies: '28 Verified Jobs' },
    { name: 'ISRO', domain: 'isro.gov.in', color: 0x22c55e, type: 'Gov & Space Research', vacancies: '6 Gov Vacancies' },
    { name: 'Apple', domain: 'apple.com/careers', color: 0xa8a29e, type: 'Hardware & OS', vacancies: '9 Verified Jobs' },
    { name: 'NVIDIA', domain: 'nvidia.com/careers', color: 0x76b900, type: 'AI & GPU Computing', vacancies: '14 Verified Jobs' },
    { name: 'TCS', domain: 'tcs.com/careers', color: 0x3b82f6, type: 'Consulting & IT', vacancies: '42 Verified Jobs' },
    { name: 'Stripe', domain: 'stripe.com/jobs', color: 0x6366f1, type: 'Fintech & Payments', vacancies: '8 Verified Jobs' }
  ];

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

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 2, 13);
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambientLight);

    const pointLight = new THREE.PointLight(0x6366f1, 2.0, 25);
    pointLight.position.set(0, 3, 5);
    scene.add(pointLight);

    const orbitGroup = new THREE.Group();
    scene.add(orbitGroup);

    // Central Pillar / Beacon
    const pillarGeo = new THREE.CylinderGeometry(0.3, 0.4, 4.5, 32);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x312e81,
      emissive: 0x4f46e5,
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.2
    });
    const pillarMesh = new THREE.Mesh(pillarGeo, pillarMat);
    orbitGroup.add(pillarMesh);

    // Orbit Ring Track
    const orbitRadius = 5.2;
    const ringGeo = new THREE.TorusGeometry(orbitRadius, 0.04, 16, 64);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0x4f46e5, transparent: true, opacity: 0.4 });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI / 2;
    orbitGroup.add(ringMesh);

    // Create Company Cards floating along orbit
    const cardObjects = [];
    companies.forEach((company, idx) => {
      const angle = (idx / companies.length) * Math.PI * 2;
      const x = Math.cos(angle) * orbitRadius;
      const z = Math.sin(angle) * orbitRadius;

      const cardGroup = new THREE.Group();
      cardGroup.position.set(x, 0, z);

      // Card Face Canvas texture for crisp company logo/name
      const canvas = document.createElement('canvas');
      canvas.width = 256;
      canvas.height = 128;
      const ctx = canvas.getContext('2d');

      // Card BG
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, 256, 128);

      // Border
      ctx.strokeStyle = '#6366f1';
      ctx.lineWidth = 6;
      ctx.strokeRect(4, 4, 248, 120);

      // Accent strip
      ctx.fillStyle = '#' + company.color.toString(16).padStart(6, '0');
      ctx.fillRect(4, 4, 12, 120);

      // Text
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.fillText(company.name, 30, 52);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '16px system-ui, sans-serif';
      ctx.fillText(company.type, 30, 82);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 15px system-ui, sans-serif';
      ctx.fillText('VERIFIED CAREERS', 30, 108);

      const texture = new THREE.CanvasTexture(canvas);
      const cardMat = new THREE.MeshBasicMaterial({ map: texture, side: THREE.DoubleSide });
      const cardGeo = new THREE.PlaneGeometry(2.0, 1.0);
      const cardMesh = new THREE.Mesh(cardGeo, cardMat);
      cardMesh.userData = { company };

      // Face card inward/outward along tangent
      cardGroup.rotation.y = -angle + Math.PI / 2;
      cardGroup.add(cardMesh);

      orbitGroup.add(cardGroup);
      cardObjects.push({ group: cardGroup, mesh: cardMesh, company });
    });

    // Mouse controls & Raycaster
    let isDragging = false;
    let prevMouseX = 0;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
    };
    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        orbitGroup.rotation.y += deltaX * 0.008;
        prevMouseX = e.clientX;
      } else {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(cardObjects.map(c => c.mesh));
        if (intersects.length > 0) {
          const comp = intersects[0].object.userData.company;
          setActiveCompany(comp);
          container.style.cursor = 'pointer';
        } else {
          container.style.cursor = 'grab';
        }
      }
    };
    const onMouseUp = () => {
      isDragging = false;
    };

    const onClick = (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(cardObjects.map(c => c.mesh));
      if (intersects.length > 0) {
        const comp = intersects[0].object.userData.company;
        onSelectCompany(comp.name);
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      camera.position.z = Math.min(Math.max(camera.position.z + e.deltaY * 0.02, 8), 18);
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('click', onClick);
    container.addEventListener('wheel', onWheel, { passive: false });

    // Animation Loop
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (isRotating && !isDragging) {
        orbitGroup.rotation.y += 0.004;
      }

      pillarMesh.rotation.y = -elapsed * 0.3;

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
      container.removeEventListener('click', onClick);
      container.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [isRotating]);

  if (!webglSupported) {
    return (
      <div className={`${className} bg-slate-900 rounded-2xl flex flex-wrap gap-2 items-center justify-center p-4 text-white`}>
        {companies.map(c => (
          <button
            key={c.name}
            onClick={() => onSelectCompany(c.name)}
            className="px-3 py-1.5 rounded-xl bg-slate-800 border border-slate-700 text-xs font-bold hover:bg-slate-700"
          >
            {c.name} ({c.vacancies})
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className={`relative bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 rounded-2xl overflow-hidden border border-indigo-900/40 shadow-xl ${className}`}>
      {/* 3D Canvas */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating HUD Header */}
      <div className="absolute top-3 left-3 pointer-events-none">
        <div className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur border border-indigo-500/40 text-indigo-300 text-[10px] font-bold flex items-center gap-1.5">
          <Building2 className="w-3.5 h-3.5 text-cyan-400" />
          <span>Verified Employer 3D Carousel</span>
        </div>
      </div>

      <div className="absolute top-3 right-3 z-10">
        <button
          onClick={() => setIsRotating(!isRotating)}
          className={`p-1.5 rounded-lg border text-xs transition ${isRotating ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800 border-slate-700 text-slate-400'}`}
          title="Toggle Auto Orbit"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Hover Info Ribbon */}
      {activeCompany && (
        <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 backdrop-blur border border-indigo-500/50 rounded-xl p-2.5 flex items-center justify-between text-xs text-white z-10 pointer-events-auto">
          <div>
            <span className="font-extrabold text-sm text-cyan-300">{activeCompany.name}</span>
            <span className="text-[10px] text-slate-400 ml-2">Official Domain: {activeCompany.domain}</span>
            <p className="text-[11px] text-emerald-400 font-semibold">{activeCompany.vacancies}</p>
          </div>
          <button
            onClick={() => onSelectCompany(activeCompany.name)}
            className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg text-xs font-bold transition flex items-center gap-1 cursor-pointer"
          >
            <span>View Jobs</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      )}

      {!activeCompany && (
        <div className="absolute bottom-2 left-0 right-0 text-center pointer-events-none">
          <span className="text-[10px] text-slate-400 font-medium bg-slate-900/70 px-3 py-1 rounded-full border border-slate-800">
            Click & drag to rotate carousel | Click card to filter jobs
          </span>
        </div>
      )}
    </div>
  );
}

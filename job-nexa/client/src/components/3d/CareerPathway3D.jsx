import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Compass, RotateCw, ZoomIn, ZoomOut, ArrowRight, Award, CheckCircle } from 'lucide-react';

export default function CareerPathway3D({
  className = "w-full h-88",
  onSelectMilestone = () => {}
}) {
  const containerRef = useRef(null);
  const [selectedStage, setSelectedStage] = useState(2); // Senior as default
  const [webglSupported, setWebglSupported] = useState(true);

  const stages = [
    {
      id: 0,
      title: 'Fresher & Entry-Level',
      level: 'Stage 1 (0-1 Years)',
      role: 'Associate Developer / Trainee',
      salary: '$60,000 - $85,000',
      color: 0x38bdf8,
      focus: 'Foundational CS, Git, Data Structures, Modern JS / Python',
      certifications: 'AWS Certified Cloud Practitioner, CompTIA Security+'
    },
    {
      id: 1,
      title: 'Mid-Level Specialist',
      level: 'Stage 2 (2-4 Years)',
      role: 'Full-Stack Software Engineer',
      salary: '$95,000 - $135,000',
      color: 0x818cf8,
      focus: 'System Architecture, Microservices, CI/CD, React/Node/Go',
      certifications: 'AWS Solutions Architect Associate, CKA Kubernetes'
    },
    {
      id: 2,
      title: 'Senior Specialist',
      level: 'Stage 3 (5-7 Years)',
      role: 'Senior Software / AI Engineer',
      salary: '$140,000 - $190,000',
      color: 0xa855f7,
      focus: 'Distributed Systems, High Throughput, Team Mentorship, AI/LLMs',
      certifications: 'Google Cloud Professional Cloud Architect'
    },
    {
      id: 3,
      title: 'Staff / Principal Architect',
      level: 'Stage 4 (8-10 Years)',
      role: 'Principal Systems Architect',
      salary: '$200,000 - $280,000',
      color: 0xec4899,
      focus: 'Enterprise Scalability, Multi-Cloud Strategy, Org Tech Vision',
      certifications: 'TOGAF Enterprise Architect, CISSP'
    },
    {
      id: 4,
      title: 'Executive / Fellow',
      level: 'Stage 5 (10+ Years)',
      role: 'VP of Engineering / CTO',
      salary: '$280,000 - $450,000+',
      color: 0xf59e0b,
      focus: 'Executive Strategy, P&L Ownership, AI Transformation, Board Governance',
      certifications: 'Stanford Executive Leadership, MIT Sloan AI'
    }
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

    const width = container.clientWidth || 450;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x070b16, 0.04);

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 5, 14);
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

    const topLight = new THREE.DirectionalLight(0xa5b4fc, 2.0);
    topLight.position.set(5, 12, 10);
    scene.add(topLight);

    const pathwayGroup = new THREE.Group();
    scene.add(pathwayGroup);

    // Generate 3D spline curve for the career pathway
    const points = [
      new THREE.Vector3(-6, -1.8, 2.5),
      new THREE.Vector3(-3, -0.6, 1.2),
      new THREE.Vector3(0, 0.5, 0),
      new THREE.Vector3(3, 1.6, -1.2),
      new THREE.Vector3(6, 2.8, -2.5)
    ];

    const curve = new THREE.CatmullRomCurve3(points);
    const tubeGeo = new THREE.TubeGeometry(curve, 64, 0.12, 12, false);
    const tubeMat = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      emissive: 0x6366f1,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.8
    });
    const tubeMesh = new THREE.Mesh(tubeGeo, tubeMat);
    pathwayGroup.add(tubeMesh);

    // Flowing particles along the career pathway
    const particleCount = 70;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const t = (i / particleCount);
      const pos = curve.getPointAt(t);
      particlePositions[i * 3] = pos.x;
      particlePositions[i * 3 + 1] = pos.y;
      particlePositions[i * 3 + 2] = pos.z;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0x38bdf8,
      size: 0.22,
      transparent: true,
      opacity: 0.9
    });
    const particleStream = new THREE.Points(particleGeo, particleMat);
    pathwayGroup.add(particleStream);

    // Add milestone orbs along curve
    const milestoneObjects = [];
    stages.forEach((stage, idx) => {
      const t = idx / (stages.length - 1);
      const pos = curve.getPointAt(t);

      const orbGroup = new THREE.Group();
      orbGroup.position.copy(pos);

      // Core sphere
      const sphereGeo = new THREE.SphereGeometry(0.55, 32, 32);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: stage.color,
        emissive: stage.color,
        emissiveIntensity: 0.5,
        roughness: 0.2,
        metalness: 0.7
      });
      const orbMesh = new THREE.Mesh(sphereGeo, sphereMat);
      orbMesh.userData = { stageIndex: idx };
      orbGroup.add(orbMesh);

      // Outer ring
      const ringGeo = new THREE.TorusGeometry(0.75, 0.04, 16, 48);
      const ringMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        emissive: stage.color,
        emissiveIntensity: 0.8
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      orbGroup.add(ringMesh);

      // Support post to ground
      const postGeo = new THREE.CylinderGeometry(0.04, 0.04, pos.y + 3, 8);
      const postMat = new THREE.MeshBasicMaterial({ color: 0x312e81, transparent: true, opacity: 0.4 });
      const postMesh = new THREE.Mesh(postGeo, postMat);
      postMesh.position.y = -(pos.y + 3) / 2;
      orbGroup.add(postMesh);

      pathwayGroup.add(orbGroup);
      milestoneObjects.push({ group: orbGroup, mesh: orbMesh, ring: ringMesh, index: idx });
    });

    // Grid Floor
    const gridHelper = new THREE.GridHelper(20, 20, 0x4f46e5, 0x1e1b4b);
    gridHelper.position.y = -3;
    scene.add(gridHelper);

    // Raycasting & Mouse Controls
    let isDragging = false;
    let prevMouseX = 0;
    let prevMouseY = 0;
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const onMouseDown = (e) => {
      isDragging = true;
      prevMouseX = e.clientX;
      prevMouseY = e.clientY;
    };

    const onMouseMove = (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const deltaX = e.clientX - prevMouseX;
        const deltaY = e.clientY - prevMouseY;
        pathwayGroup.rotation.y += deltaX * 0.007;
        pathwayGroup.rotation.x += deltaY * 0.004;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      } else {
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(milestoneObjects.map(m => m.mesh));
        if (intersects.length > 0) {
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
      const intersects = raycaster.intersectObjects(milestoneObjects.map(m => m.mesh));
      if (intersects.length > 0) {
        const hitIdx = intersects[0].object.userData.stageIndex;
        setSelectedStage(hitIdx);
        onSelectMilestone(stages[hitIdx]);
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      camera.position.z = Math.min(Math.max(camera.position.z + e.deltaY * 0.02, 7), 22);
    };

    // Mobile touch controls
    let touchStartX = 0;
    let touchStartY = 0;
    const onTouchStart = (e) => {
      if (e.touches.length === 1) {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    };
    const onTouchMove = (e) => {
      if (e.touches.length === 1) {
        const deltaX = e.touches[0].clientX - touchStartX;
        const deltaY = e.touches[0].clientY - touchStartY;
        pathwayGroup.rotation.y += deltaX * 0.01;
        pathwayGroup.rotation.x += deltaY * 0.006;
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      }
    };

    container.addEventListener('mousedown', onMouseDown);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    container.addEventListener('click', onClick);
    container.addEventListener('wheel', onWheel, { passive: false });
    container.addEventListener('touchstart', onTouchStart, { passive: true });
    container.addEventListener('touchmove', onTouchMove, { passive: true });

    // Animation Loop
    let animId;
    let clock = new THREE.Clock();
    let flowOffset = 0;

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Flowing particle animation along curve
      flowOffset = (flowOffset + 0.003) % 1;
      const positions = particleGeo.attributes.position.array;
      for (let i = 0; i < particleCount; i++) {
        const t = (i / particleCount + flowOffset) % 1;
        const pos = curve.getPointAt(t);
        positions[i * 3] = pos.x;
        positions[i * 3 + 1] = pos.y + Math.sin(elapsed * 2 + i) * 0.04;
        positions[i * 3 + 2] = pos.z;
      }
      particleGeo.attributes.position.needsUpdate = true;

      // Pulse rings
      milestoneObjects.forEach((m, idx) => {
        m.ring.rotation.z = elapsed * 1.5;
        if (idx === selectedStage) {
          const s = 1.0 + Math.sin(elapsed * 4) * 0.15;
          m.mesh.scale.set(s, s, s);
        } else {
          m.mesh.scale.set(1, 1, 1);
        }
      });

      if (!isDragging) {
        pathwayGroup.rotation.y = Math.sin(elapsed * 0.3) * 0.15;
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
      container.removeEventListener('click', onClick);
      container.removeEventListener('wheel', onWheel);
      container.removeEventListener('touchstart', onTouchStart);
      container.removeEventListener('touchmove', onTouchMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [selectedStage]);

  const activeStageData = stages[selectedStage];

  if (!webglSupported) {
    return (
      <div className={`${className} bg-slate-900 rounded-2xl p-4 text-white flex flex-col justify-center`}>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {stages.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => setSelectedStage(idx)}
              className={`px-3 py-2 rounded-xl text-left text-xs whitespace-nowrap border ${selectedStage === idx ? 'bg-indigo-600 border-indigo-400' : 'bg-slate-800 border-slate-700'}`}
            >
              <div className="font-bold">{s.title}</div>
              <div className="text-[10px] text-slate-300">{s.salary}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`relative bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 rounded-2xl overflow-hidden border border-indigo-900/40 shadow-xl ${className}`}>
      {/* 3D Canvas Container */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" />

      {/* Floating HUD Header */}
      <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
        <div className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur border border-indigo-500/30 text-indigo-300 text-[10px] font-bold flex items-center gap-1.5">
          <Compass className="w-3 h-3 text-cyan-400" />
          <span>Interactive 3D Career Pathway in Space</span>
        </div>
      </div>

      {/* Quick Stage Selector Chips */}
      <div className="absolute top-3 right-3 flex items-center gap-1 z-10 overflow-x-auto max-w-[55%]">
        {stages.map((s, idx) => (
          <button
            key={s.id}
            onClick={() => {
              setSelectedStage(idx);
              onSelectMilestone(s);
            }}
            className={`px-2 py-0.5 rounded text-[10px] font-bold transition whitespace-nowrap cursor-pointer ${
              selectedStage === idx
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-slate-900/70 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            Stage {idx + 1}
          </button>
        ))}
      </div>

      {/* Selected Stage Detail Card */}
      <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 backdrop-blur border border-indigo-500/40 rounded-xl p-3 text-xs text-white z-10 shadow-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800 pb-2 mb-2">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-cyan-300">{activeStageData.role}</span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                {activeStageData.level}
              </span>
            </div>
            <span className="text-[11px] text-slate-400">{activeStageData.title}</span>
          </div>

          <div className="text-right sm:text-right">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 block">Target Compensation</span>
            <span className="text-sm font-black text-emerald-400">{activeStageData.salary}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
          <div>
            <span className="text-slate-400 block font-semibold mb-0.5">Core Competency Focus:</span>
            <p className="text-slate-200">{activeStageData.focus}</p>
          </div>
          <div>
            <span className="text-slate-400 block font-semibold mb-0.5">Recommended Certifications:</span>
            <p className="text-indigo-300 font-medium flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              {activeStageData.certifications}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

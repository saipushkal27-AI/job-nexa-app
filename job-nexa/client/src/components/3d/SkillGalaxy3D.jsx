import React, { useRef, useEffect, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, RotateCw, ZoomIn, ZoomOut, CheckCircle2 } from 'lucide-react';

export default function SkillGalaxy3D({
  selectedSkills = [],
  onToggleSkill = () => {},
  className = "w-full h-80"
}) {
  const containerRef = useRef(null);
  const [activeSkill, setActiveSkill] = useState(null);
  const [isRotating, setIsRotating] = useState(true);
  const [webglSupported, setWebglSupported] = useState(true);

  const skillsList = [
    { id: 'react', name: 'React', category: 'Frontend', color: 0x61dafb, jobs: '14,200+' },
    { id: 'python', name: 'Python', category: 'AI/Backend', color: 0x38bdf8, jobs: '22,400+' },
    { id: 'aws', name: 'AWS Cloud', category: 'DevOps', color: 0xf59e0b, jobs: '18,900+' },
    { id: 'docker', name: 'Docker & K8s', category: 'DevOps', color: 0x0ea5e9, jobs: '12,500+' },
    { id: 'ai_ml', name: 'GenAI & LLMs', category: 'AI', color: 0xa855f7, jobs: '9,800+' },
    { id: 'typescript', name: 'TypeScript', category: 'Frontend', color: 0x3b82f6, jobs: '16,700+' },
    { id: 'nodejs', name: 'Node.js', category: 'Backend', color: 0x22c55e, jobs: '15,300+' },
    { id: 'sql', name: 'PostgreSQL', category: 'Data', color: 0x3b82f6, jobs: '11,100+' },
    { id: 'tensorflow', name: 'PyTorch/TF', category: 'AI', color: 0xec4899, jobs: '7,400+' },
    { id: 'rust', name: 'Rust', category: 'Systems', color: 0xf97316, jobs: '4,600+' },
    { id: 'cybersecurity', name: 'Cybersecurity', category: 'Security', color: 0x10b981, jobs: '8,200+' },
    { id: 'threejs', name: 'Three.js / 3D', category: 'Graphics', color: 0x8b5cf6, jobs: '3,800+' }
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
    const height = container.clientHeight || 320;

    // Scene & Camera
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x0a0f1d, 0.05);

    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
    camera.position.set(0, 0, 16);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.8);
    scene.add(ambientLight);

    const coreLight = new THREE.PointLight(0x6366f1, 2.5, 30);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // Central Cosmic Core
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    const coreGeo = new THREE.SphereGeometry(1.2, 32, 32);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x4f46e5,
      emissive: 0x6366f1,
      emissiveIntensity: 0.6,
      roughness: 0.2,
      metalness: 0.8,
      wireframe: true
    });
    const coreMesh = new THREE.Mesh(coreGeo, coreMat);
    coreGroup.add(coreMesh);

    // Starfield Background Dust
    const starsGeo = new THREE.BufferGeometry();
    const starCount = 300;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 40;
      starPos[i + 1] = (Math.random() - 0.5) * 40;
      starPos[i + 2] = (Math.random() - 0.5) * 40;
    }
    starsGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starsMat = new THREE.PointsMaterial({
      color: 0x818cf8,
      size: 0.15,
      transparent: true,
      opacity: 0.6
    });
    const starField = new THREE.Points(starsGeo, starsMat);
    scene.add(starField);

    // Skill Nodes in 3D Orbits
    const nodeObjects = [];
    const galaxyRadius = 6.5;

    skillsList.forEach((skill, idx) => {
      const phi = Math.acos(-1 + (2 * idx) / skillsList.length);
      const theta = Math.sqrt(skillsList.length * Math.PI) * phi;

      const x = galaxyRadius * Math.cos(theta) * Math.sin(phi);
      const y = galaxyRadius * Math.sin(theta) * Math.sin(phi) * 0.7;
      const z = galaxyRadius * Math.cos(phi);

      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(x, y, z);

      // Node Sphere
      const sphereGeo = new THREE.SphereGeometry(0.55, 24, 24);
      const sphereMat = new THREE.MeshStandardMaterial({
        color: skill.color,
        emissive: skill.color,
        emissiveIntensity: 0.4,
        roughness: 0.3,
        metalness: 0.7
      });
      const sphereMesh = new THREE.Mesh(sphereGeo, sphereMat);
      sphereMesh.userData = { skill };
      nodeGroup.add(sphereMesh);

      // Glowing outer ring for node
      const ringGeo = new THREE.RingGeometry(0.65, 0.75, 24);
      const ringMat = new THREE.MeshBasicMaterial({
        color: skill.color,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.5
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.rotation.x = Math.PI / 2;
      nodeGroup.add(ringMesh);

      // Orbit trail line to center
      const lineMat = new THREE.LineBasicMaterial({
        color: skill.color,
        transparent: true,
        opacity: 0.15
      });
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(0, 0, 0),
        new THREE.Vector3(x, y, z)
      ]);
      const lineMesh = new THREE.Line(lineGeo, lineMat);
      scene.add(lineMesh);

      coreGroup.add(nodeGroup);
      nodeObjects.push({ group: nodeGroup, mesh: sphereMesh, skill });
    });

    // Mouse Controls & Raycasting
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
        coreGroup.rotation.y += deltaX * 0.008;
        coreGroup.rotation.x += deltaY * 0.008;
        prevMouseX = e.clientX;
        prevMouseY = e.clientY;
      } else {
        // Raycast hover
        raycaster.setFromCamera(mouse, camera);
        const intersects = raycaster.intersectObjects(nodeObjects.map(n => n.mesh));
        if (intersects.length > 0) {
          const hoveredSkill = intersects[0].object.userData.skill;
          setActiveSkill(hoveredSkill);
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
      const intersects = raycaster.intersectObjects(nodeObjects.map(n => n.mesh));
      if (intersects.length > 0) {
        const clickedSkill = intersects[0].object.userData.skill;
        onToggleSkill(clickedSkill.name);
      }
    };

    const onWheel = (e) => {
      e.preventDefault();
      camera.position.z = Math.min(Math.max(camera.position.z + e.deltaY * 0.02, 8), 24);
    };

    // Touch support for mobile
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
        coreGroup.rotation.y += deltaX * 0.01;
        coreGroup.rotation.x += deltaY * 0.01;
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
    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      if (isRotating && !isDragging) {
        coreGroup.rotation.y += 0.003;
        coreGroup.rotation.x = Math.sin(elapsed * 0.4) * 0.1;
      }

      coreMesh.rotation.y = elapsed * 0.5;
      coreMesh.rotation.z = elapsed * 0.3;

      starField.rotation.y = elapsed * 0.01;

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
  }, [isRotating]);

  if (!webglSupported) {
    return (
      <div className={`${className} bg-slate-900 rounded-2xl p-4 flex flex-col justify-center items-center text-white text-center`}>
        <p className="text-xs font-bold text-indigo-300 mb-2">3D WebGL Galaxy Fallback</p>
        <div className="flex flex-wrap gap-1.5 justify-center max-w-sm">
          {skillsList.map(s => (
            <button
              key={s.id}
              onClick={() => onToggleSkill(s.name)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${selectedSkills.includes(s.name) ? 'bg-indigo-600 text-white' : 'bg-slate-800 text-slate-300'}`}
            >
              {s.name} ({s.jobs})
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

      {/* Floating HUD Controls */}
      <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
        <div className="px-2.5 py-1 rounded-full bg-slate-900/80 backdrop-blur border border-indigo-500/30 text-indigo-300 text-[10px] font-bold flex items-center gap-1.5">
          <Sparkles className="w-3 h-3 text-cyan-400" />
          <span>Interactive 3D Skill Galaxy</span>
        </div>
      </div>

      <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
        <button
          onClick={() => setIsRotating(!isRotating)}
          className={`p-1.5 rounded-lg border text-xs transition ${isRotating ? 'bg-indigo-600 border-indigo-400 text-white' : 'bg-slate-800/80 border-slate-700 text-slate-400'}`}
          title="Toggle Auto Orbit"
        >
          <RotateCw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Hover Info Tag */}
      {activeSkill && (
        <div className="absolute bottom-3 left-3 right-3 bg-slate-900/90 backdrop-blur border border-indigo-500/40 rounded-xl p-2.5 flex items-center justify-between text-xs text-white z-10 shadow-lg pointer-events-auto">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-sm text-cyan-300">{activeSkill.name}</span>
              <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-indigo-950 text-indigo-300 border border-indigo-800">
                {activeSkill.category}
              </span>
            </div>
            <p className="text-[11px] text-slate-300 mt-0.5">
              <strong className="text-emerald-400">{activeSkill.jobs}</strong> verified active vacancies matching this skill
            </p>
          </div>
          <button
            onClick={() => onToggleSkill(activeSkill.name)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1 ${
              selectedSkills.includes(activeSkill.name)
                ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {selectedSkills.includes(activeSkill.name) ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5" /> Added
              </>
            ) : (
              '+ Add to Profile'
            )}
          </button>
        </div>
      )}

      {/* Micro instructions */}
      {!activeSkill && (
        <div className="absolute bottom-2 left-0 right-0 text-center pointer-events-none">
          <span className="text-[10px] text-slate-400 font-medium bg-slate-900/70 px-3 py-1 rounded-full border border-slate-800">
            Click & drag to rotate 360° | Scroll to zoom | Click node to select skill
          </span>
        </div>
      )}
    </div>
  );
}

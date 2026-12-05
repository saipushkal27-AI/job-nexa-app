import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Globe, MapPin, ZoomIn, ZoomOut, RotateCcw, Play, Pause, Compass, Sparkles } from 'lucide-react';

// Real geographic coordinate beacon nodes
const JOB_BEACONS = [
  { city: "Bengaluru", country: "India", lat: 12.97, lon: 77.59, vacancies: 8, orgs: "ISRO, Infosys, DRDO, IITB", color: 0x10b981 },
  { city: "New Delhi", country: "India", lat: 28.61, lon: 77.20, vacancies: 6, orgs: "UPSC, DRDO RAC, RRB Railways, KVS", color: 0x10b981 },
  { city: "Mumbai", country: "India", lat: 19.07, lon: 72.87, vacancies: 7, orgs: "TCS, SBI Central, L&T, Tata Motors", color: 0x10b981 },
  { city: "San Francisco", country: "USA", lat: 37.77, lon: -122.41, vacancies: 4, orgs: "Google, Apex Cloud AI", color: 0x38bdf8 },
  { city: "Seattle", country: "USA", lat: 47.60, lon: -122.33, vacancies: 3, orgs: "Microsoft Research, AWS", color: 0x38bdf8 },
  { city: "New York", country: "USA", lat: 40.71, lon: -74.00, vacancies: 2, orgs: "Goldman Sachs, Apex Risk", color: 0x38bdf8 },
  { city: "London", country: "UK", lat: 51.50, lon: -0.12, vacancies: 3, orgs: "NHS England, Unilever, Univ of London", color: 0xa855f7 },
  { city: "Singapore", country: "Singapore", lat: 1.35, lon: 103.81, vacancies: 1, orgs: "Grab Technologies", color: 0xf59e0b },
  { city: "Dubai", country: "UAE", lat: 25.20, lon: 55.27, vacancies: 1, orgs: "Dubai Future Foundation", color: 0xec4899 }
];

export default function GlobalJobGlobe3D({ onSelectCity, selectedCity }) {
  const mountRef = useRef(null);
  const [activeBeacon, setActiveBeacon] = useState(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const autoRotateRef = useRef(true);

  const sceneRef = useRef(null);
  const cameraRef = useRef(null);
  const rendererRef = useRef(null);
  const globeGroupRef = useRef(null);
  const pinMeshesRef = useRef([]);

  const isDraggingRef = useRef(false);
  const prevMousePosRef = useRef({ x: 0, y: 0 });

  // Convert Latitude/Longitude to 3D Cartesian coordinates on sphere surface
  const latLonToVector3 = (lat, lon, radius) => {
    const phi = (90 - lat) * (Math.PI / 180);
    const theta = (lon + 180) * (Math.PI / 180);
    const x = -(radius * Math.sin(phi) * Math.cos(theta));
    const z = radius * Math.sin(phi) * Math.sin(theta);
    const y = radius * Math.cos(phi);
    return new THREE.Vector3(x, y, z);
  };

  useEffect(() => {
    autoRotateRef.current = autoRotate;
  }, [autoRotate]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 450;
    const height = container.clientHeight || 420;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.set(0, 0, 5.2);
    cameraRef.current = camera;

    // 2. Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    rendererRef.current = renderer;
    container.appendChild(renderer.domElement);

    // 3. Lighting
    const ambientLight = new THREE.AmbientLight(0x312e81, 1.6);
    scene.add(ambientLight);

    const sunLight = new THREE.DirectionalLight(0xffffff, 2.5);
    sunLight.position.set(5, 3, 5);
    scene.add(sunLight);

    const rimLight = new THREE.DirectionalLight(0x06b6d4, 2.2);
    rimLight.position.set(-5, -2, -3);
    scene.add(rimLight);

    // 4. Globe Parent Group
    const globeGroup = new THREE.Group();
    globeGroupRef.current = globeGroup;
    scene.add(globeGroup);

    const radius = 1.8;

    // Core Earth Sphere
    const earthGeo = new THREE.SphereGeometry(radius, 64, 64);
    const earthMat = new THREE.MeshStandardMaterial({
      color: 0x0f172a,
      roughness: 0.6,
      metalness: 0.3,
      emissive: 0x1e1b4b,
      emissiveIntensity: 0.4
    });
    const earthMesh = new THREE.Mesh(earthGeo, earthMat);
    globeGroup.add(earthMesh);

    // Wireframe Latitude/Longitude Grid Layer
    const gridGeo = new THREE.WireframeGeometry(new THREE.SphereGeometry(radius + 0.015, 36, 18));
    const gridMat = new THREE.LineBasicMaterial({
      color: 0x4338ca,
      transparent: true,
      opacity: 0.35
    });
    const gridLines = new THREE.LineSegments(gridGeo, gridMat);
    globeGroup.add(gridLines);

    // Atmospheric Glow Outer Shell
    const atmoGeo = new THREE.SphereGeometry(radius * 1.15, 32, 32);
    const atmoMat = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.08,
      side: THREE.BackSide
    });
    const atmoMesh = new THREE.Mesh(atmoGeo, atmoMat);
    scene.add(atmoMesh);

    // Remote Worldwide Orbit Ring
    const orbitRingGeo = new THREE.TorusGeometry(radius * 1.35, 0.015, 8, 64);
    const orbitRingMat = new THREE.MeshBasicMaterial({
      color: 0x10b981,
      transparent: true,
      opacity: 0.5
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2.6;
    globeGroup.add(orbitRing);

    // 5. Place Interactive 3D Beacon Pins on Globe
    const pins = [];
    JOB_BEACONS.forEach((beacon) => {
      const pos = latLonToVector3(beacon.lat, beacon.lon, radius + 0.03);

      // Pin Base Marker
      const pinGeo = new THREE.SphereGeometry(0.06, 16, 16);
      const pinMat = new THREE.MeshBasicMaterial({ color: beacon.color });
      const pinMesh = new THREE.Mesh(pinGeo, pinMat);
      pinMesh.position.copy(pos);
      pinMesh.userData = beacon;
      globeGroup.add(pinMesh);

      // Glowing Aura Cylinder / Light Column
      const cylinderGeo = new THREE.CylinderGeometry(0.01, 0.01, 0.25, 8);
      cylinderGeo.translate(0, 0.125, 0);
      const cylinderMat = new THREE.MeshBasicMaterial({ color: beacon.color, transparent: true, opacity: 0.7 });
      const cylinder = new THREE.Mesh(cylinderGeo, cylinderMat);
      cylinder.position.copy(pos);
      cylinder.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), pos.clone().normalize());
      globeGroup.add(cylinder);

      pins.push(pinMesh);
    });
    pinMeshesRef.current = pins;

    // 6. Cosmic Starfield Particles
    const starCount = 800;
    const starGeo = new THREE.BufferGeometry();
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount * 3; i += 3) {
      starPos[i] = (Math.random() - 0.5) * 20;
      starPos[i + 1] = (Math.random() - 0.5) * 20;
      starPos[i + 2] = (Math.random() - 0.5) * 20;
    }
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({ color: 0x94a3b8, size: 0.03, transparent: true, opacity: 0.6 });
    const stars = new THREE.Points(starGeo, starMat);
    scene.add(stars);

    // 7. Raycasting & Click Selection for Beacons
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleCanvasClick = (e) => {
      const rect = container.getBoundingClientRect();
      mouse.x = ((e.clientX - rect.left) / width) * 2 - 1;
      mouse.y = -(((e.clientY - rect.top) / height) * 2 - 1);

      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(pinMeshesRef.current);

      if (intersects.length > 0) {
        const clickedBeacon = intersects[0].object.userData;
        setActiveBeacon(clickedBeacon);
        if (onSelectCity) {
          onSelectCity(clickedBeacon.city);
        }
      }
    };

    // Drag & Zoom Controls
    const handleMouseDown = (e) => {
      isDraggingRef.current = true;
      prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e) => {
      if (isDraggingRef.current && globeGroupRef.current) {
        const deltaX = e.clientX - prevMousePosRef.current.x;
        const deltaY = e.clientY - prevMousePosRef.current.y;
        globeGroupRef.current.rotation.y += deltaX * 0.008;
        globeGroupRef.current.rotation.x += deltaY * 0.005;
        prevMousePosRef.current = { x: e.clientX, y: e.clientY };
      }
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    const handleWheel = (e) => {
      e.preventDefault();
      if (!cameraRef.current) return;
      const zoomDelta = e.deltaY * 0.003;
      cameraRef.current.position.z = Math.min(8, Math.max(3.2, cameraRef.current.position.z + zoomDelta));
    };

    const dom = renderer.domElement;
    dom.addEventListener('click', handleCanvasClick);
    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    dom.addEventListener('wheel', handleWheel, { passive: false });

    // 8. Animation Loop
    let animId;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Auto-rotation when not actively being dragged
      if (autoRotateRef.current && !isDraggingRef.current && globeGroupRef.current) {
        globeGroupRef.current.rotation.y += 0.0035;
      }

      // Beacon Pin Pulse Animations
      pinMeshesRef.current.forEach((pin, i) => {
        const scalePulse = 1 + Math.sin(elapsed * 4 + i) * 0.25;
        pin.scale.set(scalePulse, scalePulse, scalePulse);
      });

      // Slowly rotate outer atmosphere and starfield
      atmoMesh.rotation.y = elapsed * 0.01;
      stars.rotation.y = elapsed * 0.005;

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
      dom.removeEventListener('click', handleCanvasClick);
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
  }, []);

  const handleReset = () => {
    if (cameraRef.current) cameraRef.current.position.set(0, 0, 5.2);
    if (globeGroupRef.current) globeGroupRef.current.rotation.set(0, 0, 0);
  };

  const handleZoom = (type) => {
    if (!cameraRef.current) return;
    const delta = type === 'in' ? -0.8 : 0.8;
    cameraRef.current.position.z = Math.min(8, Math.max(3.2, cameraRef.current.position.z + delta));
  };

  return (
    <div className="relative w-full h-[440px] bg-gradient-to-b from-slate-950 via-slate-900 to-indigo-950 rounded-3xl border border-indigo-500/30 overflow-hidden shadow-2xl flex flex-col justify-between p-4 group select-none">
      {/* Top Header */}
      <div className="relative z-10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-600 to-emerald-500 flex items-center justify-center text-white shadow-md">
            <Globe className="w-4 h-4 animate-spin" />
          </div>
          <div>
            <h3 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-1.5">
              3D GLOBAL JOB EARTH <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </h3>
            <span className="text-[10px] text-slate-300 font-semibold">
              Click any beacon pin to filter 100% verified regional vacancies
            </span>
          </div>
        </div>

        {/* 3D Controls Toolbar */}
        <div className="flex items-center gap-1 bg-black/50 backdrop-blur-md p-1 rounded-xl border border-white/10 text-white text-xs">
          <button
            onClick={() => setAutoRotate(!autoRotate)}
            title={autoRotate ? "Pause Auto-Rotation" : "Start Auto-Rotation"}
            className={`p-1.5 rounded-lg transition cursor-pointer ${autoRotate ? 'text-emerald-400 bg-emerald-950/40' : 'text-slate-400'}`}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          </button>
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
            onClick={handleReset}
            title="Reset Globe Orientation"
            className="p-1.5 hover:bg-white/10 rounded-lg transition cursor-pointer text-cyan-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* 3D WebGL Canvas Container */}
      <div
        ref={mountRef}
        className="absolute inset-0 cursor-grab active:cursor-grabbing flex items-center justify-center"
      />

      {/* Bottom Hubs Quick Filter Carousel */}
      <div className="relative z-10 bg-slate-900/85 backdrop-blur-md border border-white/10 p-2.5 rounded-2xl flex items-center justify-between flex-wrap gap-2 shadow-lg">
        <div className="flex items-center gap-1.5 overflow-x-auto py-0.5 no-scrollbar">
          <span className="text-[10px] font-black uppercase text-indigo-300 mr-1 flex items-center gap-1">
            <MapPin className="w-3 h-3 text-emerald-400" /> Hotspots:
          </span>
          {JOB_BEACONS.map((b, idx) => {
            const isSelected = selectedCity === b.city || activeBeacon?.city === b.city;
            return (
              <button
                key={idx}
                onClick={() => {
                  setActiveBeacon(b);
                  if (onSelectCity) onSelectCity(b.city);
                }}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shrink-0 transition flex items-center gap-1 cursor-pointer border ${isSelected ? 'bg-emerald-500 text-white border-emerald-400 shadow-md' : 'bg-white/10 text-slate-200 border-white/10 hover:bg-white/20'}`}
              >
                <span>{b.city}</span>
                <span className="text-[9px] bg-black/30 px-1 py-0.2 rounded-full font-mono">{b.vacancies}</span>
              </button>
            );
          })}
        </div>

        {activeBeacon && (
          <div className="text-[11px] text-slate-200 bg-emerald-950/70 border border-emerald-400/40 px-3 py-1 rounded-xl flex items-center gap-2">
            <span className="font-bold text-emerald-300">Selected: {activeBeacon.city}, {activeBeacon.country}</span>
            <span className="text-slate-400 font-mono text-[10px]">{activeBeacon.orgs}</span>
          </div>
        )}
      </div>
    </div>
  );
}

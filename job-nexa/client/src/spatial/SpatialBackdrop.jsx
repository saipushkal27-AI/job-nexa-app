import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';
import { useSpatial } from './SpatialContext.jsx';

/**
 * Animated 4D Floating Spatial Grid & Orbital Rings inside React Three Fiber
 */
function SpatialField({ accentColor, secondaryColor, quality }) {
  const gridRef = useRef();
  const ring1Ref = useRef();
  const ring2Ref = useRef();

  const accent = useMemo(() => new THREE.Color(accentColor), [accentColor]);
  const secondary = useMemo(() => new THREE.Color(secondaryColor), [secondaryColor]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (gridRef.current) {
      gridRef.current.position.z = (t * 0.6) % 2;
    }
    if (ring1Ref.current) {
      ring1Ref.current.rotation.z = t * 0.08;
      ring1Ref.current.rotation.x = Math.sin(t * 0.15) * 0.12 + 1.1;
    }
    if (ring2Ref.current) {
      ring2Ref.current.rotation.z = -t * 0.06;
      ring2Ref.current.rotation.y = Math.cos(t * 0.12) * 0.15;
    }
  });

  const starCount = quality === 'high' ? 900 : 320;

  return (
    <>
      <fog attach="fog" args={['#040714', 10, 38]} />
      <ambientLight intensity={0.45} />
      <pointLight position={[8, 6, 4]} intensity={1.8} color={accent} />
      <pointLight position={[-8, -4, -6]} intensity={1.2} color={secondary} />

      <Stars
        radius={26}
        depth={22}
        count={starCount}
        factor={quality === 'high' ? 3.2 : 2.2}
        saturation={0.6}
        fade
        speed={quality === 'high' ? 0.5 : 0.25}
      />

      {/* Horizon 4D Spatial Grid */}
      <gridHelper
        ref={gridRef}
        args={[60, 30, accent, '#1e293b']}
        position={[0, -5.5, -8]}
      />

      {/* Spatial Depth Rings */}
      <mesh ref={ring1Ref} position={[0, 1.5, -14]}>
        <torusGeometry args={[8.5, 0.025, 12, 96]} />
        <meshBasicMaterial color={accent} transparent opacity={0.22} />
      </mesh>

      {quality === 'high' && (
        <mesh ref={ring2Ref} position={[3, -1, -16]}>
          <torusGeometry args={[11, 0.02, 12, 96]} />
          <meshBasicMaterial color={secondary} transparent opacity={0.16} />
        </mesh>
      )}
    </>
  );
}

/**
 * Shared persistent 4D Spatial Backdrop.
 * Automatically switches between React Three Fiber WebGL2 and CSS 3D depth floor in Low Resource mode.
 */
export default function SpatialBackdrop() {
  const { canUse3D, effectiveMode, moduleTheme } = useSpatial();

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 -z-10 pointer-events-none overflow-hidden spatial-universe no-print"
    >
      {/* Subtle dynamic accent radial glow synchronized with current module */}
      <div
        className="absolute -top-40 left-1/4 w-[520px] h-[520px] rounded-full blur-3xl opacity-20 transition-colors duration-700"
        style={{ background: moduleTheme.accent }}
      />
      <div
        className="absolute -bottom-48 right-1/5 w-[480px] h-[480px] rounded-full blur-3xl opacity-15 transition-colors duration-700"
        style={{ background: moduleTheme.secondary }}
      />

      {canUse3D ? (
        <div className="absolute inset-0 opacity-85">
          <Canvas
            dpr={effectiveMode === 'high' ? [1, 1.5] : [1, 1]}
            camera={{ position: [0, 0.5, 9], fov: 55 }}
            gl={{
              antialias: effectiveMode === 'high',
              powerPreference: 'high-performance',
              alpha: true
            }}
          >
            <SpatialField
              accentColor={moduleTheme.accent}
              secondaryColor={moduleTheme.secondary}
              quality={effectiveMode}
            />
          </Canvas>
        </div>
      ) : (
        /* Lightweight CSS 3D Spatial Fallback for Low Resource / Non-WebGL Devices */
        <div className="absolute inset-x-0 bottom-0 h-1/2 overflow-hidden opacity-45">
          <div className="w-full h-full spatial-grid-plane" />
        </div>
      )}
    </div>
  );
}

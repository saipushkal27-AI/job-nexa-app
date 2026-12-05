import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useSpatial } from './SpatialContext.jsx';
import { Cpu, Layers } from 'lucide-react';

/**
 * Shared Adaptive 3D/4D Container
 * - Wraps WebGL/Three.js modules with GSAP smooth entrance
 * - Automatically displays the lightweight CSS-depth fallback in Low Resource mode
 * - Displays live rendering mode pill (High / Balanced / Low Resource)
 */
export default function Adaptive3DContainer({
  children,
  fallback,
  title = '3D Spatial Engine',
  className = ''
}) {
  const { canUse3D, effectiveMode, capabilities } = useSpatial();
  const wrapperRef = useRef(null);

  useEffect(() => {
    if (effectiveMode === 'low' || capabilities.reducedMotion || !wrapperRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        wrapperRef.current,
        { opacity: 0.75, scale: 0.985 },
        { opacity: 1, scale: 1, duration: 0.28, ease: 'power2.out', clearProps: 'transform' }
      );
    }, wrapperRef);
    return () => ctx.revert();
  }, [effectiveMode, capabilities.reducedMotion]);

  if (!canUse3D && fallback) {
    return (
      <div
        ref={wrapperRef}
        className={`spatial-panel rounded-2xl p-5 border border-slate-700/60 relative overflow-hidden ${className}`}
      >
        <div className="flex items-center justify-between mb-3 text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <span className="flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-cyan-400" /> {title} (Low Resource Mode)
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800 text-emerald-400 border border-slate-700">
            Zero-GPU Spatial Depth
          </span>
        </div>
        {fallback}
      </div>
    );
  }

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      <div className="absolute bottom-2.5 right-3 z-20 pointer-events-none">
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/75 border border-slate-700/70 text-[9px] font-bold uppercase tracking-wider text-slate-300 backdrop-blur">
          <Cpu className="w-2.5 h-2.5 text-cyan-400" />
          {effectiveMode === 'high' ? 'High 3D' : 'Balanced 3D'}
        </span>
      </div>
      {children}
    </div>
  );
}

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';

const SpatialContext = createContext(null);

export const MODULE_THEMES = {
  home: { accent: '#38bdf8', secondary: '#6366f1', label: 'Spatial Command Core' },
  dev5d: { accent: '#22d3ee', secondary: '#818cf8', label: '5D Quantum Hyperplane' },
  jobs: { accent: '#3b82f6', secondary: '#10b981', label: 'Verified Opportunity Matrix' },
  resume: { accent: '#a855f7', secondary: '#38bdf8', label: 'Holographic Resume Studio' },
  ats: { accent: '#10b981', secondary: '#06b6d4', label: 'ATS Telemetry Scanner' },
  career: { accent: '#6366f1', secondary: '#c084fc', label: 'AI Career Intelligence' },
  interview: { accent: '#f59e0b', secondary: '#38bdf8', label: 'Interview Neural Simulator' },
  applications: { accent: '#38bdf8', secondary: '#10b981', label: 'Application Pipeline Orbit' },
  profile: { accent: '#818cf8', secondary: '#22d3ee', label: '3D Competency Profile' },
  recruiter: { accent: '#3b82f6', secondary: '#f59e0b', label: 'Verified Recruiter Hub' },
  trust: { accent: '#10b981', secondary: '#34d399', label: '7-Layer Cryptographic Shield' },
  settings: { accent: '#94a3b8', secondary: '#38bdf8', label: 'System & Google Control' },
  seeker: { accent: '#38bdf8', secondary: '#6366f1', label: 'Candidate Command Center' }
};

function detectCapabilities() {
  if (typeof window === 'undefined') {
    return {
      webgl: false,
      webgl2: false,
      webgpu: false,
      reducedMotion: false,
      cores: 4,
      memoryGb: 4,
      recommendedMode: 'balanced'
    };
  }

  let webgl = false;
  let webgl2 = false;
  try {
    const canvas = document.createElement('canvas');
    webgl2 = Boolean(canvas.getContext('webgl2'));
    webgl = webgl2 || Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    webgl = false;
    webgl2 = false;
  }

  const webgpu = typeof navigator !== 'undefined' && 'gpu' in navigator;
  const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches || false;
  const cores = navigator?.hardwareConcurrency || 4;
  const memoryGb = navigator?.deviceMemory || 4;

  let recommendedMode = 'balanced';
  if (!webgl || reducedMotion || cores <= 2 || memoryGb <= 2) {
    recommendedMode = 'low';
  } else if (webgl2 && cores >= 6 && memoryGb >= 8) {
    recommendedMode = 'high';
  }

  return {
    webgl,
    webgl2,
    webgpu,
    reducedMotion,
    cores,
    memoryGb,
    recommendedMode
  };
}

export function SpatialProvider({ activeModule = 'home', children }) {
  const [capabilities, setCapabilities] = useState(() => detectCapabilities());
  const [preferredSetting, setPreferredSetting] = useState(() => {
    try {
      return localStorage.getItem('nexcareer_spatial_mode') || 'auto';
    } catch {
      return 'auto';
    }
  });
  const [autoAdjustedMode, setAutoAdjustedMode] = useState(null);
  const [fps, setFps] = useState(60);
  const lowFpsStreakRef = useRef(0);

  // Resolve effective active profile: 'high' | 'balanced' | 'low'
  const effectiveMode =
    preferredSetting === 'auto'
      ? (autoAdjustedMode || capabilities.recommendedMode)
      : preferredSetting;

  // Verify WebGPU adapter availability asynchronously
  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.gpu) {
      navigator.gpu.requestAdapter()
        .then(adapter => {
          if (adapter) {
            setCapabilities(prev => ({ ...prev, webgpu: true }));
          }
        })
        .catch(() => {});
    }
  }, []);

  // Persist user mode selection
  const setRenderMode = useCallback((mode) => {
    setPreferredSetting(mode);
    setAutoAdjustedMode(null);
    lowFpsStreakRef.current = 0;
    try {
      localStorage.setItem('nexcareer_spatial_mode', mode);
    } catch {}
  }, []);

  // Sync data attribute for adaptive CSS overrides
  useEffect(() => {
    document.documentElement.setAttribute('data-spatial-mode', effectiveMode);
  }, [effectiveMode]);

  // Lightweight FPS monitor + automatic adaptive downgrade when in 'auto'
  useEffect(() => {
    if (effectiveMode === 'low') {
      setFps(60);
      return;
    }

    let rafId;
    let frames = 0;
    let lastTime = performance.now();

    const sample = (now) => {
      frames++;
      const elapsed = now - lastTime;
      if (elapsed >= 1500) {
        const currentFps = Math.round((frames * 1000) / elapsed);
        setFps(currentFps);
        frames = 0;
        lastTime = now;

        if (preferredSetting === 'auto' && !document.hidden) {
          if (currentFps < 26) {
            lowFpsStreakRef.current++;
            if (lowFpsStreakRef.current >= 2) {
              setAutoAdjustedMode(prev => (prev === 'high' || (!prev && capabilities.recommendedMode === 'high')) ? 'balanced' : 'low');
              lowFpsStreakRef.current = 0;
            }
          } else {
            lowFpsStreakRef.current = 0;
          }
        }
      }
      rafId = requestAnimationFrame(sample);
    };

    rafId = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(rafId);
  }, [effectiveMode, preferredSetting, capabilities.recommendedMode]);

  const moduleTheme = MODULE_THEMES[activeModule] || MODULE_THEMES.home;

  const value = {
    capabilities,
    preferredSetting,
    effectiveMode, // 'high' | 'balanced' | 'low'
    setRenderMode,
    fps,
    activeModule,
    moduleTheme,
    canUse3D: capabilities.webgl && effectiveMode !== 'low'
  };

  return (
    <SpatialContext.Provider value={value}>
      {children}
    </SpatialContext.Provider>
  );
}

export function useSpatial() {
  const ctx = useContext(SpatialContext);
  if (!ctx) {
    throw new Error('useSpatial must be used inside a SpatialProvider');
  }
  return ctx;
}

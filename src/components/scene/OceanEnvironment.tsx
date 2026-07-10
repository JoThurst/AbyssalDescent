import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';
import {
  calculateLightAvailability,
  getAmbientIntensity,
  getFogColor,
  calculateVisibility,
} from '@/simulation/physics';
import { QUALITY_PRESETS } from '@/simulation/constants';

/** Caustic-like moving light pattern near the surface. */
export function CausticLight() {
  const lightRef = useRef<THREE.DirectionalLight>(null);
  const helper = useRef(0);

  useFrame((_, dt) => {
    const { depth, paused } = useSimulationStore.getState();
    const light = lightRef.current;
    if (!light) return;

    const surface = depth < 250;
    light.visible = surface;
    if (!surface || paused) return;

    helper.current += dt;
    const intensity = calculateLightAvailability(depth) * 2.2;
    light.intensity = intensity * (0.85 + Math.sin(helper.current * 2.5) * 0.15);
    light.position.x = Math.sin(helper.current * 0.7) * 8;
    light.position.z = Math.cos(helper.current * 0.5) * 6;
  });

  return (
    <directionalLight
      ref={lightRef}
      position={[5, 30, 5]}
      color="#7dd3fc"
      intensity={1.5}
      castShadow={false}
    />
  );
}

export function OceanEnvironment() {
  const { scene } = useThree();
  const ambientRef = useRef<THREE.AmbientLight>(null);
  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const fogScale = QUALITY_PRESETS[graphicsQuality].fogDensityScale;

  useFrame(() => {
    const { depth } = useSimulationStore.getState();
    const fogColor = getFogColor(depth);
    const visibility = calculateVisibility(depth);
    const ambient = getAmbientIntensity(depth);
    const light = calculateLightAvailability(depth);

    // Fog near/far tuned by visibility (higher visibility = farther fog)
    const near = 4 + (1 - visibility) * 8;
    const far = 40 + visibility * 120 * fogScale;

    if (!scene.fog || !(scene.fog instanceof THREE.Fog)) {
      scene.fog = new THREE.Fog(fogColor, near, far);
    } else {
      scene.fog.color.set(fogColor);
      scene.fog.near = near;
      scene.fog.far = far;
    }

    scene.background = new THREE.Color(fogColor);

    if (ambientRef.current) {
      ambientRef.current.intensity = ambient * 0.6;
      ambientRef.current.color.set(fogColor);
    }
    if (hemiRef.current) {
      hemiRef.current.intensity = 0.15 + light * 0.7;
      hemiRef.current.color.set(light > 0.3 ? '#bae6fd' : '#164e63');
      hemiRef.current.groundColor.set('#020617');
    }
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.4} />
      <hemisphereLight ref={hemiRef} intensity={0.5} />
      <CausticLight />
    </>
  );
}

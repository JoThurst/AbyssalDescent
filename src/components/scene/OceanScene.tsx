import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer, Bloom, Vignette } from '@react-three/postprocessing';
import { Submarine } from './Submarine';
import { CameraRig } from './CameraRig';
import { MarineSnow, Bubbles, BioluminescentParticles } from './Particles';
import { FishSchools, JellyfishField, SquidField, DeepSilhouettes } from './Creatures';
import { OceanFloor, HydrothermalVents, DiscoveryMarkers } from './Terrain';
import { OceanEnvironment } from './OceanEnvironment';
import { useSimulationStore } from '@/store/simulationStore';
import { QUALITY_PRESETS } from '@/simulation/constants';

function SimulationTicker() {
  const inputRef = useRef(0);

  useEffect(() => {
    const onKey = (e: KeyboardEvent, down: boolean) => {
      if (e.code === 'KeyW' || e.code === 'ArrowUp') {
        // Ascend (decrease depth)
        if (down) inputRef.current = Math.min(inputRef.current, -1);
        else if (inputRef.current < 0) inputRef.current = 0;
      }
      if (e.code === 'KeyS' || e.code === 'ArrowDown') {
        if (down) inputRef.current = Math.max(inputRef.current, 1);
        else if (inputRef.current > 0) inputRef.current = 0;
      }
    };
    const down = (e: KeyboardEvent) => onKey(e, true);
    const up = (e: KeyboardEvent) => onKey(e, false);
    window.addEventListener('keydown', down);
    window.addEventListener('keyup', up);
    return () => {
      window.removeEventListener('keydown', down);
      window.removeEventListener('keyup', up);
    };
  }, []);

  useFrame((_, dt) => {
    // Clamp dt to avoid huge jumps when tabbing back
    const clamped = Math.min(dt, 0.05);
    useSimulationStore.getState().tick(clamped, inputRef.current);
  });

  return null;
}

export function OceanScene() {
  const submarineRef = useRef<THREE.Group>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const quality = QUALITY_PRESETS[graphicsQuality];

  return (
    <>
      <OceanEnvironment />
      <SimulationTicker />
      <Submarine groupRef={submarineRef} />
      <CameraRig submarineRef={submarineRef} />
      <MarineSnow />
      <Bubbles />
      <BioluminescentParticles />
      <FishSchools />
      <JellyfishField />
      <SquidField />
      <DeepSilhouettes />
      <OceanFloor />
      <HydrothermalVents />
      <DiscoveryMarkers />

      {quality.postProcessing && (
        <EffectComposer multisampling={graphicsQuality === 'high' ? 4 : 0}>
          <Bloom intensity={0.22} luminanceThreshold={0.85} luminanceSmoothing={0.5} />
          <Vignette offset={0.25} darkness={0.55} />
        </EffectComposer>
      )}
    </>
  );
}

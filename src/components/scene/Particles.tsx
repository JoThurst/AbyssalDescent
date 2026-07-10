import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';
import { QUALITY_PRESETS } from '@/simulation/constants';
import { calculateLightAvailability } from '@/simulation/physics';

export function MarineSnow() {
  const pointsRef = useRef<THREE.Points>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const count = QUALITY_PRESETS[graphicsQuality].marineSnowCount;

  const { positions, speeds } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const speeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 60;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 80;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 60;
      speeds[i] = 0.3 + Math.random() * 1.2;
    }
    return { positions, speeds };
  }, [count]);

  useFrame((_, dt) => {
    const points = pointsRef.current;
    if (!points) return;
    const { position: subPos, paused, depth } = useSimulationStore.getState();
    if (paused) return;

    const attrs = points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attrs.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= speeds[i] * dt * (0.5 + depth * 0.00005);
      arr[i * 3] += Math.sin(arr[i * 3 + 1] * 0.1 + i) * dt * 0.2;

      // Recycle relative to submarine
      if (arr[i * 3 + 1] < subPos[1] - 40) {
        arr[i * 3] = subPos[0] + (Math.random() - 0.5) * 60;
        arr[i * 3 + 1] = subPos[1] + 40;
        arr[i * 3 + 2] = subPos[2] + (Math.random() - 0.5) * 60;
      }
    }
    attrs.needsUpdate = true;
    points.position.set(0, 0, 0);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        color="#c4e8f5"
        transparent
        opacity={0.55}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export function Bubbles() {
  const pointsRef = useRef<THREE.Points>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const count = QUALITY_PRESETS[graphicsQuality].bubbleCount;

  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 40;
      p[i * 3 + 1] = Math.random() * -20;
      p[i * 3 + 2] = (Math.random() - 0.5) * 40;
    }
    return p;
  }, [count]);

  useFrame((_, dt) => {
    const points = pointsRef.current;
    if (!points) return;
    const { depth, paused, position: subPos } = useSimulationStore.getState();
    // Only near surface
    points.visible = depth < 180;
    if (!points.visible || paused) return;

    const light = calculateLightAvailability(depth);
    const mat = points.material as THREE.PointsMaterial;
    mat.opacity = 0.15 + light * 0.45;

    const attrs = points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attrs.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] += (0.8 + (i % 5) * 0.15) * dt;
      arr[i * 3] += Math.sin(i + arr[i * 3 + 1]) * dt * 0.3;
      if (arr[i * 3 + 1] > subPos[1] + 8) {
        arr[i * 3] = subPos[0] + (Math.random() - 0.5) * 30;
        arr[i * 3 + 1] = subPos[1] - 15 - Math.random() * 10;
        arr[i * 3 + 2] = subPos[2] + (Math.random() - 0.5) * 30;
      }
    }
    attrs.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        color="#a5f3fc"
        transparent
        opacity={0.4}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export function BioluminescentParticles() {
  const pointsRef = useRef<THREE.Points>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const count = QUALITY_PRESETS[graphicsQuality].biolumeCount;

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const palette = [
      [0.3, 0.95, 0.7],
      [0.4, 0.75, 1],
      [0.7, 0.5, 1],
      [1, 0.45, 0.7],
    ];
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 70;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 100;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 70;
      const c = palette[i % palette.length];
      colors[i * 3] = c[0];
      colors[i * 3 + 1] = c[1];
      colors[i * 3 + 2] = c[2];
    }
    return { positions, colors };
  }, [count]);

  useFrame((state) => {
    const points = pointsRef.current;
    if (!points) return;
    const { depth, position: subPos } = useSimulationStore.getState();
    points.visible = depth > 200;
    if (!points.visible) return;

    const intensity = Math.min(1, (depth - 200) / 1500);
    const mat = points.material as THREE.PointsMaterial;
    mat.opacity = 0.2 + intensity * 0.55;
    mat.size = 0.1 + Math.sin(state.clock.elapsedTime * 2) * 0.02;

    // Keep cloud near sub
    points.position.set(subPos[0], subPos[1], subPos[2]);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.12}
        vertexColors
        transparent
        opacity={0.5}
        depthWrite={false}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

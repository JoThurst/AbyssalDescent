import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';
import { CREATURE_DENSITY_MULTIPLIER, QUALITY_PRESETS } from '@/simulation/constants';
import { depthToWorldY } from '@/simulation/physics';

function Fish({ offset }: { offset: THREE.Vector3 }) {
  return (
    <group position={offset}>
      <mesh>
        <coneGeometry args={[0.08, 0.28, 5]} />
        <meshStandardMaterial color="#1e4a5c" roughness={0.5} metalness={0.2} />
      </mesh>
      <mesh position={[0, 0, -0.12]} rotation={[0, 0, Math.PI]}>
        <coneGeometry args={[0.06, 0.12, 3]} />
        <meshStandardMaterial color="#0e7490" />
      </mesh>
    </group>
  );
}

export function FishSchools() {
  const groupRef = useRef<THREE.Group>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const creatureDensity = useSimulationStore((s) => s.creatureDensity);
  const q = QUALITY_PRESETS[graphicsQuality];
  const mult = CREATURE_DENSITY_MULTIPLIER[creatureDensity];
  const schoolCount = Math.max(1, Math.round(q.fishSchoolCount * mult));
  const perSchool = Math.max(3, Math.round(q.fishPerSchool * Math.min(1.2, mult)));

  const schools = useMemo(() => {
    return Array.from({ length: schoolCount }, (_, s) => ({
      id: s,
      centerDepth: 80 + s * 180 + (s % 3) * 90,
      phase: Math.random() * Math.PI * 2,
      radius: 4 + (s % 3),
      fish: Array.from({ length: perSchool }, (_, i) => {
        const a = (i / perSchool) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 1.2, (Math.random() - 0.5) * 0.8, Math.sin(a) * 1.2);
      }),
    }));
  }, [schoolCount, perSchool]);

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const { depth, paused } = useSimulationStore.getState();
    group.visible = depth < 2500;
    if (!group.visible) return;

    group.children.forEach((child, s) => {
      const school = schools[s];
      if (!school) return;
      const t = paused ? school.phase : state.clock.elapsedTime * 0.4 + school.phase;
      const y = depthToWorldY(school.centerDepth);
      child.position.set(Math.cos(t) * school.radius * 3, y, Math.sin(t * 0.7) * school.radius * 3);
      child.rotation.y = -t + Math.PI / 2;
    });
  });

  return (
    <group ref={groupRef}>
      {schools.map((school) => (
        <group key={school.id}>
          {school.fish.map((offset, i) => (
            <Fish key={i} offset={offset} />
          ))}
        </group>
      ))}
    </group>
  );
}

function JellyfishMesh({ hue }: { hue: number }) {
  const color = new THREE.Color().setHSL(hue, 0.7, 0.55);
  return (
    <group>
      <mesh>
        <sphereGeometry args={[0.35, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.5}
          transparent
          opacity={0.55}
          roughness={0.2}
        />
      </mesh>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <mesh key={i} position={[Math.cos(i) * 0.12, -0.4, Math.sin(i) * 0.12]}>
          <cylinderGeometry args={[0.015, 0.01, 0.7, 4]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.3} transparent opacity={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export function JellyfishField() {
  const groupRef = useRef<THREE.Group>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const creatureDensity = useSimulationStore((s) => s.creatureDensity);
  const count = Math.max(
    1,
    Math.round(QUALITY_PRESETS[graphicsQuality].jellyfishCount * CREATURE_DENSITY_MULTIPLIER[creatureDensity]),
  );

  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        depth: 400 + i * 350,
        x: (i % 2 === 0 ? 1 : -1) * (8 + (i % 5) * 3),
        z: ((i * 3) % 7) - 3,
        hue: 0.45 + (i % 5) * 0.08,
        phase: Math.random() * 10,
      })),
    [count],
  );

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const { depth } = useSimulationStore.getState();
    group.visible = depth > 150 && depth < 5000;
    group.children.forEach((child, i) => {
      const item = items[i];
      if (!item) return;
      const pulse = Math.sin(state.clock.elapsedTime * 1.2 + item.phase) * 0.15;
      child.position.set(item.x, depthToWorldY(item.depth) + pulse, item.z);
      child.scale.setScalar(1 + pulse * 0.3);
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item) => (
        <group key={item.id}>
          <JellyfishMesh hue={item.hue} />
        </group>
      ))}
    </group>
  );
}

function SquidMesh() {
  return (
    <group>
      <mesh rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.12, 0.7, 4, 8]} />
        <meshStandardMaterial color="#312e81" emissive="#6366f1" emissiveIntensity={0.35} roughness={0.4} />
      </mesh>
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[0.45, Math.cos(i) * 0.08, Math.sin(i) * 0.08]} rotation={[0, 0, 0.4]}>
          <cylinderGeometry args={[0.02, 0.01, 0.5, 4]} />
          <meshStandardMaterial color="#4c1d95" />
        </mesh>
      ))}
      <pointLight color="#818cf8" intensity={0.8} distance={6} />
    </group>
  );
}

export function SquidField() {
  const groupRef = useRef<THREE.Group>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const creatureDensity = useSimulationStore((s) => s.creatureDensity);
  const count = Math.max(
    1,
    Math.round(QUALITY_PRESETS[graphicsQuality].squidCount * CREATURE_DENSITY_MULTIPLIER[creatureDensity]),
  );

  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        depth: 1200 + i * 700,
        phase: Math.random() * Math.PI * 2,
        radius: 10 + i * 2,
      })),
    [count],
  );

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const { depth } = useSimulationStore.getState();
    group.visible = depth > 800;
    group.children.forEach((child, i) => {
      const item = items[i];
      if (!item) return;
      const t = state.clock.elapsedTime * 0.25 + item.phase;
      child.position.set(
        Math.cos(t) * item.radius,
        depthToWorldY(item.depth) + Math.sin(t * 2) * 1.5,
        Math.sin(t) * item.radius,
      );
      child.rotation.y = -t;
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item) => (
        <group key={item.id}>
          <SquidMesh />
        </group>
      ))}
    </group>
  );
}

export function DeepSilhouettes() {
  const groupRef = useRef<THREE.Group>(null);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const creatureDensity = useSimulationStore((s) => s.creatureDensity);
  const count = Math.max(
    1,
    Math.round(QUALITY_PRESETS[graphicsQuality].silhouetteCount * CREATURE_DENSITY_MULTIPLIER[creatureDensity]),
  );

  const items = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        id: i,
        depth: 2500 + i * 900,
        x: (i % 2 === 0 ? 14 : -16) + i,
        z: -20 - i * 3,
        scale: 1.5 + (i % 3) * 0.8,
      })),
    [count],
  );

  useFrame((state) => {
    const group = groupRef.current;
    if (!group) return;
    const { depth } = useSimulationStore.getState();
    group.visible = depth > 1500;
    group.children.forEach((child, i) => {
      const item = items[i];
      if (!item) return;
      const drift = Math.sin(state.clock.elapsedTime * 0.15 + i) * 2;
      child.position.set(item.x + drift, depthToWorldY(item.depth), item.z);
    });
  });

  return (
    <group ref={groupRef}>
      {items.map((item) => (
        <group key={item.id} scale={item.scale}>
          <mesh>
            <sphereGeometry args={[0.5, 8, 6]} />
            <meshBasicMaterial color="#020617" transparent opacity={0.85} />
          </mesh>
          <mesh position={[0.7, 0, 0]} rotation={[0, 0, -0.4]}>
            <coneGeometry args={[0.25, 1.2, 5]} />
            <meshBasicMaterial color="#020617" transparent opacity={0.8} />
          </mesh>
          <mesh position={[-0.3, 0.2, 0]}>
            <sphereGeometry args={[0.08, 6, 6]} />
            <meshBasicMaterial color="#4ade80" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

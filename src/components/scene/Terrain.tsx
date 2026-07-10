import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { depthToWorldY } from '@/simulation/physics';
import { MAX_DEPTH } from '@/simulation/constants';
import { useSimulationStore } from '@/store/simulationStore';
import { DISCOVERIES } from '@/simulation/discoveries';
import { Html } from '@react-three/drei';

export function OceanFloor() {
  const floorY = depthToWorldY(MAX_DEPTH);
  const geometry = useMemo(() => {
    const geo = new THREE.PlaneGeometry(200, 200, 64, 64);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const y = pos.getY(i);
      const n =
        Math.sin(x * 0.08) * Math.cos(y * 0.06) * 3 +
        Math.sin(x * 0.2 + y * 0.15) * 1.2 +
        Math.sin(x * 0.5) * 0.4;
      pos.setZ(i, n);
    }
    geo.computeVertexNormals();
    return geo;
  }, []);

  return (
    <mesh
      geometry={geometry}
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, floorY - 2, 0]}
      receiveShadow
    >
      <meshStandardMaterial color="#0a1620" roughness={0.95} metalness={0.05} />
    </mesh>
  );
}

export function HydrothermalVents() {
  const groupRef = useRef<THREE.Group>(null);
  const particleRef = useRef<THREE.Points>(null);

  const ventDepth = 8800;
  const ventY = depthToWorldY(ventDepth);

  const particlePositions = useMemo(() => {
    const count = 120;
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 2;
      p[i * 3 + 1] = Math.random() * 8;
      p[i * 3 + 2] = (Math.random() - 0.5) * 2;
    }
    return p;
  }, []);

  useFrame((_, dt) => {
    const { depth } = useSimulationStore.getState();
    if (groupRef.current) {
      groupRef.current.visible = depth > 7000;
    }
    const points = particleRef.current;
    if (!points || !groupRef.current?.visible) return;
    const attrs = points.geometry.attributes.position as THREE.BufferAttribute;
    const arr = attrs.array as Float32Array;
    for (let i = 0; i < arr.length / 3; i++) {
      arr[i * 3 + 1] += (1.5 + (i % 4) * 0.4) * dt;
      arr[i * 3] += Math.sin(i + arr[i * 3 + 1]) * dt * 0.2;
      if (arr[i * 3 + 1] > 10) {
        arr[i * 3] = (Math.random() - 0.5) * 1.5;
        arr[i * 3 + 1] = 0;
        arr[i * 3 + 2] = (Math.random() - 0.5) * 1.5;
      }
    }
    attrs.needsUpdate = true;
  });

  return (
    <group ref={groupRef} position={[-4, ventY, -2]}>
      {[
        [0, 0, 0, 2.5],
        [2.5, 0, 1.2, 1.8],
        [-2, 0, -1.5, 3.2],
      ].map(([x, , z, h], i) => (
        <mesh key={i} position={[x as number, (h as number) / 2, z as number]}>
          <cylinderGeometry args={[0.4 + i * 0.1, 0.7, h as number, 8]} />
          <meshStandardMaterial color="#1c1917" roughness={0.9} />
        </mesh>
      ))}

      <pointLight position={[0, 3, 0]} color="#f97316" intensity={8} distance={25} />
      <pointLight position={[2, 2, 1]} color="#fbbf24" intensity={4} distance={15} />

      <points ref={particleRef} position={[0, 2.5, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[particlePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.15}
          color="#fdba74"
          transparent
          opacity={0.7}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

function DiscoveryMarker({
  id,
  position,
  name,
  found,
  nearby,
  showLabel,
}: {
  id: string;
  position: [number, number, number];
  name: string;
  found: boolean;
  nearby: boolean;
  showLabel: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    const pulse = nearby ? 1 + Math.sin(state.clock.elapsedTime * 4) * 0.25 : 1;
    meshRef.current.scale.setScalar(pulse);
    meshRef.current.rotation.y = state.clock.elapsedTime * (nearby ? 1.5 : 0.4);
  });

  return (
    <group position={position}>
      <mesh ref={meshRef}>
        <octahedronGeometry args={[nearby ? 0.55 : 0.35, 0]} />
        <meshStandardMaterial
          color={found ? '#4ade80' : nearby ? '#5eead4' : '#22d3ee'}
          emissive={found ? '#166534' : nearby ? '#5eead4' : '#0891b2'}
          emissiveIntensity={nearby ? 2.2 : found ? 0.4 : 0.9}
          transparent
          opacity={found ? 0.4 : 0.95}
          wireframe={found}
        />
      </mesh>
      <pointLight
        color={nearby ? '#5eead4' : '#22d3ee'}
        intensity={nearby ? 6 : 2}
        distance={nearby ? 12 : 6}
      />
      {showLabel && !found && (
        <Html distanceFactor={12} position={[0, 0.9, 0]} center>
          <div
            style={{
              fontFamily: 'IBM Plex Mono, monospace',
              fontSize: 10,
              color: nearby ? '#5eead4' : '#67e8f9',
              background: 'rgba(6,16,24,0.75)',
              border: '1px solid rgba(94,234,212,0.35)',
              padding: '2px 6px',
              borderRadius: 4,
              whiteSpace: 'nowrap',
              pointerEvents: 'none',
            }}
          >
            {nearby ? `SCAN · ${name}` : name}
          </div>
        </Html>
      )}
      {/* invisible id anchor for debugging */}
      <group userData={{ discoveryId: id }} />
    </group>
  );
}

export function DiscoveryMarkers() {
  const showLabels = useSimulationStore((s) => s.showLabels);
  const discoveries = useSimulationStore((s) => s.discoveries);
  const nearbyId = useSimulationStore((s) => s.nearbyDiscoveryId);

  return (
    <group>
      {DISCOVERIES.map((d) => {
        const found = discoveries.some((x) => x.id === d.id);
        const nearby = nearbyId === d.id;
        return (
          <DiscoveryMarker
            key={d.id}
            id={d.id}
            position={[d.position[0], depthToWorldY(d.depth), d.position[2]]}
            name={d.name}
            found={found}
            nearby={nearby}
            showLabel={showLabels}
          />
        );
      })}
    </group>
  );
}

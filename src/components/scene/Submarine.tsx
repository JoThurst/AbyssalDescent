import { useRef, type MutableRefObject, type Ref, type RefObject } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useSimulationStore } from '@/store/simulationStore';

interface SubmarineProps {
  groupRef?: RefObject<THREE.Group | null> | MutableRefObject<THREE.Group | null>;
}

const HULL = '#2a4a5c';
const HULL_DARK = '#1a3344';
const ACCENT = '#0e7490';
const METAL = '#64748b';

/** Beam length in local +Z. Keep short so it reads as a search lamp, not a flood. */
const BEAM_LENGTH = 5.2;
const BEAM_END_RADIUS = 0.48;
/** Nose lamp world-local position (top of dome, facing +Z). */
const LAMP_POS: [number, number, number] = [0, 0.52, 1.78];

/**
 * Research sub from primitives. Local +Z = forward (nose).
 *
 * ConeGeometry tip is +Y. Rotation -π/2 about X maps tip → -Z and base → +Z,
 * so the tip sits at the lamp and the beam opens forward into the water.
 */
export function Submarine({ groupRef }: SubmarineProps) {
  const localRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Mesh>(null);
  const spotRef = useRef<THREE.SpotLight>(null);
  const spotTarget = useRef<THREE.Object3D>(null);
  const coneMat = useRef<THREE.MeshBasicMaterial>(null);
  const beamConeRef = useRef<THREE.Mesh>(null);
  const lampMat = useRef<THREE.MeshBasicMaterial>(null);
  const sonarRing = useRef<THREE.Mesh>(null);
  const sonarSphere = useRef<THREE.Mesh>(null);

  useFrame((_, dt) => {
    const group = groupRef?.current ?? localRef.current;
    if (!group) return;

    const {
      position,
      depth,
      paused,
      sonarPulse,
      sonarActive,
      headlightsOn,
      headlightIntensity,
      verticalSpeed,
      cameraMode,
    } = useSimulationStore.getState();

    group.position.set(position[0], position[1], position[2]);

    const targetPitch = THREE.MathUtils.clamp(verticalSpeed * 0.006, -0.2, 0.2);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetPitch, 4, dt);
    group.rotation.z = Math.sin(depth * 0.008) * 0.015;

    if (propRef.current && !paused) {
      propRef.current.rotation.z += dt * (10 + Math.abs(verticalSpeed) * 0.2);
    }

    const lit = headlightsOn ? headlightIntensity : 0;
    const inCockpit = cameraMode === 'cockpit';

    if (spotRef.current && spotTarget.current) {
      spotRef.current.target = spotTarget.current;
      spotRef.current.intensity = lit * 38;
    }

    if (coneMat.current && beamConeRef.current) {
      beamConeRef.current.visible = lit > 0.05 && !inCockpit;
      coneMat.current.opacity = lit * 0.18;
    }
    if (lampMat.current) {
      lampMat.current.color.set(lit > 0.05 ? '#f8fafc' : '#475569');
      lampMat.current.opacity = lit > 0.05 ? 1 : 0.55;
    }

    if (sonarRing.current && sonarSphere.current) {
      sonarRing.current.visible = sonarActive;
      sonarSphere.current.visible = sonarActive;
      if (sonarActive) {
        const s = 1 + sonarPulse * 16;
        sonarRing.current.scale.set(s, s, 1);
        sonarSphere.current.scale.setScalar(0.4 + sonarPulse * 14);
        const fade = Math.max(0, 1 - sonarPulse);
        (sonarRing.current.material as THREE.MeshBasicMaterial).opacity = 0.5 * fade;
        (sonarSphere.current.material as THREE.MeshBasicMaterial).opacity = 0.1 * fade;
      }
    }
  });

  const resolvedRef = (groupRef ?? localRef) as Ref<THREE.Group>;
  // Cone center: halfway from lamp along +Z (tip at -length/2 after -90° X rot)
  const beamCenterZ = LAMP_POS[2] + BEAM_LENGTH / 2;
  const beamCenterY = LAMP_POS[1] - 0.06;

  return (
    <group ref={resolvedRef}>
      {/* Hull: capsule Y-up → rotate onto +Z forward */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.48, 2.0, 10, 20]} />
        <meshStandardMaterial color={HULL} metalness={0.45} roughness={0.4} />
      </mesh>

      <mesh position={[0, 0, 1.55]} castShadow>
        <sphereGeometry args={[0.48, 20, 16]} />
        <meshStandardMaterial color={HULL_DARK} metalness={0.4} roughness={0.35} />
      </mesh>

      {/* Forward viewport */}
      <mesh position={[0, 0.08, 1.95]}>
        <circleGeometry args={[0.22, 28]} />
        <meshStandardMaterial
          color="#7dd3fc"
          emissive="#22d3ee"
          emissiveIntensity={1.1}
          transparent
          opacity={0.92}
          roughness={0.05}
          metalness={0.1}
        />
      </mesh>
      <mesh position={[0, 0.08, 1.94]}>
        <ringGeometry args={[0.22, 0.28, 28]} />
        <meshStandardMaterial color="#0891b2" metalness={0.7} roughness={0.25} />
      </mesh>

      <mesh position={[0, 0, 0.35]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.035, 8, 28]} />
        <meshStandardMaterial color={ACCENT} metalness={0.55} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.5, 0.035, 8, 28]} />
        <meshStandardMaterial color={ACCENT} metalness={0.55} roughness={0.4} />
      </mesh>

      <mesh position={[0, 0.62, -0.15]} castShadow>
        <cylinderGeometry args={[0.2, 0.26, 0.5, 12]} />
        <meshStandardMaterial color={HULL_DARK} metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0, 0.92, -0.15]}>
        <boxGeometry args={[0.07, 0.22, 0.07]} />
        <meshStandardMaterial color="#5eead4" emissive="#5eead4" emissiveIntensity={1.4} />
      </mesh>
      <pointLight position={[0, 1.05, -0.15]} color="#5eead4" intensity={0.7} distance={3} />

      {/* Dive planes — flush to hull */}
      <mesh position={[0.68, 0, 0.35]} castShadow>
        <boxGeometry args={[0.7, 0.05, 0.36]} />
        <meshStandardMaterial color={ACCENT} metalness={0.4} roughness={0.45} />
      </mesh>
      <mesh position={[-0.68, 0, 0.35]} castShadow>
        <boxGeometry args={[0.7, 0.05, 0.36]} />
        <meshStandardMaterial color={ACCENT} metalness={0.4} roughness={0.45} />
      </mesh>

      <mesh position={[0, 0.42, -1.35]} castShadow>
        <boxGeometry args={[0.05, 0.75, 0.42]} />
        <meshStandardMaterial color={HULL_DARK} metalness={0.45} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.05, -1.28]} castShadow>
        <boxGeometry args={[0.85, 0.05, 0.3]} />
        <meshStandardMaterial color={HULL_DARK} metalness={0.45} roughness={0.35} />
      </mesh>

      <group position={[0, 0, -1.7]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.34, 0.045, 10, 24]} />
          <meshStandardMaterial color={METAL} metalness={0.8} roughness={0.25} />
        </mesh>
        <mesh ref={propRef}>
          {[0, 1, 2, 3].map((i) => (
            <mesh key={i} rotation={[0, 0, (i * Math.PI) / 2]} position={[0.15, 0, 0]}>
              <boxGeometry args={[0.3, 0.05, 0.035]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.2} />
            </mesh>
          ))}
        </mesh>
        <mesh>
          <sphereGeometry args={[0.08, 8, 8]} />
          <meshStandardMaterial color="#475569" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>

      {/* Nav lights on hull sides */}
      <mesh position={[0.5, 0.12, 1.05]}>
        <sphereGeometry args={[0.05, 10, 10]} />
        <meshStandardMaterial color="#f87171" emissive="#ef4444" emissiveIntensity={1.6} />
      </mesh>
      <mesh position={[-0.5, 0.12, 1.05]}>
        <sphereGeometry args={[0.05, 10, 10]} />
        <meshStandardMaterial color="#4ade80" emissive="#22c55e" emissiveIntensity={1.6} />
      </mesh>
      <pointLight position={[0.5, 0.12, 1.05]} color="#ef4444" intensity={0.45} distance={3} />
      <pointLight position={[-0.5, 0.12, 1.05]} color="#22c55e" intensity={0.45} distance={3} />

      {/* ——— Nose search lamp (visible disc on top of the dome) ——— */}
      <group position={LAMP_POS}>
        {/* Pedestal so it sits clearly above the dome */}
        <mesh position={[0, -0.06, 0]}>
          <cylinderGeometry args={[0.07, 0.09, 0.1, 12]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* Housing ring — faces forward (+Z) */}
        <mesh position={[0, 0, 0.02]}>
          <torusGeometry args={[0.12, 0.03, 8, 20]} />
          <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.25} />
        </mesh>
        {/* Bright lamp face — circleGeometry faces +Z by default */}
        <mesh position={[0, 0, 0.04]}>
          <circleGeometry args={[0.11, 24]} />
          <meshBasicMaterial ref={lampMat} color="#f8fafc" toneMapped={false} />
        </mesh>
        <pointLight position={[0, 0, 0.15]} color="#e0f2fe" intensity={2.5} distance={4} />

        <spotLight
          ref={spotRef}
          position={[0, 0, 0.08]}
          angle={0.2}
          penumbra={0.4}
          distance={14}
          decay={2}
          color="#e0f2fe"
        />
        {/* Aim straight ahead, slight down */}
        <object3D ref={spotTarget} position={[0, -0.8, 14]} />
      </group>

      {/*
        Beam mesh: tip at lamp, base forward.
        Cone tip is +Y → rotate -π/2 X → tip at local -Z, base at local +Z.
        Place center so tip lands on LAMP_POS.
      */}
      <mesh
        ref={beamConeRef}
        position={[0, beamCenterY, beamCenterZ]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <coneGeometry args={[BEAM_END_RADIUS, BEAM_LENGTH, 24, 1, true]} />
        <meshBasicMaterial
          ref={coneMat}
          color="#bae6fd"
          transparent
          opacity={0.16}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      <pointLight position={[0, 0.3, 0]} color="#67e8f9" intensity={1.2} distance={5} />
      <pointLight position={[0, 0, -1.2]} color="#164e63" intensity={0.9} distance={5} />

      <mesh ref={sonarRing} rotation={[Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[0.9, 1.05, 64]} />
        <meshBasicMaterial
          color="#5eead4"
          transparent
          opacity={0.45}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={sonarSphere} visible={false}>
        <sphereGeometry args={[1, 28, 18]} />
        <meshBasicMaterial
          color="#5eead4"
          transparent
          opacity={0.08}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

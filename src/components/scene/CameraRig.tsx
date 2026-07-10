import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useRef } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import { calculatePressureVibration } from '@/simulation/physics';

interface CameraRigProps {
  submarineRef: React.RefObject<THREE.Group | null> | React.MutableRefObject<THREE.Group | null>;
}

const _offset = new THREE.Vector3();
const _look = new THREE.Vector3();
const _forward = new THREE.Vector3();
const _desired = new THREE.Vector3();

export function CameraRig({ submarineRef }: CameraRigProps) {
  const { camera } = useThree();
  const orbitAngle = useRef(0.85);
  const shake = useRef(new THREE.Vector3());
  const initialized = useRef(false);

  const cameraMode = useSimulationStore((s) => s.cameraMode);
  const cinematicMode = useSimulationStore((s) => s.cinematicMode);

  const setFov = (fov: number, dt: number) => {
    if (!(camera instanceof THREE.PerspectiveCamera)) return;
    camera.fov = THREE.MathUtils.damp(camera.fov, fov, 4, dt);
    camera.updateProjectionMatrix();
  };

  useFrame((state, dt) => {
    const sub = submarineRef.current;
    if (!sub) return;

    const { depth, paused } = useSimulationStore.getState();
    const vib = calculatePressureVibration(depth);
    if (vib > 0 && !paused) {
      shake.current.set(
        (Math.random() - 0.5) * vib,
        (Math.random() - 0.5) * vib,
        (Math.random() - 0.5) * vib,
      );
    } else {
      shake.current.set(0, 0, 0);
    }

    const target = sub.position;
    _forward.set(0, 0, 1).applyQuaternion(sub.quaternion);

    if (cameraMode === 'cockpit') {
      _offset.set(0, 0.14, 1.38).applyQuaternion(sub.quaternion);
      _desired.copy(target).add(_offset).add(shake.current);
      const snap = initialized.current ? 1 - Math.exp(-10 * dt) : 1;
      camera.position.lerp(_desired, snap);
      _look.copy(target).add(_forward.multiplyScalar(14));
      _look.y -= 0.35;
      camera.lookAt(_look);
      setFov(62, dt);
      initialized.current = true;
      return;
    }

    if (cameraMode === 'orbit' || cinematicMode) {
      if (!paused) orbitAngle.current += dt * (cinematicMode ? 0.16 : 0.28);
      const radius = 13;
      const height = 4.2;
      _desired.set(
        target.x + Math.cos(orbitAngle.current) * radius,
        target.y + height + Math.sin(orbitAngle.current * 0.45) * 1.4,
        target.z + Math.sin(orbitAngle.current) * radius,
      );
      _desired.add(shake.current);
      const snap = initialized.current ? 1 - Math.exp(-2.8 * dt) : 1;
      camera.position.lerp(_desired, snap);
      camera.lookAt(target.x, target.y + 0.2, target.z);
      setFov(52, dt);
      initialized.current = true;
      return;
    }

    _offset.set(state.pointer.x * 2.2, 3.6 + state.pointer.y * 1.2, -11.5);
    _offset.applyQuaternion(sub.quaternion);
    _desired.copy(target).add(_offset).add(shake.current);
    const snap = initialized.current ? 1 - Math.exp(-3.5 * dt) : 1;
    camera.position.lerp(_desired, snap);
    _look.copy(target).add(_forward.set(0, 0, 1).applyQuaternion(sub.quaternion).multiplyScalar(3));
    _look.y += 0.4;
    camera.lookAt(_look);
    setFov(55, dt);
    initialized.current = true;
  });

  return null;
}

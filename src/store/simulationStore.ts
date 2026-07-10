import { create } from 'zustand';
import {
  DEFAULT_DESCENT_RATE,
  MAX_DESCENT_RATE,
  MIN_DESCENT_RATE,
  ZONE_JUMP_DEPTHS,
} from '@/simulation/constants';
import { DISCOVERIES, getDiscoveryById, getDiscoveryProximityMeters, isDiscoveryInRange } from '@/simulation/discoveries';
import {
  calculateHullStress,
  clampDepth,
  depthToWorldY,
  sampleEnvironment,
} from '@/simulation/physics';
import type {
  CameraMode,
  CreatureDensity,
  DiscoveredEntry,
  GraphicsQuality,
  OceanZone,
} from '@/simulation/types';

interface SimulationState {
  depth: number;
  targetDepth: number | null;
  verticalSpeed: number;
  descentRate: number;
  oxygen: number;
  hullIntegrity: number;
  missionTime: number;
  paused: boolean;
  simulationSpeed: number;
  sonarActive: boolean;
  sonarPulse: number;
  headlightsOn: boolean;
  headlightIntensity: number;
  cameraMode: CameraMode;
  cinematicMode: boolean;
  showLabels: boolean;
  creatureDensity: CreatureDensity;
  graphicsQuality: GraphicsQuality;
  discoveries: DiscoveredEntry[];
  nearbyDiscoveryId: string | null;
  scanningId: string | null;
  showHelp: boolean;
  showDiscoveryLog: boolean;
  started: boolean;
  musicEnabled: boolean;
  musicVolume: number;
  musicAvailable: boolean;

  /** Submarine world position (x, y, z). y derived from depth. */
  position: [number, number, number];

  setPaused: (paused: boolean) => void;
  togglePause: () => void;
  setSimulationSpeed: (speed: number) => void;
  setDescentRate: (rate: number) => void;
  setTargetDepth: (depth: number | null) => void;
  setCameraMode: (mode: CameraMode) => void;
  setCinematicMode: (on: boolean) => void;
  setShowLabels: (on: boolean) => void;
  setCreatureDensity: (density: CreatureDensity) => void;
  setGraphicsQuality: (quality: GraphicsQuality) => void;
  toggleSonar: () => void;
  setSonarActive: (on: boolean) => void;
  toggleHeadlights: () => void;
  setHeadlightIntensity: (v: number) => void;
  setShowHelp: (on: boolean) => void;
  setShowDiscoveryLog: (on: boolean) => void;
  setMusicEnabled: (on: boolean) => void;
  setMusicVolume: (v: number) => void;
  setMusicAvailable: (on: boolean) => void;
  startExpedition: () => void;
  resetExpedition: () => void;
  jumpToZone: (zone: OceanZone) => void;
  setNearbyDiscovery: (id: string | null) => void;
  beginScan: (id: string) => void;
  completeScan: () => void;
  /** Called each frame from the R3F loop — mutates via set without React HUD thrashing when values unchanged. */
  tick: (dt: number, inputVertical: number) => void;
  applyManualDepthDelta: (deltaMeters: number) => void;
}

const initialDiscoveries: DiscoveredEntry[] = [];

function buildInitialState() {
  return {
    depth: 5,
    targetDepth: null as number | null,
    verticalSpeed: 0,
    descentRate: DEFAULT_DESCENT_RATE,
    oxygen: 100,
    hullIntegrity: 100,
    missionTime: 0,
    paused: false,
    simulationSpeed: 1,
    sonarActive: false,
    sonarPulse: 0,
    headlightsOn: true,
    headlightIntensity: 1,
    cameraMode: 'orbit' as CameraMode,
    musicEnabled: false,
    musicVolume: 0.45,
    musicAvailable: false,
    cinematicMode: false,
    showLabels: true,
    creatureDensity: 'normal' as CreatureDensity,
    graphicsQuality: 'medium' as GraphicsQuality,
    discoveries: initialDiscoveries,
    nearbyDiscoveryId: null as string | null,
    scanningId: null as string | null,
    showHelp: false,
    showDiscoveryLog: false,
    started: false,
    position: [0, depthToWorldY(5), 0] as [number, number, number],
  };
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  ...buildInitialState(),

  setPaused: (paused) => set({ paused }),
  togglePause: () => set((s) => ({ paused: !s.paused })),
  setSimulationSpeed: (speed) => set({ simulationSpeed: speed }),
  setDescentRate: (rate) =>
    set({ descentRate: Math.min(MAX_DESCENT_RATE, Math.max(MIN_DESCENT_RATE, rate)) }),
  setTargetDepth: (depth) =>
    set({ targetDepth: depth === null ? null : clampDepth(depth) }),
  setCameraMode: (mode) => set({ cameraMode: mode, cinematicMode: mode === 'orbit' ? get().cinematicMode : false }),
  setCinematicMode: (on) =>
    set({
      cinematicMode: on,
      cameraMode: on ? 'orbit' : get().cameraMode === 'orbit' ? 'orbit' : get().cameraMode,
    }),
  setShowLabels: (on) => set({ showLabels: on }),
  setCreatureDensity: (density) => set({ creatureDensity: density }),
  setGraphicsQuality: (quality) => set({ graphicsQuality: quality }),
  toggleSonar: () => set((s) => ({ sonarActive: !s.sonarActive, sonarPulse: !s.sonarActive ? 0 : s.sonarPulse })),
  setSonarActive: (on) => set({ sonarActive: on, sonarPulse: on ? 0 : get().sonarPulse }),
  toggleHeadlights: () => set((s) => ({ headlightsOn: !s.headlightsOn })),
  setHeadlightIntensity: (v) => set({ headlightIntensity: Math.min(1, Math.max(0.15, v)) }),
  setShowHelp: (on) => set({ showHelp: on }),
  setShowDiscoveryLog: (on) => set({ showDiscoveryLog: on }),
  setMusicEnabled: (on) => set({ musicEnabled: on }),
  setMusicVolume: (v) => set({ musicVolume: Math.min(1, Math.max(0, v)) }),
  setMusicAvailable: (on) => set({ musicAvailable: on }),
  startExpedition: () => set({ started: true, paused: false }),
  resetExpedition: () => set({ ...buildInitialState(), started: true, paused: false }),
  jumpToZone: (zone) => {
    const depth = ZONE_JUMP_DEPTHS[zone] ?? 0;
    set({
      depth,
      targetDepth: null,
      verticalSpeed: 0,
      position: [0, depthToWorldY(depth), 0],
    });
  },
  setNearbyDiscovery: (id) => set({ nearbyDiscoveryId: id }),
  beginScan: (id) => set({ scanningId: id }),
  completeScan: () => {
    const { scanningId, discoveries, depth, missionTime } = get();
    if (!scanningId) return;
    if (discoveries.some((d) => d.id === scanningId)) {
      set({ scanningId: null });
      return;
    }
    const def = getDiscoveryById(scanningId);
    if (!def) {
      set({ scanningId: null });
      return;
    }
    const entry: DiscoveredEntry = {
      id: def.id,
      name: def.name,
      category: def.category,
      zone: def.zone,
      foundAtDepth: depth,
      description: def.description,
      discoveredAt: missionTime,
    };
    set({
      discoveries: [...discoveries, entry],
      scanningId: null,
      showDiscoveryLog: true,
    });
  },

  applyManualDepthDelta: (deltaMeters) => {
    const { depth, paused } = get();
    if (paused) return;
    const next = clampDepth(depth + deltaMeters);
    set({
      depth: next,
      targetDepth: null,
      position: [0, depthToWorldY(next), 0],
      verticalSpeed: deltaMeters,
    });
  },

  tick: (dt, inputVertical) => {
    const state = get();
    if (state.paused || !state.started) return;

    const simDt = dt * state.simulationSpeed;
    let { depth, verticalSpeed, oxygen, hullIntegrity, sonarPulse } = state;

    // Target depth autopilot or manual input
    if (state.targetDepth !== null) {
      const diff = state.targetDepth - depth;
      const maxStep = state.descentRate * simDt;
      if (Math.abs(diff) <= maxStep) {
        depth = state.targetDepth;
        verticalSpeed = 0;
        set({ targetDepth: null });
      } else {
        verticalSpeed = Math.sign(diff) * state.descentRate;
        depth = clampDepth(depth + verticalSpeed * simDt);
      }
    } else if (inputVertical !== 0) {
      verticalSpeed = inputVertical * state.descentRate;
      depth = clampDepth(depth + verticalSpeed * simDt);
    } else {
      // Coast toward zero speed
      verticalSpeed *= Math.pow(0.08, simDt);
      if (Math.abs(verticalSpeed) < 0.05) verticalSpeed = 0;
      depth = clampDepth(depth + verticalSpeed * simDt);
    }

    oxygen = Math.max(0, oxygen - 0.015 * simDt);
    const stress = calculateHullStress(depth, Math.abs(verticalSpeed));
    hullIntegrity = Math.max(0, hullIntegrity - stress * simDt);

    if (state.sonarActive) {
      sonarPulse = (sonarPulse + simDt * 0.55) % 1;
    }

    // Proximity: depth-band detection (sub travels vertically). Sonar widens range.
    let nearest: string | null = null;
    let nearestScore = Infinity;
    for (const d of DISCOVERIES) {
      if (state.discoveries.some((x) => x.id === d.id)) continue;
      if (!isDiscoveryInRange(depth, d, state.sonarActive)) continue;
      const score = getDiscoveryProximityMeters(depth, d, state.sonarActive);
      if (score < nearestScore) {
        nearestScore = score;
        nearest = d.id;
      }
    }

    set({
      depth,
      verticalSpeed,
      oxygen,
      hullIntegrity,
      missionTime: state.missionTime + simDt,
      sonarPulse,
      nearbyDiscoveryId: nearest,
      position: [0, depthToWorldY(depth), 0],
    });
  },
}));

export function getEnvironmentFromStore(): ReturnType<typeof sampleEnvironment> {
  return sampleEnvironment(useSimulationStore.getState().depth);
}

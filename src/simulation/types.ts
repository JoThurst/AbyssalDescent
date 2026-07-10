/** Shared simulation and UI types for Abyssal Descent. */

export type OceanZone =
  | 'sunlight'
  | 'twilight'
  | 'midnight'
  | 'abyssal'
  | 'hadal';

export type CameraMode = 'follow' | 'orbit' | 'cockpit';

export type GraphicsQuality = 'low' | 'medium' | 'high';

export type CreatureDensity = 'sparse' | 'normal' | 'dense';

export interface ZoneDefinition {
  id: OceanZone;
  name: string;
  /** Inclusive start depth in meters. */
  minDepth: number;
  /** Exclusive end depth in meters (except hadal, which is inclusive max). */
  maxDepth: number;
  description: string;
  color: string;
}

export interface EnvironmentSample {
  depth: number;
  zone: OceanZone;
  zoneName: string;
  /** Absolute pressure in atmospheres (approx). */
  pressureAtm: number;
  /** Temperature in Celsius. */
  temperatureC: number;
  /** Natural light availability 0–1. */
  lightAvailability: number;
  /** Fog / visibility distance factor 0–1 (higher = clearer). */
  visibility: number;
  /** Ambient fog color as hex. */
  fogColor: string;
  /** Ambient light intensity. */
  ambientIntensity: number;
}

export interface DiscoveryDefinition {
  id: string;
  name: string;
  category: 'creature' | 'feature' | 'phenomenon';
  zone: OceanZone;
  /** Nominal spawn depth in meters. */
  depth: number;
  /** Horizontal offset from descent column. */
  position: [number, number, number];
  scanRadius: number;
  description: string;
}

export interface DiscoveredEntry {
  id: string;
  name: string;
  category: DiscoveryDefinition['category'];
  zone: OceanZone;
  foundAtDepth: number;
  description: string;
  discoveredAt: number;
}

export interface QualitySettings {
  particleCount: number;
  marineSnowCount: number;
  bubbleCount: number;
  fishSchoolCount: number;
  fishPerSchool: number;
  jellyfishCount: number;
  squidCount: number;
  silhouetteCount: number;
  biolumeCount: number;
  shadows: boolean;
  shadowMapSize: number;
  postProcessing: boolean;
  fogDensityScale: number;
}

export interface SimulationSnapshot {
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
}

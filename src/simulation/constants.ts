import type { GraphicsQuality, QualitySettings, ZoneDefinition } from './types';

/** Maximum expedition depth (approximate Challenger Deep scale, meters). */
export const MAX_DEPTH = 11000;

/** Surface reference depth. */
export const SURFACE_DEPTH = 0;

/** Ocean floor Y in Three.js space (depth maps to -Y). */
export const DEPTH_TO_WORLD_SCALE = 0.08;

/** Default vertical control speed in m/s at 1× simulation speed. */
export const DEFAULT_DESCENT_RATE = 25;

export const MIN_DESCENT_RATE = 5;
export const MAX_DESCENT_RATE = 120;

export const SIM_SPEED_OPTIONS = [0.5, 1, 2, 4] as const;

/** Oxygen drain per second at 1× speed (percent). */
export const OXYGEN_DRAIN_RATE = 0.015;

/** Hull stress per second when pressure is high (percent). */
export const HULL_STRESS_BASE = 0.002;

/** Distance (m) at which discoveries become scannable. */
export const DEFAULT_SCAN_RADIUS = 80;

export const OCEAN_ZONES: ZoneDefinition[] = [
  {
    id: 'sunlight',
    name: 'Sunlight Zone',
    minDepth: 0,
    maxDepth: 200,
    description: 'Epipelagic waters where sunlight fuels photosynthesis.',
    color: '#67e8f9',
  },
  {
    id: 'twilight',
    name: 'Twilight Zone',
    minDepth: 200,
    maxDepth: 1000,
    description: 'Mesopelagic dusk — light fades, predators adapt.',
    color: '#22d3ee',
  },
  {
    id: 'midnight',
    name: 'Midnight Zone',
    minDepth: 1000,
    maxDepth: 4000,
    description: 'Bathypelagic darkness broken only by bioluminescence.',
    color: '#0891b2',
  },
  {
    id: 'abyssal',
    name: 'Abyssal Zone',
    minDepth: 4000,
    maxDepth: 6000,
    description: 'Abyssopelagic plains of cold, crushing stillness.',
    color: '#0e7490',
  },
  {
    id: 'hadal',
    name: 'Hadal Zone',
    minDepth: 6000,
    maxDepth: MAX_DEPTH,
    description: 'Trench depths where few vessels dare to linger.',
    color: '#155e75',
  },
];

export const QUALITY_PRESETS: Record<GraphicsQuality, QualitySettings> = {
  low: {
    particleCount: 200,
    marineSnowCount: 150,
    bubbleCount: 40,
    fishSchoolCount: 2,
    fishPerSchool: 6,
    jellyfishCount: 3,
    squidCount: 1,
    silhouetteCount: 2,
    biolumeCount: 40,
    shadows: false,
    shadowMapSize: 512,
    postProcessing: false,
    fogDensityScale: 0.85,
  },
  medium: {
    particleCount: 450,
    marineSnowCount: 350,
    bubbleCount: 80,
    fishSchoolCount: 4,
    fishPerSchool: 10,
    jellyfishCount: 6,
    squidCount: 3,
    silhouetteCount: 4,
    biolumeCount: 80,
    shadows: true,
    shadowMapSize: 1024,
    postProcessing: true,
    fogDensityScale: 1,
  },
  high: {
    particleCount: 800,
    marineSnowCount: 600,
    bubbleCount: 140,
    fishSchoolCount: 6,
    fishPerSchool: 14,
    jellyfishCount: 10,
    squidCount: 5,
    silhouetteCount: 6,
    biolumeCount: 140,
    shadows: true,
    shadowMapSize: 2048,
    postProcessing: true,
    fogDensityScale: 1.15,
  },
};

export const CREATURE_DENSITY_MULTIPLIER = {
  sparse: 0.45,
  normal: 1,
  dense: 1.65,
} as const;

/** Zone jump targets (meters). */
export const ZONE_JUMP_DEPTHS: Record<string, number> = {
  sunlight: 50,
  twilight: 400,
  midnight: 2000,
  abyssal: 4500,
  hadal: 8500,
};

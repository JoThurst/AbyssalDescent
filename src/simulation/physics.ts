import { MAX_DEPTH, OCEAN_ZONES } from './constants';
import type { EnvironmentSample, OceanZone } from './types';

/** Map depth (meters) to Three.js world Y (negative down). */
export function depthToWorldY(depth: number): number {
  return -depth * 0.08;
}

export function worldYToDepth(y: number): number {
  return Math.max(0, -y / 0.08);
}

export function getZoneForDepth(depth: number): (typeof OCEAN_ZONES)[number] {
  const clamped = clampDepth(depth);
  for (let i = OCEAN_ZONES.length - 1; i >= 0; i--) {
    const zone = OCEAN_ZONES[i];
    if (clamped >= zone.minDepth) return zone;
  }
  return OCEAN_ZONES[0];
}

export function getZoneId(depth: number): OceanZone {
  return getZoneForDepth(depth).id;
}

/**
 * Approximate absolute pressure in atmospheres.
 * ~1 atm at surface + 1 atm per 10 m of seawater.
 */
export function calculatePressureAtm(depth: number): number {
  return 1 + clampDepth(depth) / 10;
}

/**
 * Simplified temperature profile (°C): warm surface, thermocline, then near-freezing.
 */
export function calculateTemperatureC(depth: number): number {
  const d = clampDepth(depth);
  if (d < 200) {
    return 24 - (d / 200) * 14;
  }
  if (d < 1000) {
    return 10 - ((d - 200) / 800) * 6;
  }
  if (d < 4000) {
    return 4 - ((d - 1000) / 3000) * 2.5;
  }
  return Math.max(1, 1.5 - ((d - 4000) / 7000) * 0.4);
}

/**
 * Natural light availability 0–1. Roughly exponential attenuation with depth.
 */
export function calculateLightAvailability(depth: number): number {
  const d = clampDepth(depth);
  if (d <= 0) return 1;
  // e-folding ~25 m in clear water; residual biolume floor below midnight
  const surface = Math.exp(-d / 25);
  const residual = d > 1000 ? 0.02 * Math.exp(-(d - 1000) / 4000) : 0;
  return Math.min(1, Math.max(0, surface + residual));
}

/**
 * Visibility factor 0–1 used for fog distance. Clearer near surface, murkier mid-depth,
 * then slightly clearer in deep oligotrophic water before trench haze.
 */
export function calculateVisibility(depth: number): number {
  const d = clampDepth(depth);
  if (d < 100) return 0.95 - d * 0.002;
  if (d < 1000) return 0.75 - ((d - 100) / 900) * 0.35;
  if (d < 4000) return 0.4 - ((d - 1000) / 3000) * 0.15;
  if (d < 6000) return 0.25 - ((d - 4000) / 2000) * 0.05;
  return Math.max(0.08, 0.2 - ((d - 6000) / 5000) * 0.12);
}

export function getFogColor(depth: number): string {
  const light = calculateLightAvailability(depth);
  const d = clampDepth(depth);
  if (d < 200) return lerpHex('#7dd3fc', '#0c4a6e', 1 - light);
  if (d < 1000) return lerpHex('#0c4a6e', '#082f49', (d - 200) / 800);
  if (d < 4000) return lerpHex('#082f49', '#020617', (d - 1000) / 3000);
  if (d < 6000) return '#01040c';
  return '#000208';
}

export function getAmbientIntensity(depth: number): number {
  const light = calculateLightAvailability(depth);
  return 0.02 + light * 0.85;
}

export function sampleEnvironment(depth: number): EnvironmentSample {
  const zone = getZoneForDepth(depth);
  return {
    depth: clampDepth(depth),
    zone: zone.id,
    zoneName: zone.name,
    pressureAtm: calculatePressureAtm(depth),
    temperatureC: calculateTemperatureC(depth),
    lightAvailability: calculateLightAvailability(depth),
    visibility: calculateVisibility(depth),
    fogColor: getFogColor(depth),
    ambientIntensity: getAmbientIntensity(depth),
  };
}

/** Hull integrity drain rate (% / s) based on pressure and speed. */
export function calculateHullStress(depth: number, speedAbs: number): number {
  const pressure = calculatePressureAtm(depth);
  const pressureFactor = Math.max(0, (pressure - 200) / 800);
  const speedFactor = speedAbs / 100;
  return pressureFactor * 0.008 + speedFactor * 0.001;
}

/** Camera shake amplitude from pressure (world units). */
export function calculatePressureVibration(depth: number): number {
  const pressure = calculatePressureAtm(depth);
  if (pressure < 400) return 0;
  return Math.min(0.08, ((pressure - 400) / 700) * 0.08);
}

export function clampDepth(depth: number): number {
  return Math.min(MAX_DEPTH, Math.max(0, depth));
}

export function formatDepth(depth: number): string {
  return `${Math.round(depth).toLocaleString()} m`;
}

export function formatPressure(atm: number): string {
  if (atm >= 100) return `${Math.round(atm)} atm`;
  return `${atm.toFixed(1)} atm`;
}

export function formatTemperature(c: number): string {
  return `${c.toFixed(1)} °C`;
}

export function formatTime(seconds: number): string {
  const s = Math.floor(seconds % 60);
  const m = Math.floor((seconds / 60) % 60);
  const h = Math.floor(seconds / 3600);
  if (h > 0) {
    return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function lerpHex(a: string, b: string, t: number): string {
  const clamped = Math.min(1, Math.max(0, t));
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const r = Math.round(ca.r + (cb.r - ca.r) * clamped);
  const g = Math.round(ca.g + (cb.g - ca.g) * clamped);
  const bch = Math.round(ca.b + (cb.b - ca.b) * clamped);
  return `#${((1 << 24) + (r << 16) + (g << 8) + bch).toString(16).slice(1)}`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const h = hex.replace('#', '');
  return {
    r: parseInt(h.slice(0, 2), 16),
    g: parseInt(h.slice(2, 4), 16),
    b: parseInt(h.slice(4, 6), 16),
  };
}

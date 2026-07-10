import { describe, expect, it } from 'vitest';
import {
  calculateLightAvailability,
  calculatePressureAtm,
  calculateTemperatureC,
  calculateVisibility,
  getZoneForDepth,
  getZoneId,
  clampDepth,
  sampleEnvironment,
} from '../simulation/physics';
import { MAX_DEPTH } from '../simulation/constants';

describe('getZoneForDepth / getZoneId', () => {
  it('returns sunlight near the surface', () => {
    expect(getZoneId(0)).toBe('sunlight');
    expect(getZoneId(199)).toBe('sunlight');
    expect(getZoneForDepth(50).name).toBe('Sunlight Zone');
  });

  it('returns twilight in the mesopelagic band', () => {
    expect(getZoneId(200)).toBe('twilight');
    expect(getZoneId(999)).toBe('twilight');
  });

  it('returns midnight, abyssal, and hadal at expected thresholds', () => {
    expect(getZoneId(1000)).toBe('midnight');
    expect(getZoneId(3999)).toBe('midnight');
    expect(getZoneId(4000)).toBe('abyssal');
    expect(getZoneId(5999)).toBe('abyssal');
    expect(getZoneId(6000)).toBe('hadal');
    expect(getZoneId(11000)).toBe('hadal');
  });
});

describe('calculatePressureAtm', () => {
  it('is ~1 atm at the surface', () => {
    expect(calculatePressureAtm(0)).toBeCloseTo(1, 5);
  });

  it('adds roughly 1 atm per 10 meters', () => {
    expect(calculatePressureAtm(10)).toBeCloseTo(2, 5);
    expect(calculatePressureAtm(1000)).toBeCloseTo(101, 5);
    expect(calculatePressureAtm(11000)).toBeCloseTo(1101, 5);
  });

  it('clamps negative depths', () => {
    expect(calculatePressureAtm(-50)).toBeCloseTo(1, 5);
  });
});

describe('temperature, light, and visibility models', () => {
  it('cools with depth', () => {
    expect(calculateTemperatureC(0)).toBeGreaterThan(calculateTemperatureC(500));
    expect(calculateTemperatureC(500)).toBeGreaterThan(calculateTemperatureC(5000));
  });

  it('attenuates light exponentially-ish', () => {
    expect(calculateLightAvailability(0)).toBeCloseTo(1, 2);
    expect(calculateLightAvailability(100)).toBeLessThan(0.05);
    expect(calculateLightAvailability(200)).toBeLessThan(calculateLightAvailability(50));
    expect(calculateLightAvailability(4000)).toBeLessThan(0.05);
  });

  it('keeps visibility in 0–1', () => {
    for (const d of [0, 100, 1000, 5000, 11000]) {
      const v = calculateVisibility(d);
      expect(v).toBeGreaterThanOrEqual(0);
      expect(v).toBeLessThanOrEqual(1);
    }
  });
});

describe('sampleEnvironment', () => {
  it('returns a coherent snapshot', () => {
    const env = sampleEnvironment(2500);
    expect(env.zone).toBe('midnight');
    expect(env.pressureAtm).toBeGreaterThan(200);
    expect(env.depth).toBe(2500);
  });
});

describe('clampDepth', () => {
  it('clamps to [0, MAX_DEPTH]', () => {
    expect(clampDepth(-10)).toBe(0);
    expect(clampDepth(MAX_DEPTH + 500)).toBe(MAX_DEPTH);
    expect(clampDepth(1234)).toBe(1234);
  });
});

import { describe, expect, it } from 'vitest';
import {
  DISCOVERIES,
  getDiscoveriesForZone,
  getDiscoveryById,
  isDiscoveryInRange,
  getDiscoveryProximityMeters,
} from './discoveries';
import { OCEAN_ZONES } from './constants';

describe('discoveries catalog', () => {
  it('includes at least 12 discoveries', () => {
    expect(DISCOVERIES.length).toBeGreaterThanOrEqual(12);
  });

  it('covers every ocean zone', () => {
    for (const zone of OCEAN_ZONES) {
      const found = getDiscoveriesForZone(zone.id);
      expect(found.length).toBeGreaterThan(0);
    }
  });

  it('has unique ids and non-empty original descriptions', () => {
    const ids = new Set(DISCOVERIES.map((d) => d.id));
    expect(ids.size).toBe(DISCOVERIES.length);
    for (const d of DISCOVERIES) {
      expect(d.name.length).toBeGreaterThan(3);
      expect(d.description.length).toBeGreaterThan(40);
      expect(d.depth).toBeGreaterThanOrEqual(zoneMin(d.zone));
      expect(d.depth).toBeLessThanOrEqual(zoneMax(d.zone));
    }
  });

  it('looks up discoveries by id', () => {
    const first = DISCOVERIES[0];
    expect(getDiscoveryById(first.id)?.name).toBe(first.name);
    expect(getDiscoveryById('missing-id')).toBeUndefined();
  });

  it('detects proximity by depth band and widens with sonar', () => {
    const d = DISCOVERIES[0];
    expect(isDiscoveryInRange(d.depth, d, false)).toBe(true);
    expect(isDiscoveryInRange(d.depth + d.scanRadius - 1, d, false)).toBe(true);
    expect(isDiscoveryInRange(d.depth + d.scanRadius + 50, d, false)).toBe(false);
    expect(isDiscoveryInRange(d.depth + d.scanRadius + 50, d, true)).toBe(true);
    expect(getDiscoveryProximityMeters(d.depth, d, false)).toBeLessThan(1);
  });

  it('places markers near the descent column', () => {
    for (const d of DISCOVERIES) {
      const horiz = Math.hypot(d.position[0], d.position[2]);
      expect(horiz).toBeLessThan(8);
    }
  });
});

function zoneMin(zone: string): number {
  return OCEAN_ZONES.find((z) => z.id === zone)?.minDepth ?? 0;
}

function zoneMax(zone: string): number {
  return OCEAN_ZONES.find((z) => z.id === zone)?.maxDepth ?? 11000;
}

import type { DiscoveryDefinition } from './types';

/**
 * Discoveries sit near the vertical descent column so the sub can reach them.
 * Positions are small world-space offsets; scanRadius is meters of depth proximity.
 */
export const DISCOVERIES: DiscoveryDefinition[] = [
  {
    id: 'sunlit-plankton',
    name: 'Sunlit Plankton Bloom',
    category: 'phenomenon',
    zone: 'sunlight',
    depth: 40,
    position: [3.5, 0, 2],
    scanRadius: 120,
    description:
      'Microscopic drifters form a shimmering cloud near the surface. Their photosynthesis is the first link in most open-ocean food webs.',
  },
  {
    id: 'reef-shadow',
    name: 'Shallow Reef Shadow',
    category: 'feature',
    zone: 'sunlight',
    depth: 110,
    position: [-3, 0, 3],
    scanRadius: 120,
    description:
      'A rocky outcrop hosts algae and small fish. Even far from coasts, hard substrate creates temporary oases of life.',
  },
  {
    id: 'lanternfish-school',
    name: 'Lanternfish School',
    category: 'creature',
    zone: 'twilight',
    depth: 350,
    position: [4, 0, -2],
    scanRadius: 150,
    description:
      'Tiny photophores flash along their flanks. These fish migrate vertically each night, linking deep and surface ecosystems.',
  },
  {
    id: 'siphonophore-veil',
    name: 'Siphonophore Veil',
    category: 'creature',
    zone: 'twilight',
    depth: 550,
    position: [-3.5, 0, -3],
    scanRadius: 150,
    description:
      'A colonial gelatinous chain drifts like a living curtain. Specialized zooids share hunting, digestion, and propulsion duties.',
  },
  {
    id: 'oxygen-minimum',
    name: 'Oxygen Minimum Layer',
    category: 'phenomenon',
    zone: 'twilight',
    depth: 800,
    position: [2.5, 0, 4],
    scanRadius: 160,
    description:
      'Dissolved oxygen dips where sinking organic matter is consumed faster than it is replenished. Many animals skirt this band carefully.',
  },
  {
    id: 'vampire-squid',
    name: 'Vampire Squid Trace',
    category: 'creature',
    zone: 'midnight',
    depth: 1400,
    position: [-4, 0, 2],
    scanRadius: 180,
    description:
      'Webbed arms and glowing tips mark a scavenger adapted to low oxygen. It feeds on marine snow rather than hunting large prey.',
  },
  {
    id: 'angler-lure',
    name: 'Anglerfish Lure',
    category: 'creature',
    zone: 'midnight',
    depth: 2200,
    position: [3, 0, -4],
    scanRadius: 180,
    description:
      'A bacterial light organ dangles before a cavernous mouth. In perpetual night, a single spark can decide a meal.',
  },
  {
    id: 'whale-fall',
    name: 'Whale Fall Remnant',
    category: 'feature',
    zone: 'midnight',
    depth: 3100,
    position: [-2.5, 0, 3.5],
    scanRadius: 200,
    description:
      'Bones of a sunken whale still host specialized communities. One carcass can feed deep-sea life for decades.',
  },
  {
    id: 'abyssal-plain',
    name: 'Abyssal Sediment Plain',
    category: 'feature',
    zone: 'abyssal',
    depth: 4300,
    position: [4, 0, -1.5],
    scanRadius: 220,
    description:
      'Fine mud blankets the seafloor for thousands of kilometers. Tracks of brittle stars and holothurians mark slow foraging paths.',
  },
  {
    id: 'glass-sponge',
    name: 'Glass Sponge Garden',
    category: 'creature',
    zone: 'abyssal',
    depth: 5200,
    position: [-3.5, 0, -3],
    scanRadius: 220,
    description:
      'Silica skeletons rise like frozen lace. These sponges filter sparse particles and can live for centuries in the cold dark.',
  },
  {
    id: 'hadal-amphipod',
    name: 'Hadal Amphipod Swarm',
    category: 'creature',
    zone: 'hadal',
    depth: 7200,
    position: [3, 0, 3],
    scanRadius: 250,
    description:
      'Scavenging crustaceans thrive under extreme pressure. Flexible membranes and specialized proteins keep their cells functional.',
  },
  {
    id: 'hydrothermal-vent',
    name: 'Hydrothermal Vent Field',
    category: 'feature',
    zone: 'hadal',
    depth: 8800,
    position: [-4, 0, -2],
    scanRadius: 280,
    description:
      'Mineral-rich fluids erupt from the crust, fueling chemosynthetic microbes. Entire food webs bloom without a ray of sunlight.',
  },
  {
    id: 'trench-wall',
    name: 'Trench Wall Escarpment',
    category: 'feature',
    zone: 'hadal',
    depth: 9800,
    position: [3.5, 0, 2.5],
    scanRadius: 280,
    description:
      'Steep rock faces plunge into the trench axis. Sediment cascades and rare megafauna cling to ledges in near-total darkness.',
  },
  {
    id: 'challenger-echo',
    name: 'Deep Trench Echo',
    category: 'phenomenon',
    zone: 'hadal',
    depth: 10500,
    position: [0, 0, -4],
    scanRadius: 300,
    description:
      'Sonar returns stretch across the deepest basins. Pressure exceeds a thousand atmospheres, yet life still finds a foothold.',
  },
];

export function getDiscoveryById(id: string): DiscoveryDefinition | undefined {
  return DISCOVERIES.find((d) => d.id === id);
}

export function getDiscoveriesForZone(zone: DiscoveryDefinition['zone']): DiscoveryDefinition[] {
  return DISCOVERIES.filter((d) => d.zone === zone);
}

/** Depth-band proximity; sonar widens the detection window. */
export function getDiscoveryProximityMeters(
  subDepth: number,
  discovery: DiscoveryDefinition,
  sonarActive: boolean,
): number {
  const depthDist = Math.abs(discovery.depth - subDepth);
  const range = discovery.scanRadius * (sonarActive ? 2.2 : 1);
  return depthDist / range; // < 1 means in range
}

export function isDiscoveryInRange(
  subDepth: number,
  discovery: DiscoveryDefinition,
  sonarActive: boolean,
): boolean {
  return getDiscoveryProximityMeters(subDepth, discovery, sonarActive) < 1;
}

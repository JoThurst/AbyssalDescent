# Abyssal Descent

Interactive 3D research-submarine simulation: descend from the sunlit ocean surface into the hadal zone. Built with React, TypeScript, Vite, Three.js (`@react-three/fiber` / `@react-three/drei`), Tailwind CSS, Zustand, and Vitest.

## Features

- Procedural research submarine with headlights, propeller, and sonar pulse
- Continuous environmental change across five ocean zones
- Follow, cinematic orbit, and cockpit cameras
- Marine snow, bubbles, bioluminescence, fish schools, jellyfish, squid, and deep silhouettes
- Ocean floor terrain and hydrothermal vents at extreme depth
- Physics-inspired pressure, temperature, light, and visibility models
- Discovery scanning with a mission log (14 original entries)
- Glass-style expedition HUD with pause, sim speed, target depth, quality presets, and zone jumps
- Low / Medium / High graphics quality settings

## Setup

**Requirements:** Node.js 18+ and npm 9+ (Node 20 LTS recommended).

```bash
npm install
npm run dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server |
| `npm run build` | Typecheck and production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run test` | Run Vitest unit tests |
| `npm run test:watch` | Vitest watch mode |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm run format:check` | Prettier check |

## Controls

| Input | Action |
| --- | --- |
| `W` / `↑` | Ascend |
| `S` / `↓` | Descend |
| `Space` | Pause / resume |
| `F` | Scan nearby discovery |
| `L` | Toggle headlights |
| `O` | Toggle sonar |
| `C` | Cycle camera (follow → orbit → cockpit) |
| `H` | Help overlay |
| `1`–`4` | Simulation speed 0.5× / 1× / 2× / 4× |
| `Shift+R` | Reset expedition |
| `Esc` | Close overlays |
| Mouse | Nudge follow camera |

HUD panels also expose target depth, zone jumps, creature density, cinematic mode, scientific labels, and graphics quality.

## Architecture

```
src/
  simulation/     # Constants, physics models, discovery data, types (no React)
  store/          # Zustand simulation store
  components/
    scene/        # R3F 3D world (submarine, creatures, particles, terrain)
    ui/           # HUD, overlays, error boundary, start/loading screens
  hooks/          # Keyboard controls
```

- **Simulation vs rendering:** Depth-driven environment values live in `src/simulation/physics.ts` and `constants.ts`. The Zustand store owns mission state. R3F components read state inside `useFrame` via `getState()` where possible to avoid React re-renders every frame.
- **Discoveries:** Defined in `src/simulation/discoveries.ts`. Proximity is evaluated each tick; scanning adds entries to the log with the depth at discovery time.

## Ocean zones

| Zone | Depth (m) |
| --- | --- |
| Sunlight | 0 – 200 |
| Twilight | 200 – 1,000 |
| Midnight | 1,000 – 4,000 |
| Abyssal | 4,000 – 6,000 |
| Hadal | 6,000 – 11,000 |

Pressure ≈ `1 + depth/10` atmospheres. Temperature, light, and visibility use simplified depth profiles suitable for an interactive experience (not operational oceanography).

## Audio

Optional looping ambient track:

1. Add a file at `public/audio/abyssal-ambient.mp3` (royalty-free dark ambient works well)
2. Use the **Music** toggle in the HUD or press `M`
3. Browsers require a user click before playback can start

See `public/audio/README.md` for details.

## Graphics quality

| Preset | Effect |
| --- | --- |
| Low | Fewer particles/creatures, no shadows, no post-processing |
| Medium | Balanced defaults |
| High | More particles/creatures, larger shadow maps, bloom + vignette |

## Deployment

Static SPA output in `dist/`.

### Vercel

- Build command: `npm run build`
- Output directory: `dist`
- `vercel.json` rewrites all routes to `index.html`

```bash
npx vercel
```

### Netlify

- Build command: `npm run build`
- Publish directory: `dist`
- `netlify.toml` includes SPA redirect

```bash
npx netlify deploy --prod
```

### Manual static host

```bash
npm run build
# upload contents of dist/
```

## License

Original project code and discovery text are provided for this application. No paid or copyrighted 3D assets are used; the submarine and fauna are assembled from Three.js primitives.

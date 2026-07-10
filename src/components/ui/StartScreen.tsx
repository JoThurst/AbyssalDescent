import { useSimulationStore } from '@/store/simulationStore';

export function StartScreen() {
  const start = useSimulationStore((s) => s.startExpedition);

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-abyss-950/80 px-4 backdrop-blur-sm">
      <div className="glass-panel max-w-lg rounded-2xl p-8 text-center md:p-10">
        <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-cyan-glow/50">
          Deep Ocean Research Initiative
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-cyan-soft md:text-5xl">
          Abyssal Descent
        </h1>
        <p className="mx-auto mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
          Pilot a research submarine from the sunlit surface into the hadal trenches. Scan life and
          geology as pressure mounts and light vanishes.
        </p>
        <button
          type="button"
          onClick={start}
          className="mt-8 rounded-lg border border-cyan-glow/40 bg-cyan-deep/30 px-8 py-3 font-display text-sm font-medium tracking-wide text-cyan-glow transition hover:bg-cyan-deep/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-glow"
        >
          Begin Expedition
        </button>
        <p className="mt-4 font-mono text-[10px] text-slate-500">
          W/S or ↑/↓ to ascend/descend · H for controls
        </p>
      </div>
    </div>
  );
}

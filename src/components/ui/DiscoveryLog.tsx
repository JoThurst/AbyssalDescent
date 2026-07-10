import { useSimulationStore } from '@/store/simulationStore';
import { DISCOVERIES } from '@/simulation/discoveries';
import { formatDepth, formatTime } from '@/simulation/physics';

export function DiscoveryLog() {
  const open = useSimulationStore((s) => s.showDiscoveryLog);
  const setOpen = useSimulationStore((s) => s.setShowDiscoveryLog);
  const discoveries = useSimulationStore((s) => s.discoveries);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-abyss-950/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Discovery log"
    >
      <div className="glass-panel max-h-[80vh] w-full max-w-lg overflow-hidden rounded-2xl">
        <div className="flex items-center justify-between border-b border-cyan-glow/10 px-5 py-4">
          <div>
            <p className="hud-label">Discovery log</p>
            <p className="font-display text-lg text-cyan-soft">
              {discoveries.length} / {DISCOVERIES.length} catalogued
            </p>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded border border-cyan-glow/20 px-3 py-1 font-mono text-xs text-slate-300 hover:text-cyan-glow"
            aria-label="Close discovery log"
          >
            Close
          </button>
        </div>
        <div className="max-h-[60vh] space-y-3 overflow-y-auto p-5">
          {discoveries.length === 0 ? (
            <p className="text-sm text-slate-400">
              No scans yet. Approach glowing markers and press F to catalogue findings.
            </p>
          ) : (
            [...discoveries].reverse().map((d) => (
              <article key={d.id} className="rounded-lg border border-cyan-glow/10 bg-abyss-900/40 p-3">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-base text-cyan-soft">{d.name}</h3>
                  <span className="font-mono text-[10px] uppercase text-cyan-glow/50">{d.category}</span>
                </div>
                <p className="mt-1 font-mono text-[10px] text-slate-500">
                  Found at {formatDepth(d.foundAtDepth)} · {d.zone} · T+{formatTime(d.discoveredAt)}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{d.description}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

import { useSimulationStore } from '@/store/simulationStore';
import { getDiscoveryById } from '@/simulation/discoveries';
import { formatDepth } from '@/simulation/physics';

export function ScanPrompt() {
  const nearbyId = useSimulationStore((s) => s.nearbyDiscoveryId);
  const scanningId = useSimulationStore((s) => s.scanningId);
  const discoveries = useSimulationStore((s) => s.discoveries);
  const beginScan = useSimulationStore((s) => s.beginScan);
  const completeScan = useSimulationStore((s) => s.completeScan);

  if (!nearbyId) return null;
  if (discoveries.some((d) => d.id === nearbyId)) return null;

  const def = getDiscoveryById(nearbyId);
  if (!def) return null;

  const isScanning = scanningId === nearbyId;

  return (
    <div className="pointer-events-auto absolute bottom-40 left-1/2 z-30 w-[min(92vw,24rem)] -translate-x-1/2 md:bottom-10">
      <div className="glass-panel animate-scan rounded-xl border-cyan-glow/50 p-4 text-center shadow-[0_0_24px_rgba(94,234,212,0.15)]">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-cyan-glow">
          In range — ready to scan
        </p>
        <p className="mt-1 font-display text-lg text-cyan-soft">{def.name}</p>
        <p className="mt-1 font-mono text-[10px] text-slate-400">
          {def.category} · ~{formatDepth(def.depth)}
        </p>
        {!isScanning ? (
          <button
            type="button"
            onClick={() => {
              beginScan(nearbyId);
              window.setTimeout(() => completeScan(), 900);
            }}
            className="mt-3 rounded border border-cyan-glow/50 bg-cyan-deep/40 px-5 py-2.5 font-mono text-[11px] uppercase tracking-wider text-cyan-glow hover:bg-cyan-deep/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-glow"
          >
            Scan target · F
          </button>
        ) : (
          <p className="mt-3 font-mono text-xs text-cyan-glow">Cataloguing sample…</p>
        )}
      </div>
    </div>
  );
}

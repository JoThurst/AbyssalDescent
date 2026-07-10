import { useSimulationStore } from '@/store/simulationStore';

const ROWS = [
  ['W / ↑', 'Ascend'],
  ['S / ↓', 'Descend'],
  ['Space', 'Pause / resume'],
  ['F', 'Scan nearby discovery'],
  ['L', 'Toggle headlights'],
  ['O', 'Toggle sonar'],
  ['C', 'Cycle camera (orbit → follow → cockpit)'],
  ['M', 'Toggle music (if track is present)'],
  ['H', 'Toggle this help'],
  ['1–4', 'Simulation speed 0.5×–4×'],
  ['R', 'Reset expedition'],
];

export function HelpOverlay() {
  const open = useSimulationStore((s) => s.showHelp);
  const setOpen = useSimulationStore((s) => s.setShowHelp);

  if (!open) return null;

  return (
    <div
      className="absolute inset-0 z-40 flex items-center justify-center bg-abyss-950/70 px-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Keyboard controls"
    >
      <div className="glass-panel w-full max-w-md rounded-2xl p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="hud-label">Operations manual</p>
            <h2 className="font-display text-xl text-cyan-soft">Keyboard controls</h2>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded border border-cyan-glow/20 px-3 py-1 font-mono text-xs text-slate-300 hover:text-cyan-glow"
          >
            Close
          </button>
        </div>
        <ul className="mt-5 space-y-2">
          {ROWS.map(([key, desc]) => (
            <li key={key} className="flex items-center justify-between gap-4 text-sm">
              <kbd className="rounded border border-cyan-glow/25 bg-abyss-900 px-2 py-1 font-mono text-xs text-cyan-glow">
                {key}
              </kbd>
              <span className="text-slate-300">{desc}</span>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-xs leading-relaxed text-slate-500">
          Move the mouse to nudge the follow camera. Use zone jumps and target depth for long
          transfers. Lower graphics quality if the frame rate drops.
        </p>
      </div>
    </div>
  );
}

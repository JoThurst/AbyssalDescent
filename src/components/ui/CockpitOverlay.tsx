import { useSimulationStore } from '@/store/simulationStore';

/** Simple viewport frame when looking out from inside the sub. */
export function CockpitOverlay() {
  const cameraMode = useSimulationStore((s) => s.cameraMode);
  if (cameraMode !== 'cockpit') return null;

  return (
    <div className="pointer-events-none absolute inset-0 z-10" aria-hidden>
      {/* Soft vignette */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse at center, transparent 42%, rgba(2,8,16,0.55) 78%, rgba(2,8,16,0.88) 100%)',
        }}
      />
      {/* Viewport rim */}
      <div
        className="absolute left-1/2 top-1/2 h-[78%] w-[86%] max-w-5xl -translate-x-1/2 -translate-y-1/2 rounded-[42%] border border-cyan-glow/25"
        style={{ boxShadow: 'inset 0 0 60px rgba(2,8,16,0.65)' }}
      />
      <p className="absolute bottom-28 left-1/2 -translate-x-1/2 font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-glow/40 md:bottom-16">
        Cockpit · looking forward
      </p>
    </div>
  );
}

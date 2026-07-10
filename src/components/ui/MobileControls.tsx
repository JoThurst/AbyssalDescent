import { useRef } from 'react';
import { useSimulationStore } from '@/store/simulationStore';

/** On-screen ascent/descent for touch devices. */
export function MobileControls() {
  const holdRef = useRef<number | null>(null);
  const directionRef = useRef(0);

  const startHold = (dir: number) => {
    directionRef.current = dir;
    const step = () => {
      const store = useSimulationStore.getState();
      if (!store.paused && store.started) {
        store.applyManualDepthDelta(dir * store.descentRate * 0.05);
      }
      holdRef.current = window.setTimeout(step, 50);
    };
    step();
  };

  const stopHold = () => {
    directionRef.current = 0;
    if (holdRef.current !== null) {
      window.clearTimeout(holdRef.current);
      holdRef.current = null;
    }
  };

  return (
    <div className="pointer-events-auto absolute bottom-28 right-3 z-30 flex flex-col gap-2 md:hidden">
      <button
        type="button"
        aria-label="Ascend"
        className="glass-panel flex h-12 w-12 items-center justify-center rounded-full font-mono text-lg text-cyan-glow active:bg-cyan-deep/40"
        onPointerDown={(e) => {
          e.preventDefault();
          startHold(-1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
      >
        ↑
      </button>
      <button
        type="button"
        aria-label="Descend"
        className="glass-panel flex h-12 w-12 items-center justify-center rounded-full font-mono text-lg text-cyan-glow active:bg-cyan-deep/40"
        onPointerDown={(e) => {
          e.preventDefault();
          startHold(1);
        }}
        onPointerUp={stopHold}
        onPointerLeave={stopHold}
        onPointerCancel={stopHold}
      >
        ↓
      </button>
    </div>
  );
}

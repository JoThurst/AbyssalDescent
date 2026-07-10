import { useMemo } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import {
  sampleEnvironment,
  formatDepth,
  formatPressure,
  formatTemperature,
  formatTime,
} from '@/simulation/physics';
import {
  OCEAN_ZONES,
  SIM_SPEED_OPTIONS,
  MIN_DESCENT_RATE,
  MAX_DESCENT_RATE,
} from '@/simulation/constants';
import type { CameraMode, CreatureDensity, GraphicsQuality, OceanZone } from '@/simulation/types';

function Meter({ value, color }: { value: number; color: string }) {
  return (
    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-abyss-950/80">
      <div
        className="h-full rounded-full transition-[width] duration-300"
        style={{ width: `${Math.min(100, Math.max(0, value))}%`, background: color }}
      />
    </div>
  );
}

export function HUD() {
  const depth = useSimulationStore((s) => s.depth);
  const verticalSpeed = useSimulationStore((s) => s.verticalSpeed);
  const descentRate = useSimulationStore((s) => s.descentRate);
  const oxygen = useSimulationStore((s) => s.oxygen);
  const hullIntegrity = useSimulationStore((s) => s.hullIntegrity);
  const missionTime = useSimulationStore((s) => s.missionTime);
  const paused = useSimulationStore((s) => s.paused);
  const simulationSpeed = useSimulationStore((s) => s.simulationSpeed);
  const sonarActive = useSimulationStore((s) => s.sonarActive);
  const headlightsOn = useSimulationStore((s) => s.headlightsOn);
  const headlightIntensity = useSimulationStore((s) => s.headlightIntensity);
  const cameraMode = useSimulationStore((s) => s.cameraMode);
  const cinematicMode = useSimulationStore((s) => s.cinematicMode);
  const showLabels = useSimulationStore((s) => s.showLabels);
  const creatureDensity = useSimulationStore((s) => s.creatureDensity);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const targetDepth = useSimulationStore((s) => s.targetDepth);
  const discoveryCount = useSimulationStore((s) => s.discoveries.length);
  const musicEnabled = useSimulationStore((s) => s.musicEnabled);
  const musicVolume = useSimulationStore((s) => s.musicVolume);
  const musicAvailable = useSimulationStore((s) => s.musicAvailable);

  const togglePause = useSimulationStore((s) => s.togglePause);
  const setSimulationSpeed = useSimulationStore((s) => s.setSimulationSpeed);
  const setDescentRate = useSimulationStore((s) => s.setDescentRate);
  const setTargetDepth = useSimulationStore((s) => s.setTargetDepth);
  const setCameraMode = useSimulationStore((s) => s.setCameraMode);
  const setCinematicMode = useSimulationStore((s) => s.setCinematicMode);
  const setShowLabels = useSimulationStore((s) => s.setShowLabels);
  const setCreatureDensity = useSimulationStore((s) => s.setCreatureDensity);
  const setGraphicsQuality = useSimulationStore((s) => s.setGraphicsQuality);
  const toggleSonar = useSimulationStore((s) => s.toggleSonar);
  const toggleHeadlights = useSimulationStore((s) => s.toggleHeadlights);
  const setHeadlightIntensity = useSimulationStore((s) => s.setHeadlightIntensity);
  const resetExpedition = useSimulationStore((s) => s.resetExpedition);
  const jumpToZone = useSimulationStore((s) => s.jumpToZone);
  const setShowHelp = useSimulationStore((s) => s.setShowHelp);
  const setShowDiscoveryLog = useSimulationStore((s) => s.setShowDiscoveryLog);
  const setMusicEnabled = useSimulationStore((s) => s.setMusicEnabled);
  const setMusicVolume = useSimulationStore((s) => s.setMusicVolume);

  const env = useMemo(() => sampleEnvironment(depth), [depth]);

  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-between p-3 md:p-5">
      <div className="pointer-events-auto flex flex-wrap items-start justify-between gap-3">
        <div className="glass-panel rounded-xl px-4 py-3">
          <p className="hud-label">Abyssal Descent</p>
          <div className="mt-1 flex items-baseline gap-3">
            <span className="font-display text-2xl font-semibold text-cyan-soft md:text-3xl">
              {formatDepth(depth)}
            </span>
            <span className="font-mono text-xs text-cyan-glow/70">{env.zoneName}</span>
          </div>
          {targetDepth !== null && (
            <p className="mt-1 font-mono text-[10px] text-amber-300/80">
              Autopilot → {formatDepth(targetDepth)}
            </p>
          )}
          <p className="mt-2 max-w-[16rem] font-mono text-[10px] leading-relaxed text-slate-500">
            Descend to glowing markers · press F to scan · toggle Sonar to widen detection
          </p>
        </div>

        <div className="glass-panel flex flex-wrap gap-2 rounded-xl p-2">
          <HudButton active={paused} onClick={togglePause} label={paused ? 'Resume' : 'Pause'} />
          <HudButton active={sonarActive} onClick={toggleSonar} label="Sonar" />
          <HudButton active={headlightsOn} onClick={toggleHeadlights} label="Lights" />
          <HudButton onClick={() => setShowDiscoveryLog(true)} label={`Log (${discoveryCount})`} />
          <HudButton onClick={() => setShowHelp(true)} label="Help" />
        </div>
      </div>

      <div className="pointer-events-auto grid max-h-[45vh] grid-cols-1 gap-3 overflow-y-auto md:max-h-none md:grid-cols-[1fr_auto_1fr]">
        <div className="glass-panel space-y-3 rounded-xl p-4 md:max-w-xs">
          <TelemetryRow label="Pressure" value={formatPressure(env.pressureAtm)} />
          <TelemetryRow label="Temperature" value={formatTemperature(env.temperatureC)} />
          <TelemetryRow label="Light" value={`${Math.round(env.lightAvailability * 100)}%`} />
          <TelemetryRow label="Descent rate" value={`${descentRate.toFixed(0)} m/s`} />
          <TelemetryRow
            label="Vertical vel."
            value={`${verticalSpeed >= 0 ? '+' : ''}${verticalSpeed.toFixed(1)} m/s`}
          />
          <TelemetryRow label="Sonar" value={sonarActive ? 'ACTIVE' : 'STANDBY'} />
          <TelemetryRow label="Mission time" value={formatTime(missionTime)} />

          <div>
            <div className="flex justify-between">
              <span className="hud-label">Oxygen</span>
              <span className="hud-value">{oxygen.toFixed(0)}%</span>
            </div>
            <Meter value={oxygen} color={oxygen < 25 ? '#f87171' : '#5eead4'} />
          </div>
          <div>
            <div className="flex justify-between">
              <span className="hud-label">Hull integrity</span>
              <span className="hud-value">{hullIntegrity.toFixed(0)}%</span>
            </div>
            <Meter value={hullIntegrity} color={hullIntegrity < 30 ? '#f87171' : '#67e8f9'} />
          </div>
        </div>

        <div className="hidden md:flex md:items-end md:justify-center">
          <DepthRibbon depth={depth} zone={env.zone} />
        </div>

        <div className="glass-panel space-y-3 rounded-xl p-4 md:ml-auto md:max-w-sm">
          <p className="hud-label">Expedition Controls</p>

          <ControlRow label="Sim speed">
            <div className="flex gap-1">
              {SIM_SPEED_OPTIONS.map((s) => (
                <HudButton
                  key={s}
                  active={simulationSpeed === s}
                  onClick={() => setSimulationSpeed(s)}
                  label={`${s}×`}
                  compact
                />
              ))}
            </div>
          </ControlRow>

          <ControlRow label="Descent speed">
            <input
              type="range"
              min={MIN_DESCENT_RATE}
              max={MAX_DESCENT_RATE}
              value={descentRate}
              aria-label="Descent speed"
              onChange={(e) => setDescentRate(Number(e.target.value))}
              className="w-full accent-cyan-dim"
            />
          </ControlRow>

          <ControlRow label="Target depth">
            <TargetDepthInput onSet={setTargetDepth} hasTarget={targetDepth !== null} />
          </ControlRow>

          <ControlRow label="Camera">
            <div className="flex flex-wrap gap-1">
              {(['orbit', 'follow', 'cockpit'] as CameraMode[]).map((m) => (
                <HudButton
                  key={m}
                  compact
                  active={cameraMode === m}
                  onClick={() => setCameraMode(m)}
                  label={m}
                />
              ))}
            </div>
          </ControlRow>

          <ControlRow label="Music">
            <div className="flex flex-wrap items-center gap-2">
              <HudButton
                compact
                active={musicEnabled}
                onClick={() => setMusicEnabled(!musicEnabled)}
                label={musicAvailable ? (musicEnabled ? 'On' : 'Off') : 'No file'}
              />
              {musicAvailable && (
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={musicVolume}
                  aria-label="Music volume"
                  onChange={(e) => setMusicVolume(Number(e.target.value))}
                  className="min-w-[6rem] flex-1 accent-cyan-dim"
                />
              )}
            </div>
            {!musicAvailable && (
              <p className="mt-1 font-mono text-[9px] text-slate-500">
                Add public/audio/abyssal-ambient.mp3
              </p>
            )}
          </ControlRow>

          <ControlRow label="Toggles">
            <div className="flex flex-wrap gap-1">
              <HudButton
                compact
                active={cinematicMode}
                onClick={() => setCinematicMode(!cinematicMode)}
                label="Cinematic"
              />
              <HudButton
                compact
                active={showLabels}
                onClick={() => setShowLabels(!showLabels)}
                label="Labels"
              />
            </div>
          </ControlRow>

          <ControlRow label="Creatures">
            <div className="flex gap-1">
              {(['sparse', 'normal', 'dense'] as CreatureDensity[]).map((d) => (
                <HudButton
                  key={d}
                  compact
                  active={creatureDensity === d}
                  onClick={() => setCreatureDensity(d)}
                  label={d}
                />
              ))}
            </div>
          </ControlRow>

          <ControlRow label="Graphics">
            <div className="flex gap-1">
              {(['low', 'medium', 'high'] as GraphicsQuality[]).map((q) => (
                <HudButton
                  key={q}
                  compact
                  active={graphicsQuality === q}
                  onClick={() => setGraphicsQuality(q)}
                  label={q}
                />
              ))}
            </div>
          </ControlRow>

          {headlightsOn && (
            <ControlRow label="Headlight dim">
              <input
                type="range"
                min={0.15}
                max={1}
                step={0.05}
                value={headlightIntensity}
                aria-label="Headlight intensity"
                onChange={(e) => setHeadlightIntensity(Number(e.target.value))}
                className="w-full accent-cyan-dim"
              />
            </ControlRow>
          )}

          <ControlRow label="Jump to zone">
            <div className="flex flex-wrap gap-1">
              {OCEAN_ZONES.map((z) => (
                <HudButton
                  key={z.id}
                  compact
                  onClick={() => jumpToZone(z.id as OceanZone)}
                  label={z.id}
                />
              ))}
            </div>
          </ControlRow>

          <HudButton label="Reset expedition" onClick={resetExpedition} />
        </div>
      </div>
    </div>
  );
}

function TargetDepthInput({
  onSet,
  hasTarget,
}: {
  onSet: (d: number | null) => void;
  hasTarget: boolean;
}) {
  return (
    <div className="flex gap-2">
      <input
        type="number"
        min={0}
        max={11000}
        step={50}
        placeholder="meters"
        aria-label="Target depth in meters"
        id="target-depth-input"
        className="w-full rounded border border-cyan-glow/20 bg-abyss-950/60 px-2 py-1 font-mono text-xs text-cyan-soft"
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            const v = Number((e.target as HTMLInputElement).value);
            if (!Number.isNaN(v)) onSet(v);
          }
        }}
      />
      <HudButton
        compact
        label="Go"
        onClick={() => {
          const el = document.getElementById('target-depth-input') as HTMLInputElement | null;
          if (el && el.value !== '') onSet(Number(el.value));
        }}
      />
      {hasTarget && <HudButton compact label="×" onClick={() => onSet(null)} />}
    </div>
  );
}

function TelemetryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="hud-label">{label}</span>
      <span className="hud-value">{value}</span>
    </div>
  );
}

function ControlRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 hud-label">{label}</p>
      {children}
    </div>
  );
}

function HudButton({
  label,
  onClick,
  active,
  compact,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded border font-mono uppercase tracking-wider transition focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-glow ${
        compact ? 'px-2 py-1 text-[10px]' : 'px-3 py-1.5 text-[11px]'
      } ${
        active
          ? 'border-cyan-glow/50 bg-cyan-deep/40 text-cyan-glow'
          : 'border-cyan-glow/15 bg-abyss-900/50 text-slate-300 hover:border-cyan-glow/35 hover:text-cyan-soft'
      }`}
    >
      {label}
    </button>
  );
}

function DepthRibbon({ depth, zone }: { depth: number; zone: string }) {
  const pct = Math.min(100, (depth / 11000) * 100);
  return (
    <div className="glass-panel flex h-40 w-10 flex-col items-center rounded-full py-2">
      <div className="relative h-full w-1.5 rounded-full bg-abyss-950">
        <div
          className="absolute left-0 right-0 top-0 rounded-full bg-gradient-to-b from-cyan-soft/80 to-cyan-deep/40"
          style={{ height: `${pct}%` }}
        />
        <div
          className="absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-cyan-glow shadow-[0_0_8px_#5eead4]"
          style={{ top: `calc(${pct}% - 5px)` }}
        />
      </div>
      <span className="mt-2 font-mono text-[8px] uppercase text-cyan-glow/50">{zone.slice(0, 3)}</span>
    </div>
  );
}

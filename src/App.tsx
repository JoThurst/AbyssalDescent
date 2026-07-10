import { Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OceanScene } from './components/scene/OceanScene';
import { HUD } from './components/ui/HUD';
import { StartScreen } from './components/ui/StartScreen';
import { LoadingScreen } from './components/ui/LoadingScreen';
import { HelpOverlay } from './components/ui/HelpOverlay';
import { DiscoveryLog } from './components/ui/DiscoveryLog';
import { ScanPrompt } from './components/ui/ScanPrompt';
import { MobileControls } from './components/ui/MobileControls';
import { CockpitOverlay } from './components/ui/CockpitOverlay';
import { AmbientAudio } from './components/audio/AmbientAudio';
import { SonarAudio } from './components/audio/SonarAudio';
import { useKeyboardControls } from './hooks/useKeyboardControls';
import { useSimulationStore } from './store/simulationStore';
import { QUALITY_PRESETS } from './simulation/constants';

export default function App() {
  const started = useSimulationStore((s) => s.started);
  const graphicsQuality = useSimulationStore((s) => s.graphicsQuality);
  const quality = QUALITY_PRESETS[graphicsQuality];

  useKeyboardControls();

  useEffect(() => {
    document.title = 'Abyssal Descent';
  }, []);

  return (
    <div className="relative h-full w-full bg-abyss-950">
      <AmbientAudio />
      <SonarAudio />
      <Canvas
        className="absolute inset-0"
        dpr={[1, graphicsQuality === 'high' ? 2 : graphicsQuality === 'medium' ? 1.5 : 1]}
        gl={{
          antialias: graphicsQuality !== 'low',
          powerPreference: 'high-performance',
          alpha: false,
        }}
        camera={{ fov: 52, near: 0.1, far: 500, position: [10, 6, 10] }}
        shadows={quality.shadows}
      >
        <Suspense fallback={null}>
          <OceanScene />
        </Suspense>
      </Canvas>

      <Suspense fallback={<LoadingScreen />}>
        {!started && <StartScreen />}
        {started && (
          <>
            <CockpitOverlay />
            <HUD />
            <MobileControls />
            <ScanPrompt />
            <DiscoveryLog />
            <HelpOverlay />
          </>
        )}
      </Suspense>
    </div>
  );
}

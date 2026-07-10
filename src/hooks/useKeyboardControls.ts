import { useEffect } from 'react';
import { useSimulationStore } from '@/store/simulationStore';
import type { CameraMode } from '@/simulation/types';

const CAMERA_CYCLE: CameraMode[] = ['orbit', 'follow', 'cockpit'];

export function useKeyboardControls() {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const store = useSimulationStore.getState();

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          store.togglePause();
          break;
        case 'KeyF':
          if (store.nearbyDiscoveryId && !store.scanningId) {
            const id = store.nearbyDiscoveryId;
            store.beginScan(id);
            window.setTimeout(() => {
              useSimulationStore.getState().completeScan();
            }, 900);
          }
          break;
        case 'KeyL':
          store.toggleHeadlights();
          break;
        case 'KeyO':
          store.toggleSonar();
          break;
        case 'KeyC': {
          const idx = CAMERA_CYCLE.indexOf(store.cameraMode);
          store.setCameraMode(CAMERA_CYCLE[(idx + 1) % CAMERA_CYCLE.length]);
          break;
        }
        case 'KeyM':
          if (store.musicAvailable) {
            store.setMusicEnabled(!store.musicEnabled);
          }
          break;
        case 'KeyH':
          store.setShowHelp(!store.showHelp);
          break;
        case 'KeyR':
          if (e.shiftKey) store.resetExpedition();
          break;
        case 'Digit1':
          store.setSimulationSpeed(0.5);
          break;
        case 'Digit2':
          store.setSimulationSpeed(1);
          break;
        case 'Digit3':
          store.setSimulationSpeed(2);
          break;
        case 'Digit4':
          store.setSimulationSpeed(4);
          break;
        case 'Escape':
          store.setShowHelp(false);
          store.setShowDiscoveryLog(false);
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
}

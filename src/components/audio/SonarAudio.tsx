import { useEffect, useRef } from 'react';
import { useSimulationStore } from '@/store/simulationStore';

export const SONAR_PING_URL = '/audio/abyssal-sonar.mp3';

/**
 * Plays abyssal-sonar.mp3 once per sonar pulse cycle while sonar is active.
 * Polls the store (no per-frame React re-renders).
 */
export function SonarAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastPulse = useRef(0);
  const firedForCycle = useRef(false);
  const sonarActive = useSimulationStore((s) => s.sonarActive);
  const started = useSimulationStore((s) => s.started);
  const paused = useSimulationStore((s) => s.paused);
  const musicVolume = useSimulationStore((s) => s.musicVolume);

  useEffect(() => {
    const audio = new Audio(SONAR_PING_URL);
    audio.preload = 'auto';
    audio.loop = false;
    audio.volume = Math.min(1, musicVolume * 0.85 + 0.15);
    audioRef.current = audio;
    audio.load();

    return () => {
      audio.pause();
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = Math.min(1, musicVolume * 0.85 + 0.15);
  }, [musicVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (!sonarActive || !started || paused) {
      audio.pause();
      audio.currentTime = 0;
      lastPulse.current = 0;
      firedForCycle.current = false;
      return;
    }

    // Immediate ping on enable
    audio.currentTime = 0;
    void audio.play().catch(() => undefined);
    firedForCycle.current = true;

    let raf = 0;
    const tick = () => {
      const { sonarPulse, sonarActive: on, paused: isPaused } = useSimulationStore.getState();
      if (!on || isPaused) {
        raf = requestAnimationFrame(tick);
        return;
      }

      // New cycle when pulse wraps (drops toward 0)
      if (sonarPulse < lastPulse.current - 0.4) {
        firedForCycle.current = false;
      }
      // Fire near the start of the expanding ring
      if (!firedForCycle.current && sonarPulse < 0.08) {
        firedForCycle.current = true;
        audio.currentTime = 0;
        void audio.play().catch(() => undefined);
      }

      lastPulse.current = sonarPulse;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [sonarActive, started, paused]);

  return null;
}

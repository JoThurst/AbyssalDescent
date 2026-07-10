import { useEffect, useRef } from 'react';
import { useSimulationStore } from '@/store/simulationStore';

/** Drop an mp3/ogg at public/audio/abyssal-ambient.mp3 to enable expedition music. */
export const AMBIENT_TRACK_URL = '/audio/abyssal-ambient.mp3';

export function AmbientAudio() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const musicEnabled = useSimulationStore((s) => s.musicEnabled);
  const musicVolume = useSimulationStore((s) => s.musicVolume);
  const started = useSimulationStore((s) => s.started);
  const paused = useSimulationStore((s) => s.paused);
  const setMusicAvailable = useSimulationStore((s) => s.setMusicAvailable);
  const setMusicEnabled = useSimulationStore((s) => s.setMusicEnabled);

  useEffect(() => {
    const audio = new Audio(AMBIENT_TRACK_URL);
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = musicVolume;
    audioRef.current = audio;

    const onReady = () => setMusicAvailable(true);
    const onError = () => {
      setMusicAvailable(false);
      setMusicEnabled(false);
    };

    audio.addEventListener('canplaythrough', onReady);
    audio.addEventListener('error', onError);

    // Probe without autoplay — browsers block unmuted autoplay until a gesture
    audio.load();

    return () => {
      audio.pause();
      audio.removeEventListener('canplaythrough', onReady);
      audio.removeEventListener('error', onError);
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount once
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = musicVolume;
  }, [musicVolume]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (musicEnabled && started && !paused) {
      void audio.play().catch(() => {
        // Autoplay blocked until user toggles Music after a click
      });
    } else {
      audio.pause();
    }
  }, [musicEnabled, started, paused]);

  return null;
}

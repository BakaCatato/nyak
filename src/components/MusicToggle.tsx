import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { BGM_PATH, BGM_VOLUME } from '../config';

/**
 * Lightweight floating background-music toggle.
 * Respects mobile autoplay rules, loops softly, and fails silently if no audio file is present yet.
 */
export default function MusicToggle() {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const userMutedRef = useRef(false);
  const unavailableRef = useRef(false);
  const buttonRef = useRef<HTMLButtonElement | null>(null);

  const getAudio = useCallback(() => {
    if (!BGM_PATH || unavailableRef.current) return null;
    if (!audioRef.current) {
      const audio = new Audio(BGM_PATH);
      audio.loop = true;
      audio.preload = 'none';
      audio.volume = BGM_VOLUME;
      audio.addEventListener('error', () => {
        unavailableRef.current = true;
        setPlaying(false);
      });
      audioRef.current = audio;
    }
    return audioRef.current;
  }, []);

  const tryPlay = useCallback(async () => {
    const audio = getAudio();
    if (!audio || unavailableRef.current) return;
    try {
      await audio.play();
      setPlaying(true);
    } catch {
      // Autoplay blocked or file missing — fail silently.
      setPlaying(false);
    }
  }, [getAudio]);

  // Attempt soft playback after the first non-toggle user gesture if an audio file exists.
  useEffect(() => {
    if (!BGM_PATH) return;

    const onFirstGesture = (e: Event) => {
      if (buttonRef.current && e.target instanceof Node && buttonRef.current.contains(e.target)) {
        return;
      }
      if (!userMutedRef.current && !unavailableRef.current) {
        void tryPlay();
      }
    };

    window.addEventListener('pointerup', onFirstGesture, { once: true });
    window.addEventListener('keydown', onFirstGesture, { once: true });

    return () => {
      window.removeEventListener('pointerup', onFirstGesture);
      window.removeEventListener('keydown', onFirstGesture);
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [tryPlay]);

  const toggle = useCallback(() => {
    const audio = getAudio();
    if (!audio) return;

    if (playing) {
      userMutedRef.current = true;
      audio.pause();
      setPlaying(false);
    } else {
      userMutedRef.current = false;
      void tryPlay();
    }
  }, [getAudio, playing, tryPlay]);

  if (!BGM_PATH) return null;

  return (
    <button
      ref={buttonRef}
      type="button"
      onClick={toggle}
      aria-label={playing ? 'Mute background music' : 'Play background music'}
      aria-pressed={playing}
      className={`glass absolute top-[max(1rem,env(safe-area-inset-top))] right-4 z-30 flex h-9 w-9 items-center justify-center rounded-full transition-all ${
        playing
          ? 'border-lantern/45 text-lantern shadow-[0_0_16px_rgba(255,209,102,0.3)]'
          : 'text-lavender/65 hover:text-cream'
      }`}
    >
      {playing ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
    </button>
  );
}

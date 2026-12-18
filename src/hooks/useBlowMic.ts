import { useCallback, useEffect, useRef, useState } from 'react';

export type MicStatus = 'idle' | 'requesting' | 'listening' | 'denied' | 'unsupported' | 'error';

interface UseBlowMicOptions {
  onBlow: () => void;
}

const RMS_SUSTAIN_THRESHOLD = 0.1;
const RMS_PEAK_THRESHOLD = 0.22;
const SUSTAIN_MS = 120;
const PEAK_MS = 45;
const STARTUP_COOLDOWN_MS = 350;

export function useBlowMic({ onBlow }: UseBlowMicOptions) {
  const [status, setStatus] = useState<MicStatus>('idle');
  const [level, setLevel] = useState(0);

  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const onBlowRef = useRef(onBlow);
  onBlowRef.current = onBlow;

  const stop = useCallback((nextStatus: MicStatus = 'idle') => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setLevel(0);
    setStatus((prev) => {
      if (nextStatus === 'idle' && (prev === 'denied' || prev === 'unsupported' || prev === 'error')) {
        return prev;
      }
      return nextStatus;
    });
  }, []);

  const start = useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus('unsupported');
      return;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      setStatus('unsupported');
      return;
    }

    stop('requesting');

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: false, autoGainControl: false },
      });
      streamRef.current = stream;

      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      analyser.smoothingTimeConstant = 0.35;
      source.connect(analyser);

      const data = new Uint8Array(analyser.fftSize);
      const startedAt = performance.now();
      let sustainStart: number | null = null;
      let peakStart: number | null = null;

      setStatus('listening');

      const tick = (now: number) => {
        if (!streamRef.current || !audioCtxRef.current) return;

        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const sample = (data[i] - 128) / 128;
          sum += sample * sample;
        }
        const rms = Math.sqrt(sum / data.length);
        setLevel(Math.min(1, rms * 5.5));

        if (now - startedAt > STARTUP_COOLDOWN_MS) {
          if (rms >= RMS_PEAK_THRESHOLD) {
            peakStart ??= now;
            if (now - peakStart >= PEAK_MS) {
              stop('idle');
              onBlowRef.current();
              return;
            }
          } else {
            peakStart = null;
          }

          if (rms >= RMS_SUSTAIN_THRESHOLD) {
            sustainStart ??= now;
            if (now - sustainStart >= SUSTAIN_MS) {
              stop('idle');
              onBlowRef.current();
              return;
            }
          } else {
            sustainStart = null;
          }
        }

        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    } catch (err) {
      stop('idle');
      const name = err instanceof DOMException ? err.name : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setStatus('denied');
      } else {
        setStatus('error');
      }
    }
  }, [stop]);

  useEffect(() => () => stop('idle'), [stop]);

  return { status, level, start, stop };
}

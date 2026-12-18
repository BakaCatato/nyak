import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Mic, MicOff, RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import BirthdayCake, { type CandleState } from '../components/BirthdayCake';
import { RECIPIENT_NAME } from '../config';
import { useBlowMic } from '../hooks/useBlowMic';

const CONFETTI_COLORS = ['#ffd166', '#ffea00', '#c084fc', '#a855f7', '#f8f4ff'];
const BLOW_ANIMATION_MS = 420;

/** "PATTY" -> "Patty" */
const displayName = RECIPIENT_NAME
  ? RECIPIENT_NAME.charAt(0).toUpperCase() + RECIPIENT_NAME.slice(1).toLowerCase()
  : '';

function celebrate() {
  const base = { colors: CONFETTI_COLORS, disableForReducedMotion: true, zIndex: 50 };
  confetti({ ...base, particleCount: 90, spread: 75, startVelocity: 38, origin: { x: 0.5, y: 0.45 } });
  setTimeout(() => {
    confetti({ ...base, particleCount: 45, angle: 60, spread: 60, origin: { x: 0.15, y: 0.6 } });
    confetti({ ...base, particleCount: 45, angle: 120, spread: 60, origin: { x: 0.85, y: 0.6 } });
  }, 250);
}

const ease = [0.22, 1, 0.36, 1] as const;

export default function CakeScreen({ onNext }: { onNext: () => void }) {
  const [candleState, setCandleState] = useState<CandleState>('lit');
  const [blowDirection, setBlowDirection] = useState<-1 | 1>(1);
  const blowTimerRef = useRef<number | null>(null);

  const clearBlowTimer = useCallback(() => {
    if (blowTimerRef.current !== null) {
      window.clearTimeout(blowTimerRef.current);
      blowTimerRef.current = null;
    }
  }, []);

  const blowOutRef = useRef<(direction?: -1 | 1) => void>(() => {});
  const mic = useBlowMic({ onBlow: () => blowOutRef.current(1) });

  const blowOut = useCallback(
    (direction: -1 | 1 = 1) => {
      if (candleState !== 'lit') return;
      mic.stop();
      setBlowDirection(direction);
      setCandleState('blowing');
      clearBlowTimer();
      blowTimerRef.current = window.setTimeout(() => {
        setCandleState('blown');
        celebrate();
      }, BLOW_ANIMATION_MS);
    },
    [candleState, mic, clearBlowTimer],
  );
  blowOutRef.current = blowOut;

  const relight = useCallback(() => {
    clearBlowTimer();
    mic.stop();
    setCandleState('lit');
  }, [clearBlowTimer, mic]);

  useEffect(() => {
    return () => {
      clearBlowTimer();
      confetti.reset();
    };
  }, [clearBlowTimer]);

  const isBlown = candleState === 'blown';

  return (
    <div className="flex flex-1 flex-col items-center justify-between px-7 pt-14 pb-6 text-center">
      {/* Heading */}
      <div className="min-h-[7.5rem]">
        <AnimatePresence mode="wait">
          {!isBlown ? (
            <motion.div
              key="wish"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10, filter: 'blur(4px)' }}
              transition={{ duration: 0.7, ease }}
            >
              <p className="mb-3 text-[0.7rem] uppercase tracking-[0.3em] text-lantern/70">Chapter one</p>
              <h1 className="font-display text-[2rem] leading-tight text-cream">
                Make a wish <span className="italic text-lantern text-glow">first...</span>
              </h1>
              <p className="mx-auto mt-3 max-w-[16rem] text-sm leading-relaxed text-lavender/70">
                Tap the flame (or swipe across it) to blow out the candle.
              </p>
            </motion.div>
          ) : (
            <motion.div
              key="celebrate"
              initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, delay: 0.4, ease }}
            >
              <h1 className="font-display text-[2rem] leading-tight text-cream">
                Happy Birthday,
                <br />
                <span className="italic text-lantern text-glow">{displayName}</span> ✨
              </h1>
              <p className="mx-auto mt-3 max-w-[17rem] text-sm leading-relaxed text-lavender/75">
                May this year bring you quiet peace, loud laughs, and everything you've been hoping for.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Cake */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.9, delay: 0.15, ease }}
        className="my-4"
      >
        <BirthdayCake state={candleState} blowDirection={blowDirection} onBlowOut={blowOut} />
      </motion.div>

      {/* Actions / Optional Mic */}
      <div className="flex min-h-[6.5rem] flex-col items-center justify-center gap-3">
        <AnimatePresence mode="wait">
          {candleState === 'lit' && (
            <motion.div
              key="mic-controls"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease }}
              className="flex flex-col items-center gap-2"
            >
              {mic.status === 'idle' && (
                <button
                  type="button"
                  onClick={mic.start}
                  className="glass flex items-center gap-2 rounded-full px-4 py-2 text-xs font-medium text-lavender/85 transition-colors hover:border-lantern/40 hover:text-lantern"
                >
                  <Mic className="h-3.5 w-3.5 text-lantern" />
                  Enable mic to blow
                </button>
              )}

              {mic.status === 'requesting' && (
                <span className="text-xs text-lavender/70">Allow microphone access…</span>
              )}

              {mic.status === 'listening' && (
                <div className="glass flex items-center gap-3 rounded-full px-4 py-2">
                  <div className="flex h-3.5 items-end gap-0.5" aria-hidden>
                    {[0.35, 0.65, 1, 0.65, 0.35].map((weight, i) => (
                      <span
                        key={i}
                        className="w-0.5 rounded-full bg-lantern transition-all duration-75"
                        style={{ height: `${Math.max(22, Math.min(100, mic.level * weight * 110))}%` }}
                      />
                    ))}
                  </div>
                  <span className="text-xs text-lavender/85">Listening — blow gently</span>
                  <button
                    type="button"
                    onClick={() => mic.stop('idle')}
                    aria-label="Turn off microphone"
                    className="rounded-full p-1 text-lavender/55 transition-colors hover:text-cream"
                  >
                    <MicOff className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {(mic.status === 'denied' || mic.status === 'unsupported' || mic.status === 'error') && (
                <p className="max-w-[16rem] text-xs text-lavender/60">
                  {mic.status === 'denied'
                    ? 'Mic access denied — tap or swipe the flame instead.'
                    : 'Mic unavailable — tap or swipe the flame instead.'}
                </p>
              )}
            </motion.div>
          )}

          {isBlown && (
            <motion.div
              key="actions"
              className="flex flex-col items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.7, delay: 0.9, ease }}
            >
              <motion.button
                type="button"
                onClick={onNext}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#ffea00,#ffd166_50%,#ffb703)] px-7 py-3.5 text-sm font-semibold text-night-800 shadow-[0_0_28px_rgba(255,209,102,0.55)]"
              >
                <Sparkles className="h-4 w-4" />
                See what's next
              </motion.button>
              <button
                type="button"
                onClick={relight}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-lavender/55 transition-colors hover:text-lavender/90"
              >
                <RotateCcw className="h-3 w-3" />
                Relight candle
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

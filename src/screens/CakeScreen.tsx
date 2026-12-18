import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import BirthdayCake from '../components/BirthdayCake';
import { RECIPIENT_NAME } from '../config';

const CONFETTI_COLORS = ['#ffd166', '#ffea00', '#c084fc', '#a855f7', '#f8f4ff'];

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
  const [lit, setLit] = useState(true);

  const blowOut = useCallback(() => {
    if (!lit) return;
    setLit(false);
    setTimeout(celebrate, 350);
  }, [lit]);

  useEffect(() => () => confetti.reset(), []);

  return (
    <div className="flex flex-1 flex-col items-center justify-between px-7 pt-14 pb-6 text-center">
      {/* Heading */}
      <div className="min-h-[7.5rem]">
        <AnimatePresence mode="wait">
          {lit ? (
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
              transition={{ duration: 0.9, delay: 0.5, ease }}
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
        <BirthdayCake lit={lit} onBlowOut={blowOut} />
      </motion.div>

      {/* Actions */}
      <div className="flex min-h-[6.5rem] flex-col items-center gap-3">
        <AnimatePresence>
          {!lit && (
            <motion.div
              key="actions"
              className="flex flex-col items-center gap-3"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.7, delay: 1.1, ease }}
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
                onClick={() => setLit(true)}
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

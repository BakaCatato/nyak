import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import confetti from 'canvas-confetti';
import ScratchCard from '../components/ScratchCard';
import { GIFT_VOUCHER, giftRecipientName } from '../data/gift';

const CONFETTI_COLORS = ['#ffd166', '#ffea00', '#c084fc', '#a855f7', '#f8f4ff'];
const ease = [0.22, 1, 0.36, 1] as const;

function celebrateReveal() {
  const base = { colors: CONFETTI_COLORS, disableForReducedMotion: true, zIndex: 50 };
  confetti({ ...base, particleCount: 85, spread: 75, startVelocity: 36, origin: { x: 0.5, y: 0.5 } });
  window.setTimeout(() => {
    confetti({ ...base, particleCount: 40, angle: 60, spread: 58, origin: { x: 0.15, y: 0.62 } });
    confetti({ ...base, particleCount: 40, angle: 120, spread: 58, origin: { x: 0.85, y: 0.62 } });
  }, 220);
}

export default function GiftScreen({ onRestart }: { onRestart: () => void }) {
  const [revealed, setRevealed] = useState(false);
  const revealedRef = useRef(false);

  const handleReveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    celebrateReveal();
  }, []);

  const handleScratchAgain = useCallback(() => {
    confetti.reset();
    revealedRef.current = false;
    setRevealed(false);
  }, []);

  useEffect(() => {
    return () => {
      confetti.reset();
    };
  }, []);

  return (
    <div className="flex flex-1 flex-col items-center justify-between px-6 pt-10 pb-4 text-center">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
      >
        <p className="mb-2 text-[0.7rem] tracking-[0.3em] text-lantern/70 uppercase">The finale</p>
        <h1 className="font-display text-[1.9rem] leading-tight text-cream">
          One last <span className="text-glow italic text-lantern">surprise</span>
        </h1>
        <p className="mx-auto mt-2 max-w-[17rem] text-xs leading-relaxed text-lavender/75">
          {revealed
            ? `Happy Birthday again, ${giftRecipientName} — consider this officially yours ✨`
            : `Scratch off the golden foil to see what's waiting for you, ${giftRecipientName}.`}
        </p>
      </motion.div>

      {/* Scratch-to-Reveal Voucher Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.12, ease }}
        className="my-3 w-full"
      >
        <ScratchCard voucher={GIFT_VOUCHER} revealed={revealed} onReveal={handleReveal} />
      </motion.div>

      {/* Fallback & Replay Controls */}
      <div className="flex min-h-[4.75rem] flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {!revealed ? (
            <motion.button
              key="tap-reveal"
              type="button"
              onClick={handleReveal}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.35, ease }}
              className="glass flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-medium text-lavender/80 transition-colors hover:border-lantern/40 hover:text-lantern"
            >
              <Sparkles className="h-3.5 w-3.5 text-lantern" />
              Tap to reveal
            </motion.button>
          ) : (
            <motion.div
              key="revealed-actions"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.45, delay: 0.25, ease }}
              className="flex flex-col items-center gap-2"
            >
              <motion.button
                type="button"
                onClick={onRestart}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                className="flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#ffea00,#ffd166_50%,#ffb703)] px-6 py-2.5 text-xs font-semibold text-night-800 shadow-[0_0_24px_rgba(255,209,102,0.5)]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Back to start
              </motion.button>

              <button
                type="button"
                onClick={handleScratchAgain}
                className="flex items-center gap-1.5 px-3 py-1 text-xs text-lavender/60 transition-colors hover:text-cream"
              >
                <RotateCcw className="h-3 w-3" />
                Scratch again
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

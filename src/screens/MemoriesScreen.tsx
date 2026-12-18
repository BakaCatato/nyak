import { useCallback, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, BookOpen, RotateCcw } from 'lucide-react';
import PolaroidStack from '../components/PolaroidStack';
import { MEMORIES } from '../data/memories';

const ease = [0.22, 1, 0.36, 1] as const;

export default function MemoriesScreen({ onNext }: { onNext: () => void }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [exitDirection, setExitDirection] = useState<-1 | 1>(1);

  const total = MEMORIES.length;
  const isFinished = activeIndex >= total;

  const handleDismiss = useCallback(
    (direction: -1 | 1 = 1) => {
      setExitDirection(direction);
      setActiveIndex((prev) => Math.min(total, prev + 1));
    },
    [total],
  );

  const handlePrev = useCallback(() => {
    setExitDirection(-1);
    setActiveIndex((prev) => Math.max(0, prev - 1));
  }, []);

  const handleReplay = useCallback(() => {
    setExitDirection(-1);
    setActiveIndex(0);
  }, []);

  return (
    <div className="flex flex-1 flex-col items-center justify-between px-6 pt-10 pb-4 text-center">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
      >
        <p className="mb-2 text-[0.7rem] tracking-[0.3em] text-lantern/70 uppercase">Chapter two</p>
        <h1 className="font-display text-[1.85rem] leading-tight text-cream">
          Favorite <span className="text-glow italic text-lantern">moments</span>
        </h1>
        <p className="mx-auto mt-2 max-w-[16.5rem] text-xs leading-relaxed text-lavender/70">
          Swipe each Polaroid left or right — or use the arrows below.
        </p>
      </motion.div>

      {/* Polaroid Deck */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.12, ease }}
        className="my-2"
      >
        <PolaroidStack
          memories={MEMORIES}
          activeIndex={activeIndex}
          exitDirection={exitDirection}
          onDismiss={handleDismiss}
          onReplay={handleReplay}
          onFinishNext={onNext}
        />
      </motion.div>

      {/* Compact deck controls & secondary CTA */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.22, ease }}
        className="flex min-h-[4.75rem] flex-col items-center justify-center gap-2.5"
      >
        {!isFinished ? (
          <>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={handlePrev}
                disabled={activeIndex === 0}
                aria-label="Previous memory"
                className="glass flex h-8 w-8 items-center justify-center rounded-full text-cream transition-colors hover:border-lantern/40 hover:text-lantern disabled:opacity-30 disabled:hover:border-white/12 disabled:hover:text-cream"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
              </button>

              <span
                aria-live="polite"
                className="min-w-[3.5rem] text-xs font-medium tracking-[0.2em] text-lavender/80"
              >
                {activeIndex + 1} / {total}
              </span>

              <button
                type="button"
                onClick={() => handleDismiss(1)}
                aria-label="Next memory"
                className="glass flex h-8 w-8 items-center justify-center rounded-full text-cream transition-colors hover:border-lantern/40 hover:text-lantern"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={onNext}
              className="flex items-center gap-1.5 px-3 py-1 text-xs font-medium text-lantern/85 transition-colors hover:text-lantern"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read the letter
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={handleReplay}
            className="flex items-center gap-1.5 px-3 py-1 text-xs text-lavender/65 transition-colors hover:text-cream"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Back to first Polaroid
          </button>
        )}
      </motion.div>
    </div>
  );
}

import { useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useTransform, type PanInfo } from 'framer-motion';
import { Coffee, Moon, Music, RotateCcw, Sparkles, Sun, BookOpen } from 'lucide-react';
import type { MemoryAccent, MemoryItem } from '../data/memories';

interface PolaroidStackProps {
  memories: MemoryItem[];
  activeIndex: number;
  exitDirection: -1 | 1;
  onDismiss: (direction: -1 | 1) => void;
  onReplay: () => void;
  onFinishNext: () => void;
}

const SWIPE_OFFSET = 75;
const SWIPE_VELOCITY = 420;

const ACCENT_ICON: Record<MemoryAccent, typeof Sparkles> = {
  sparkles: Sparkles,
  coffee: Coffee,
  moon: Moon,
  music: Music,
  sun: Sun,
};

function PolaroidPhoto({ memory }: { memory: MemoryItem }) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const Icon = ACCENT_ICON[memory.accent];

  return (
    <div
      className="relative h-44 w-full overflow-hidden rounded-[0.45rem]"
      style={{ background: memory.fallbackGradient }}
    >
      {/* Decorative lantern-night fallback motif (visible until a real photo loads) */}
      {!loaded && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
          <div className="relative flex h-14 w-14 items-center justify-center rounded-full border border-lantern/30 bg-lantern/10 shadow-[0_0_28px_rgba(255,209,102,0.28)]">
            <Icon className="h-6 w-6 text-lantern" strokeWidth={1.7} />
          </div>
          <span className="mt-3 text-[0.65rem] tracking-[0.24em] text-lavender/60 uppercase">
            {memory.dateLabel}
          </span>
        </div>
      )}

      {/* Optional photo from public/memories/*.jpg — never shows a broken image icon */}
      {memory.image && !failed && (
        <img
          src={memory.image}
          alt={memory.caption}
          draggable={false}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-300 ${
            loaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
      )}

      {/* Subtle warm vignette */}
      <div className="pointer-events-none absolute inset-0 shadow-[inset_0_0_24px_rgba(18,7,33,0.45)]" />
    </div>
  );
}

interface TopCardProps {
  memory: MemoryItem;
  exitDirection: -1 | 1;
  onDismiss: (direction: -1 | 1) => void;
}

function DraggableTopCard({ memory, exitDirection, onDismiss }: TopCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-180, 0, 180], [memory.tilt - 13, memory.tilt, memory.tilt + 13]);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > SWIPE_OFFSET || Math.abs(info.velocity.x) > SWIPE_VELOCITY) {
      const dir: -1 | 1 = info.offset.x !== 0 ? (info.offset.x < 0 ? -1 : 1) : info.velocity.x < 0 ? -1 : 1;
      onDismiss(dir);
    }
  };

  return (
    <motion.article
      key={memory.id}
      style={{ x, rotate }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.85}
      onDragEnd={handleDragEnd}
      whileTap={{ scale: 1.02, cursor: 'grabbing' }}
      initial={{ opacity: 0, scale: 0.92, y: 14, rotate: memory.tilt }}
      animate={{ opacity: 1, scale: 1, y: 0, rotate: memory.tilt }}
      exit={{
        x: exitDirection * 310,
        y: 16,
        opacity: 0,
        rotate: exitDirection * 18,
        transition: { duration: 0.32, ease: [0.32, 0, 0.67, 0] },
      }}
      transition={{ type: 'spring', stiffness: 320, damping: 26 }}
      className="no-callout absolute inset-0 z-30 flex cursor-grab flex-col rounded-xl border border-white/70 bg-[#faf6f0] p-3 pb-4 text-left shadow-[0_22px_48px_rgba(12,4,24,0.72),0_4px_14px_rgba(45,27,78,0.35)]"
    >
      {/* Subtle golden tape strip at top center */}
      <span
        aria-hidden
        className="pointer-events-none absolute -top-2 left-1/2 h-4 w-14 -translate-x-1/2 -rotate-1 rounded-xs bg-lantern/45 backdrop-blur-[1px]"
      />

      <PolaroidPhoto memory={memory} />

      <div className="mt-3 flex flex-1 flex-col justify-between px-1">
        <p className="font-display text-[0.94rem] leading-[1.38] text-[#221236]">{memory.caption}</p>
        <p className="mt-2 text-[0.65rem] font-semibold tracking-[0.2em] text-[#7c5c9e] uppercase">
          {memory.dateLabel}
        </p>
      </div>
    </motion.article>
  );
}

export default function PolaroidStack({
  memories,
  activeIndex,
  exitDirection,
  onDismiss,
  onReplay,
  onFinishNext,
}: PolaroidStackProps) {
  const isFinished = activeIndex >= memories.length;
  const visibleSlice = memories.slice(activeIndex, activeIndex + 3);

  return (
    <div className="relative mx-auto h-[18.75rem] w-[15.75rem] select-none">
      {/* Background stacked cards (up to 2 behind active) */}
      {visibleSlice
        .slice(1)
        .reverse()
        .map((memory, idx, arr) => {
          const depth = arr.length - idx; // 1 = directly behind, 2 = third card
          return (
            <motion.div
              key={memory.id}
              initial={false}
              animate={{
                scale: 1 - depth * 0.045,
                y: depth * 9,
                rotate: memory.tilt * 1.35,
                opacity: 1 - depth * 0.18,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 28 }}
              style={{ zIndex: 20 - depth }}
              aria-hidden
              className="pointer-events-none absolute inset-0 flex flex-col rounded-xl border border-white/50 bg-[#f3ede4] p-3 pb-4 text-left shadow-[0_14px_32px_rgba(12,4,24,0.55)]"
            >
              <PolaroidPhoto memory={memory} />
              <div className="mt-3 flex flex-1 flex-col justify-between px-1 opacity-75">
                <p className="line-clamp-2 font-display text-[0.94rem] leading-[1.38] text-[#221236]">
                  {memory.caption}
                </p>
                <p className="mt-2 text-[0.65rem] font-semibold tracking-[0.2em] text-[#7c5c9e] uppercase">
                  {memory.dateLabel}
                </p>
              </div>
            </motion.div>
          );
        })}

      {/* Foreground interactive card OR end-of-stack card */}
      <AnimatePresence custom={exitDirection} mode="popLayout">
        {!isFinished ? (
          <DraggableTopCard
            key={memories[activeIndex].id}
            memory={memories[activeIndex]}
            exitDirection={exitDirection}
            onDismiss={onDismiss}
          />
        ) : (
          <motion.div
            key="end-of-stack"
            initial={{ opacity: 0, scale: 0.92, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="glass absolute inset-0 z-30 flex flex-col items-center justify-center rounded-2xl px-6 text-center shadow-[0_20px_48px_rgba(12,4,24,0.6)]"
          >
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-lantern/15 text-lantern shadow-[0_0_24px_rgba(255,209,102,0.35)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="font-display text-xl text-cream">Every little snapshot</h2>
            <p className="mt-2 text-xs leading-relaxed text-lavender/75">
              And I still have a few words saved just for you on the next page.
            </p>

            <motion.button
              type="button"
              onClick={onFinishNext}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.96 }}
              className="mt-5 flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#ffea00,#ffd166_50%,#ffb703)] px-6 py-2.5 text-xs font-semibold text-night-800 shadow-[0_0_24px_rgba(255,209,102,0.5)]"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Read the letter
            </motion.button>

            <button
              type="button"
              onClick={onReplay}
              className="mt-3 flex items-center gap-1.5 px-3 py-1 text-xs text-lavender/65 transition-colors hover:text-cream"
            >
              <RotateCcw className="h-3 w-3" />
              Replay stack
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

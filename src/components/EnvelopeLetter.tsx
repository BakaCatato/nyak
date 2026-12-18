import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FastForward, Mail, RotateCcw, Sparkles } from 'lucide-react';
import type { LetterContent } from '../data/letter';

export type EnvelopeStage = 'closed' | 'opening' | 'open';

interface EnvelopeLetterProps {
  letter: LetterContent;
  sealInitial: string;
  onNext: () => void;
}

const CHARS_PER_SECOND = 62;
const OPEN_TRANSITION_MS = 820;
const ease = [0.22, 1, 0.36, 1] as const;

export default function EnvelopeLetter({ letter, sealInitial, onNext }: EnvelopeLetterProps) {
  const [stage, setStage] = useState<EnvelopeStage>('closed');
  const [revealedChars, setRevealedChars] = useState(0);

  const openTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const userScrolledRef = useRef(false);

  // Flatten all text blocks to compute clean character slices for the typewriter reveal.
  const segments = useMemo(
    () => [letter.greeting, ...letter.paragraphs, letter.signOff, letter.signature],
    [letter],
  );

  const segmentRanges = useMemo(() => {
    let cursor = 0;
    return segments.map((text) => {
      const start = cursor;
      // Add a small virtual pause (+10 chars) between paragraphs for natural pacing.
      cursor += text.length + 10;
      return { text, start, end: start + text.length };
    });
  }, [segments]);

  const totalChars = useMemo(
    () => (segmentRanges.length ? segmentRanges[segmentRanges.length - 1].end : 0),
    [segmentRanges],
  );

  const isComplete = revealedChars >= totalChars;

  const stopTimers = useCallback(() => {
    if (openTimerRef.current !== null) {
      window.clearTimeout(openTimerRef.current);
      openTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const handleOpen = useCallback(() => {
    if (stage !== 'closed') return;
    stopTimers();
    userScrolledRef.current = false;
    setRevealedChars(0);
    setStage('opening');

    openTimerRef.current = window.setTimeout(() => {
      setStage('open');
    }, OPEN_TRANSITION_MS);
  }, [stage, stopTimers]);

  const handleSkip = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    setRevealedChars(totalChars);
  }, [totalChars]);

  const handleCloseEnvelope = useCallback(() => {
    stopTimers();
    userScrolledRef.current = false;
    setRevealedChars(0);
    setStage('closed');
  }, [stopTimers]);

  // Run smooth typewriter reveal once the letter card is open.
  useEffect(() => {
    if (stage !== 'open') return;

    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setRevealedChars(totalChars);
      return;
    }

    let lastTime = performance.now();
    let progress = 0;

    const tick = (now: number) => {
      const dt = (now - lastTime) / 1000;
      lastTime = now;
      progress += dt * CHARS_PER_SECOND;
      const nextCount = Math.min(totalChars, Math.floor(progress));
      setRevealedChars(nextCount);

      if (scrollRef.current && !userScrolledRef.current) {
        scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
      }

      if (nextCount < totalChars) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [stage, totalChars]);

  useEffect(() => () => stopTimers(), [stopTimers]);

  const sliceFor = (index: number) => {
    const range = segmentRanges[index];
    if (!range || revealedChars <= range.start) return { visible: '', active: false };
    const count = Math.min(range.text.length, revealedChars - range.start);
    const active = revealedChars > range.start && revealedChars < range.end;
    return { visible: range.text.slice(0, count), active };
  };

  const greetingSlice = sliceFor(0);
  const signOffIdx = 1 + letter.paragraphs.length;
  const signOffSlice = sliceFor(signOffIdx);
  const signatureSlice = sliceFor(signOffIdx + 1);

  return (
    <div className="flex w-full flex-1 flex-col items-center justify-center">
      <AnimatePresence mode="wait">
        {stage !== 'open' ? (
          <motion.div
            key="envelope-view"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18, scale: 0.96 }}
            transition={{ duration: 0.45, ease }}
            className="flex flex-col items-center"
          >
            {/* Floating envelope container */}
            <motion.div
              animate={stage === 'closed' ? { y: [0, -7, 0] } : { y: 8 }}
              transition={
                stage === 'closed'
                  ? { duration: 3.4, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.45, ease }
              }
              className="relative"
            >
              {/* Soft golden ambient glow behind envelope */}
              <div
                aria-hidden
                className="pointer-events-none absolute -inset-6 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.22)_0%,transparent_70%)] blur-xl"
              />

              <button
                type="button"
                onClick={handleOpen}
                disabled={stage !== 'closed'}
                aria-label="Tap the seal to open your letter"
                className="no-callout group relative block h-[11.5rem] w-[17rem] cursor-pointer text-left outline-none focus-visible:ring-2 focus-visible:ring-lantern/70 disabled:cursor-default"
                style={{ perspective: '900px' }}
              >
                {/* Envelope back interior */}
                <div className="absolute inset-0 rounded-2xl border border-lantern/35 bg-[#150826] shadow-[0_24px_50px_rgba(8,3,18,0.8)]" />

                {/* Parchment letter sheet sliding upward when opening */}
                <motion.div
                  initial={false}
                  animate={
                    stage === 'opening'
                      ? { y: -58, scale: 0.98, opacity: 1 }
                      : { y: 12, scale: 0.94, opacity: 0.9 }
                  }
                  transition={{ duration: 0.62, delay: stage === 'opening' ? 0.2 : 0, ease }}
                  className="absolute inset-x-3.5 top-3 z-10 h-[9.5rem] rounded-xl border border-[#e6d5b8] bg-[linear-gradient(180deg,#fdfaf4_0%,#f5ebd9_100%)] p-3.5 shadow-[0_6px_20px_rgba(18,7,33,0.45)]"
                >
                  <div className="h-1.5 w-16 rounded-full bg-[#7c5c9e]/25" />
                  <div className="mt-3 space-y-2">
                    <div className="h-1.5 w-full rounded-full bg-[#231338]/12" />
                    <div className="h-1.5 w-5/6 rounded-full bg-[#231338]/12" />
                    <div className="h-1.5 w-4/6 rounded-full bg-[#231338]/12" />
                  </div>
                </motion.div>

                {/* Front envelope pocket folds (SVG) */}
                <svg
                  viewBox="0 0 272 184"
                  className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible rounded-2xl"
                  aria-hidden
                >
                  <defs>
                    <linearGradient id="envSideLeft" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#2a1748" />
                      <stop offset="100%" stopColor="#1b0d31" />
                    </linearGradient>
                    <linearGradient id="envSideRight" x1="1" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#271544" />
                      <stop offset="100%" stopColor="#180b2c" />
                    </linearGradient>
                    <linearGradient id="envBottom" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#321c54" />
                      <stop offset="100%" stopColor="#1d0e34" />
                    </linearGradient>
                  </defs>

                  {/* Left fold */}
                  <path
                    d="M0 12 L136 98 L0 174 Z"
                    fill="url(#envSideLeft)"
                    stroke="rgba(255,209,102,0.28)"
                    strokeWidth="1"
                  />
                  {/* Right fold */}
                  <path
                    d="M272 12 L136 98 L272 174 Z"
                    fill="url(#envSideRight)"
                    stroke="rgba(255,209,102,0.28)"
                    strokeWidth="1"
                  />
                  {/* Bottom pocket fold */}
                  <path
                    d="M4 184 L136 94 L268 184 Z"
                    fill="url(#envBottom)"
                    stroke="rgba(255,209,102,0.42)"
                    strokeWidth="1.2"
                  />
                  {/* Outer gold frame border */}
                  <rect
                    x="0.75"
                    y="0.75"
                    width="270.5"
                    height="182.5"
                    rx="15"
                    fill="none"
                    stroke="rgba(255,209,102,0.42)"
                    strokeWidth="1.5"
                  />
                </svg>

                {/* Top triangular flap that unfolds in 3D */}
                <motion.div
                  initial={false}
                  animate={stage === 'opening' ? { rotateX: 175 } : { rotateX: 0 }}
                  transition={{ duration: 0.5, ease }}
                  style={{
                    transformOrigin: 'top center',
                    transformStyle: 'preserve-3d',
                    zIndex: stage === 'opening' ? 5 : 30,
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[6.6rem]"
                >
                  <svg viewBox="0 0 272 106" className="h-full w-full" aria-hidden>
                    <defs>
                      <linearGradient id="envTopFlap" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#37205c" />
                        <stop offset="100%" stopColor="#24133e" />
                      </linearGradient>
                    </defs>
                    <path
                      d="M2 2 Q2 0 14 0 L258 0 Q270 0 270 2 L144 98 Q136 104 128 98 Z"
                      fill="url(#envTopFlap)"
                      stroke="rgba(255,209,102,0.55)"
                      strokeWidth="1.4"
                    />
                  </svg>
                </motion.div>

                {/* Glowing golden wax seal */}
                <AnimatePresence>
                  {stage === 'closed' && (
                    <motion.div
                      key="wax-seal"
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: [1, 1.18, 0.35], opacity: 0 }}
                      transition={{ duration: 0.32, ease: 'easeOut' }}
                      className="absolute left-1/2 top-[5.8rem] z-40 -translate-x-1/2 -translate-y-1/2"
                    >
                      <motion.span
                        aria-hidden
                        animate={{ scale: [1, 1.22, 1], opacity: [0.55, 0.9, 0.55] }}
                        transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute -inset-2.5 rounded-full bg-lantern/45 blur-md"
                      />
                      <div className="relative flex h-13 w-13 items-center justify-center rounded-full border border-[#fff6c7]/70 bg-[radial-gradient(circle_at_32%_28%,#fff6c7_0%,#ffd166_48%,#e09100_100%)] shadow-[0_6px_18px_rgba(18,7,33,0.65),0_0_22px_rgba(255,209,102,0.65),inset_0_-3px_6px_rgba(140,68,0,0.45)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95">
                        <div className="flex h-9.5 w-9.5 items-center justify-center rounded-full border border-night-800/25">
                          <span className="font-display text-lg font-semibold text-night-800">
                            {sealInitial}
                          </span>
                        </div>
                        <Sparkles className="absolute -right-1 -top-1 h-3.5 w-3.5 text-lantern-bright drop-shadow-[0_0_6px_rgba(255,234,0,0.9)]" />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Tiny sparkle burst when wax seal breaks */}
                {stage === 'opening' &&
                  Array.from({ length: 6 }).map((_, i) => {
                    const angle = (i / 6) * Math.PI * 2;
                    return (
                      <motion.span
                        key={i}
                        aria-hidden
                        className="pointer-events-none absolute left-1/2 top-[5.8rem] z-40 text-lantern-bright"
                        initial={{ x: '-50%', y: '-50%', opacity: 1, scale: 0.5 }}
                        animate={{
                          x: `calc(-50% + ${Math.cos(angle) * 52}px)`,
                          y: `calc(-50% + ${Math.sin(angle) * 52}px)`,
                          opacity: 0,
                          scale: 1.1,
                        }}
                        transition={{ duration: 0.5, ease: 'easeOut' }}
                      >
                        <Sparkles className="h-3.5 w-3.5" />
                      </motion.span>
                    );
                  })}
              </button>
            </motion.div>

            <motion.p
              animate={{ opacity: stage === 'closed' ? [0.65, 1, 0.65] : 0 }}
              transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
              className="mt-7 flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-lavender/80 uppercase"
            >
              <Mail className="h-3.5 w-3.5 text-lantern" />
              Tap the seal to open your letter
            </motion.p>
          </motion.div>
        ) : (
          /* Open parchment letter card */
          <motion.div
            key="letter-card"
            initial={{ opacity: 0, y: 28, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ duration: 0.55, ease }}
            className="flex w-full max-w-[20.5rem] flex-col items-center"
          >
            <article className="relative flex w-full flex-col overflow-hidden rounded-2xl border border-[#ebd9b9] bg-[linear-gradient(180deg,#fdfaf4_0%,#f6ede0_100%)] text-left shadow-[0_22px_52px_rgba(10,3,20,0.75),0_0_32px_rgba(255,209,102,0.14)]">
              {/* Top stationery bar: date + optional Skip animation button */}
              <div className="flex items-center justify-between border-b border-[#e5d5bc]/75 px-5 pt-3.5 pb-2.5">
                <span className="text-[0.65rem] font-semibold tracking-[0.2em] text-[#7c5c9e] uppercase">
                  {letter.dateLabel}
                </span>

                {!isComplete ? (
                  <button
                    type="button"
                    onClick={handleSkip}
                    className="flex items-center gap-1 rounded-full bg-[#7c5c9e]/10 px-2.5 py-1 text-[0.68rem] font-medium text-[#5d3e82] transition-colors hover:bg-[#7c5c9e]/20"
                  >
                    Skip animation
                    <FastForward className="h-3 w-3" />
                  </button>
                ) : (
                  <span className="text-xs text-[#b5892e]" aria-hidden>
                    ✦
                  </span>
                )}
              </div>

              {/* Scrollable letter body with soft top/bottom parchment fade edges */}
              <div className="relative">
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 top-0 z-10 h-3 bg-gradient-to-b from-[#fdfaf4] to-transparent"
                />

                <div
                  ref={scrollRef}
                  onWheel={() => {
                    userScrolledRef.current = true;
                  }}
                  onTouchMove={() => {
                    userScrolledRef.current = true;
                  }}
                  className="letter-scroll max-h-[calc(100dvh-21rem)] min-h-[13.5rem] overflow-y-auto px-5 py-4 md:max-h-[19.5rem]"
                >
                  {greetingSlice.visible && (
                    <p className="font-display text-[1.15rem] font-medium text-[#221236]">
                      {greetingSlice.visible}
                      {greetingSlice.active && (
                        <span className="ml-0.5 inline-block h-4 w-[1.5px] translate-y-0.5 animate-pulse bg-[#b5892e]" />
                      )}
                    </p>
                  )}

                  <div className="mt-3 space-y-3 text-[0.86rem] leading-[1.65] text-[#35224c]">
                    {letter.paragraphs.map((_, idx) => {
                      const slice = sliceFor(1 + idx);
                      if (!slice.visible) return null;
                      return (
                        <p key={idx}>
                          {slice.visible}
                          {slice.active && (
                            <span className="ml-0.5 inline-block h-3.5 w-[1.5px] translate-y-0.5 animate-pulse bg-[#b5892e]" />
                          )}
                        </p>
                      );
                    })}
                  </div>

                  {(signOffSlice.visible || signatureSlice.visible) && (
                    <div className="mt-5 border-t border-[#e5d5bc]/60 pt-3">
                      {signOffSlice.visible && (
                        <p className="text-xs italic text-[#634885]">
                          {signOffSlice.visible}
                          {signOffSlice.active && (
                            <span className="ml-0.5 inline-block h-3 w-[1.5px] translate-y-0.5 animate-pulse bg-[#b5892e]" />
                          )}
                        </p>
                      )}
                      {signatureSlice.visible && (
                        <p className="mt-1 font-display text-[0.98rem] font-medium text-[#221236]">
                          {signatureSlice.visible}
                          {signatureSlice.active && (
                            <span className="ml-0.5 inline-block h-3.5 w-[1.5px] translate-y-0.5 animate-pulse bg-[#b5892e]" />
                          )}
                        </p>
                      )}
                    </div>
                  )}
                </div>

                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-4 bg-gradient-to-t from-[#f6ede0] to-transparent"
                />
              </div>
            </article>

            {/* Bottom CTA + Close envelope replay once letter finishes revealing (or is skipped) */}
            <div className="mt-3.5 flex min-h-[4.75rem] flex-col items-center justify-center gap-2">
              <AnimatePresence>
                {isComplete && (
                  <motion.div
                    key="letter-actions"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    transition={{ duration: 0.45, ease }}
                    className="flex flex-col items-center gap-2"
                  >
                    <motion.button
                      type="button"
                      onClick={onNext}
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      className="flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#ffea00,#ffd166_50%,#ffb703)] px-6 py-3 text-xs font-semibold text-night-800 shadow-[0_0_26px_rgba(255,209,102,0.55)]"
                    >
                      One last surprise ✨
                    </motion.button>

                    <button
                      type="button"
                      onClick={handleCloseEnvelope}
                      className="flex items-center gap-1.5 px-3 py-1 text-xs text-lavender/60 transition-colors hover:text-cream"
                    >
                      <RotateCcw className="h-3 w-3" />
                      Close envelope
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
  type AnimationPlaybackControls,
} from 'framer-motion';
import { Check, Fingerprint, Sparkles } from 'lucide-react';
import { HOLD_DURATION_MS } from '../config';

interface HoldToUnlockProps {
  onUnlock: () => void;
  durationMs?: number;
  label?: string;
}

const SIZE = 132; // px
const STROKE = 5;
const RADIUS = (SIZE - STROKE) / 2;

function buzz(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate(pattern);
    } catch {
      /* not supported — ignore */
    }
  }
}

export default function HoldToUnlock({
  onUnlock,
  durationMs = HOLD_DURATION_MS,
  label = 'Hold fingerprint to unlock',
}: HoldToUnlockProps) {
  const progress = useMotionValue(0);
  const controls = useRef<AnimationPlaybackControls | null>(null);
  const lastTick = useRef(0);
  const holdingRef = useRef(false);
  const [holding, setHolding] = useState(false);
  const [unlocked, setUnlocked] = useState(false);

  // Glow / scale intensify as the ring fills.
  const glow = useTransform(
    progress,
    [0, 1],
    [
      '0 0 18px 2px rgba(255,209,102,0.25), inset 0 0 12px rgba(255,234,0,0.10)',
      '0 0 60px 18px rgba(255,209,102,0.75), inset 0 0 28px rgba(255,234,0,0.55)',
    ],
  );
  const scale = useTransform(progress, [0, 1], [1, 1.08]);
  const haloOpacity = useTransform(progress, [0, 1], [0.15, 0.9]);
  const haloScale = useTransform(progress, [0, 1], [0.9, 1.5]);
  const fingerprintColor = useTransform(progress, [0, 0.65, 1], ['#1a0b2e', '#ffd166', '#fffbeb']);

  // "Haptic-style" ticks while filling (on supported devices).
  useMotionValueEvent(progress, 'change', (v) => {
    const step = Math.floor(v * 6);
    if (!holdingRef.current) {
      lastTick.current = step;
      return;
    }
    if (step > lastTick.current) {
      lastTick.current = step;
      buzz(8);
    }
  });

  const complete = useCallback(() => {
    holdingRef.current = false;
    setUnlocked(true);
    setHolding(false);
    buzz([30, 40, 60]);
    // let the burst play before leaving the screen
    window.setTimeout(onUnlock, 650);
  }, [onUnlock]);

  const start = useCallback(() => {
    if (unlocked) return;
    holdingRef.current = true;
    setHolding(true);
    controls.current?.stop();
    const remaining = (1 - progress.get()) * durationMs;
    controls.current = animate(progress, 1, {
      duration: remaining / 1000,
      ease: 'linear',
      onComplete: () => {
        if (progress.get() >= 1) complete();
      },
    });
  }, [unlocked, progress, durationMs, complete]);

  const cancel = useCallback(() => {
    if (unlocked) return;
    holdingRef.current = false;
    setHolding(false);
    controls.current?.stop();
    controls.current = animate(progress, 0, { duration: 0.35, ease: 'easeOut' });
  }, [unlocked, progress]);

  useEffect(() => () => controls.current?.stop(), []);

  const statusText = unlocked ? 'Unlocked ✨' : holding ? 'Scanning...' : label;

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        {/* Expanding halo */}
        <motion.div
          className="absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.55),transparent_70%)]"
          style={{ opacity: haloOpacity, scale: haloScale }}
        />

        {/* Progress ring */}
        <svg width={SIZE} height={SIZE} className="absolute inset-0 -rotate-90" aria-hidden>
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="rgba(248,244,255,0.14)"
            strokeWidth={STROKE}
          />
          <motion.circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            stroke="url(#ringGold)"
            strokeWidth={STROKE}
            strokeLinecap="round"
            style={{ pathLength: progress, filter: 'drop-shadow(0 0 6px rgba(255,209,102,0.9))' }}
          />
          <defs>
            <linearGradient id="ringGold" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ffea00" />
              <stop offset="55%" stopColor="#ffd166" />
              <stop offset="100%" stopColor="#ffb703" />
            </linearGradient>
          </defs>
        </svg>

        {/* The button itself (frosted glass + gold core) */}
        <motion.button
          type="button"
          aria-label={label}
          className="glass no-callout select-none touch-none absolute inset-[14px] flex items-center justify-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-lantern/70"
          style={{ boxShadow: glow, scale }}
          whileTap={{ scale: 0.96 }}
          onPointerDown={(e) => {
            (e.target as Element).setPointerCapture?.(e.pointerId);
            start();
          }}
          onPointerUp={cancel}
          onPointerCancel={cancel}
          onPointerLeave={(e) => {
            if (e.pointerType === 'mouse') cancel();
          }}
          onKeyDown={(e) => {
            if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
              e.preventDefault();
              start();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === ' ' || e.key === 'Enter') cancel();
          }}
          onContextMenu={(e) => e.preventDefault()}
        >
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-[radial-gradient(circle_at_35%_30%,#ffea00_0%,#ffd166_45%,#ffb703_100%)] shadow-[inset_0_-6px_14px_rgba(160,80,0,0.35)]">
            {unlocked ? (
              <motion.span
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 360, damping: 20 }}
                className="text-night-800"
              >
                <Check className="h-9 w-9" strokeWidth={2.6} />
              </motion.span>
            ) : (
              <motion.div
                style={{ color: fingerprintColor }}
                animate={
                  holding
                    ? { opacity: 1, scale: 1 }
                    : { opacity: [0.82, 1, 0.82], scale: [1, 1.04, 1] }
                }
                transition={
                  holding
                    ? { duration: 0.15 }
                    : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
                }
                className="relative flex items-center justify-center"
              >
                <Fingerprint className="h-10 w-10" strokeWidth={1.85} />
              </motion.div>
            )}

            {/* Vertical biometric scan line while holding */}
            {holding && !unlocked && (
              <motion.div
                aria-hidden
                className="pointer-events-none absolute inset-x-3 h-[2px] rounded-full bg-[#fffbeb] shadow-[0_0_12px_3px_rgba(255,251,235,0.85)]"
                initial={{ y: -36, opacity: 0 }}
                animate={{ y: [-36, 36, -36], opacity: [0.4, 1, 0.4] }}
                transition={{ duration: 1.15, repeat: Infinity, ease: 'easeInOut' }}
              />
            )}
          </div>
        </motion.button>

        {/* Sparkle burst on unlock */}
        {unlocked &&
          Array.from({ length: 10 }).map((_, i) => {
            const angle = (i / 10) * Math.PI * 2;
            return (
              <motion.span
                key={i}
                className="absolute left-1/2 top-1/2 text-lantern-bright"
                initial={{ x: '-50%', y: '-50%', opacity: 1, scale: 0.4 }}
                animate={{
                  x: `calc(-50% + ${Math.cos(angle) * 90}px)`,
                  y: `calc(-50% + ${Math.sin(angle) * 90}px)`,
                  opacity: 0,
                  scale: 1.1,
                }}
                transition={{ duration: 0.7, ease: 'easeOut' }}
              >
                <Sparkles className="h-4 w-4" />
              </motion.span>
            );
          })}
      </div>

      <motion.p
        key={statusText}
        initial={{ opacity: 0, y: 4 }}
        animate={{ opacity: 1, y: 0 }}
        className="select-none touch-none text-sm font-medium tracking-[0.2em] text-lavender/80 uppercase"
        aria-live="polite"
      >
        {statusText}
      </motion.p>
    </div>
  );
}

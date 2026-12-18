import { AnimatePresence, motion, type PanInfo } from 'framer-motion';

export type CandleState = 'lit' | 'blowing' | 'blown';

interface BirthdayCakeProps {
  state: CandleState;
  blowDirection?: -1 | 1;
  onBlowOut: (direction?: -1 | 1) => void;
}

/** Horizontal drag distance (px) that counts as a "swipe" across the flame. */
const SWIPE_THRESHOLD = 36;

/** Minimal mocha layered cake with a flickering candle. Tap or swipe the candle to blow it out. */
export default function BirthdayCake({ state, blowDirection = 1, onBlowOut }: BirthdayCakeProps) {
  const isLit = state === 'lit';
  const isBlowing = state === 'blowing';
  const isBlown = state === 'blown';
  const showFlame = isLit || isBlowing;

  const handlePan = (_: PointerEvent, info: PanInfo) => {
    if (isLit && Math.abs(info.offset.x) > SWIPE_THRESHOLD) {
      onBlowOut(info.offset.x < 0 ? -1 : 1);
    }
  };

  return (
    <div className="relative mx-auto w-[15.5rem] select-none">
      {/* Warm radial glow around the flame (only animates in/out; never shifts layout) */}
      <AnimatePresence>
        {showFlame && (
          <motion.div
            key="glow"
            className="pointer-events-none absolute left-1/2 top-[9%] h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.52)_0%,rgba(255,183,3,0.16)_45%,transparent_70%)] blur-md"
            initial={{ opacity: 0, scale: 0.6 }}
            animate={
              isBlowing
                ? {
                    opacity: [0.85, 0.35, 0.65, 0],
                    scale: [1, 0.85, 0.95, 0.45],
                    x: blowDirection * 18,
                  }
                : { opacity: [0.75, 1, 0.8], scale: [1, 1.08, 0.98], x: 0 }
            }
            exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.25 } }}
            transition={
              isBlowing
                ? { duration: 0.42, ease: 'easeOut' }
                : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
            }
          />
        )}
      </AnimatePresence>

      {/* Flickering golden flame anchored directly above the wick tip (y=36 / 240 = 15%) */}
      <AnimatePresence>
        {showFlame && (
          <motion.div
            key="flame"
            className="pointer-events-none absolute left-1/2 top-[15%] -ml-[11px] -mt-[37px] h-[38px] w-[22px] origin-bottom"
            initial={{ opacity: 0, scaleY: 0.2, rotate: 0, skewX: 0 }}
            animate={
              isBlowing
                ? {
                    opacity: [1, 0.95, 0.6, 0.85, 0.15],
                    rotate: [0, blowDirection * 28, blowDirection * 18, blowDirection * 38, blowDirection * 44],
                    skewX: [0, blowDirection * -14, blowDirection * -8, blowDirection * -20],
                    scaleY: [1, 0.72, 0.92, 0.52, 0.22],
                    scaleX: [1, 1.18, 0.88, 1.1, 0.65],
                  }
                : {
                    opacity: 1,
                    rotate: [0, -3, 2, -1.5, 0],
                    skewX: 0,
                    scaleY: [1, 1.12, 0.94, 1.06, 1],
                    scaleX: [1, 0.92, 1.05, 0.96, 1],
                  }
            }
            exit={{ opacity: 0, scaleY: 0.1, scaleX: 0.5, transition: { duration: 0.2, ease: 'easeIn' } }}
            transition={
              isBlowing
                ? { duration: 0.42, ease: 'easeOut' }
                : { duration: 1.6, repeat: Infinity, ease: 'easeInOut' }
            }
          >
            <div className="absolute inset-0 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-[radial-gradient(ellipse_at_50%_75%,#fffbe0_0%,#ffea00_35%,#ffd166_65%,rgba(255,183,3,0.2)_100%)] shadow-[0_0_24px_8px_rgba(255,209,102,0.55)]" />
            <div className="absolute bottom-[3px] left-1/2 h-[13px] w-[7px] -translate-x-1/2 rounded-full bg-[#c4b5fd]/70 blur-[1px]" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Directional air puff + sideways wisp during the brief blowing sub-state */}
      <AnimatePresence>
        {isBlowing &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={`puff-${i}`}
              className="pointer-events-none absolute left-1/2 top-[13%] -ml-1.5 h-2.5 w-4 rounded-full bg-cream/45 blur-[3px]"
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
              animate={{
                opacity: [0, 0.75, 0],
                x: blowDirection * (36 + i * 18),
                y: -6 - i * 8,
                scale: [0.5, 1.3 + i * 0.25, 1.9],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.42, delay: i * 0.05, ease: 'easeOut' }}
            />
          ))}
      </AnimatePresence>

      {/* Rising smoke wisps originating directly from the wick tip */}
      <AnimatePresence>
        {isBlown &&
          [0, 1, 2].map((i) => (
            <motion.span
              key={`smoke-${i}`}
              className="pointer-events-none absolute left-1/2 top-[15%] -ml-1.5 -mt-2 h-3 w-3 rounded-full bg-lavender/40 blur-[3px]"
              initial={{ opacity: 0, y: 0, x: 0, scale: 0.6 }}
              animate={{
                opacity: [0, 0.7, 0],
                y: -64,
                x: [0, blowDirection * (6 + i * 3), blowDirection * (i % 2 ? 12 : 4)],
                scale: [0.6, 1.6, 2.4],
              }}
              exit={{ opacity: 0 }}
              transition={{ duration: 2.4, delay: i * 0.3, ease: 'easeOut' }}
            />
          ))}
      </AnimatePresence>

      {/* Unified SVG: candle + wick + mocha cake share one coordinate system */}
      <svg
        viewBox="0 0 248 240"
        className="block w-full drop-shadow-[0_18px_30px_rgba(18,7,33,0.75)]"
        aria-hidden
      >
        <defs>
          <linearGradient id="mochaTopSponge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#4a2c2a" />
            <stop offset="100%" stopColor="#361f1d" />
          </linearGradient>
          <linearGradient id="mochaBottomSponge" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#432624" />
            <stop offset="100%" stopColor="#2c1816" />
          </linearGradient>
          <linearGradient id="mochaFrostingLight" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#b07d62" />
            <stop offset="100%" stopColor="#8d5b4c" />
          </linearGradient>
          <linearGradient id="mochaFrostingRich" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#9c6a58" />
            <stop offset="100%" stopColor="#77493d" />
          </linearGradient>
          <linearGradient id="goldAccent" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffb703" />
            <stop offset="50%" stopColor="#ffea00" />
            <stop offset="100%" stopColor="#ffb703" />
          </linearGradient>
          <pattern id="candleStripes" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <rect width="10" height="10" fill="#f5e6d3" />
            <rect width="4" height="10" fill="#ffd166" />
          </pattern>
        </defs>

        {/* Wick & striped candle (always mounted and anchored to top tier) */}
        <rect x="123" y="36" width="2" height="10" rx="1" fill="#1a0b2e" />
        <rect x="117" y="45" width="14" height="47" rx="3" fill="url(#candleStripes)" />
        <ellipse cx="124" cy="91" rx="11" ry="2.5" fill="#ffd166" opacity="0.45" />

        {/* Plate with subtle golden glow */}
        <ellipse
          cx="124"
          cy="226"
          rx="118"
          ry="12"
          fill="#24142c"
          stroke="rgba(255,209,102,0.55)"
          strokeWidth="1.5"
        />
        <ellipse cx="124" cy="224" rx="98" ry="6" fill="none" stroke="rgba(255,234,0,0.18)" strokeWidth="1" />

        {/* Bottom tier (espresso sponge + creamy mocha frosting) */}
        <rect x="22" y="148" width="204" height="74" rx="14" fill="url(#mochaBottomSponge)" />
        <path
          d="M22 162 q0 -14 14 -14 h176 q14 0 14 14 v6 q-12 10 -24 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 z"
          fill="url(#mochaFrostingRich)"
        />
        <rect x="22" y="198" width="204" height="4" fill="url(#goldAccent)" opacity="0.88" />
        {[50, 87, 124, 161, 198].map((x) => (
          <circle key={x} cx={x} cy="184" r="2.6" fill="#ffd166" opacity="0.9" />
        ))}

        {/* Top tier (cocoa sponge + lighter mocha frosting) */}
        <rect x="58" y="90" width="132" height="62" rx="12" fill="url(#mochaTopSponge)" />
        <path
          d="M58 102 q0 -12 12 -12 h108 q12 0 12 12 v4 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 z"
          fill="url(#mochaFrostingLight)"
        />
        <rect x="58" y="132" width="132" height="3" fill="url(#goldAccent)" opacity="0.9" />
        {[78, 101, 124, 147, 170].map((x, i) => (
          <circle key={x} cx={x} cy="120" r={i % 2 ? 1.8 : 2.4} fill="#ffea00" opacity="0.85" />
        ))}
      </svg>

      {/* Generous thumb-sized hit area for tap / horizontal swipe */}
      <motion.button
        type="button"
        aria-label={isLit ? 'Blow out the candle' : 'Candle is blown out'}
        disabled={!isLit}
        onTap={() => isLit && onBlowOut(1)}
        onPan={handlePan}
        className="no-callout absolute left-1/2 top-0 h-[42%] w-40 -translate-x-1/2 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-lantern/60 disabled:cursor-default"
      />
    </div>
  );
}

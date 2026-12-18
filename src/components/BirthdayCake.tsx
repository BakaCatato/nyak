import { AnimatePresence, motion, type PanInfo } from 'framer-motion';

interface BirthdayCakeProps {
  lit: boolean;
  onBlowOut: () => void;
}

/** Horizontal drag distance (px) that counts as a "swipe" across the flame. */
const SWIPE_THRESHOLD = 36;

/** Minimal layered cake with a flickering candle. Tap or swipe the candle to blow it out. */
export default function BirthdayCake({ lit, onBlowOut }: BirthdayCakeProps) {
  const handlePan = (_: PointerEvent, info: PanInfo) => {
    if (lit && Math.abs(info.offset.x) > SWIPE_THRESHOLD) onBlowOut();
  };

  return (
    <div className="relative mx-auto w-[15.5rem]">
      {/* Candle + flame area (also the generous touch target) */}
      <div className="relative mx-auto h-36 w-full">
        {/* Warm radial glow */}
        <AnimatePresence>
          {lit && (
            <motion.div
              key="glow"
              className="pointer-events-none absolute left-1/2 top-2 h-40 w-40 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.55)_0%,rgba(255,183,3,0.18)_45%,transparent_70%)] blur-md"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: [0.75, 1, 0.8], scale: [1, 1.08, 0.98] }}
              exit={{ opacity: 0, scale: 0.4, transition: { duration: 0.6 } }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
            />
          )}
        </AnimatePresence>

        {/* Flame */}
        <AnimatePresence>
          {lit && (
            <motion.div
              key="flame"
              className="pointer-events-none absolute left-1/2 top-[3.1rem] -ml-[11px] h-[38px] w-[22px] origin-bottom"
              initial={{ opacity: 0, scaleY: 0.2 }}
              animate={{
                opacity: 1,
                scaleY: [1, 1.12, 0.94, 1.06, 1],
                scaleX: [1, 0.92, 1.05, 0.96, 1],
                rotate: [0, -3, 2, -1.5, 0],
              }}
              exit={{ opacity: 0, scaleY: 0.1, scaleX: 0.6, transition: { duration: 0.35, ease: 'easeIn' } }}
              transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="absolute inset-0 rounded-[50%_50%_50%_50%/65%_65%_35%_35%] bg-[radial-gradient(ellipse_at_50%_75%,#fffbe0_0%,#ffea00_35%,#ffd166_65%,rgba(255,183,3,0.2)_100%)] shadow-[0_0_24px_8px_rgba(255,209,102,0.55)]" />
              <div className="absolute bottom-[3px] left-1/2 h-[13px] w-[7px] -translate-x-1/2 rounded-full bg-[#c4b5fd]/70 blur-[1px]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Smoke wisps */}
        <AnimatePresence>
          {!lit &&
            [0, 1, 2].map((i) => (
              <motion.span
                key={`smoke-${i}`}
                className="pointer-events-none absolute left-1/2 top-[4.6rem] h-3 w-3 -ml-1.5 rounded-full bg-lavender/40 blur-[3px]"
                initial={{ opacity: 0, y: 0, x: 0, scale: 0.6 }}
                animate={{
                  opacity: [0, 0.7, 0],
                  y: -70,
                  x: [0, i % 2 ? 8 : -8, i % 2 ? -4 : 6],
                  scale: [0.6, 1.6, 2.4],
                }}
                exit={{ opacity: 0 }}
                transition={{ duration: 2.4, delay: i * 0.35, ease: 'easeOut' }}
              />
            ))}
        </AnimatePresence>

        {/* Wick */}
        <div className="absolute left-1/2 top-[5.05rem] h-2 w-[2px] -translate-x-1/2 rounded-full bg-night-900/80" />
        {/* Candle */}
        <div className="absolute bottom-0 left-1/2 h-[2.9rem] w-3.5 -translate-x-1/2 overflow-hidden rounded-t-sm bg-[repeating-linear-gradient(135deg,#f8f4ff_0_6px,#ffd166_6px_10px)] shadow-[0_0_12px_rgba(255,209,102,0.35)]" />

        {/* Invisible, thumb-sized hit area for tap / swipe */}
        <motion.button
          type="button"
          aria-label={lit ? 'Blow out the candle' : 'Candle is blown out'}
          disabled={!lit}
          onTap={() => lit && onBlowOut()}
          onPan={handlePan}
          className="no-callout absolute left-1/2 top-0 h-full w-40 -translate-x-1/2 cursor-pointer rounded-full outline-none focus-visible:ring-2 focus-visible:ring-lantern/60 disabled:cursor-default"
        />
      </div>

      {/* Cake */}
      <svg viewBox="0 0 248 170" className="block w-full drop-shadow-[0_18px_30px_rgba(18,7,33,0.7)]" aria-hidden>
        <defs>
          <linearGradient id="tierTop" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f8f4ff" />
            <stop offset="100%" stopColor="#e2d9f3" />
          </linearGradient>
          <linearGradient id="tierBottom" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#d8c8f5" />
            <stop offset="100%" stopColor="#b9a3e6" />
          </linearGradient>
          <linearGradient id="gold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#ffb703" />
            <stop offset="50%" stopColor="#ffea00" />
            <stop offset="100%" stopColor="#ffb703" />
          </linearGradient>
        </defs>

        {/* Plate */}
        <ellipse cx="124" cy="156" rx="118" ry="12" fill="#2d1b4e" stroke="rgba(255,209,102,0.45)" strokeWidth="1.5" />

        {/* Bottom tier */}
        <rect x="22" y="78" width="204" height="74" rx="14" fill="url(#tierBottom)" />
        <path
          d="M22 92 q0 -14 14 -14 h176 q14 0 14 14 v6 q-12 10 -24 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 q-12 10 -25 0 z"
          fill="#f8f4ff"
          opacity="0.92"
        />
        <rect x="22" y="128" width="204" height="4" fill="url(#gold)" opacity="0.85" />
        {[50, 87, 124, 161, 198].map((x) => (
          <circle key={x} cx={x} cy="114" r="2.6" fill="#ffd166" opacity="0.9" />
        ))}

        {/* Top tier */}
        <rect x="58" y="20" width="132" height="62" rx="12" fill="url(#tierTop)" />
        <path
          d="M58 32 q0 -12 12 -12 h108 q12 0 12 12 v4 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 q-11 9 -22 0 z"
          fill="#c4b5fd"
          opacity="0.75"
        />
        <rect x="58" y="62" width="132" height="3" fill="url(#gold)" opacity="0.85" />
        {[78, 101, 124, 147, 170].map((x, i) => (
          <circle key={x} cx={x} cy="50" r={i % 2 ? 1.8 : 2.4} fill="#ffd166" opacity="0.85" />
        ))}
      </svg>
    </div>
  );
}

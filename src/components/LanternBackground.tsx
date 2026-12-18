import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/** Small deterministic PRNG so the sky is stable between renders. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface LanternBackgroundProps {
  lanternCount?: number;
  fireflyCount?: number;
  starCount?: number;
  seed?: number;
}

export default function LanternBackground({
  lanternCount = 9,
  fireflyCount = 14,
  starCount = 36,
  seed = 1225,
}: LanternBackgroundProps) {
  const reduceMotion = useReducedMotion();

  const { lanterns, fireflies, stars } = useMemo(() => {
    const rand = mulberry32(seed);
    const lanterns = Array.from({ length: lanternCount }, (_, i) => {
      const depth = rand(); // 0 = far, 1 = near
      return {
        id: i,
        left: 4 + rand() * 88, // %
        size: 10 + depth * 16, // px width
        duration: 26 - depth * 10 + rand() * 6, // nearer = faster
        delay: -rand() * 30, // negative delay => already mid-flight on mount
        sway: 8 + rand() * 18,
        opacity: 0.45 + depth * 0.5,
        blur: depth < 0.3 ? 1.2 : 0,
      };
    });
    const fireflies = Array.from({ length: fireflyCount }, (_, i) => ({
      id: i,
      left: rand() * 100,
      top: 35 + rand() * 60,
      size: 2 + rand() * 2.5,
      duration: 4 + rand() * 5,
      delay: rand() * 5,
      dx: (rand() - 0.5) * 40,
      dy: (rand() - 0.5) * 40,
    }));
    const stars = Array.from({ length: starCount }, (_, i) => ({
      id: i,
      left: rand() * 100,
      top: rand() * 65,
      size: 1 + rand() * 1.6,
      duration: 2.5 + rand() * 4,
      delay: rand() * 4,
    }));
    return { lanterns, fireflies, stars };
  }, [lanternCount, fireflyCount, starCount, seed]);

  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {/* Soft moon-glow haze */}
      <div className="absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,209,102,0.18),transparent_65%)]" />
      <div className="absolute bottom-0 left-0 right-0 h-1/3 bg-[radial-gradient(80%_100%_at_50%_100%,rgba(255,183,3,0.10),transparent_70%)]" />

      {/* Twinkling stars */}
      {stars.map((s) => (
        <motion.span
          key={`s-${s.id}`}
          className="absolute rounded-full bg-cream will-change-[opacity]"
          style={{ left: `${s.left}%`, top: `${s.top}%`, width: s.size, height: s.size }}
          initial={{ opacity: 0.2 }}
          animate={reduceMotion ? { opacity: 0.6 } : { opacity: [0.15, 0.9, 0.15] }}
          transition={{ duration: s.duration, delay: s.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* Rising lanterns */}
      {lanterns.map((l) => (
        <motion.div
          key={`l-${l.id}`}
          className="absolute will-change-transform"
          style={{ left: `${l.left}%`, bottom: '-12%', filter: l.blur ? `blur(${l.blur}px)` : undefined }}
          initial={{ y: '0vh', opacity: 0 }}
          animate={
            reduceMotion
              ? { y: '-55vh', opacity: l.opacity }
              : {
                  y: ['0vh', '-128vh'],
                  x: [0, l.sway, -l.sway * 0.6, l.sway * 0.4, 0],
                  opacity: [0, l.opacity, l.opacity, l.opacity * 0.8, 0],
                }
          }
          transition={
            reduceMotion
              ? { duration: 0 }
              : {
                  y: { duration: l.duration, delay: l.delay, repeat: Infinity, ease: 'linear' },
                  x: { duration: l.duration / 2, delay: l.delay, repeat: Infinity, ease: 'easeInOut' },
                  opacity: { duration: l.duration, delay: l.delay, repeat: Infinity, ease: 'linear' },
                }
          }
        >
          <Lantern width={l.size} />
        </motion.div>
      ))}

      {/* Drifting fireflies */}
      {fireflies.map((f) => (
        <motion.span
          key={`f-${f.id}`}
          className="absolute rounded-full bg-lantern-bright will-change-transform"
          style={{
            left: `${f.left}%`,
            top: `${f.top}%`,
            width: f.size,
            height: f.size,
            boxShadow: '0 0 6px 2px rgba(255,234,0,0.55)',
          }}
          initial={{ opacity: 0 }}
          animate={
            reduceMotion
              ? { opacity: 0.5 }
              : { opacity: [0, 1, 0.3, 1, 0], x: [0, f.dx, 0], y: [0, f.dy, 0] }
          }
          transition={{ duration: f.duration, delay: f.delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

/** A single paper lantern — static styling, only its wrapper is animated. */
function Lantern({ width }: { width: number }) {
  const height = width * 1.3;
  return (
    <div className="relative" style={{ width, height }}>
      {/* outer glow */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          width: width * 3.2,
          height: width * 3.2,
          background: 'radial-gradient(circle, rgba(255,183,3,0.35) 0%, rgba(255,183,3,0) 65%)',
        }}
      />
      {/* body */}
      <div
        className="absolute inset-0"
        style={{
          borderRadius: `${width * 0.35}px ${width * 0.35}px ${width * 0.22}px ${width * 0.22}px`,
          background: 'linear-gradient(180deg, #ffd166 0%, #ffea00 45%, #ffb703 100%)',
          boxShadow: '0 0 10px rgba(255,209,102,0.8), inset 0 -3px 6px rgba(204,102,0,0.45)',
        }}
      />
      {/* flame core */}
      <div
        className="absolute bottom-[12%] left-1/2 -translate-x-1/2 rounded-full bg-white/90"
        style={{ width: width * 0.28, height: width * 0.28, filter: 'blur(1.5px)' }}
      />
    </div>
  );
}

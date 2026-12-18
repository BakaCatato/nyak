import { useCallback, useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Coffee, Sparkles, Ticket } from 'lucide-react';
import type { GiftVoucher } from '../data/gift';

interface ScratchCardProps {
  voucher: GiftVoucher;
  revealed: boolean;
  onReveal: () => void;
}

/** Reveal automatically once ~52% of the foil has been scratched away. */
const REVEAL_THRESHOLD = 0.52;
const BRUSH_RADIUS = 23;

export default function ScratchCard({ voucher, revealed, onReveal }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const lastCheckRef = useRef(0);
  const paintedRef = useRef(false);

  const paintFoil = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || paintedRef.current) return;

    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);

    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalCompositeOperation = 'source-over';

    const w = rect.width;
    const h = rect.height;

    // Shimmering gold & soft lavender metallic foil gradient
    const baseGrad = ctx.createLinearGradient(0, 0, w, h);
    baseGrad.addColorStop(0, '#dfc7f7');
    baseGrad.addColorStop(0.26, '#ffd166');
    baseGrad.addColorStop(0.5, '#fff4b8');
    baseGrad.addColorStop(0.75, '#e8d7fb');
    baseGrad.addColorStop(1, '#f4b942');
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, w, h);

    // Subtle diagonal metallic sheen bands
    const sheen = ctx.createLinearGradient(0, h * 0.15, w, h * 0.85);
    sheen.addColorStop(0, 'rgba(255, 255, 255, 0)');
    sheen.addColorStop(0.45, 'rgba(255, 255, 255, 0.32)');
    sheen.addColorStop(0.55, 'rgba(255, 255, 255, 0.08)');
    sheen.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheen;
    ctx.fillRect(0, 0, w, h);

    // Decorative foil speckles
    const dots = [
      [0.16, 0.22],
      [0.84, 0.2],
      [0.24, 0.78],
      [0.78, 0.76],
      [0.5, 0.18],
      [0.14, 0.54],
      [0.88, 0.52],
    ];
    dots.forEach(([nx, ny], idx) => {
      ctx.beginPath();
      ctx.arc(w * nx, h * ny, idx % 2 === 0 ? 2.2 : 1.5, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
      ctx.fill();
    });

    // Inner dashed foil border
    ctx.save();
    ctx.strokeStyle = 'rgba(26, 11, 46, 0.22)';
    ctx.lineWidth = 1.25;
    ctx.setLineDash([5, 5]);
    ctx.strokeRect(14, 14, w - 28, h - 28);
    ctx.restore();

    // Foil prompt copy
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    ctx.font = '600 15px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = '#1a0b2e';
    ctx.fillText('Scratch with your finger ✨', w / 2, h / 2 - 8);

    ctx.font = '500 11.5px "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif';
    ctx.fillStyle = 'rgba(26, 11, 46, 0.66)';
    ctx.fillText('Rub gently across the golden foil', w / 2, h / 2 + 14);

    paintedRef.current = true;
  }, []);

  useEffect(() => {
    if (revealed) return;
    paintedRef.current = false;
    const raf = requestAnimationFrame(paintFoil);
    return () => cancelAnimationFrame(raf);
  }, [revealed, paintFoil]);

  const checkScratchedPercentage = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || revealed) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx || canvas.width === 0 || canvas.height === 0) return;

    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    let cleared = 0;
    let total = 0;

    // Sample alpha channel every 16th pixel for fast mobile performance
    for (let i = 3; i < data.length; i += 64) {
      total++;
      if (data[i] < 128) cleared++;
    }

    if (total > 0 && cleared / total >= REVEAL_THRESHOLD) {
      isDrawingRef.current = false;
      onReveal();
    }
  }, [revealed, onReveal]);

  const scratchAt = useCallback((clientX: number, clientY: number, connectFromLast: boolean) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = BRUSH_RADIUS * 2;

    if (connectFromLast && lastPointRef.current) {
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, BRUSH_RADIUS, 0, Math.PI * 2);
    ctx.fill();

    lastPointRef.current = { x, y };
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    isDrawingRef.current = true;
    scratchAt(e.clientX, e.clientY, false);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || revealed) return;
    scratchAt(e.clientX, e.clientY, true);

    const now = performance.now();
    if (now - lastCheckRef.current > 110) {
      lastCheckRef.current = now;
      checkScratchedPercentage();
    }
  };

  const handlePointerEnd = () => {
    if (!isDrawingRef.current) return;
    isDrawingRef.current = false;
    lastPointRef.current = null;
    checkScratchedPercentage();
  };

  return (
    <div className="relative mx-auto w-full max-w-[19.5rem] select-none">
      {/* Ambient golden glow behind the voucher */}
      <motion.div
        aria-hidden
        animate={
          revealed
            ? { opacity: [0.45, 0.8, 0.55], scale: [1, 1.04, 1] }
            : { opacity: 0.25, scale: 0.98 }
        }
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -inset-3 rounded-[2rem] bg-[radial-gradient(circle,rgba(255,209,102,0.35)_0%,transparent_72%)] blur-xl"
      />

      {/* Frosted-glass & golden-bordered surprise voucher card */}
      <div className="relative overflow-hidden rounded-3xl border border-lantern/45 bg-[linear-gradient(155deg,rgba(48,28,84,0.92)_0%,rgba(22,10,39,0.96)_100%)] px-6 py-6 text-center shadow-[0_22px_50px_rgba(10,3,20,0.78),inset_0_1px_0_rgba(255,234,0,0.22)]">
        {/* Subtle inner decorative border */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-2.5 rounded-2xl border border-dashed border-lantern/25"
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-lantern/40 bg-lantern/15 text-lantern shadow-[0_0_22px_rgba(255,209,102,0.32)]">
            <Coffee className="h-5 w-5" strokeWidth={1.9} />
          </div>

          <p className="text-[0.63rem] font-semibold tracking-[0.24em] text-lantern/80 uppercase">
            {voucher.eyebrow}
          </p>

          <h2 className="mt-2 font-display text-[1.45rem] leading-snug text-cream">
            {voucher.title}
          </h2>

          <p className="mt-1 font-display text-sm italic text-lantern text-glow">
            {voucher.subtitle}
          </p>

          <p className="mt-3 text-xs leading-relaxed text-lavender/80">{voucher.note}</p>

          {/* Redeemable voucher code pill */}
          <div className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-lantern/45 bg-lantern/12 px-4 py-1.5 text-[0.68rem] font-semibold tracking-[0.18em] text-lantern uppercase shadow-[0_0_16px_rgba(255,209,102,0.2)]">
            <Ticket className="h-3.5 w-3.5" />
            {voucher.code}
            <Sparkles className="h-3 w-3 opacity-80" />
          </div>
        </div>

        {/* HTML5 Canvas Scratch Foil Overlay */}
        <AnimatePresence>
          {!revealed && (
            <motion.canvas
              key="scratch-foil"
              ref={canvasRef}
              initial={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 1.03, filter: 'blur(4px)' }}
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerEnd}
              onPointerCancel={handlePointerEnd}
              aria-label="Scratch card foil — drag across to reveal your birthday surprise"
              className="no-callout touch-none select-none absolute inset-0 z-20 h-full w-full cursor-grab rounded-3xl active:cursor-grabbing"
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

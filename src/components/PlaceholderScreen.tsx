import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';

interface PlaceholderScreenProps {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  description: string;
}

/** Shared layout for screens that are not built yet. */
export default function PlaceholderScreen({ icon: Icon, eyebrow, title, description }: PlaceholderScreenProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.15, type: 'spring', stiffness: 200, damping: 18 }}
        className="glass mb-8 flex h-24 w-24 items-center justify-center rounded-3xl shadow-[0_0_40px_rgba(255,209,102,0.25)]"
      >
        <Icon className="h-11 w-11 text-lantern" strokeWidth={1.6} />
      </motion.div>

      <p className="mb-3 text-xs font-semibold tracking-[0.3em] text-lantern/80 uppercase">{eyebrow}</p>
      <h2 className="font-display text-glow mb-4 text-4xl leading-tight text-cream">{title}</h2>
      <p className="max-w-xs text-[15px] leading-relaxed text-lavender/75">{description}</p>

      <div className="glass mt-10 rounded-full px-4 py-2 text-xs tracking-wide text-lavender/60">
        ✨ Coming soon
      </div>
    </div>
  );
}

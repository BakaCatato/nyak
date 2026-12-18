import { motion, type Variants } from 'framer-motion';
import { Moon, Star } from 'lucide-react';
import HoldToUnlock from '../components/HoldToUnlock';
import { RECIPIENT_NAME } from '../config';

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.18, delayChildren: 0.2 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } },
};

export default function GateScreen({ onUnlock }: { onUnlock: () => void }) {
  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      className="flex flex-1 flex-col items-center justify-between px-8 pt-20 pb-14 text-center"
    >
      <div className="flex flex-col items-center">
        {/* Glowing moon */}
        <motion.div variants={item} className="relative mb-10">
          <motion.div
            className="absolute inset-0 rounded-full bg-lantern/40 blur-2xl"
            animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0.9, 0.6] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <div className="relative flex h-24 w-24 items-center justify-center rounded-full bg-[radial-gradient(circle_at_35%_30%,#fff6c7,#ffd166_55%,#ffb703)] shadow-[0_0_50px_rgba(255,209,102,0.7)]">
            <Moon className="h-11 w-11 text-night-800" fill="currentColor" strokeWidth={1.2} />
          </div>
          <motion.span
            className="absolute -top-2 -right-4 text-lantern-bright"
            animate={{ opacity: [0.3, 1, 0.3], rotate: [0, 20, 0] }}
            transition={{ duration: 2.6, repeat: Infinity }}
          >
            <Star className="h-5 w-5" fill="currentColor" />
          </motion.span>
          <motion.span
            className="absolute bottom-0 -left-5 text-lantern"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 3.2, repeat: Infinity }}
          >
            <Star className="h-3 w-3" fill="currentColor" />
          </motion.span>
        </motion.div>

        <motion.h1 variants={item} className="font-display text-[2.1rem] leading-[1.2] text-cream">
          A little night sky
          <br />
          made just for you,
          <br />
          <span className="text-glow italic text-lantern">{RECIPIENT_NAME}</span>
        </motion.h1>

        <motion.p variants={item} className="mt-6 max-w-[16rem] text-sm leading-relaxed text-lavender/70">
          Best viewed with sound on and brightness up.
        </motion.p>
      </div>

      <motion.div variants={item} className="glass rounded-[2.5rem] px-10 pt-8 pb-6">
        <HoldToUnlock onUnlock={onUnlock} />
      </motion.div>
    </motion.div>
  );
}

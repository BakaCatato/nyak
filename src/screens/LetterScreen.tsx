import { motion } from 'framer-motion';
import EnvelopeLetter from '../components/EnvelopeLetter';
import { LETTER_CONTENT, recipientDisplayName, recipientInitial } from '../data/letter';

const ease = [0.22, 1, 0.36, 1] as const;

export default function LetterScreen({ onNext }: { onNext: () => void }) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between px-6 pt-9 pb-3 text-center">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease }}
      >
        <p className="mb-1.5 text-[0.7rem] tracking-[0.3em] text-lantern/70 uppercase">Chapter three</p>
        <h1 className="font-display text-[1.85rem] leading-tight text-cream">
          A note for <span className="text-glow italic text-lantern">{recipientDisplayName}</span>
        </h1>
      </motion.div>

      <EnvelopeLetter letter={LETTER_CONTENT} sealInitial={recipientInitial} onNext={onNext} />
    </div>
  );
}

import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import type { Screen } from '../config';

interface ScreenNavProps {
  screens: Screen[];
  current: Screen;
  onNavigate: (screen: Screen) => void;
}

const LABELS: Record<Screen, string> = {
  gate: 'Start',
  cake: 'Cake',
  memories: 'Memories',
  letter: 'Letter',
  gift: 'Gift',
};

/** Back / Next arrows with story-style progress dots. */
export default function ScreenNav({ screens, current, onNavigate }: ScreenNavProps) {
  const index = screens.indexOf(current);
  const prev = screens[index - 1];
  const next = screens[index + 1];

  return (
    <nav
      className="glass mx-auto flex w-full max-w-xs items-center justify-between rounded-full px-2 py-2"
      aria-label="Story navigation"
    >
      <NavButton disabled={!prev} onClick={() => prev && onNavigate(prev)} label="Back">
        <ChevronLeft className="h-5 w-5" />
      </NavButton>

      <div className="flex items-center gap-2">
        {screens.map((s) => {
          const active = s === current;
          return (
            <button
              key={s}
              type="button"
              onClick={() => onNavigate(s)}
              aria-label={`Go to ${LABELS[s]}`}
              aria-current={active ? 'step' : undefined}
              className="flex h-6 items-center justify-center px-0.5"
            >
              <motion.span
                className="block h-2 rounded-full"
                initial={false}
                animate={{
                  width: active ? 22 : 8,
                  backgroundColor: active ? '#ffd166' : 'rgba(226,217,243,0.35)',
                  boxShadow: active ? '0 0 10px rgba(255,209,102,0.8)' : '0 0 0px rgba(255,209,102,0)',
                }}
                transition={{ type: 'spring', stiffness: 400, damping: 30 }}
              />
            </button>
          );
        })}
      </div>

      <NavButton disabled={!next} onClick={() => next && onNavigate(next)} label="Next">
        <ChevronRight className="h-5 w-5" />
      </NavButton>
    </nav>
  );
}

function NavButton({
  disabled,
  onClick,
  label,
  children,
}: {
  disabled: boolean;
  onClick: () => void;
  label: string;
  children: ReactNode;
}) {
  return (
    <motion.button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      whileTap={{ scale: 0.88 }}
      className="flex h-9 w-9 items-center justify-center rounded-full text-cream transition-colors hover:bg-white/10 disabled:opacity-25 disabled:hover:bg-transparent"
    >
      {children}
    </motion.button>
  );
}

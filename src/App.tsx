import { useCallback, useState } from 'react';
import { AnimatePresence, motion, type Variants } from 'framer-motion';
import LanternBackground from './components/LanternBackground';
import MusicToggle from './components/MusicToggle';
import PhoneFrame from './components/PhoneFrame';
import ScreenNav from './components/ScreenNav';
import { SCREEN_ORDER, type Screen } from './config';
import GateScreen from './screens/GateScreen';
import CakeScreen from './screens/CakeScreen';
import MemoriesScreen from './screens/MemoriesScreen';
import LetterScreen from './screens/LetterScreen';
import GiftScreen from './screens/GiftScreen';

/** Slide direction: 1 = forward, -1 = back. */
const slide: Variants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 60, scale: 0.98, filter: 'blur(6px)' }),
  center: { opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' },
  exit: (dir: number) => ({ opacity: 0, x: dir * -60, scale: 0.98, filter: 'blur(6px)' }),
};

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('gate');
  const [direction, setDirection] = useState(1);

  const goTo = useCallback(
    (next: Screen) => {
      if (next === currentScreen) return;
      setDirection(SCREEN_ORDER.indexOf(next) > SCREEN_ORDER.indexOf(currentScreen) ? 1 : -1);
      setCurrentScreen(next);
    },
    [currentScreen],
  );

  const renderScreen = () => {
    switch (currentScreen) {
      case 'gate':
        return <GateScreen onUnlock={() => goTo('cake')} />;
      case 'cake':
        return <CakeScreen onNext={() => goTo('memories')} />;
      case 'memories':
        return <MemoriesScreen onNext={() => goTo('letter')} />;
      case 'letter':
        return <LetterScreen onNext={() => goTo('gift')} />;
      case 'gift':
        return <GiftScreen onRestart={() => goTo('gate')} />;
    }
  };

  return (
    <PhoneFrame>
      <LanternBackground />
      <MusicToggle />

      <AnimatePresence mode="wait" custom={direction} initial={false}>
        <motion.section
          key={currentScreen}
          custom={direction}
          variants={slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 flex flex-1 flex-col"
        >
          {renderScreen()}
        </motion.section>
      </AnimatePresence>

      {/* Navigation (hidden on the locked gate) */}
      <AnimatePresence>
        {currentScreen !== 'gate' && (
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="relative z-20 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
          >
            <ScreenNav screens={SCREEN_ORDER} current={currentScreen} onNavigate={goTo} />
          </motion.div>
        )}
      </AnimatePresence>
    </PhoneFrame>
  );
}

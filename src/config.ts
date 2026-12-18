export type Screen = 'gate' | 'cake' | 'memories' | 'letter' | 'gift';

/** Order of screens in the story flow. */
export const SCREEN_ORDER: Screen[] = ['gate', 'cake', 'memories', 'letter', 'gift'];

/** Personalisation — change the name here. */
export const RECIPIENT_NAME = 'PATTY';

/** How long (ms) the unlock button must be held. */
export const HOLD_DURATION_MS = 1500;

import { RECIPIENT_NAME } from '../config';

export interface LetterContent {
  dateLabel: string;
  greeting: string;
  paragraphs: string[];
  signOff: string;
  /** Change this to your name when ready. */
  signature: string;
}

/** Formats "PATTY" -> "Patty" while preserving empty/mixed-case strings nicely. */
export const recipientDisplayName = RECIPIENT_NAME
  ? RECIPIENT_NAME.charAt(0).toUpperCase() + RECIPIENT_NAME.slice(1).toLowerCase()
  : 'You';

export const recipientInitial = recipientDisplayName.charAt(0).toUpperCase() || '✨';

export const LETTER_CONTENT: LetterContent = {
  dateLabel: 'A little birthday note',
  greeting: `Dear ${recipientDisplayName},`,
  paragraphs: [
    'Happy birthday. I wanted to make something small and unhurried for you today — a quiet corner of the night sky just to celebrate you.',
    'Getting to know you lately has honestly been one of my favorite surprises. There is an easy warmth about you that makes simple conversations feel lighter, and a laugh that tends to stay with me long after.',
    'I hope this new year of your life meets you gently. May it bring you peaceful mornings, loud genuine laughs, good coffee, and the kind of days where you feel deeply appreciated just for being yourself.',
    'Thank you for being someone so naturally lovely to be around. Here’s to your year ahead — and hopefully to plenty more little moments worth remembering.',
  ],
  signOff: 'Always rooting for you,',
  signature: 'Someone really glad to know you ✨',
};

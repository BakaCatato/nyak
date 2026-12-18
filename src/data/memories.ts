export type MemoryAccent = 'sparkles' | 'coffee' | 'moon' | 'music' | 'sun';

export interface MemoryItem {
  id: string;
  /** Place photos in `public/memories/` (e.g. `/memories/1.jpg`). Falls back cleanly if missing. */
  image?: string;
  caption: string;
  dateLabel: string;
  /** Subtle Polaroid resting angle in degrees. */
  tilt: number;
  /** Warm night-sky gradient used when no photo file is present yet. */
  fallbackGradient: string;
  accent: MemoryAccent;
}

export const MEMORIES: MemoryItem[] = [
  {
    id: 'easy-talks',
    image: '/memories/1.jpg',
    dateLabel: 'Little moments',
    caption: 'That easy kind of conversation where an hour disappears without even trying.',
    tilt: -2.6,
    fallbackGradient:
      'radial-gradient(circle at 30% 25%, rgba(255, 209, 102, 0.42), transparent 55%), linear-gradient(145deg, #2d1b4e 0%, #1a0b2e 60%, #120721 100%)',
    accent: 'sparkles',
  },
  {
    id: 'coffee-laughs',
    image: '/memories/2.jpg',
    dateLabel: 'Slow afternoons',
    caption: 'Good coffee, better company, and a laugh I caught myself replaying later.',
    tilt: 2.2,
    fallbackGradient:
      'radial-gradient(circle at 72% 28%, rgba(255, 183, 3, 0.38), transparent 55%), linear-gradient(150deg, #3b2138 0%, #241338 58%, #140824 100%)',
    accent: 'coffee',
  },
  {
    id: 'quiet-evenings',
    image: '/memories/3.jpg',
    dateLabel: 'Quiet evenings',
    caption: 'Somehow even ordinary days feel a little lighter whenever you are around.',
    tilt: -1.8,
    fallbackGradient:
      'radial-gradient(circle at 50% 22%, rgba(255, 234, 0, 0.32), transparent 52%), linear-gradient(160deg, #251747 0%, #1a0b2e 55%, #0f061d 100%)',
    accent: 'moon',
  },
  {
    id: 'inside-jokes',
    image: '/memories/4.jpg',
    dateLabel: 'Favorite smiles',
    caption: 'Still undefeated at turning a completely serious moment into a grin.',
    tilt: 2.8,
    fallbackGradient:
      'radial-gradient(circle at 28% 70%, rgba(192, 132, 252, 0.35), transparent 55%), radial-gradient(circle at 75% 22%, rgba(255, 209, 102, 0.35), transparent 50%), linear-gradient(145deg, #2d1b4e 0%, #180a29 100%)',
    accent: 'music',
  },
  {
    id: 'new-chapter',
    image: '/memories/5.jpg',
    dateLabel: 'This year ahead',
    caption: 'Here’s to collecting plenty more snapshots worth keeping together.',
    tilt: -1.4,
    fallbackGradient:
      'radial-gradient(circle at 50% 35%, rgba(255, 209, 102, 0.48), transparent 58%), linear-gradient(150deg, #351e54 0%, #1d0d33 60%, #120721 100%)',
    accent: 'sun',
  },
];

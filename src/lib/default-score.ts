import type { DurationType, HandType, Score, ScoreNote } from '@/types/score';
import { defaultHandpanConfig } from '@/lib/default-handpan';

const TIME_4_4: [number, number] = [4, 4];

/**
 * A seeded, musician-readable example score (Kurtd D Kurd 9).
 * The store seeds from this so the editor is meaningful on first paint.
 */
export const defaultScore: Score = {
  title: 'Ejemplo de partitura (D Kurd 9)',
  handpanConfig: defaultHandpanConfig,
  bpm: 90,
  measures: [
    {
      id: 'm-0',
      timeSignature: TIME_4_4,
      notes: [
        { id: 'n-0', zoneId: 1, hand: 'R', duration: 'q' },
        { id: 'n-1', zoneId: 5, hand: 'L', duration: 'q' },
        { id: 'n-2', zoneId: 3, hand: 'R', duration: '8' },
        { id: 'n-3', zoneId: 6, hand: 'L', duration: '8' },
      ],
    },
    {
      id: 'm-1',
      timeSignature: TIME_4_4,
      notes: [
        { id: 'n-4', zoneId: 0, hand: 'BOTH', duration: 'w', ghost: true },
      ],
    },
  ],
};

/** Internal helper to build a ScoreNote from the active UI selection. */
export const buildNote = (
  zoneId: number,
  hand: HandType,
  duration: DurationType,
  strikeMode: 'normal' | 'ghost' | 'slap'
): ScoreNote => ({
  id: crypto.randomUUID(),
  zoneId,
  hand,
  duration,
  ghost: strikeMode === 'ghost',
  slap: strikeMode === 'slap',
});

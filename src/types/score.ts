import type { HandpanConfig } from '@/types/handpan';

export type HandType = 'R' | 'L' | 'BOTH';

/**
 * Rhythmic values, mapped to VexFlow glyph types:
 * w = whole (redonda), h = half (blanca), q = quarter (negra),
 * 8 = eighth (corchea), 16 = sixteenth (semicorchea), 32 = thirty-second.
 */
export type DurationType = 'w' | 'h' | 'q' | '8' | '16' | '32';

/** Strike quality modifiers carried by a note. */
export type StrikeMode = 'normal' | 'ghost' | 'slap';

export interface ScoreNote {
  id: string;
  /** Zone id on the Handpan (0..N). */
  zoneId: number;
  hand: HandType;
  duration: DurationType;
  /** Ghost tap (percussion "x" / subdued). */
  ghost?: boolean;
  /** Slap accent. */
  slap?: boolean;
}

export interface Measure {
  id: string;
  /**
   * Time signature as a tuple, e.g. [4, 4].
   * Each measure carries its own signature so signatures may vary per measure.
   */
  timeSignature: [number, number];
  notes: ScoreNote[];
}

export interface Score {
  title: string;
  handpanConfig: HandpanConfig;
  bpm: number;
  measures: Measure[];
}

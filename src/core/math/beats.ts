/**
 * Pure mathematical helpers for measure beat accounting.
 *
 * This module has ZERO external dependencies and never touches React or the DOM,
 * keeping it independently testable (Constitution Principle III: domain logic
 * isolation). Beat values are expressed in quarter-note units so any time
 * signature can be compared against note durations uniformly.
 */
import type { DurationType } from '@/types/score';
import type { Measure } from '@/types/score';

/** Quarter-note beat value of each rhythmic duration (all exact in float). */
export const NOTE_BEATS: Readonly<Record<DurationType, number>> = {
  w: 4,
  h: 2,
  q: 1,
  '8': 0.5,
  '16': 0.25,
  '32': 0.125,
};

/** Beat length of a single note in quarter-note units. */
export const beatsFor = (duration: DurationType): number => NOTE_BEATS[duration];

/**
 * Total beat capacity of a measure expressed in quarter-note units.
 * `capacity = numerator * (4 / denominator)`  e.g. 4/4 -> 4, 3/4 -> 3, 6/8 -> 3.
 */
export const measureCapacity = (timeSignature: Readonly<[number, number]>): number => {
  const [numerator, denominator] = timeSignature;
  if (denominator <= 0) return NaN;
  return numerator * (4 / denominator);
};

/** Beats already consumed by a measure's notes (quarter-note units). */
export const notesUsedBeats = (
  notes: ReadonlyArray<{ duration: DurationType }>,
): number => notes.reduce((sum, note) => sum + NOTE_BEATS[note.duration], 0);

/** Beats consumed by a measure's notes (quarter-note units). */
export const measureUsedBeats = (measure: Readonly<Measure>): number =>
  notesUsedBeats(measure.notes);

const EPSILON = 1e-9;
export { EPSILON };

/**
 * Remaining beats in a measure (capacity - used). Returns a negative number
 * when the measure is overfilled.
 */
export const measureRemainingBeats = (measure: Readonly<Measure>): number =>
  measureCapacity(measure.timeSignature) - measureUsedBeats(measure);

/** True when a measure's notes exceed its time-signature capacity. */
export const isOverfilled = (measure: Readonly<Measure>): boolean =>
  measureRemainingBeats(measure) < -EPSILON;

/**
 * Human-readable remaining-beats summary, e.g. "1.00 tiempos restantes (4/4)".
 * Overfilled measures are flagged distinctly.
 */
export const summarizeMeasure = (measure: Readonly<Measure>): string => {
  const remaining = measureRemainingBeats(measure);
  const signature = measure.timeSignature.join('/');
  if (isOverfilled(measure)) {
    return `¡${Math.abs(remaining).toFixed(2)} tiempos sobre el compás (${signature})!`;
  }
  return `${remaining.toFixed(2)} tiempos restantes (${signature})`;
};

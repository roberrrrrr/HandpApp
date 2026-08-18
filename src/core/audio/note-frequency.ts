/**
 * Pure pitch math: maps handpan zone labels (e.g. "D3", "Bb3") to equal-tempered
 * frequencies. No browser APIs, no VexFlow (Constitution III).
 */
import type { HandpanConfig } from '@/types/handpan';

const SEMITONE_OFFSET: Readonly<Record<string, number>> = {
  C: 0,
  D: 2,
  E: 4,
  F: 5,
  G: 7,
  A: 9,
  B: 11,
};

const A4_MIDI = 69;
const A4_FREQUENCY = 440;

/** MIDI note number for a label like "D3", "Bb3" or "C#4"; null if malformed. */
export const midiForLabel = (label: string): number | null => {
  const match = /^([A-G])([b#]?)(-?\d+)$/.exec(label.trim());
  if (!match) return null;
  const letter = match[1] as keyof typeof SEMITONE_OFFSET;
  const accidental = match[2];
  const octave = Number(match[3]);
  const base = SEMITONE_OFFSET[letter] ?? 0;
  const offset = accidental === 'b' ? -1 : accidental === '#' ? 1 : 0;
  return base + offset + 12 * (octave + 1);
};

/** Frequency in Hz for a label; null if malformed. */
export const frequencyForLabel = (label: string): number | null => {
  const midi = midiForLabel(label);
  return midi === null
    ? null
    : A4_FREQUENCY * Math.pow(2, (midi - A4_MIDI) / 12);
};

/** Frequency in Hz for a handpan zone, resolved through the config. */
export const frequencyForZone = (
  zoneId: number,
  config: HandpanConfig
): number | null => {
  const label =
    zoneId === config.centerNote.id
      ? config.centerNote.label
      : config.notes.find((note) => note.id === zoneId)?.label;
  return label === undefined ? null : frequencyForLabel(label);
};

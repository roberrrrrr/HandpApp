import { describe, it, expect } from 'vitest';
import { defaultHandpanConfig } from '@/lib/default-handpan';
import {
  midiForLabel,
  frequencyForLabel,
  frequencyForZone,
} from '@/core/audio/note-frequency';

describe('core/audio/note-frequency', () => {
  it('maps A4 to MIDI 69 and 440 Hz', () => {
    expect(midiForLabel('A4')).toBe(69);
    expect(frequencyForLabel('A4')).toBeCloseTo(440, 5);
  });

  it('parses flats', () => {
    expect(frequencyForLabel('Bb3')).toBeCloseTo(233.08, 2);
    expect(frequencyForLabel('Eb4')).toBeCloseTo(311.13, 2);
  });

  it('parses lower octaves', () => {
    expect(frequencyForLabel('D3')).toBeCloseTo(146.83, 2);
    expect(frequencyForLabel('A2')).toBeCloseTo(110, 2);
  });

  it('parses sharps', () => {
    expect(midiForLabel('C#4')).toBe(61);
    expect(frequencyForLabel('F#5')).toBeCloseTo(739.99, 2);
  });

  it('rejects malformed labels', () => {
    expect(frequencyForLabel('banana')).toBeNull();
    expect(midiForLabel('H3')).toBeNull();
    expect(frequencyForLabel('')).toBeNull();
  });

  it('resolves zones through the handpan config', () => {
    // centerNote D3, zone 8 A4, unknown zone -> null.
    expect(frequencyForZone(0, defaultHandpanConfig)).toBeCloseTo(146.83, 2);
    expect(frequencyForZone(8, defaultHandpanConfig)).toBeCloseTo(440, 2);
    expect(frequencyForZone(1, defaultHandpanConfig)).toBeCloseTo(110, 2);
    expect(frequencyForZone(99, defaultHandpanConfig)).toBeNull();
  });
});

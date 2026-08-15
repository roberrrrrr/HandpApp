import { describe, it, expect } from 'vitest';
import {
  beatsFor,
  measureCapacity,
  notesUsedBeats,
  measureUsedBeats,
  measureRemainingBeats,
  isOverfilled,
  summarizeMeasure,
} from '@/core/math/beats';
import type { DurationType, Measure } from '@/types/score';

const m = (timeSignature: [number, number], durations: DurationType[]): Measure => ({
  id: 'm-x',
  timeSignature,
  notes: durations.map((duration, i) => ({
    id: `n-${i}`,
    zoneId: i,
    hand: 'R',
    duration,
  })),
});

describe('core/math/beats', () => {
  describe('beatsFor', () => {
    it('maps each duration to its quarter-note beat value', () => {
      expect(beatsFor('w')).toBe(4);
      expect(beatsFor('h')).toBe(2);
      expect(beatsFor('q')).toBe(1);
      expect(beatsFor('8')).toBe(0.5);
      expect(beatsFor('16')).toBe(0.25);
      expect(beatsFor('32')).toBe(0.125);
    });
  });

  describe('measureCapacity', () => {
    it('computes quarter-note capacity from a time signature', () => {
      expect(measureCapacity([4, 4])).toBe(4);
      expect(measureCapacity([3, 4])).toBe(3);
      expect(measureCapacity([2, 4])).toBe(2);
      expect(measureCapacity([6, 8])).toBe(3);
      expect(measureCapacity([12, 8])).toBe(6);
    });
  });

  describe('notesUsedBeats / measureUsedBeats', () => {
    it('sums the beat value of the notes (q+q+8+8 = 3)', () => {
      const notes = m([4, 4], ['q', 'q', '8', '8']);
      expect(notesUsedBeats(notes.notes)).toBe(3);
      expect(measureUsedBeats(notes)).toBe(3);
    });

    it('returns 0 for an empty measure', () => {
      expect(notesUsedBeats([])).toBe(0);
    });
  });

  describe('measureRemainingBeats', () => {
    it('gives remaining beats for the seeded 4/4 measure (4 - 3 = 1)', () => {
      expect(measureRemainingBeats(m([4, 4], ['q', 'q', '8', '8']))).toBeCloseTo(1, 5);
    });

    it('is ~0 for a full 4/4 measure (4 quarters)', () => {
      expect(measureRemainingBeats(m([4, 4], ['q', 'q', 'q', 'q']))).toBeCloseTo(0, 5);
    });
  });

  describe('isOverfilled', () => {
    it('is false when exactly full', () => {
      expect(isOverfilled(m([4, 4], ['q', 'q', 'q', 'q']))).toBe(false);
    });

    it('is false with room to spare', () => {
      expect(isOverfilled(m([4, 4], ['q', 'q', '8', '8']))).toBe(false);
    });

    it('is true when notes exceed capacity (5 quarters in 4/4)', () => {
      expect(isOverfilled(m([4, 4], ['q', 'q', 'q', 'q', 'q']))).toBe(true);
    });
  });

  describe('summarizeMeasure', () => {
    it('reports remaining beats for a partial measure', () => {
      expect(summarizeMeasure(m([4, 4], ['q', 'q', '8', '8']))).toContain('tiempos restantes');
    });

    it('flags an overfilled measure', () => {
      expect(summarizeMeasure(m([4, 4], ['q', 'q', 'q', 'q', 'q']))).toMatch(/sobre/);
    });
  });
});

import { describe, it, expect } from 'vitest';
import { Annotation, Stave, StaveNote } from 'vexflow';
import type { Score, ScoreNote } from '@/types/score';
import type { HandpanConfig } from '@/types/handpan';
import { defaultHandpanConfig } from '@/lib/default-handpan';
import { defaultScore } from '@/lib/default-score';
import {
  vexDuration,
  STEM_UP,
  STEM_DOWN,
  stemDirectionFor,
  positionFor,
  zoneLabelFor,
  effectLabelFor,
  buildStaveNote,
  buildStaveNoteList,
  flattenScoreNotes,
  createStave,
  renderScore,
  renderScoreLines,
  renderScorePage,
} from '@/core/vexflow/score-adapter';

const makeNote = (overrides: Partial<ScoreNote> = {}): ScoreNote => ({
  id: 'n-test',
  zoneId: 1,
  hand: 'R',
  duration: 'q',
  ...overrides,
});

describe('core/vexflow/score-adapter', () => {
  const config: HandpanConfig = defaultHandpanConfig;

  describe('vexDuration', () => {
    it.each([
      ['w', 'w'],
      ['h', 'h'],
      ['q', 'q'],
      ['8', '8'],
      ['16', '16'],
      ['32', '32'],
    ] as const)('maps %s -> %s', (input, expected) => {
      expect(vexDuration(input)).toBe(expected);
    });
  });

  describe('stemDirectionFor', () => {
    it('R -> up', () => expect(stemDirectionFor('R')).toBe(STEM_UP));
    it('L -> down', () => expect(stemDirectionFor('L')).toBe(STEM_DOWN));
    it('BOTH defaults up (stem hidden separately)', () =>
      expect(stemDirectionFor('BOTH')).toBe(STEM_UP));
  });

  describe('positionFor', () => {
    it('R is up, not stemless', () =>
      expect(positionFor(makeNote({ hand: 'R' }))).toEqual({
        stemDirection: STEM_UP,
        stemless: false,
      }));
    it('L is down, not stemless', () =>
      expect(positionFor(makeNote({ hand: 'L' }))).toEqual({
        stemDirection: STEM_DOWN,
        stemless: false,
      }));
    it('BOTH is stemless (neutral)', () =>
      expect(positionFor(makeNote({ hand: 'BOTH' }))).toEqual({
        stemDirection: STEM_UP,
        stemless: true,
      }));
  });

  describe('zoneLabelFor', () => {
    it('0 (Ding) -> center note label', () =>
      expect(zoneLabelFor(0, config)).toBe(config.centerNote.label));
    it('1 -> first peripheral label', () =>
      expect(zoneLabelFor(1, config)).toBe(config.notes[0]?.label));
    it('unknown zone -> fallback #id', () =>
      expect(zoneLabelFor(999, config)).toBe('#999'));
  });

  describe('effectLabelFor', () => {
    it('slap -> "slap"', () =>
      expect(effectLabelFor(makeNote({ slap: true }))).toBe('slap'));
    it('ghost -> "ghost"', () =>
      expect(effectLabelFor(makeNote({ ghost: true }))).toBe('ghost'));
    it('plain note -> undefined', () =>
      expect(effectLabelFor(makeNote())).toBeUndefined());
    it('slap takes precedence over ghost', () =>
      expect(effectLabelFor(makeNote({ slap: true, ghost: true }))).toBe(
        'slap'
      ));
  });

  describe('buildStaveNote', () => {
    it('R note -> one pitch annotation above, up stem', () => {
      const note = buildStaveNote(makeNote({ hand: 'R' }), config);
      expect(note).toBeInstanceOf(StaveNote);
      expect(note.getStemDirection()).toBe(STEM_UP);
      expect(note.getModifiersByType(Annotation.CATEGORY).length).toBe(1);
    });
    it('L note -> down stem', () => {
      const note = buildStaveNote(makeNote({ hand: 'L', duration: '8' }), config);
      expect(note.getStemDirection()).toBe(STEM_DOWN);
    });
    it('BOTH note -> neutral (stem hidden, on line)', () => {
      const note = buildStaveNote(
        makeNote({ hand: 'BOTH', duration: 'w', zoneId: 0 }),
        config
      );
      expect(note).toBeInstanceOf(StaveNote);
      expect(note.getStemDirection()).toBe(STEM_UP);
    });
    it('ghost note -> pitch + ghost annotation (2 modifiers)', () => {
      const note = buildStaveNote(
        makeNote({ hand: 'R', ghost: true }),
        config
      );
      expect(note.getModifiersByType(Annotation.CATEGORY).length).toBe(2);
    });
    it('slap note -> pitch + slap annotation (2 modifiers)', () => {
      const note = buildStaveNote(
        makeNote({ hand: 'L', duration: '8', slap: true }),
        config
      );
      expect(note.getModifiersByType(Annotation.CATEGORY).length).toBe(2);
    });
  });

  describe('buildStaveNoteList', () => {
    it('builds one StaveNote per input note, order preserved', () => {
      const notes: ScoreNote[] = [
        makeNote({ zoneId: 1, hand: 'R' }),
        makeNote({ id: 'n-2', zoneId: 5, hand: 'L', duration: '8' }),
        makeNote({ id: 'n-3', zoneId: 0, hand: 'BOTH' }),
      ];
      const result = buildStaveNoteList(notes, config);
      expect(result.length).toBe(3);
      result.forEach((n) => expect(n).toBeInstanceOf(StaveNote));
    });
  });

  describe('flattenScoreNotes', () => {
    it('flattens the seeded example into all 5 notes', () => {
      expect(flattenScoreNotes(defaultScore).length).toBe(5);
    });
  });

  describe('createStave', () => {
    it('creates a single-line (numLines=1) Stave', () => {
      const stave = createStave({ width: 400 });
      expect(stave).toBeInstanceOf(Stave);
      expect(stave.getNumLines()).toBe(1);
    });
  });

  describe('renderScore', () => {
    it('clears prior markup and renders an SVG stave with content', () => {
      const container = document.createElement('div');
      container.innerHTML = '<span>stale</span>';
      renderScore(
        flattenScoreNotes(defaultScore),
        container,
        config,
        { width: 600, height: 120 }
      );
      expect(container.querySelector('span')).toBeNull();
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.hasChildNodes()).toBe(true);
    });
  });

  describe('renderScoreLines', () => {
    it('renders a single line for the seeded default score', () => {
      const container = document.createElement('div');
      container.innerHTML = '<span>stale</span>';
      renderScoreLines(defaultScore, container, { width: 600 });
      expect(container.querySelector('span')).toBeNull();
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      // 1 line -> height = 1 * 130 + 10 = 140.
      expect(svg?.getAttribute('height')).toBe('140');
    });

    it('stacks a second stave line when measures exceed the line capacity', () => {
      const measures: Score['measures'] = Array.from({ length: 5 }, (_, i) => ({
        id: `m-${i}`,
        timeSignature: [4, 4] as [number, number],
        notes: [],
      }));
      const score: Score = { ...defaultScore, measures };
      const container = document.createElement('div');
      renderScoreLines(score, container, { width: 600 });
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      // 2 lines -> height = 2 * 130 + 10 = 270.
      expect(svg?.getAttribute('height')).toBe('270');
    });
  });

  describe('renderScorePage', () => {
    it('clears stale markup before rendering a page', () => {
      const container = document.createElement('div');
      container.innerHTML = '<span>stale</span>';
      renderScorePage(defaultScore, container, 0, { width: 600 });
      expect(container.querySelector('span')).toBeNull();
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.hasChildNodes()).toBe(true);
    });

    it('renders a fixed-height sheet with all 12 staves even when mostly empty', () => {
      // defaultScore spans a single line, but the sheet must always show all
      // 12 staves so the blank rows are visible from the start.
      const container = document.createElement('div');
      renderScorePage(defaultScore, container, 0, { width: 600 });
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      // 12 staves -> fixed height = 12 * 130 + 10 = 1570 regardless of content.
      expect(svg?.getAttribute('height')).toBe('1570');
    });

    it('renders a fully blank sheet for an empty score', () => {
      const emptyScore: Score = { ...defaultScore, measures: [] };
      const container = document.createElement('div');
      renderScorePage(emptyScore, container, 0, { width: 600 });
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('height')).toBe('1570');
    });

    it('renders any requested page of a multi-page score at fixed height', () => {
      const measures: Score['measures'] = Array.from({ length: 17 }, (_, i) => ({
        id: `m-${i}`,
        timeSignature: [4, 4] as [number, number],
        notes: [],
      }));
      const score: Score = { ...defaultScore, measures };
      const page1 = document.createElement('div');
      renderScorePage(score, page1, 0, { width: 600 });
      const page2 = document.createElement('div');
      renderScorePage(score, page2, 1, { width: 600 });
      expect(page1.querySelector('svg')?.getAttribute('height')).toBe('1570');
      expect(page2.querySelector('svg')?.getAttribute('height')).toBe('1570');
    });

    it('renders an out-of-range page index as a blank sheet', () => {
      const container = document.createElement('div');
      renderScorePage(defaultScore, container, 42, { width: 600 });
      const svg = container.querySelector('svg');
      expect(svg).not.toBeNull();
      expect(svg?.getAttribute('height')).toBe('1570');
    });
  });
});

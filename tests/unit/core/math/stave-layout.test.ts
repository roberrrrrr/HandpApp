import { describe, it, expect } from 'vitest';
import type { Measure } from '@/types/score';
import {
  groupMeasuresIntoLines,
  groupMeasuresIntoPages,
  layoutMeasureCells,
  LINES_PER_PAGE,
  LINE_CAPACITY_BEATS,
} from '@/core/math/stave-layout';

const measure = (id: string, timeSignature: [number, number]): Measure => ({
  id,
  timeSignature,
  notes: [],
});

describe('core/math/stave-layout', () => {
  it('exports a default line capacity of 16 quarter beats', () => {
    expect(LINE_CAPACITY_BEATS).toBe(16);
  });

  it('returns no lines for an empty score', () => {
    expect(groupMeasuresIntoLines([])).toEqual([]);
  });

  it('keeps four 4/4 measures on one line and wraps the fifth', () => {
    const measures = Array.from({ length: 5 }, (_, i) =>
      measure(`m-${i}`, [4, 4])
    );
    const lines = groupMeasuresIntoLines(measures);
    expect(lines.length).toBe(2);
    expect(lines[0]!.length).toBe(4);
    expect(lines[1]!.length).toBe(1);
  });

  it('wraps according to a custom capacity', () => {
    const measures = Array.from({ length: 4 }, (_, i) =>
      measure(`m-${i}`, [4, 4])
    );
    const lines = groupMeasuresIntoLines(measures, 8);
    expect(lines.length).toBe(2);
    expect(lines[0]!.length).toBe(2);
    expect(lines[1]!.length).toBe(2);
  });

  it('respects per-measure time signatures (six 3/4 measures -> 5 + 1)', () => {
    const measures = Array.from({ length: 6 }, (_, i) =>
      measure(`m-${i}`, [3, 4])
    );
    const lines = groupMeasuresIntoLines(measures);
    expect(lines.length).toBe(2);
    expect(lines[0]!.length).toBe(5);
    expect(lines[1]!.length).toBe(1);
  });

  it('groups mixed signatures until the capacity is reached', () => {
    const measures = [
      measure('a', [4, 4]),
      measure('b', [3, 4]),
      measure('c', [2, 4]),
    ];
    expect(groupMeasuresIntoLines(measures)).toEqual([measures]);
  });

  it('puts an oversized single measure on its own line', () => {
    const big = measure('big', [12, 8]); // 6 quarter beats
    const lines = groupMeasuresIntoLines([big], 4);
    expect(lines.length).toBe(1);
    expect(lines[0]![0]!.id).toBe('big');
  });
});

describe('groupMeasuresIntoPages', () => {
  it('exports a default of 12 lines per page', () => {
    expect(LINES_PER_PAGE).toBe(12);
  });

  it('returns no pages for an empty score', () => {
    expect(groupMeasuresIntoPages([])).toEqual([]);
  });

  it('keeps a full sheet (12 lines of 4/4) on one page', () => {
    const measures = Array.from({ length: 48 }, (_, i) =>
      measure(`m-${i}`, [4, 4])
    );
    const pages = groupMeasuresIntoPages(measures);
    expect(pages.length).toBe(1);
    expect(pages[0]!.length).toBe(12);
    expect(pages[0]![0]!.length).toBe(4);
  });

  it('wraps the thirteenth line onto a second page', () => {
    const measures = Array.from({ length: 49 }, (_, i) =>
      measure(`m-${i}`, [4, 4])
    );
    const pages = groupMeasuresIntoPages(measures);
    expect(pages.length).toBe(2);
    expect(pages[0]!.length).toBe(12);
    expect(pages[1]!.length).toBe(1);
  });

  it('respects a custom lines-per-page value', () => {
    const measures = Array.from({ length: 17 }, (_, i) =>
      measure(`m-${i}`, [4, 4])
    );
    const pages = groupMeasuresIntoPages(measures, LINE_CAPACITY_BEATS, 2);
    expect(pages.length).toBe(3);
    expect(pages[0]!.length).toBe(2);
    expect(pages[1]!.length).toBe(2);
    expect(pages[2]!.length).toBe(1);
  });
});

describe('layoutMeasureCells', () => {
  it('returns no cells for an empty line', () => {
    expect(layoutMeasureCells(400, [])).toEqual([]);
  });

  it('splits equal-capacity measures into equal cells', () => {
    const cells = layoutMeasureCells(400, [
      measure('a', [4, 4]),
      measure('b', [4, 4]),
    ]);
    expect(cells).toEqual([
      { x: 0, width: 200 },
      { x: 200, width: 200 },
    ]);
  });

  it('sizes cells proportionally to their time-signature capacity', () => {
    // 4/4 = 4 beats, 3/4 = 3 beats, 2/4 = 2 beats -> total 9 beats.
    const cells = layoutMeasureCells(900, [
      measure('a', [4, 4]),
      measure('b', [3, 4]),
      measure('c', [2, 4]),
    ]);
    expect(cells[0]).toEqual({ x: 0, width: 400 });
    expect(cells[1]).toEqual({ x: 400, width: 300 });
    expect(cells[2]).toEqual({ x: 700, width: 200 });
  });

  it('keeps cells contiguous (no gaps between measures)', () => {
    const cells = layoutMeasureCells(1000, [
      measure('a', [6, 8]), // 3 beats
      measure('b', [12, 8]), // 6 beats
    ]);
    expect(cells[0]!.width + cells[0]!.x).toBe(cells[1]!.x);
    expect(cells[1]!.x + cells[1]!.width).toBe(1000);
  });
});

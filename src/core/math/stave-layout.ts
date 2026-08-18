/**
 * Pure layout math: groups measures into horizontal stave lines by beat
 * capacity. Domain logic only — no React, no VexFlow (Constitution III).
 */
import type { Measure } from '@/types/score';
import { measureCapacity } from '@/core/math/beats';

/** Default beat capacity per line: 16 quarter notes (4 measures of 4/4). */
export const LINE_CAPACITY_BEATS = 16;

/** Default number of stave lines per sheet of paper (a standard sheet holds 12). */
export const LINES_PER_PAGE = 12;

const EPSILON = 1e-9;

/**
 * Chunks measures into lines such that each line's total time-signature
 * capacity never exceeds `lineCapacityBeats`. A single measure whose capacity
 * is larger than the limit still gets its own line.
 */
export const groupMeasuresIntoLines = (
  measures: ReadonlyArray<Measure>,
  lineCapacityBeats: number = LINE_CAPACITY_BEATS
): Measure[][] => {
  const lines: Measure[][] = [];
  let current: Measure[] = [];
  let usedBeats = 0;

  for (const measure of measures) {
    const capacity = measureCapacity(measure.timeSignature);
    if (
      usedBeats + capacity > lineCapacityBeats + EPSILON &&
      current.length > 0
    ) {
      lines.push(current);
      current = [];
      usedBeats = 0;
    }
    current.push(measure);
    usedBeats += capacity;
  }

  if (current.length > 0) {
    lines.push(current);
  }
  return lines;
};

/**
 * Chunks stave lines into sheets of paper (`pages`), each holding at most
 * `linesPerPage` lines. A sheet with no measures yields no page; the renderer
 * is responsible for painting empty staves to complete a partially-filled page.
 */
export const groupMeasuresIntoPages = (
  measures: ReadonlyArray<Measure>,
  lineCapacityBeats: number = LINE_CAPACITY_BEATS,
  linesPerPage: number = LINES_PER_PAGE
): Measure[][][] => {
  const lines = groupMeasuresIntoLines(measures, lineCapacityBeats);
  const pages: Measure[][][] = [];
  for (let i = 0; i < lines.length; i += linesPerPage) {
    pages.push(lines.slice(i, i + linesPerPage));
  }
  return pages;
};

/** Horizontal placement of a measure inside a stave line (a "cell"). */
export interface MeasureCell {
  readonly x: number;
  readonly width: number;
}

/**
 * Distributes `measures` along a stave line of `lineWidth` pixels, one cell
 * per measure, with each cell's width PROPORTIONAL to its time-signature
 * capacity (a 4/4 cell is twice as wide as a 2/4 cell). Cells are contiguous,
 * so the renderer paints bar lines between them and the grouping stays
 * visually obvious. Returns [] when there is nothing to lay out.
 */
export const layoutMeasureCells = (
  lineWidth: number,
  measures: ReadonlyArray<Measure>
): MeasureCell[] => {
  const totalCapacity = measures.reduce(
    (sum, measure) => sum + measureCapacity(measure.timeSignature),
    0
  );
  if (!Number.isFinite(totalCapacity) || totalCapacity <= 0) {
    return [];
  }
  let x = 0;
  return measures.map((measure) => {
    const width = (lineWidth * measureCapacity(measure.timeSignature)) / totalCapacity;
    const cell: MeasureCell = { x, width };
    x += width;
    return cell;
  });
};

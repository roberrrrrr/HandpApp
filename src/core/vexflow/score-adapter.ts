import { Annotation, Barline, Formatter, Renderer, Stave, StaveNote } from 'vexflow';
import type { DurationType, HandType, Score, ScoreNote } from '@/types/score';
import type { HandpanConfig } from '@/types/handpan';
import {
  groupMeasuresIntoLines,
  groupMeasuresIntoPages,
  layoutMeasureCells,
  LINES_PER_PAGE,
} from '@/core/math/stave-layout';

const DURATION_TO_VEX: Record<DurationType, string> = {
  w: 'w',
  h: 'h',
  q: 'q',
  '8': '8',
  '16': '16',
  '32': '32',
};

export const vexDuration = (duration: DurationType): string =>
  DURATION_TO_VEX[duration];

export const STEM_UP = 1;
export const STEM_DOWN = -1;

export const stemDirectionFor = (hand: HandType): number =>
  hand === 'L' ? STEM_DOWN : STEM_UP;

export const zoneLabelFor = (zoneId: number, config: HandpanConfig): string => {
  if (zoneId === config.centerNote.id) {
    return config.centerNote.label;
  }
  const zone = config.notes.find((note) => note.id === zoneId);
  return zone ? zone.label : `#${zoneId}`;
};

export const effectLabelFor = (note: ScoreNote): string | undefined => {
  if (note.slap) return 'slap';
  if (note.ghost) return 'ghost';
  return undefined;
};

export interface NotePosition {
  readonly stemDirection: number;
  readonly stemless: boolean;
}

export const positionFor = (note: ScoreNote): NotePosition => ({
  stemDirection: stemDirectionFor(note.hand),
  stemless: note.hand === 'BOTH',
});

const pitchAnnotationFor = (
  note: ScoreNote,
  config: HandpanConfig
): Annotation => {
  const annotation = new Annotation(zoneLabelFor(note.zoneId, config));
  annotation.setVerticalJustification(Annotation.VerticalJustify.TOP);
  annotation.setJustification(Annotation.HorizontalJustify.LEFT);
  return annotation;
};

const effectAnnotationFor = (note: ScoreNote): Annotation | undefined => {
  const effect = effectLabelFor(note);
  if (!effect) return undefined;
  const annotation = new Annotation(effect);
  annotation.setVerticalJustification(Annotation.VerticalJustify.BOTTOM);
  return annotation;
};

export const buildStaveNote = (
  note: ScoreNote,
  config: HandpanConfig
): StaveNote => {
  const { stemDirection, stemless } = positionFor(note);
  const staveNote = new StaveNote({ keys: ['c/4'], duration: vexDuration(note.duration) });
  // Force the notehead exactly onto the only line of the single-line stave.
  staveNote.setKeyLine(0, 0);
  staveNote.setStemDirection(stemDirection);
  if (stemless) {
    staveNote.setStemLength(0);
  }
  staveNote.addModifier(pitchAnnotationFor(note, config));
  const effect = effectAnnotationFor(note);
  if (effect) {
    staveNote.addModifier(effect);
  }
  return staveNote;
};

export const buildStaveNoteList = (
  notes: ReadonlyArray<ScoreNote>,
  config: HandpanConfig
): StaveNote[] => notes.map((note) => buildStaveNote(note, config));

export interface StaveOptions {
  readonly width: number;
  readonly numLines?: number;
}

export const createStave = ({ width, numLines = 1 }: StaveOptions): Stave =>
  new Stave(0, 0, width, { numLines });

export interface RenderOptions {
  readonly width?: number;
  readonly height?: number;
}

export const renderScore = (
  notes: ReadonlyArray<ScoreNote>,
  container: HTMLDivElement,
  config: HandpanConfig,
  options: RenderOptions = {}
): void => {
  if (!container) return;
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
  const width =
    options.width ?? (container.clientWidth > 0 ? container.clientWidth : 800);
  const height = options.height ?? 120;

  const renderer = new Renderer(container, Renderer.Backends.SVG);
  renderer.resize(width, height);
  const context = renderer.getContext();
  const stave = createStave({ width });
  stave.setContext(context);
  stave.draw();
  Formatter.FormatAndDraw(context, stave, buildStaveNoteList(notes, config));
};

export interface ScoreRenderOptions {
  readonly width?: number;
  /** Beat capacity per line; defaults to LINE_CAPACITY_BEATS. */
  readonly lineCapacityBeats?: number;
  /** Vertical space allocated to each line (stave + annotations). */
  readonly lineSpacing?: number;
  /**
   * Proportional rendering scale. 1 = VexFlow default; values < 1 shrink
   * all elements (noteheads, stems, fonts, barlines) proportionally while
   * keeping the stave layout positions intact. Used to match real sheet
   * music proportions where notes are small relative to the stave spacing.
   */
  readonly renderScale?: number;
}

/**
 * Multi-line renderer: groups the score's measures into stave lines by beat
 * capacity (see `groupMeasuresIntoLines`) and draws each line as its own
 * stacked single-line stave, so long scores wrap downward.
 */
export const renderScoreLines = (
  score: Score,
  container: HTMLDivElement,
  options: ScoreRenderOptions = {}
): void => {
  if (!container) return;
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }

  const width =
    options.width ?? (container.clientWidth > 0 ? container.clientWidth : 800);
  const lineSpacing = options.lineSpacing ?? 130;
  const renderScale = options.renderScale ?? 1;
  const lines = groupMeasuresIntoLines(score.measures, options.lineCapacityBeats);
  const height = Math.max(lines.length, 1) * lineSpacing + 10;

  const renderer = new Renderer(container, Renderer.Backends.SVG);
  renderer.resize(width, height);
  const context = renderer.getContext();
  if (renderScale !== 1) {
    context.scale(renderScale, renderScale);
  }
  const scaledWidth = width / renderScale;

  lines.forEach((lineMeasures, lineIndex) => {
    const y = (lineIndex * lineSpacing + 10) / renderScale;
    const stave = new Stave(0, y, scaledWidth, { numLines: 1 });
    const signature = lineMeasures[0]?.timeSignature;
    if (signature) {
      stave.addTimeSignature(`${signature[0]}/${signature[1]}`);
    }
    if (lineIndex > 0) {
      stave.setBegBarType(Barline.type.NONE);
    }
    if (lineIndex < lines.length - 1) {
      stave.setEndBarType(Barline.type.NONE);
    }
    stave.setContext(context);
    stave.draw();
    const lineNotes = lineMeasures.flatMap((measure) => measure.notes);
    if (lineNotes.length > 0) {
      // VexFlow's Formatter crashes on an empty note list; an empty line
      // still renders its stave and bar lines above.
      Formatter.FormatAndDraw(
        context,
        stave,
        buildStaveNoteList(lineNotes, score.handpanConfig)
      );
    }
  });
};

export const flattenScoreNotes = (score: Score): ScoreNote[] =>
  score.measures.flatMap((measure) => measure.notes);

export interface ScorePageRenderOptions extends ScoreRenderOptions {
  /** Stave lines per sheet of paper; defaults to `LINES_PER_PAGE`. */
  readonly linesPerPage?: number;
}

/**
 * Sheet-of-paper renderer: draws the stave lines of ONE page. The page always
 * shows `linesPerPage` staves — lines with measures carry their notes, the
 * remaining lines render as empty staves (blank rows) so a fresh sheet is
 * visible from the start. The SVG height is FIXED (a full page never grows),
 * so filling a sheet with notes never shifts the surrounding scroll.
 *
 * Each measure is drawn as its OWN stave cell (width proportional to its
 * time-signature capacity) with bar lines between cells, so measure grouping
 * stays visually obvious instead of a flat run of notes.
 */
export const renderScorePage = (
  score: Score,
  container: HTMLDivElement,
  pageIndex: number,
  options: ScorePageRenderOptions = {}
): void => {
  if (!container) return;
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }

  const width =
    options.width ?? (container.clientWidth > 0 ? container.clientWidth : 800);
  const lineSpacing = options.lineSpacing ?? 130;
  const linesPerPage = options.linesPerPage ?? LINES_PER_PAGE;
  const renderScale = options.renderScale ?? 1;
  const pages = groupMeasuresIntoPages(
    score.measures,
    options.lineCapacityBeats,
    linesPerPage
  );
  const pageLines = pages[pageIndex] ?? [];
  // Fixed height: every sheet renders all its staves, full or blank.
  const height = linesPerPage * lineSpacing + 10;

  const renderer = new Renderer(container, Renderer.Backends.SVG);
  renderer.resize(width, height);
  const context = renderer.getContext();
  // Apply proportional scale: shrinks noteheads, stems, fonts, and barlines
  // uniformly while the stave layout positions are compensated below.
  if (renderScale !== 1) {
    context.scale(renderScale, renderScale);
  }

  // In scaled coordinate space, all positions and widths must be divided by
  // renderScale so they land at the correct visual location after the context
  // multiplies them back by renderScale.
  const scaledWidth = width / renderScale;

  for (let lineIndex = 0; lineIndex < linesPerPage; lineIndex++) {
    const y = (lineIndex * lineSpacing + 10) / renderScale;
    const lineMeasures = pageLines[lineIndex] ?? [];
    if (lineMeasures.length === 0) {
      // Blank row: a full-width empty stave (no measure cells yet).
      const stave = new Stave(0, y, scaledWidth, { numLines: 1 });
      if (lineIndex > 0) {
        stave.setBegBarType(Barline.type.NONE);
      }
      if (lineIndex < linesPerPage - 1) {
        stave.setEndBarType(Barline.type.NONE);
      }
      stave.setContext(context);
      stave.draw();
      continue;
    }

    const cells = layoutMeasureCells(scaledWidth, lineMeasures);
    lineMeasures.forEach((measure, cellIndex) => {
      const cell = cells[cellIndex];
      if (!cell) return;
      const stave = new Stave(cell.x, y, cell.width, { numLines: 1 });
      if (cellIndex === 0) {
        // The time signature is repeated at the start of every stave line.
        const signature = measure.timeSignature;
        stave.addTimeSignature(`${signature[0]}/${signature[1]}`);
        if (lineIndex > 0) {
          stave.setBegBarType(Barline.type.NONE);
        }
      } else {
        // Bar line separating this measure from the previous one.
        stave.setBegBarType(Barline.type.SINGLE);
      }
      if (cellIndex === cells.length - 1 && lineIndex < linesPerPage - 1) {
        // Last measure of a mid-sheet line: the stave continues below.
        stave.setEndBarType(Barline.type.NONE);
      }
      stave.setContext(context);
      stave.draw();
      if (measure.notes.length > 0) {
        // VexFlow's Formatter crashes on an empty note list; empty measures
        // still render their cell stave and bar lines above.
        Formatter.FormatAndDraw(
          context,
          stave,
          buildStaveNoteList(measure.notes, score.handpanConfig)
        );
      }
    });
  }
};
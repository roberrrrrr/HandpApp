import { Annotation, Formatter, Renderer, Stave, StaveNote } from 'vexflow';
import type { DurationType, HandType, Score, ScoreNote } from '@/types/score';
import type { HandpanConfig } from '@/types/handpan';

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

export const flattenScoreNotes = (score: Score): ScoreNote[] =>
  score.measures.flatMap((measure) => measure.notes);

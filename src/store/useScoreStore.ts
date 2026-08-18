import { create } from 'zustand';
import type { DurationType, HandType, Measure, Score, ScoreNote, StrikeMode } from '@/types/score';
import { defaultScore, buildNote } from '@/lib/default-score';
import { beatsFor, measureCapacity, measureUsedBeats, EPSILON } from '@/core/math/beats';

interface ScoreState {
  score: Score;
  activeHand: HandType;
  activeDuration: DurationType;
  strikeMode: StrikeMode;
  /** Appends a note to the current (last) measure using the active selection. */
  addNote: (zoneId: number) => void;
  /** Removes the note with the given id across all measures. */
  removeNote: (noteId: string) => void;
  setHand: (hand: HandType) => void;
  setDuration: (duration: DurationType) => void;
  setStrikeMode: (mode: StrikeMode) => void;
  /** Flips a note's hand in place (R<->L; BOTH->R) so the stave re-renders on the opposite side. */
  toggleNoteHand: (noteId: string) => void;
  /** Changes the time signature of a specific measure (per-measure signatures). */
  setMeasureTimeSignature: (measureId: string, timeSignature: [number, number]) => void;
}

/**
 * Single source of truth for the score. Lives outside any component so the
 * stave, diagram, and toolbar all read from the same state (container-presentational
 * boundary at `components/` vs `store/`).
 */
export const useScoreStore = create<ScoreState>()((set) => ({
  score: defaultScore,
  activeHand: 'R',
  activeDuration: 'q',
  strikeMode: 'normal',

  addNote: (zoneId) =>
    set((state) => {
      const last = state.score.measures.at(-1);
      if (!last) {
        return state;
      }
      const note: ScoreNote = buildNote(
        zoneId,
        state.activeHand,
        state.activeDuration,
        state.strikeMode
      );
      const overfills =
        measureUsedBeats(last) + beatsFor(note.duration) >
        measureCapacity(last.timeSignature) + EPSILON;
      if (overfills) {
        // Auto-advance: the current measure is full (per its time signature),
        // so start a new measure with the same signature and place the note
        // there. This is what makes the stave wrap onto new lines.
        const nextMeasure: Measure = {
          id: `m-${crypto.randomUUID()}`,
          timeSignature: [last.timeSignature[0], last.timeSignature[1]],
          notes: [note],
        };
        return {
          score: {
            ...state.score,
            measures: [...state.score.measures, nextMeasure],
          },
        };
      }
      return {
        score: {
          ...state.score,
          measures: state.score.measures.map((m) =>
            m.id === last.id ? { ...m, notes: [...m.notes, note] } : m
          ),
        },
      };
    }),

  removeNote: (noteId) =>
    set((state) => ({
      score: {
        ...state.score,
        measures: state.score.measures.map((m) => ({
          ...m,
          notes: m.notes.filter((n) => n.id !== noteId),
        })),
      },
    })),

  setHand: (hand) => set({ activeHand: hand }),
  setDuration: (duration) => set({ activeDuration: duration }),
  setStrikeMode: (mode) => set({ strikeMode: mode }),

  toggleNoteHand: (noteId) =>
    set((state) => ({
      score: {
        ...state.score,
        measures: state.score.measures.map((m) => ({
          ...m,
          notes: m.notes.map((n) =>
            n.id === noteId ? { ...n, hand: n.hand === 'R' ? 'L' : 'R' } : n
          ),
        })),
      },
    })),

  setMeasureTimeSignature: (measureId, timeSignature) =>
    set((state) => ({
      score: {
        ...state.score,
        measures: state.score.measures.map((m) =>
          m.id === measureId ? { ...m, timeSignature } : m
        ),
      },
    })),
}));

/**
 * Pure playback timeline builder: converts a Score into a flat list of
 * scheduled audio events. Notes inside a measure start after the accumulated
 * capacity of previous measures (rests are preserved), at the score's BPM.
 * No browser APIs (Constitution III).
 */
import type { HandType, Score } from '@/types/score';
import { measureCapacity, NOTE_BEATS } from '@/core/math/beats';
import { frequencyForZone } from '@/core/audio/note-frequency';

export interface PlaybackEvent {
  /** Seconds from the start of the score. */
  readonly time: number;
  /** Seconds the note rings. */
  readonly duration: number;
  /** Hz; null when the zone has no known pitch. */
  readonly frequency: number | null;
  readonly zoneId: number;
  readonly hand: HandType;
  readonly ghost?: boolean;
  readonly slap?: boolean;
}

/** Duration of a quarter note at the given BPM. */
export const quarterBeatSeconds = (bpm: number): number => 60 / bpm;

export const buildTimeline = (score: Score): PlaybackEvent[] => {
  const beatSeconds = quarterBeatSeconds(score.bpm);
  const events: PlaybackEvent[] = [];
  let startBeats = 0;

  for (const measure of score.measures) {
    let noteOffsetBeats = 0;
    for (const note of measure.notes) {
      const beats = NOTE_BEATS[note.duration];
      events.push({
        time: (startBeats + noteOffsetBeats) * beatSeconds,
        duration: beats * beatSeconds,
        frequency: frequencyForZone(note.zoneId, score.handpanConfig),
        zoneId: note.zoneId,
        hand: note.hand,
        ghost: note.ghost,
        slap: note.slap,
      });
      noteOffsetBeats += beats;
    }
    // The next measure always starts on its time-signature grid, so rests fill
    // whatever the current measure's notes did not consume.
    startBeats += measureCapacity(measure.timeSignature);
  }

  return events;
};

/** Total seconds the given timeline plays (last event end). */
export const playbackDurationSeconds = (
  events: ReadonlyArray<PlaybackEvent>
): number => {
  const last = events.at(-1);
  return last ? last.time + last.duration : 0;
};

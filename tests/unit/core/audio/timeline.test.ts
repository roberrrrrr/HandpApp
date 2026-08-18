import { describe, it, expect } from 'vitest';
import { defaultScore } from '@/lib/default-score';
import type { Score } from '@/types/score';
import {
  buildTimeline,
  playbackDurationSeconds,
  quarterBeatSeconds,
} from '@/core/audio/timeline';

describe('core/audio/timeline', () => {
  it('scales the quarter note with the BPM', () => {
    expect(quarterBeatSeconds(90)).toBeCloseTo(60 / 90, 6);
    expect(quarterBeatSeconds(120)).toBeCloseTo(0.5, 6);
  });

  it('builds one event per note in order at the score BPM', () => {
    // defaultScore m-0: q q 8 8 (3 beats of notes), m-1: whole ghost.
    const events = buildTimeline(defaultScore);
    expect(events.length).toBe(5);
    const beat = 60 / 90;
    expect(events[0]!.time).toBeCloseTo(0, 6);
    expect(events[1]!.time).toBeCloseTo(beat, 6);
    expect(events[2]!.time).toBeCloseTo(2 * beat, 6);
    expect(events[3]!.time).toBeCloseTo(2.5 * beat, 6);
  });

  it('starts the next measure after the previous measure capacity (rests preserved)', () => {
    // m-0 holds 3 beats of notes but has capacity 4 -> m-1 starts at beat 4.
    const events = buildTimeline(defaultScore);
    expect(events[4]!.time).toBeCloseTo(4 * (60 / 90), 6);
    expect(events[4]!.duration).toBeCloseTo(4 * (60 / 90), 6);
  });

  it('resolves frequencies and strike modes from the score', () => {
    const events = buildTimeline(defaultScore);
    expect(events[0]!.frequency).toBeCloseTo(110, 2); // zone 1 = A2
    expect(events[0]!.hand).toBe('R');
    expect(events[4]!.frequency).toBeCloseTo(146.83, 2); // center D3
    expect(events[4]!.ghost).toBe(true);
  });

  it('respects a custom BPM', () => {
    const score: Score = { ...defaultScore, bpm: 180 };
    const events = buildTimeline(score);
    expect(events[0]!.time).toBeCloseTo(0, 6);
    expect(events[1]!.time).toBeCloseTo(60 / 180, 6);
  });

  it('computes the total playback duration', () => {
    const events = buildTimeline(defaultScore);
    // Two 4/4 measures at 90 BPM = 8 quarter beats.
    expect(playbackDurationSeconds(events)).toBeCloseTo(8 * (60 / 90), 6);
  });

  it('returns zero duration for an empty timeline', () => {
    expect(playbackDurationSeconds([])).toBe(0);
  });
});

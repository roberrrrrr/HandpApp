/**
 * Browser playback engine (Web Audio API). Thin adapter over the pure timeline:
 * schedules triangle oscillators with a percussive gain envelope; ghost notes
 * are quiet, slap notes are short accents. Returns null when Web Audio is
 * unavailable. Purity rule respected: no React, no Zustand.
 */
import type { Score } from '@/types/score';
import { buildTimeline } from '@/core/audio/timeline';
import type { PlaybackEvent } from '@/core/audio/timeline';

export interface PlaybackController {
  stop(): void;
}

export const isAudioSupported = (): boolean =>
  typeof window !== 'undefined' && 'AudioContext' in window;

const envelopeGainFor = (event: PlaybackEvent): number => {
  if (event.ghost) return 0.06;
  if (event.slap) return 0.22;
  return 0.16;
};

/**
 * Plays the score through the Web Audio API. All events are scheduled up
 * front against a shared clock, so note timing matches the pure timeline.
 */
export const playScore = (score: Score): PlaybackController | null => {
  if (!isAudioSupported()) return null;

  const events = buildTimeline(score);
  if (events.length === 0) return null;

  const ctx = new AudioContext();
  const startAt = ctx.currentTime + 0.05;
  const oscillators: OscillatorNode[] = [];
  const gains: GainNode[] = [];

  for (const event of events) {
    if (event.frequency === null) continue;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    const duration = event.slap ? Math.min(event.duration, 0.18) : event.duration;
    const peak = envelopeGainFor(event);
    const t0 = startAt + event.time;

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(event.frequency, t0);

    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    oscillator.connect(gain);
    gain.connect(ctx.destination);

    oscillator.start(t0);
    oscillator.stop(t0 + duration + 0.05);

    oscillators.push(oscillator);
    gains.push(gain);
  }

  if (ctx.state === 'suspended') {
    void ctx.resume();
  }

  return {
    stop: () => {
      for (const oscillator of oscillators) {
        try {
          oscillator.stop();
        } catch {
          // Already stopped by its own schedule.
        }
      }
      for (const gain of gains) {
        gain.disconnect();
      }
      void ctx.close();
    },
  };
};

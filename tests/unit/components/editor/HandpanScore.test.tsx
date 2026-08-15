import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { HandpanScore } from '@/components/editor/HandpanScore';
import { useScoreStore } from '@/store/useScoreStore';
import { defaultScore } from '@/lib/default-score';

// Isolate the component from VexFlow DOM rendering (already unit-tested in
// score-adapter.test.ts) so this RTL test focuses on the presentational contract.
vi.mock('@/core/vexflow/score-adapter', async () => {
  const actual = await import('@/core/vexflow/score-adapter');
  return { ...actual, renderScore: vi.fn() };
});

describe('components/editor/HandpanScore', () => {
  beforeEach(() => {
    useScoreStore.setState({
      score: defaultScore,
      activeHand: 'R',
      activeDuration: 'q',
      strikeMode: 'normal',
    });
  });

  it('renders the score metadata and the stave container', () => {
    render(<HandpanScore />);
    expect(screen.getByText(/Ejemplo de partitura/i)).toBeTruthy();
    expect(screen.getByText(/compás actual:/i)).toBeTruthy();
    expect(screen.getByLabelText(/Pentagrama/i)).toBeTruthy();
  });

  it('shows remaining beats for the last measure (T028)', () => {
    render(<HandpanScore />);
    // defaultScore last measure m-1 is a whole note in 4/4 -> exactly full.
    expect(screen.getByText(/tiempos restantes/i)).toBeTruthy();
  });

  it('flags an overfilled measure (T028)', () => {
    useScoreStore.setState({
      score: {
        ...defaultScore,
        measures: [
          {
            id: 'm-over',
            timeSignature: [4, 4],
            notes: [
              { id: 'n-0', zoneId: 1, hand: 'R', duration: 'q' },
              { id: 'n-1', zoneId: 1, hand: 'R', duration: 'q' },
              { id: 'n-2', zoneId: 1, hand: 'R', duration: 'q' },
              { id: 'n-3', zoneId: 1, hand: 'R', duration: 'q' },
              { id: 'n-4', zoneId: 1, hand: 'R', duration: 'q' },
            ],
          },
        ],
      },
    });
    render(<HandpanScore />);
    expect(screen.getByText(/sobre el compás/i)).toBeTruthy();
  });
});

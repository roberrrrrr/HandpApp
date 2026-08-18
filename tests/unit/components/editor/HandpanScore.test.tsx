import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { HandpanScore } from '@/components/editor/HandpanScore';
import { useScoreStore } from '@/store/useScoreStore';
import { defaultScore } from '@/lib/default-score';
import { playScore } from '@/core/audio/playback';
import { renderScorePage } from '@/core/vexflow/score-adapter';

// Isolate the component from VexFlow DOM rendering (already unit-tested in
// score-adapter.test.ts) so this RTL test focuses on the presentational contract.
vi.mock('@/core/vexflow/score-adapter', async () => {
  const actual = await import('@/core/vexflow/score-adapter');
  return {
    ...actual,
    renderScore: vi.fn(),
    renderScoreLines: vi.fn(),
    renderScorePage: vi.fn(),
  };
});

// The Web Audio engine is browser-only; mock it so playback toggling can be
// tested without a real AudioContext.
vi.mock('@/core/audio/playback', async () => {
  const actual = await import('@/core/audio/playback');
  return { ...actual, playScore: vi.fn() };
});

describe('components/editor/HandpanScore', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useScoreStore.setState({
      score: defaultScore,
      activeHand: 'R',
      activeDuration: 'q',
      strikeMode: 'normal',
    });
  });

  it('renders the score metadata and the stave container', () => {
    render(<HandpanScore />);
    expect(screen.getByText(/Partitura/i)).toBeTruthy();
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

  it('renders a playback button', () => {
    render(<HandpanScore />);
    expect(
      screen.getByRole('button', { name: 'Reproducir partitura' })
    ).toBeTruthy();
  });

  it('starts and stops playback', () => {
    const stop = vi.fn();
    vi.mocked(playScore).mockReturnValue({ stop });
    render(<HandpanScore />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Reproducir partitura' })
    );
    expect(playScore).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Detener reproducción' })
    ).toBeTruthy();
    fireEvent.click(
      screen.getByRole('button', { name: 'Detener reproducción' })
    );
    expect(stop).toHaveBeenCalledTimes(1);
    expect(
      screen.getByRole('button', { name: 'Reproducir partitura' })
    ).toBeTruthy();
  });

  it('stays stopped when Web Audio is unavailable', () => {
    vi.mocked(playScore).mockReturnValue(null);
    render(<HandpanScore />);
    fireEvent.click(
      screen.getByRole('button', { name: 'Reproducir partitura' })
    );
    expect(
      screen.getByRole('button', { name: 'Reproducir partitura' })
    ).toBeTruthy();
  });
});

describe('components/editor/HandpanScore — sheet pagination', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    useScoreStore.setState({
      score: defaultScore,
      activeHand: 'R',
      activeDuration: 'q',
      strikeMode: 'normal',
    });
  });

  const multiPageScore = (measureCount: number) => ({
    ...defaultScore,
    measures: Array.from({ length: measureCount }, (_, i) => ({
      id: `m-${i}`,
      timeSignature: [4, 4] as [number, number],
      notes: [],
    })),
  });

  it('shows a single sheet for a score that fits on one page', () => {
    render(<HandpanScore />);
    expect(screen.getByText(/1 \/ 1/)).toBeTruthy();
  });

  it('disables both navigators on the only sheet', () => {
    render(<HandpanScore />);
    expect(
      screen.getByRole('button', { name: /Anterior/i }).hasAttribute('disabled')
    ).toBe(true);
    expect(
      screen.getByRole('button', { name: /Siguiente/i }).hasAttribute('disabled')
    ).toBe(true);
  });

  it('renders the first page of a multi-page score and navigates forward', () => {
    useScoreStore.setState({ score: multiPageScore(49) });
    render(<HandpanScore />);
    expect(screen.getByText(/1 \/ 2/)).toBeTruthy();
    expect(
      screen.getByRole('button', { name: /Anterior/i }).hasAttribute('disabled')
    ).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: /Siguiente/i }));
    expect(screen.getByText(/2 \/ 2/)).toBeTruthy();
    expect(renderScorePage).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      1,
      expect.anything()
    );
    expect(
      screen.getByRole('button', { name: /Siguiente/i }).hasAttribute('disabled')
    ).toBe(true);
  });

  it('navigates backward to a previous sheet', () => {
    useScoreStore.setState({ score: multiPageScore(49) });
    render(<HandpanScore />);
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/i }));
    fireEvent.click(screen.getByRole('button', { name: /Anterior/i }));
    expect(screen.getByText(/1 \/ 2/)).toBeTruthy();
    expect(renderScorePage).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      0,
      expect.anything()
    );
  });

  it('follows the score onto a new sheet when it grows', () => {
    const { rerender } = render(<HandpanScore />);
    expect(screen.getByText(/1 \/ 1/)).toBeTruthy();

    // The score grows to two sheets; the view follows the newest notes.
    act(() => {
      useScoreStore.setState({ score: multiPageScore(49) });
    });
    rerender(<HandpanScore />);
    expect(screen.getByText(/2 \/ 2/)).toBeTruthy();
    expect(renderScorePage).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      1,
      expect.anything()
    );

    act(() => {
      useScoreStore.setState({ score: multiPageScore(97) }); // 25 lines -> 3 pages
    });
    rerender(<HandpanScore />);
    expect(screen.getByText(/3 \/ 3/)).toBeTruthy();
    expect(renderScorePage).toHaveBeenLastCalledWith(
      expect.anything(),
      expect.anything(),
      2,
      expect.anything()
    );
  });

  it('jumps back to the last sheet when a note is added while browsing an older sheet', () => {
    useScoreStore.setState({ score: multiPageScore(49) });
    const { rerender } = render(<HandpanScore />);
    fireEvent.click(screen.getByRole('button', { name: /Siguiente/i }));
    fireEvent.click(screen.getByRole('button', { name: /Anterior/i }));
    expect(screen.getByText(/1 \/ 2/)).toBeTruthy();

    // Editing always targets the last measure; the view follows the new note.
    act(() => {
      useScoreStore.setState({
        score: {
          ...multiPageScore(49),
          measures: [
            ...multiPageScore(49).measures.slice(0, -1),
            {
              id: 'm-48',
              timeSignature: [4, 4] as [number, number],
              notes: [{ id: 'n-new', zoneId: 1, hand: 'R', duration: 'q' }],
            },
          ],
        },
      });
    });
    rerender(<HandpanScore />);
    expect(screen.getByText(/2 \/ 2/)).toBeTruthy();
  });
});

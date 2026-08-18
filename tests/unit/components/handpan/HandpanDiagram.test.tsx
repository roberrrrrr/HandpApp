import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import { HandpanDiagram } from '@/components/handpan/HandpanDiagram';
import { useScoreStore } from '@/store/useScoreStore';
import { defaultScore } from '@/lib/default-score';
import { defaultHandpanConfig } from '@/lib/default-handpan';

describe('components/handpan/HandpanDiagram', () => {
  beforeEach(() => {
    useScoreStore.setState({
      score: defaultScore,
      activeHand: 'R',
      activeDuration: 'q',
      strikeMode: 'normal',
    });
  });

  it('renders the Ding and every peripheral zone label', () => {
    render(<HandpanDiagram />);
    expect(
      screen
        .getAllByText(/^(D3|A2|Bb3|C4|D4|Eb4|F4|G4|A4)$/)
        .length
    ).toBe(defaultHandpanConfig.notes.length + 1);
  });

  it('adds a note when a zone is clicked; overfill auto-advances to a new measure (T023)', () => {
    render(<HandpanDiagram />);
    // defaultScore's last measure is a full 4/4 whole note, so a new quarter
    // note must start a fresh measure instead of overfilling the stave.
    const before = useScoreStore.getState().score.measures.length;
    fireEvent.click(screen.getByText('A2')); // zoneId 1
    const { score } = useScoreStore.getState();
    expect(score.measures.length).toBe(before + 1);
    const note = score.measures.at(-1)!.notes.at(-1)!;
    expect(note.zoneId).toBe(1);
    expect(note.hand).toBe('R');
  });

  it('uses the active hand/duration/strike mode when adding (US2)', () => {
    useScoreStore.setState({
      activeHand: 'L',
      activeDuration: '8',
      strikeMode: 'slap',
    });
    render(<HandpanDiagram />);
    fireEvent.click(screen.getByText('C4')); // zoneId 3
    const note = useScoreStore.getState().score.measures.at(-1)!.notes.at(
      -1
    )!;
    expect(note.hand).toBe('L');
    expect(note.duration).toBe('8');
    expect(note.slap).toBe(true);
    expect(note.ghost).toBe(false);
  });

  it('re-renders when the instrument configuration changes (T024)', () => {
    render(<HandpanDiagram />);
    expect(screen.getByText('A2')).toBeTruthy();
    act(() => {
      useScoreStore.setState({
        score: {
          ...defaultScore,
          handpanConfig: {
            ...defaultHandpanConfig,
            notes: [{ id: 1, label: 'ZZ', angle: 30, radiusRatio: 0.7 }],
          },
        },
      });
    });
    expect(screen.queryByText('A2')).toBeNull();
    expect(screen.getByText('ZZ')).toBeTruthy();
  });

  it('renders at a compact fixed size (regression: was stretched full-width)', () => {
    render(<HandpanDiagram />);
    const svg = screen.getByRole('img');
    expect(svg.getAttribute('viewBox')).toBe('0 0 220 220');
    expect(svg.getAttribute('class')).toContain('w-44');
  });
});

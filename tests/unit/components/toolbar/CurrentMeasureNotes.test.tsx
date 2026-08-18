import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { CurrentMeasureNotes } from '@/components/toolbar/CurrentMeasureNotes';
import { useScoreStore } from '@/store/useScoreStore';
import { defaultScore } from '@/lib/default-score';
import type { Score } from '@/types/score';

const TS: [number, number] = [4, 4];

const customScore: Score = {
  ...defaultScore,
  measures: [
    { id: 'm0', timeSignature: TS, notes: [] },
    {
      id: 'mLast',
      timeSignature: TS,
      notes: [
        { id: 'n-a', zoneId: 1, hand: 'R', duration: 'q' },
        { id: 'n-b', zoneId: 2, hand: 'L', duration: '8' },
      ],
    },
  ],
};

describe('components/toolbar/CurrentMeasureNotes', () => {
  beforeEach(() => {
    useScoreStore.setState({
      score: defaultScore,
      activeHand: 'R',
      activeDuration: 'q',
      strikeMode: 'normal',
    });
  });

  it('shows a placeholder when the last measure has no notes', () => {
    useScoreStore.setState({
      score: {
        ...defaultScore,
        measures: [{ id: 'm-empty', timeSignature: TS, notes: [] }],
      },
    });
    render(<CurrentMeasureNotes />);
    expect(screen.getByText('Sin notas aún')).toBeTruthy();
  });

  it('lists the notes of the last measure (T027)', () => {
    useScoreStore.setState({ score: customScore });
    render(<CurrentMeasureNotes />);
    expect(screen.getByRole('button', { name: 'Alternar mano (n-a)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Eliminar nota (n-b)' })).toBeTruthy();
  });

  it('toggles a note hand in place (T027)', () => {
    useScoreStore.setState({ score: customScore });
    render(<CurrentMeasureNotes />);
    fireEvent.click(screen.getByRole('button', { name: 'Alternar mano (n-a)' }));
    const note = useScoreStore
      .getState()
      .score.measures.find((m) => m.id === 'mLast')!
      .notes.find((n) => n.id === 'n-a')!;
    expect(note.hand).toBe('L');
  });

  it('removes a note (T027)', () => {
    useScoreStore.setState({ score: customScore });
    render(<CurrentMeasureNotes />);
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar nota (n-a)' }));
    const remaining = useScoreStore
      .getState()
      .score.measures.find((m) => m.id === 'mLast')!
      .notes;
    expect(remaining.some((n) => n.id === 'n-a')).toBe(false);
    expect(remaining.length).toBe(1);
  });
});

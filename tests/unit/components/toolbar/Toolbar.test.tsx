import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Toolbar } from '@/components/toolbar/Toolbar';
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

describe('components/toolbar/Toolbar', () => {
  beforeEach(() => {
    useScoreStore.setState({
      score: defaultScore,
      activeHand: 'R',
      activeDuration: 'q',
      strikeMode: 'normal',
    });
  });

  it('renders the duration, hand and strike-mode selectors', () => {
    render(<Toolbar />);
    expect(screen.getByText('Duración')).toBeTruthy();
    expect(screen.getByText('Mano activa')).toBeTruthy();
    expect(screen.getByText('Tipo de golpe')).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Negra' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Normal' })).toBeTruthy();
  });

  it('highlights the active duration and updates the store on click (T026)', () => {
    render(<Toolbar />);
    const corchea = screen.getByRole('button', { name: 'Corchea' });
    expect(corchea).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(corchea);
    expect(corchea).toHaveAttribute('aria-pressed', 'true');
    expect(useScoreStore.getState().activeDuration).toBe('8');
  });

  it('switches the active hand (T026)', () => {
    render(<Toolbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Mano L' }));
    expect(useScoreStore.getState().activeHand).toBe('L');
  });

  it('switches the strike mode (T026)', () => {
    render(<Toolbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Slap' }));
    expect(useScoreStore.getState().strikeMode).toBe('slap');
  });

  it('lists the notes of the last measure (T027)', () => {
    useScoreStore.setState({ score: customScore });
    render(<Toolbar />);
    expect(screen.getByRole('button', { name: 'Alternar mano (n-a)' })).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Eliminar nota (n-b)' })).toBeTruthy();
  });

  it('toggles a note hand in place (T027)', () => {
    useScoreStore.setState({ score: customScore });
    render(<Toolbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Alternar mano (n-a)' }));
    const note = useScoreStore
      .getState()
      .score.measures.find((m) => m.id === 'mLast')!
      .notes.find((n) => n.id === 'n-a')!;
    expect(note.hand).toBe('L');
  });

  it('removes a note (T027)', () => {
    useScoreStore.setState({ score: customScore });
    render(<Toolbar />);
    fireEvent.click(screen.getByRole('button', { name: 'Eliminar nota (n-a)' }));
    const remaining = useScoreStore
      .getState()
      .score.measures.find((m) => m.id === 'mLast')!
      .notes;
    expect(remaining.some((n) => n.id === 'n-a')).toBe(false);
    expect(remaining.length).toBe(1);
  });

  it('changes the current measure time signature (T029)', () => {
    render(<Toolbar />);
    const sig = screen.getByRole('combobox', { name: /time signature/i });
    expect(sig).toHaveValue('4/4');
    fireEvent.change(sig, { target: { value: '3/4' } });
    const last = useScoreStore.getState().score.measures.at(-1)!;
    expect(last.timeSignature).toEqual([3, 4]);
  });
});

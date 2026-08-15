import { describe, it, expect, beforeEach } from 'vitest';
import { useScoreStore } from '@/store/useScoreStore';
import { defaultScore } from '@/lib/default-score';

describe('store/useScoreStore', () => {
  beforeEach(() => {
    useScoreStore.setState({
      score: defaultScore,
      activeHand: 'R',
      activeDuration: 'q',
      strikeMode: 'normal',
    });
  });

  it('seeds a default score with a title and at least two measures', () => {
    const { score } = useScoreStore.getState();
    expect(score.title).toBeTruthy();
    expect(score.measures.length).toBeGreaterThanOrEqual(2);
  });

  it('appends a note to the last measure on addNote', () => {
    const { addNote } = useScoreStore.getState();
    const before = useScoreStore.getState().score.measures.at(-1)!.notes.length;
    addNote(3);
    const after = useScoreStore.getState().score.measures.at(-1)!.notes.length;
    expect(after).toBe(before + 1);
  });

  it('removes a note by id on removeNote', () => {
    const { addNote, removeNote } = useScoreStore.getState();
    addNote(3);
    const newest = useScoreStore.getState().score.measures.at(-1)!.notes.at(-1)!;
    removeNote(newest.id);
    const remaining = useScoreStore
      .getState()
      .score.measures.at(-1)!
      .notes.some((n) => n.id === newest.id);
    expect(remaining).toBe(false);
  });

  it('honors activeHand, activeDuration and strikeMode when building a note', () => {
    useScoreStore.setState({ activeHand: 'L', activeDuration: '8', strikeMode: 'ghost' });
    useScoreStore.getState().addNote(2);
    const note = useScoreStore.getState().score.measures.at(-1)!.notes.at(-1)!;
    expect(note.hand).toBe('L');
    expect(note.duration).toBe('8');
    expect(note.ghost).toBe(true);
    expect(note.slap).toBe(false);
  });
});

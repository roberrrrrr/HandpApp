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

  it('appends a note to the last measure while it still has room', () => {
    useScoreStore.setState({
      score: {
        ...defaultScore,
        measures: [
          {
            id: 'm-space',
            timeSignature: [4, 4],
            notes: [{ id: 'n-x', zoneId: 1, hand: 'R', duration: 'q' }],
          },
        ],
      },
    });
    useScoreStore.getState().addNote(3);
    const last = useScoreStore.getState().score.measures.at(-1)!;
    expect(last.id).toBe('m-space');
    expect(last.notes.length).toBe(2);
  });

  it('auto-advances to a new measure when the last one would overfill', () => {
    // defaultScore's last measure holds a whole note (exactly full 4/4).
    const before = useScoreStore.getState().score.measures.length;
    useScoreStore.getState().addNote(3);
    const { score } = useScoreStore.getState();
    expect(score.measures.length).toBe(before + 1);
    const last = score.measures.at(-1)!;
    expect(last.notes.length).toBe(1);
    expect(last.notes[0]?.zoneId).toBe(3);
    expect(last.timeSignature).toEqual([4, 4]);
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

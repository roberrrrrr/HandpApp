import type { ReactNode } from 'react';
import { useScoreStore } from '@/store/useScoreStore';
import { useShallow } from 'zustand/shallow';

const buttonIdle =
  'px-3 py-1 rounded border text-sm font-medium focus:outline-none bg-gray-100 text-gray-800';

/**
 * Inline editor for the notes of the CURRENT (last) measure: hand-toggle and
 * delete per note. Lives BELOW the instrument diagram (not inside the toolbar)
 * so adding notes never pushes the Handpan diagram around the layout.
 */
export const CurrentMeasureNotes = (): ReactNode => {
  const { toggleNoteHand, removeNote } = useScoreStore(
    useShallow((state) => ({
      toggleNoteHand: state.toggleNoteHand,
      removeNote: state.removeNote,
    })),
  );
  // `lastNotes ?? []` is wrapped so it never returns a fresh array each render.
  const lastNotes = useScoreStore(
    useShallow((state) => state.score.measures.at(-1)?.notes ?? []),
  );

  return (
    <section className="px-4 pb-6" aria-label="Notas del compás actual">
      <p className="text-xs text-gray-500 mb-1">Notas del compás actual</p>
      {lastNotes.length === 0 ? (
        <span className="text-xs text-gray-400">Sin notas aún</span>
      ) : (
        <ul className="flex flex-col gap-1">
          {lastNotes.map((note) => (
            <li key={note.id} className="flex items-center gap-2 text-sm">
              <span className="w-4 text-center">#{note.zoneId}</span>
              <span className="w-10 text-center">{note.duration}</span>
              <button
                type="button"
                className={buttonIdle}
                aria-label={`Alternar mano (${note.id})`}
                onClick={() => toggleNoteHand(note.id)}
              >
                {note.hand}
              </button>
              <button
                type="button"
                className={buttonIdle}
                aria-label={`Eliminar nota (${note.id})`}
                onClick={() => removeNote(note.id)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

import type { ReactNode } from 'react';
import { useScoreStore } from '@/store/useScoreStore';
import { useShallow } from 'zustand/shallow';
import type { DurationType, HandType, StrikeMode } from '@/types/score';

// Root cause of the original infinite-render loop: the inline selector returned
// a *new* object literal on every call, so Zustand's Object.is snapshot check
// always fired "changed" -> Maximum update depth exceeded. useShallow compares
// each field individually, so stable primitives/handlers no longer re-render.

const DURATIONS: ReadonlyArray<DurationType> = ['w', 'h', 'q', '8', '16', '32'];
const HANDS: ReadonlyArray<HandType> = ['R', 'L', 'BOTH'];
const STRIKE_MODES: ReadonlyArray<StrikeMode> = ['normal', 'ghost', 'slap'];

const DURATION_LABEL: Record<DurationType, string> = {
  w: 'Redonda',
  h: 'Blanca',
  q: 'Negra',
  '8': 'Corchea',
  '16': 'Semicorchea',
  '32': '32ª',
};
const STRIKE_LABEL: Record<StrikeMode, string> = {
  normal: 'Normal',
  ghost: 'Ghost',
  slap: 'Slap',
};

/** Common per-measure time signatures offered in the toolbar (T029). */
const TIME_SIGNATURES: ReadonlyArray<[number, number]> = [
  [4, 4],
  [3, 4],
  [2, 4],
  [6, 8],
  [12, 8],
];
const signatureLabel = ([num, den]: [number, number]): string => `${num}/${den}`;

const buttonBase = 'px-3 py-1 rounded border text-sm font-medium focus:outline-none';
const buttonActive = `${buttonBase} bg-blue-600 text-white border-blue-600`;
const buttonIdle = `${buttonBase} bg-gray-100 text-gray-800`;

/**
 * Editing surface (US3): duration / hand / strike-type selectors bound to the
 * active store state, plus an inline list of the current (last) measure's notes
 * with per-note hand-toggle and delete. Re-renders live because it subscribes
 * to the store.
 */
export const Toolbar = (): ReactNode => {
  const {
    activeDuration,
    activeHand,
    strikeMode,
    setDuration,
    setHand,
    setStrikeMode,
    setMeasureTimeSignature,
  } = useScoreStore(
    useShallow((state) => ({
      activeDuration: state.activeDuration,
      activeHand: state.activeHand,
      strikeMode: state.strikeMode,
      setDuration: state.setDuration,
      setHand: state.setHand,
      setStrikeMode: state.setStrikeMode,
      setMeasureTimeSignature: state.setMeasureTimeSignature,
    })),
  );

  // Stable ref (the same measure object unless its notes mutate), so this
  // plain selector is safe from the object-identity re-render loop.
  const lastMeasure = useScoreStore((state) => state.score.measures.at(-1) ?? null);

  return (
    <section className="p-4 border-b bg-white" aria-label="Barra de herramientas">
      <fieldset className="mb-3">
        <legend className="text-xs text-gray-500 mb-1">Duración</legend>
        <div className="flex flex-wrap gap-1">
          {DURATIONS.map((duration) => (
            <button
              key={duration}
              type="button"
              aria-pressed={activeDuration === duration}
              className={activeDuration === duration ? buttonActive : buttonIdle}
              onClick={() => setDuration(duration)}
            >
              {DURATION_LABEL[duration]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mb-3">
        <legend className="text-xs text-gray-500 mb-1">Mano activa</legend>
        <div className="flex flex-wrap gap-1">
          {HANDS.map((hand) => (
            <button
              key={hand}
              type="button"
              aria-label={`Mano ${hand}`}
              aria-pressed={activeHand === hand}
              className={activeHand === hand ? buttonActive : buttonIdle}
              onClick={() => setHand(hand)}
            >
              {hand}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mb-3">
        <legend className="text-xs text-gray-500 mb-1">Tipo de golpe</legend>
        <div className="flex flex-wrap gap-1">
          {STRIKE_MODES.map((mode) => (
            <button
              key={mode}
              type="button"
              aria-pressed={strikeMode === mode}
              className={strikeMode === mode ? buttonActive : buttonIdle}
              onClick={() => setStrikeMode(mode)}
            >
              {STRIKE_LABEL[mode]}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mb-3">
        <legend className="text-xs text-gray-500 mb-1">Compás</legend>
        <select
          aria-label="Time signature"
          className="px-2 py-1 border border-gray-300 rounded text-sm bg-white"
          value={lastMeasure ? signatureLabel(lastMeasure.timeSignature) : ''}
          onChange={(e) => {
            if (!lastMeasure) return;
            const [num, den] = e.target.value
              .split('/')
              .map(Number) as [number, number];
            setMeasureTimeSignature(lastMeasure.id, [num, den]);
          }}
        >
          {TIME_SIGNATURES.map((sig) => (
            <option key={signatureLabel(sig)} value={signatureLabel(sig)}>
              {signatureLabel(sig)}
            </option>
          ))}
        </select>
      </fieldset>
    </section>
  );
};

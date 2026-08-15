import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { X } from 'lucide-react';

export interface InstructionsDialogProps {
  open: boolean;
  onClose: () => void;
}

const STEPS: ReadonlyArray<{ title: string; detail: string }> = [
  {
    title: 'Elegí el sonido de la próxima nota',
    detail:
      'En la barra de herramientas elegí la duración (Redonda a 32ª), la mano (R, L o Ambas) y el tipo de golpe (Normal, Ghost o Slap).',
  },
  {
    title: 'Agregá notas en el círculo',
    detail:
      'Hacé clic en una zona del handpan: el Ding central (D3) o cualquiera de las 8 notas periféricas. Cada clic agrega una nota al compás actual.',
  },
  {
    title: 'Ajustá las notas ya escritas',
    detail:
      'En "Notas del compás actual" podés alternar la mano de una nota (botón R/L) o eliminarla (✕) sin tocar el resto de la partitura.',
  },
  {
    title: 'Seguí el compás',
    detail:
      'El pentagrama muestra la partitura y el indicador de tiempos: "X tiempos restantes (4/4)" — o "sobre el compás" si te pasaste de duración.',
  },
  {
    title: 'Cambiá el compás',
    detail:
      'El selector Compás (4/4, 3/4, 2/4, 6/8, 12/8) cambia el tipo de compás del último compás.',
  },
  {
    title: 'Probalo',
    detail:
      'Combiná duraciones cortas y manos alternadas para armar ritmos: el círculo siempre usa la selección activa de la barra.',
  },
];

/**
 * Accessible usage instructions dialog. Renders nothing until `open`.
 * Closes on: ✕ button, click on the overlay, or Escape.
 */
export const InstructionsDialog = ({
  open,
  onClose,
}: InstructionsDialogProps): ReactNode => {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent): void => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="instructions-title"
        className="w-full max-w-md rounded-lg bg-white p-5 shadow-xl text-gray-800"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id="instructions-title" className="text-lg font-semibold">
            ¿Cómo usar el editor?
          </h2>
          <button
            type="button"
            aria-label="Cerrar instrucciones"
            className="rounded p-1 text-gray-500 hover:bg-gray-100 hover:text-gray-800 focus:outline-none focus:ring-1 focus:ring-gray-400"
            onClick={onClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <ol className="mt-3 flex flex-col gap-3 text-sm list-decimal list-inside">
          {STEPS.map(({ title, detail }) => (
            <li key={title}>
              <span className="font-medium">{title}: </span>
              {detail}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
};

export default InstructionsDialog;

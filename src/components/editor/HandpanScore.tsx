import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';
import { flattenScoreNotes, renderScore } from '@/core/vexflow/score-adapter';
import { summarizeMeasure } from '@/core/math/beats';
import { useScoreStore } from '@/store/useScoreStore';

export const HandpanScore = (): ReactNode => {
  const score = useScoreStore((state) => state.score);
  const containerRef = useRef<HTMLDivElement>(null);
  const notes = flattenScoreNotes(score);
  const lastMeasure = score.measures.at(-1) ?? null;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    renderScore(notes, container, score.handpanConfig);
  }, [notes, score.handpanConfig]);

  return (
    <section className="flex-1 overflow-auto" aria-label="Score editor">
      <div className="p-4 text-sm text-gray-500">
        <span className="font-medium">Partitura:</span> {score.title} —{' '}
        {score.measures.length} compás(es) · BPM {score.bpm} · {notes.length} nota(s)
        {lastMeasure ? ` · compás actual: ${summarizeMeasure(lastMeasure)}` : null}
      </div>
      <div
        ref={containerRef}
        className="m-4 border border-dashed border-gray-300 rounded-md min-h-[240px] flex items-center justify-center text-gray-400 bg-gray-50"
        aria-label="Pentagrama de una sola línea (VexFlow)"
      />
    </section>
  );
};

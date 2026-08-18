import type { ReactNode } from 'react';
import { Header } from '@/components/layout/Header';
import { Toolbar } from '@/components/toolbar/Toolbar';
import { CurrentMeasureNotes } from '@/components/toolbar/CurrentMeasureNotes';
import { HandpanDiagram } from '@/components/handpan/HandpanDiagram';
import { HandpanScore } from '@/components/editor/HandpanScore';
import { useScoreStore } from '@/store/useScoreStore';

export const App = (): ReactNode => {
  const handpanConfig = useScoreStore((s) => s.score.handpanConfig);

  return (
    <div className="flex flex-col h-full font-sans">
      <Header instrument={handpanConfig} />
      <main className="flex-1 overflow-hidden" aria-label="Score editor">
        <div className="flex h-full">
          {/* Left rail: configuration + instrument + current-measure notes.
              Fixed width so the score pane keeps a stable size while notes
              are added. Order: duration/hand/strike/time-signature toolbar,
              then the Handpan, then the notes of the current measure. */}
          <aside className="w-80 shrink-0 overflow-y-auto border-r border-slate-200 bg-white">
            <Toolbar />
            <HandpanDiagram />
            <CurrentMeasureNotes />
          </aside>
          {/* Score pane: owns its own scroll; the sheet itself is fixed-size. */}
          <section
            className="flex-1 overflow-y-auto bg-slate-100 p-4 md:p-6"
            aria-label="Área de partitura"
          >
            <HandpanScore />
          </section>
        </div>
      </main>
    </div>
  );
};

export default App;

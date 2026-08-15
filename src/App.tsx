import type { ReactNode } from 'react';
import { Header } from '@/components/layout/Header';
import { Toolbar } from '@/components/toolbar/Toolbar';
import { HandpanDiagram } from '@/components/handpan/HandpanDiagram';
import { HandpanScore } from '@/components/editor/HandpanScore';
import { useScoreStore } from '@/store/useScoreStore';

export const App = (): ReactNode => {
  const handpanConfig = useScoreStore((s) => s.score.handpanConfig);

  return (
    <div className="flex flex-col h-full font-sans">
      <Header instrument={handpanConfig} />
      <main className="flex-1 overflow-auto" aria-label="Score editor">
        <Toolbar />
        <HandpanDiagram />
        <HandpanScore />
      </main>
    </div>
  );
};

export default App;

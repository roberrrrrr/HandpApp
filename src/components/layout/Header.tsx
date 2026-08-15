import { useState } from 'react';
import type { ReactNode } from 'react';
import { HelpCircle, Music } from 'lucide-react';
import type { HandpanConfig } from '@/types/handpan';
import { InstructionsDialog } from '@/components/help/InstructionsDialog';

export interface HeaderProps {
  instrument: HandpanConfig;
}

export const Header = ({ instrument }: HeaderProps): ReactNode => {
  const [showInstructions, setShowInstructions] = useState(false);

  return (
    <header className="flex items-center justify-between px-4 py-3 border-b bg-handpan-body text-handpan-ding">
      <div className="flex items-center gap-3">
        <Music className="w-5 h-5" />
        <span className="font-semibold">Handpan Score Editor</span>
      </div>
      <div className="flex items-center gap-3">
        <span className="text-sm opacity-80">{instrument.name}</span>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => setShowInstructions(true)}
          className="flex items-center gap-1 px-2 py-1 rounded border border-current text-xs font-medium hover:bg-white/10 focus:outline-none focus:ring-1 focus:ring-current"
        >
          <HelpCircle className="w-4 h-4" />
          Cómo usar
        </button>
      </div>
      <InstructionsDialog
        open={showInstructions}
        onClose={() => setShowInstructions(false)}
      />
    </header>
  );
};

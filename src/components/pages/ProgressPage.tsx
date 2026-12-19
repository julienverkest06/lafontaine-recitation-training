import { PenLine } from 'lucide-react';
import type { RecitedVersesMap } from '../../types/poetry';
import { RecitedVersesList } from './RecitedVersesList';
import Card from '../ui/Card';

interface ProgressPageProps {
  versesCount: number;
  completedCount: number;
  totalFablesCount: number;
  recitedVerses: RecitedVersesMap;
  completedPoemIds: Set<number>;
  onGoToRecitation: () => void;
}

export function ProgressPage({
  versesCount,
  completedCount,
  totalFablesCount,
  recitedVerses,
  completedPoemIds,
  onGoToRecitation,
}: ProgressPageProps) {
  return (
    <Card className="w-full border border-accent-100/80 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-line-subtle">
        <div>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink-strong">
            Ma progression
          </h2>
          <p className="text-sm text-ink-body mt-1 tabular-nums">
            {completedCount} sur {totalFablesCount} fables maîtrisées · {versesCount} vers récités
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToRecitation}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-on-accent bg-accent-600 hover:bg-accent-700 rounded-lg shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
        >
          <PenLine className="w-4 h-4" aria-hidden="true" />
          Choisir une fable à réciter
        </button>
      </div>

      <RecitedVersesList
        versesCount={versesCount}
        recitedVerses={recitedVerses}
        isPoemCompleted={(poemId: number) => completedPoemIds.has(poemId)}
      />
    </Card>
  );
}

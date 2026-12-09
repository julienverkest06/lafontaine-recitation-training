import { PenLine } from 'lucide-react';
import type { RecitedVersesMap } from '../../types/poetry';
import { RecitedVersesList } from '../side-menu/RecitedVersesList';
import Card from '../ui/Card';

interface ProgressPageProps {
  versesCount: number;
  completedCount: number;
  totalFablesCount: number;
  recitedVerses: RecitedVersesMap;
  completedPoemIds: Set<string>;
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
    <Card className="w-full border border-indigo-100/80 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-gray-100">
        <div>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-gray-900">
            Ma progression
          </h2>
          <p className="text-sm text-gray-600 mt-1 tabular-nums">
            {completedCount} sur {totalFablesCount} fables maîtrisées · {versesCount} vers validés
            au total
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToRecitation}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
        >
          <PenLine className="w-4 h-4" aria-hidden="true" />
          Choisir une fable à réciter
        </button>
      </div>

      <RecitedVersesList
        versesCount={versesCount}
        recitedVerses={recitedVerses}
        isPoemCompleted={(poemId: string) => completedPoemIds.has(poemId)}
      />
    </Card>
  );
}

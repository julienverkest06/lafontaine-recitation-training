import { ChevronDown } from 'lucide-react';
import { Stats } from '../Stats';
import type { RecitedVersesMap } from '../../types/poetry';
import { cn } from '../../lib/utils';

interface RecitedVersesListProps {
  versesCount: number;
  recitedVerses: RecitedVersesMap;
  isPoemCompleted: (poemId: number) => boolean;
}

export function RecitedVersesList({
  versesCount,
  recitedVerses,
  isPoemCompleted,
}: RecitedVersesListProps) {
  const entries = Object.entries(recitedVerses);

  return (
    <div className="space-y-4">
      <Stats versesCount={versesCount} />

      <div className="space-y-2">
        {entries.length === 0 ? (
          <p className="text-ink-muted text-center italic text-sm">
            Aucun vers récité pour le moment
          </p>
        ) : (
          entries.map(([poemId, verses]) => {
            const numericId = Number.parseInt(poemId, 10);
            const isCompleted = !Number.isNaN(numericId) && isPoemCompleted(numericId);
            const uniqueCount = verses.lineIndices?.length ?? verses.lines.length;

            return (
              <details
                key={poemId}
                className={cn(
                  'group rounded-lg overflow-hidden',
                  isCompleted
                    ? 'bg-success-50 ring-1 ring-success-200'
                    : 'bg-surface-muted ring-1 ring-line/70'
                )}
              >
                <summary className="flex items-center gap-3 p-3 cursor-pointer hover:bg-success-100/50 transition-colors">
                  <span className="text-xl" aria-hidden="true">
                    {isCompleted ? '🎭' : '📝'}
                  </span>
                  <span
                    className={cn(
                      'font-serif font-medium flex-1 text-sm',
                      isCompleted ? 'text-success-800' : 'text-ink-verse'
                    )}
                  >
                    {verses.poemTitle}
                  </span>
                  <span className="text-xs text-ink-muted shrink-0 tabular-nums">
                    {uniqueCount} vers
                  </span>
                  <ChevronDown
                    className="w-4 h-4 text-ink-subtle transition-transform group-open:rotate-180 shrink-0"
                    aria-hidden="true"
                  />
                </summary>
                <div className="px-4 py-2 space-y-1 border-t border-line">
                  {verses.lines.map((line, index) => (
                    <div key={index} className="flex items-baseline gap-2 py-1 text-sm">
                      <span
                        className={cn(
                          'font-medium min-w-[1.5rem] text-right tabular-nums shrink-0',
                          isCompleted ? 'text-success-600' : 'text-accent-600'
                        )}
                      >
                        {index + 1}.
                      </span>
                      <p className="font-serif text-ink-secondary leading-relaxed">{line}</p>
                    </div>
                  ))}
                </div>
              </details>
            );
          })
        )}
      </div>
    </div>
  );
}

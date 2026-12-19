import { CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '../../lib/utils';

interface VerseProgressProps {
  isCorrect: boolean;
  verseNumber: number;
  opacity: number;
}

export function VerseProgress({ isCorrect, verseNumber, opacity }: VerseProgressProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-2 p-2 rounded-lg transition-colors',
        isCorrect ? 'bg-success-50 border border-success-200/70' : 'bg-surface border border-transparent'
      )}
      style={{ opacity: isCorrect ? 1 : opacity }}
    >
      {isCorrect ? (
        <CheckCircle2 className="w-4 h-4 text-success-500 shrink-0" aria-hidden="true" />
      ) : (
        <XCircle className="w-4 h-4 text-ink-faint shrink-0" aria-hidden="true" />
      )}
      <span
        className={cn(
          'font-serif text-xs tabular-nums',
          isCorrect ? 'text-success-600' : 'text-ink-body'
        )}
      >
        Vers {verseNumber}
      </span>
    </div>
  );
}

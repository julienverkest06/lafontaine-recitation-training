import { BookOpen } from 'lucide-react';

interface StatsProps {
  versesCount: number;
}

export function Stats({ versesCount }: StatsProps) {
  return (
    <div className="bg-accent-50 rounded-lg p-4 flex items-center gap-3 border border-accent-100/80">
      <BookOpen className="w-6 h-6 text-accent-600 shrink-0" aria-hidden="true" />
      <div>
        <div className="text-sm text-accent-900/80 font-medium">Total des vers récités</div>
        <div className="text-2xl font-bold text-ink-strong tabular-nums">{versesCount}</div>
      </div>
    </div>
  );
}

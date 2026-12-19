interface ProgressBarProps {
  progress: number;
  totalVerses: number;
  completedVerses: number;
}

export function ProgressBar({ progress, totalVerses, completedVerses }: ProgressBarProps) {
  return (
    <div className="flex items-center gap-3">
      <div className="h-2 w-20 sm:w-32 bg-surface-hover rounded-full overflow-hidden">
        <div
          className="h-full bg-success-500 transition-all duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>
      <span className="text-sm font-medium text-ink-body tabular-nums">
        {completedVerses}/{totalVerses}
      </span>
    </div>
  );
}

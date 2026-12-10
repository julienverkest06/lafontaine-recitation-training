import { ArrowLeft, ArrowRight } from 'lucide-react';

interface NavTarget {
  label: string;
  title: string;
  onClick: () => void;
}

interface PrevNextNavProps {
  ariaLabel: string;
  prev: NavTarget | null;
  next: NavTarget | null;
}

export function PrevNextNav({ ariaLabel, prev, next }: PrevNextNavProps) {
  if (!prev && !next) return null;

  return (
    <nav
      aria-label={ariaLabel}
      className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
    >
      {prev ? (
        <button
          type="button"
          onClick={prev.onClick}
          className="flex items-center gap-2 px-4 py-2.5 text-left rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ArrowLeft className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
          <div className="min-w-0">
            <div className="text-xs text-gray-500">{prev.label}</div>
            <div className="text-sm font-serif font-medium text-gray-800 truncate">
              {prev.title}
            </div>
          </div>
        </button>
      ) : (
        <span aria-hidden="true" />
      )}

      {next && (
        <button
          type="button"
          onClick={next.onClick}
          className="flex items-center justify-end gap-2 px-4 py-2.5 text-right rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <div className="min-w-0">
            <div className="text-xs text-gray-500">{next.label}</div>
            <div className="text-sm font-serif font-medium text-gray-800 truncate">
              {next.title}
            </div>
          </div>
          <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
        </button>
      )}
    </nav>
  );
}

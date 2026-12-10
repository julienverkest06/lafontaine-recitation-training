import { BookOpen, PenLine } from 'lucide-react';
import { toRomanNumeral } from '../../data/fablesQueries';
import type { Poem } from '../../types/poetry';

interface RelatedFablesSectionProps {
  heading: string;
  fables: Poem[];
  onReadPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
}

export function RelatedFablesSection({
  heading,
  fables,
  onReadPoem,
  onStartRecitation,
}: RelatedFablesSectionProps) {
  if (fables.length === 0) return null;

  return (
    <div className="mt-8 pt-6 border-t border-gray-100">
      <h3 className="font-serif text-lg font-semibold text-gray-900 mb-3">{heading}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {fables.map((poem) => (
          <div
            key={poem.id}
            className="p-3.5 rounded-lg bg-gray-50/80 border border-gray-200/80 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="font-serif font-medium text-gray-900 truncate">{poem.title}</div>
              <div className="text-xs text-gray-600 tabular-nums mt-0.5">
                Livre {toRomanNumeral(poem.livre)} · {poem.content.length} vers
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onReadPoem(poem)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <BookOpen className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                Lire
              </button>
              <button
                type="button"
                onClick={() => onStartRecitation(poem)}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                Réciter
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

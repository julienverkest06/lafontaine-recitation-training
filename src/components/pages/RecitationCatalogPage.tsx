import { useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Filter,
  PenLine,
  Search,
  Shuffle,
} from 'lucide-react';
import type { Poem, RecitedVersesMap } from '../../types/poetry';
import {
  getAvailableBooks,
  searchFables,
  sortFablesByBookOrder,
  toRomanNumeral,
} from '../../data/fablesQueries';
import { cn } from '../../lib/utils';
import { BookFilterBar } from '../ui/BookFilterBar';
import Card from '../ui/Card';

type SortOrder = 'book' | 'title' | 'length';

const SORT_LABELS: Record<SortOrder, string> = {
  book: 'Recueil',
  title: 'Titre',
  length: 'Longueur',
};

const NEXT_SORT: Record<SortOrder, SortOrder> = {
  book: 'title',
  title: 'length',
  length: 'book',
};

interface RecitationCatalogPageProps {
  poems: Poem[];
  lastPoem: Poem | null;
  recitedVerses: RecitedVersesMap;
  completedPoemIds: Set<number>;
  onSelectPoem: (poem: Poem, options?: { resume?: boolean }) => void;
  onReadPoem: (poem: Poem) => void;
  onRandomSelection: () => void;
}

export function RecitationCatalogPage({
  poems,
  lastPoem,
  recitedVerses,
  completedPoemIds,
  onSelectPoem,
  onReadPoem,
  onRandomSelection,
}: RecitationCatalogPageProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBook, setSelectedBook] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOrder>('book');

  const books = getAvailableBooks(poems);
  const filtered = searchFables(poems, searchTerm, {
    book: selectedBook,
    includeContent: true,
  });

  const filteredAndSortedPoems =
    sortBy === 'book'
      ? sortFablesByBookOrder(filtered)
      : filtered.toSorted((a, b) => {
          if (sortBy === 'length') {
            return b.content.length - a.content.length;
          }
          return a.title.localeCompare(b.title, 'fr');
        });

  const lastPoemEntry = lastPoem ? recitedVerses[String(lastPoem.id)] : undefined;
  const lastPoemCompleted = lastPoem ? completedPoemIds.has(lastPoem.id) : false;
  const lastPoemRecitedCount = lastPoemEntry?.lineIndices?.length ?? lastPoemEntry?.lines.length ?? 0;
  const canResumeLastPoem = Boolean(
    lastPoem && !lastPoemCompleted && lastPoemRecitedCount > 0 && lastPoemRecitedCount < lastPoem.content.length
  );

  return (
    <div className="space-y-6">
      {lastPoem && (
        <Card className="w-full border border-indigo-200/80 bg-indigo-50/40">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="min-w-0">
              <h2 className="font-serif text-lg font-semibold text-gray-900">
                {canResumeLastPoem
                  ? `Reprendre : ${lastPoem.title}`
                  : `Dernière fable : ${lastPoem.title}`}
              </h2>
              <p className="text-sm text-indigo-900/80 mt-0.5 tabular-nums">
                Livre {toRomanNumeral(lastPoem.livre)} · {lastPoem.content.length} vers
                {canResumeLastPoem
                  ? ` · ${lastPoemRecitedCount} vers récité${lastPoemRecitedCount > 1 ? 's' : ''}`
                  : lastPoemCompleted
                    ? ' · Maîtrisée'
                    : ''}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => onReadPoem(lastPoem)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-indigo-50/60 border border-gray-200 hover:border-indigo-300 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <BookOpen className="w-4 h-4 text-indigo-600" aria-hidden="true" />
                Lire
              </button>
              <button
                type="button"
                onClick={() => onSelectPoem(lastPoem, { resume: canResumeLastPoem })}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <PenLine className="w-4 h-4" aria-hidden="true" />
                {canResumeLastPoem ? 'Continuer la récitation' : 'Réciter'}
              </button>
            </div>
          </div>
        </Card>
      )}

      <Card className="w-full border border-indigo-100/80">
        <div className="flex flex-col gap-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-2xl font-serif font-semibold text-gray-900">
                Choisir une fable à réciter
              </h2>
              <p className="text-sm text-gray-600 mt-1 tabular-nums">
                {poems.length} fables disponibles · {completedPoemIds.size} maîtrisée
                {completedPoemIds.size > 1 ? 's' : ''}
              </p>
            </div>

            <button
              type="button"
              onClick={onRandomSelection}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200/80 rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Shuffle className="w-4 h-4" aria-hidden="true" />
              Fable aléatoire
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Rechercher un titre ou un vers..."
                aria-label="Rechercher une fable à réciter"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-2 pl-10 text-sm rounded-lg border border-gray-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 outline-none transition-all"
              />
              <Search
                className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              onClick={() => setSortBy(NEXT_SORT[sortBy])}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-medium text-gray-700 hover:text-indigo-700 bg-white rounded-lg border border-gray-200 hover:border-indigo-300 transition-colors shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              title={`Tri actuel : ${SORT_LABELS[sortBy]}`}
            >
              <Filter className="w-3.5 h-3.5" aria-hidden="true" />
              Tri : {SORT_LABELS[sortBy]}
            </button>
          </div>

          <BookFilterBar
            books={books}
            selectedBook={selectedBook}
            onSelectBook={setSelectedBook}
          />

          {filteredAndSortedPoems.length === 0 ? (
            <p className="text-center text-gray-500 font-serif py-10">
              Aucune fable ne correspond à votre recherche.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
              {filteredAndSortedPoems.map((poem) => {
                const isCompleted = completedPoemIds.has(poem.id);
                const entry = recitedVerses[String(poem.id)];
                const recitedCount = entry?.lineIndices?.length ?? entry?.lines.length ?? 0;

                return (
                  <button
                    type="button"
                    key={poem.id}
                    onClick={() => onSelectPoem(poem)}
                    className={cn(
                      'group text-left p-3.5 rounded-lg border transition-all flex items-center justify-between gap-3 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500',
                      isCompleted
                        ? 'bg-green-50/50 border-green-200/80 hover:border-green-400 hover:bg-green-50'
                        : 'bg-gray-50/70 border-gray-200/80 hover:border-indigo-300 hover:bg-indigo-50/40'
                    )}
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {isCompleted ? (
                        <CheckCircle2
                          className="w-4 h-4 text-green-600 shrink-0 mt-1"
                          aria-label="Fable maîtrisée"
                        />
                      ) : (
                        <PenLine
                          className="w-4 h-4 text-indigo-500 shrink-0 mt-1"
                          aria-hidden="true"
                        />
                      )}
                      <div className="min-w-0">
                        <h3 className="font-serif text-base font-medium text-gray-900 line-clamp-1">
                          {poem.title}
                        </h3>
                        <p className="text-xs text-gray-600 mt-0.5 tabular-nums">
                          Livre {toRomanNumeral(poem.livre)} · {poem.content.length} vers
                          {!isCompleted && recitedCount > 0
                            ? ` · ${recitedCount} récité${recitedCount > 1 ? 's' : ''}`
                            : ''}
                        </p>
                      </div>
                    </div>
                    <ArrowRight
                      className="w-4 h-4 text-gray-400 group-hover:text-indigo-600 shrink-0 transition-colors"
                      aria-hidden="true"
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}

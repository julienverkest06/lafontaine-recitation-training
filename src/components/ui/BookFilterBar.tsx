import { toRomanNumeral } from '../../data/fablesQueries';
import { cn } from '../../lib/utils';

interface BookFilterBarProps {
  books: number[];
  selectedBook: number | null;
  onSelectBook: (book: number | null) => void;
}

export function BookFilterBar({ books, selectedBook, onSelectBook }: BookFilterBarProps) {
  return (
    <fieldset
      className="flex flex-wrap gap-1.5 border-0 p-0 m-0"
      aria-label="Filtrer par livre"
    >
      <button
        type="button"
        onClick={() => onSelectBook(null)}
        aria-pressed={selectedBook === null}
        className={cn(
          'px-3 py-1 text-xs font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-1',
          selectedBook === null
            ? 'bg-accent-600 text-on-accent'
            : 'bg-surface-subtle text-ink-secondary hover:bg-surface-hover'
        )}
      >
        Tous les livres
      </button>
      {books.map((book) => (
        <button
          type="button"
          key={book}
          onClick={() => onSelectBook(book)}
          aria-pressed={selectedBook === book}
          className={cn(
            'px-3 py-1 text-xs font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-1',
            selectedBook === book
              ? 'bg-accent-600 text-on-accent'
              : 'bg-surface-subtle text-ink-secondary hover:bg-surface-hover'
          )}
        >
          Livre {toRomanNumeral(book)}
        </button>
      ))}
    </fieldset>
  );
}

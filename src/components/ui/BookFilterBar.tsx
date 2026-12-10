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
          'px-3 py-1 text-xs font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
          selectedBook === null
            ? 'bg-indigo-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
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
            'px-3 py-1 text-xs font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
            selectedBook === book
              ? 'bg-indigo-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          )}
        >
          Livre {toRomanNumeral(book)}
        </button>
      ))}
    </fieldset>
  );
}

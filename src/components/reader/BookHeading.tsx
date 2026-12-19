import { useState } from 'react';
import { toRomanNumeral } from '../../data/fablesQueries';
import { resolveCoverUrl } from './FableCover';

export const BOOK_HEADER_IMAGES: Readonly<Record<number, string>> = {
  1: 'books/livre-1.png',
  3: 'books/livre-3.png',
  4: 'books/livre-4.png',
  5: 'books/livre-5.png',
  6: 'books/livre-6.png',
  7: 'books/livre-7.png',
  8: 'books/livre-8.png',
  11: 'books/livre-11.png',
  12: 'books/livre-12.png',
};

interface BookHeadingProps {
  livre: number;
  fableCount: number;
}

export function BookHeading({ livre, fableCount }: BookHeadingProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const label = `Livre ${toRomanNumeral(livre)}`;
  const imagePath = BOOK_HEADER_IMAGES[livre];
  const resolvedUrl = imagePath ? resolveCoverUrl(imagePath) : '';
  const showImage = Boolean(resolvedUrl) && failedUrl !== resolvedUrl;

  return (
    <div className="flex flex-col items-center gap-2.5 pt-3 pb-1 text-center">
      {showImage ? (
        <h3 className="m-0 flex justify-center">
          <img
            src={resolvedUrl}
            alt={label}
            loading="lazy"
            decoding="async"
            onError={() => setFailedUrl(resolvedUrl)}
            className="theme-book-img h-32 sm:h-40 w-auto max-w-full object-contain select-none"
          />
        </h3>
      ) : (
        <h3 className="bookplate-chapter-title">
          <span className="bookplate-title-rule" aria-hidden="true">
            <span className="bookplate-title-line" />
            <svg width="6" height="6" viewBox="0 0 8 8" fill="currentColor">
              <rect x="4" y="0.5" width="4.95" height="4.95" transform="rotate(45 4 0.5)" />
            </svg>
          </span>
          <span>{label}</span>
          <span className="bookplate-title-rule" aria-hidden="true">
            <svg width="6" height="6" viewBox="0 0 8 8" fill="currentColor">
              <rect x="4" y="0.5" width="4.95" height="4.95" transform="rotate(45 4 0.5)" />
            </svg>
            <span className="bookplate-title-line" />
          </span>
        </h3>
      )}

      <div className="flex items-center justify-center gap-3 w-full max-w-xs">
        <span className="h-px flex-1 bg-ornament/80" aria-hidden="true" />
        <span className="text-xs text-accent-700 bg-surface/85 border border-ornament/70 px-2.5 py-0.5 rounded-full font-medium tabular-nums">
          {fableCount} fable{fableCount > 1 ? 's' : ''}
        </span>
        <span className="h-px flex-1 bg-ornament/80" aria-hidden="true" />
      </div>
    </div>
  );
}

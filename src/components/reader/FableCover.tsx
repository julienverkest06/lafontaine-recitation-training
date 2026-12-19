import { useState } from 'react';
import { cn } from '../../lib/utils';

interface FableCoverProps {
  cover?: string;
  title: string;
  variant?: 'featured' | 'compact';
  className?: string;
}

export function resolveCoverUrl(cover: string): string {
  const trimmed = cover.trim();
  if (!trimmed) {
    return '';
  }

  if (/^(?:https?:)?\/\/|^data:/i.test(trimmed)) {
    return trimmed;
  }

  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;

  if (trimmed.startsWith(normalizedBase)) {
    return trimmed;
  }

  return `${normalizedBase}${trimmed.replace(/^\/+/, '')}`;
}

export function FableCover({
  cover,
  title,
  variant = 'featured',
  className,
}: FableCoverProps) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const resolvedUrl = cover ? resolveCoverUrl(cover) : '';

  if (!resolvedUrl || failedUrl === resolvedUrl) {
    return null;
  }

  return (
    <figure
      className={cn(
        'flex justify-center',
        variant === 'featured' ? 'mb-6 sm:mb-8' : 'mb-5',
        className
      )}
    >
      <div className="theme-cover-frame overflow-hidden rounded-lg border border-accent-100/80 bg-surface-muted/70 max-w-full">
        <img
          src={resolvedUrl}
          alt={`Illustration de la fable « ${title} »`}
          loading="lazy"
          decoding="async"
          onError={() => setFailedUrl(resolvedUrl)}
          className={cn(
            'theme-cover-img block max-w-full w-auto h-auto object-contain',
            variant === 'featured'
              ? 'max-h-80 sm:max-h-[420px]'
              : 'max-h-56 sm:max-h-64'
          )}
        />
      </div>
    </figure>
  );
}

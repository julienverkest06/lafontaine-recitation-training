import { useEffect, useId, useRef, useState } from 'react';
import { Check, SwatchBook } from 'lucide-react';
import { getThemeDefinition, THEMES, type ThemeId } from '../data/themes';
import { cn } from '../lib/utils';

interface ThemeSwitcherProps {
  theme: ThemeId;
  onChange: (theme: ThemeId) => void;
}

export function ThemeSwitcher({ theme, onChange }: ThemeSwitcherProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const activeTheme = getThemeDefinition(theme);

  useEffect(() => {
    if (!open) return;

    const handlePointerDown = (event: MouseEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  const handleSelect = (nextTheme: ThemeId) => {
    onChange(nextTheme);
    setOpen(false);
    triggerRef.current?.focus();
  };

  return (
    <div ref={containerRef} className="relative inline-block">
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        aria-label={`Changer de thème (actuel : ${activeTheme.name})`}
        title={`Thème : ${activeTheme.name}`}
        className={cn(
          'inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-1',
          open
            ? 'bg-accent-50 text-accent-800 border-accent-300'
            : 'bg-surface text-ink-secondary border-line hover:bg-accent-50/70 hover:text-accent-700 hover:border-accent-300'
        )}
      >
        <SwatchBook className="w-3.5 h-3.5 text-accent-600 shrink-0" aria-hidden="true" />
        <span
          className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-full border shrink-0"
          style={{
            backgroundColor: activeTheme.preview.canvas,
            borderColor: activeTheme.preview.ornament,
          }}
          aria-hidden="true"
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: activeTheme.preview.accent }}
          />
        </span>
        <span>{activeTheme.shortName}</span>
      </button>

      {open && (
        <div
          id={menuId}
          role="menu"
          aria-label="Choisir un thème graphique"
          className="theme-popover absolute left-0 bottom-full mb-2 w-[min(20rem,calc(100vw-2rem))] sm:w-80 bg-surface-elevated border border-accent-200 rounded-lg shadow-xl p-1.5 z-50"
        >
          <div className="px-2.5 py-1.5 text-xs font-medium text-ink-muted border-b border-line-subtle mb-1">
            Thème graphique
          </div>
          {THEMES.map((candidate) => {
            const isActive = candidate.id === theme;
            return (
              <button
                key={candidate.id}
                type="button"
                role="menuitemradio"
                aria-checked={isActive}
                onClick={() => handleSelect(candidate.id)}
                className={cn(
                  'w-full flex items-center gap-3 px-2.5 py-2 rounded-md text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
                  isActive
                    ? 'bg-accent-50 text-accent-900'
                    : 'text-ink-secondary hover:bg-surface-muted'
                )}
              >
                <span
                  aria-hidden="true"
                  className="w-10 h-10 rounded border shrink-0 flex items-center justify-center p-1"
                  style={{
                    backgroundColor: candidate.preview.canvas,
                    borderColor: candidate.preview.ornament,
                  }}
                >
                  <span
                    className="w-full h-full rounded-[2px] border flex flex-col justify-center gap-1 px-1"
                    style={{
                      backgroundColor: candidate.preview.surface,
                      borderColor: candidate.preview.ornament,
                    }}
                  >
                    <span
                      className="block h-1 w-4/5 rounded-full"
                      style={{ backgroundColor: candidate.preview.accent }}
                    />
                    <span
                      className="block h-0.5 w-full rounded-full opacity-60"
                      style={{ backgroundColor: candidate.preview.ink }}
                    />
                  </span>
                </span>

                <span className="min-w-0 flex-1">
                  <span className="block font-serif text-sm font-semibold text-ink-strong leading-tight">
                    {candidate.name}
                  </span>
                  <span className="block text-xs text-ink-muted mt-0.5 leading-snug">
                    {candidate.description}
                  </span>
                </span>

                {isActive && (
                  <Check className="w-4 h-4 text-accent-600 shrink-0" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { Gamepad2 } from 'lucide-react';
import { staticPages, type StaticPageSlug } from '../data/staticPages';
import { getThemeDefinition, type ThemeId } from '../data/themes';
import type { GameId } from '../types/games';
import type { AppMode } from '../types/poetry';
import { cn } from '../lib/utils';
import { ThemeSwitcher } from './ThemeSwitcher';
import logoUrl from '../assets/logo.png';

interface FooterProps {
  mode: AppMode;
  theme: ThemeId;
  onThemeChange: (theme: ThemeId) => void;
  selectedGameId: GameId;
  selectedStaticSlug: StaticPageSlug | null;
  isFocused?: boolean;
  onNavigate: (mode: AppMode) => void;
  onSelectStaticPage: (slug: StaticPageSlug) => void;
}

const QUICK_LINKS: ReadonlyArray<{ mode: AppMode; label: string; href: string }> = [
  { mode: 'recite', label: 'Réciter', href: '#/reciter' },
  { mode: 'read', label: 'Lire le recueil', href: '#/lire' },
  { mode: 'illustrators', label: 'Illustrateurs', href: '#/illustrateurs' },
  { mode: 'blog', label: 'Blog', href: '#/blog' },
];

export function Footer({
  mode,
  theme,
  onThemeChange,
  selectedGameId,
  selectedStaticSlug,
  isFocused = false,
  onNavigate,
  onSelectStaticPage,
}: FooterProps) {
  const activeTheme = getThemeDefinition(theme);
  const handleModeClick = (event: React.MouseEvent<HTMLAnchorElement>, targetMode: AppMode) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onNavigate(targetMode);
  };

  const handleStaticClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    slug: StaticPageSlug
  ) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onSelectStaticPage(slug);
  };

  const isGamesActive = mode === 'games';

  return (
    <footer
      className={cn(
        'theme-footer relative z-30 mt-12 bg-surface/90 backdrop-blur-sm border-t border-accent-100/90 transition-opacity duration-200',
        isFocused && 'opacity-55 hover:opacity-100 focus-within:opacity-100'
      )}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          <div className="md:col-span-5 space-y-4">
            <div className="space-y-3">
              <a
                href="#/reciter"
                onClick={(event) => handleModeClick(event, 'recite')}
                className="inline-flex items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-2"
              >
                <img
                  src={logoUrl}
                  alt=""
                  aria-hidden="true"
                  width={36}
                  height={36}
                  className="theme-logo-img w-9 h-9 object-contain shrink-0"
                />
                <span className="text-lg font-serif font-semibold text-ink-strong tracking-tight">
                  Les Fables de La Fontaine
                </span>
              </a>
              <p className="text-sm text-ink-body leading-relaxed max-w-sm">
                Lire les vers annotés, découvrir les grands illustrateurs et s’entraîner à la
                récitation écrite ou vocale.
              </p>
            </div>
            <div>
              <ThemeSwitcher theme={theme} onChange={onThemeChange} />
            </div>
          </div>

          <nav aria-label="Explorer le site" className="md:col-span-3 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Explorer
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <a
                  href={`#/jeux/${selectedGameId}`}
                  aria-current={isGamesActive ? 'page' : undefined}
                  onClick={(event) => handleModeClick(event, 'games')}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-1',
                    isGamesActive
                      ? 'text-accent-700 font-semibold'
                      : 'text-ink-secondary hover:text-accent-700'
                  )}
                >
                  <Gamepad2 className="w-4 h-4 shrink-0 text-accent-600" aria-hidden="true" />
                  Jeux
                </a>
              </li>
              {QUICK_LINKS.map((item) => {
                const isActive = mode === item.mode;
                return (
                  <li key={item.mode}>
                    <a
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(event) => handleModeClick(event, item.mode)}
                      className={cn(
                        'inline-flex items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-1',
                        isActive
                          ? 'text-accent-700 font-semibold'
                          : 'text-ink-body hover:text-accent-700'
                      )}
                    >
                      {item.label}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>

          <nav aria-label="Informations" className="md:col-span-4 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Informations
            </h2>
            <ul className="space-y-2 text-sm">
              {staticPages.map((page) => {
                const isActive = mode === 'static' && selectedStaticSlug === page.slug;
                return (
                  <li key={page.slug}>
                    <a
                      href={`#/${page.slug}`}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={(event) => handleStaticClick(event, page.slug)}
                      className={cn(
                        'inline-flex items-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 focus-visible:ring-offset-1',
                        isActive
                          ? 'text-accent-700 font-semibold'
                          : 'text-ink-body hover:text-accent-700'
                      )}
                    >
                      {page.navLabel}
                    </a>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>

        <div className="mt-8 pt-6 border-t border-line-subtle flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-ink-muted">
          <p>Textes de Jean de La Fontaine (domaine public)</p>
          <p>{activeTheme.footerTagline}</p>
        </div>
      </div>
    </footer>
  );
}

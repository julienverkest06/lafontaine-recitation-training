import { useState } from 'react';
import {
  Award,
  BookOpen,
  Feather,
  Gamepad2,
  Menu,
  Newspaper,
  Palette,
  PenLine,
  X,
} from 'lucide-react';
import type { GameId } from '../types/games';
import type { AppMode } from '../types/poetry';
import { cn } from '../lib/utils';

interface NavItem {
  mode: AppMode;
  label: string;
  href: string;
  icon: typeof PenLine;
}

interface TopNavProps {
  mode: AppMode;
  selectedGameId: GameId;
  versesCount: number;
  completedCount: number;
  totalFablesCount: number;
  isFocused: boolean;
  onNavigate: (mode: AppMode) => void;
}

export function TopNav({
  mode,
  selectedGameId,
  versesCount,
  completedCount,
  totalFablesCount,
  isFocused,
  onNavigate,
}: TopNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const primaryNavItems: readonly NavItem[] = [
    { mode: 'recite', label: 'Réciter', href: '#/reciter', icon: PenLine },
    { mode: 'read', label: 'Lire', href: '#/lire', icon: BookOpen },
    { mode: 'games', label: 'Jeux', href: `#/jeux/${selectedGameId}`, icon: Gamepad2 },
    { mode: 'illustrators', label: 'Illustrateurs', href: '#/illustrateurs', icon: Palette },
    { mode: 'blog', label: 'Blog', href: '#/blog', icon: Newspaper },
  ];

  const handleLinkClick = (event: React.MouseEvent<HTMLAnchorElement>, targetMode: AppMode) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    setMobileMenuOpen(false);
    onNavigate(targetMode);
  };

  const isProgressActive = mode === 'progress';

  return (
    <header
      className={cn(
        'sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-indigo-100/90 shadow-xs transition-opacity duration-200',
        isFocused && 'opacity-55 hover:opacity-100 focus-within:opacity-100'
      )}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <a
          href="#/reciter"
          onClick={(event) => handleLinkClick(event, 'recite')}
          className="flex items-center gap-2.5 shrink-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2"
          aria-label="Les Fables de La Fontaine — Accueil Récitation"
        >
          <div className="relative" aria-hidden="true">
            <div className="w-9 h-9 bg-indigo-600 text-white rounded-lg shadow-xs flex items-center justify-center">
              <BookOpen className="w-4 h-4" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-amber-400 text-amber-950 rounded-full flex items-center justify-center shadow-xs">
              <Feather className="w-2.5 h-2.5" />
            </div>
          </div>
          <span className="text-lg font-serif font-bold text-gray-900 tracking-tight">
            La Fontaine
          </span>
        </a>

        <nav
          aria-label="Navigation principale"
          className="hidden md:flex items-center gap-1"
        >
          {primaryNavItems.map(({ mode: itemMode, label, href, icon: Icon }) => {
            const isActive = mode === itemMode;
            return (
              <a
                key={itemMode}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(event) => handleLinkClick(event, itemMode)}
                className={cn(
                  'inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-gray-700 hover:text-indigo-700 hover:bg-indigo-50/70'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {label}
              </a>
            );
          })}
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <a
            href="#/progression"
            aria-current={isProgressActive ? 'page' : undefined}
            onClick={(event) => handleLinkClick(event, 'progress')}
            title={`Progression : ${versesCount} vers récités · ${completedCount}/${totalFablesCount} fables maîtrisées`}
            className={cn(
              'inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border whitespace-nowrap transition-colors tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
              isProgressActive
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                : 'bg-indigo-50/70 text-indigo-800 border-indigo-200/80 hover:bg-indigo-100'
            )}
          >
            <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {versesCount} vers
            </span>
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-primary-nav"
            aria-label={mobileMenuOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-lg text-gray-700 hover:text-indigo-700 hover:bg-indigo-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-primary-nav"
          aria-label="Navigation mobile"
          className="md:hidden border-t border-indigo-100 bg-white px-4 py-3 space-y-1 shadow-md"
        >
          {primaryNavItems.map(({ mode: itemMode, label, href, icon: Icon }) => {
            const isActive = mode === itemMode;
            return (
              <a
                key={itemMode}
                href={href}
                aria-current={isActive ? 'page' : undefined}
                onClick={(event) => handleLinkClick(event, itemMode)}
                className={cn(
                  'flex items-center gap-2.5 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-1',
                  isActive
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-gray-700 hover:text-indigo-700 hover:bg-indigo-50/70'
                )}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                {label}
              </a>
            );
          })}
        </nav>
      )}
    </header>
  );
}

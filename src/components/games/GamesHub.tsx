import { Gamepad2, Trophy } from 'lucide-react';
import { findFableBySlug } from '../../data/fablesQueries';
import { GAMES_CATALOG } from '../../data/games';
import type { GameHighScoreMap, GameId } from '../../types/games';
import type { Poem } from '../../types/poetry';
import { cn } from '../../lib/utils';
import { CorbeauRenardGame } from './CorbeauRenardGame';

interface GamesHubProps {
  selectedGameId: GameId;
  highScores: GameHighScoreMap;
  poems: Poem[];
  onSelectGame: (gameId: GameId) => void;
  onHighScoreChange: (gameId: GameId, score: number) => void;
  onReadPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
}

export function GamesHub({
  selectedGameId,
  highScores,
  poems,
  onSelectGame,
  onHighScoreChange,
  onReadPoem,
  onStartRecitation,
}: GamesHubProps) {
  const activeGame =
    GAMES_CATALOG.find((game) => game.id === selectedGameId) ?? GAMES_CATALOG[0];
  const linkedPoem = activeGame ? findFableBySlug(poems, activeGame.fableSlug) : undefined;

  return (
    <div className="space-y-6">
      <div className="theme-card bg-surface/90 backdrop-blur-xs rounded-lg shadow-md border border-accent-100/80 p-4">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-accent-600" aria-hidden="true" />
            <h2 className="font-serif text-lg font-semibold text-ink-strong">
              Jeux des Fables
            </h2>
          </div>
          <span className="text-xs text-ink-muted tabular-nums">
            {GAMES_CATALOG.length}{' '}
            {GAMES_CATALOG.length > 1 ? 'jeux disponibles' : 'jeu disponible'}
          </span>
        </div>

        <div
          className={cn(
            'grid gap-3',
            GAMES_CATALOG.length > 1 ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
          )}
        >
          {GAMES_CATALOG.map((game) => {
            const isSelected = selectedGameId === game.id;
            const best = highScores[game.id] ?? 0;
            return (
              <button
                type="button"
                key={game.id}
                aria-label={`Sélectionner le jeu ${game.title}`}
                onClick={() => onSelectGame(game.id)}
                className={cn(
                  'text-left p-3.5 rounded-lg border transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
                  isSelected
                    ? 'bg-gold-50/90 border-gold-400 shadow-xs'
                    : 'bg-surface-muted/80 hover:bg-surface-subtle border-line'
                )}
              >
                <div className="flex items-start gap-3">
                  <span className="text-2xl leading-none" aria-hidden="true">
                    {game.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-serif font-semibold text-ink-strong">
                        {game.title}
                      </span>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gold-200/80 text-gold-950 shrink-0">
                        {game.techBadge}
                      </span>
                    </div>
                    <p className="text-xs text-ink-body mt-1 line-clamp-2">
                      {game.description}
                    </p>
                    {best > 0 && (
                      <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-accent-700 tabular-nums">
                        <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                        Meilleur score : {best}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {selectedGameId === 'corbeau-renard' && (
        <CorbeauRenardGame
          bestScore={highScores['corbeau-renard'] ?? 0}
          onHighScoreChange={(score) => onHighScoreChange('corbeau-renard', score)}
          onOpenFableReader={linkedPoem ? () => onReadPoem(linkedPoem) : undefined}
          onStartFableRecitation={linkedPoem ? () => onStartRecitation(linkedPoem) : undefined}
        />
      )}
    </div>
  );
}

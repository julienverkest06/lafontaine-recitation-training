export type GameId = 'corbeau-renard';

export interface GameDefinition {
  id: GameId;
  slug: string;
  title: string;
  subtitle: string;
  fableSlug: string;
  emoji: string;
  techBadge: string;
  description: string;
}

export type GameHighScoreMap = Partial<Record<GameId, number>>;

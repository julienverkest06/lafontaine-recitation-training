import { GAMES_CATALOG } from '../data/games';
import {
  DEFAULT_THEME_ID,
  isValidThemeId,
  THEME_STORAGE_KEY,
  type ThemeId,
} from '../data/themes';
import type { GameHighScoreMap, GameId } from '../types/games';
import type { Poem, ReaderPreferences, RecitedVerse, RecitedVersesMap } from '../types/poetry';

const VERSES_COUNT_KEY = 'recitedVerses';
const RECITED_VERSES_KEY = 'recitedVersesDetails';
const LAST_SELECTED_POEM_KEY = 'lastSelectedPoem';
const READER_PREFERENCES_KEY = 'readerPreferences';
const GAME_HIGH_SCORES_KEY = 'gameHighScores';

const VALID_GAME_IDS = new Set<string>(GAMES_CATALOG.map((game) => game.id));

const DEFAULT_READER_PREFERENCES: ReaderPreferences = {
  showLineNumbers: true,
  fontSize: 'md',
  view: 'single',
};

function safeGetItem(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetItem(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

function isValidGameId(key: string): key is GameId {
  return VALID_GAME_IDS.has(key);
}

export const getVersesCount = (): number => {
  const count = safeGetItem(VERSES_COUNT_KEY);
  const parsed = count ? Number.parseInt(count, 10) : 0;
  return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
};

export const incrementVersesCount = (amount: number = 1): number => {
  const currentCount = getVersesCount();
  const newCount = currentCount + amount;
  safeSetItem(VERSES_COUNT_KEY, newCount.toString());
  return newCount;
};

export const getRecitedVerses = (): RecitedVersesMap => {
  const raw = safeGetItem(RECITED_VERSES_KEY);
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }

    const sanitized: RecitedVersesMap = {};
    for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
      if (!value || typeof value !== 'object' || Array.isArray(value)) continue;
      const candidate = value as Partial<RecitedVerse>;
      if (typeof candidate.poemTitle !== 'string' || !Array.isArray(candidate.lines)) continue;

      const lines = candidate.lines.filter((line): line is string => typeof line === 'string');
      const lineIndices = Array.isArray(candidate.lineIndices)
        ? candidate.lineIndices.filter(
            (idx): idx is number => typeof idx === 'number' && Number.isInteger(idx) && idx >= 0
          )
        : undefined;

      sanitized[key] = lineIndices
        ? { poemTitle: candidate.poemTitle, lines, lineIndices }
        : { poemTitle: candidate.poemTitle, lines };
    }
    return sanitized;
  } catch {
    return {};
  }
};

export const addRecitedVerse = (
  poemId: number | string,
  poemTitle: string,
  line: string,
  lineIndex?: number
): RecitedVersesMap => {
  const key = String(poemId);
  const verses = getRecitedVerses();
  const existing = verses[key] ?? { poemTitle, lines: [] };

  const hasLine = existing.lines.includes(line);
  const nextLines = hasLine ? existing.lines : [...existing.lines, line];

  let nextLineIndices = existing.lineIndices;
  let indexAdded = false;
  if (typeof lineIndex === 'number' && Number.isInteger(lineIndex) && lineIndex >= 0) {
    const currentIndices = existing.lineIndices ?? [];
    if (!currentIndices.includes(lineIndex)) {
      nextLineIndices = [...currentIndices, lineIndex].toSorted((a, b) => a - b);
      indexAdded = true;
    }
  }

  if (!hasLine || indexAdded) {
    const updated: RecitedVersesMap = {
      ...verses,
      [key]: nextLineIndices
        ? { poemTitle, lines: nextLines, lineIndices: nextLineIndices }
        : { poemTitle, lines: nextLines },
    };
    safeSetItem(RECITED_VERSES_KEY, JSON.stringify(updated));
    return updated;
  }

  return verses;
};

export const isPoemCompleted = (
  poem: Pick<Poem, 'content'>,
  entry: RecitedVerse | undefined
): boolean => {
  if (!entry || poem.content.length === 0) return false;
  if (entry.lineIndices && entry.lineIndices.length >= poem.content.length) {
    return true;
  }
  const uniqueExpected = new Set(poem.content).size;
  return entry.lines.length >= uniqueExpected;
};

export const saveLastSelectedPoem = (poemId: number): void => {
  safeSetItem(LAST_SELECTED_POEM_KEY, poemId.toString());
};

export const getLastSelectedPoem = (): number | null => {
  const poemId = safeGetItem(LAST_SELECTED_POEM_KEY);
  if (!poemId) return null;
  const parsed = Number.parseInt(poemId, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

export const getReaderPreferences = (): ReaderPreferences => {
  const raw = safeGetItem(READER_PREFERENCES_KEY);
  if (!raw) return DEFAULT_READER_PREFERENCES;

  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      const candidate = parsed as Partial<ReaderPreferences>;
      return {
        showLineNumbers:
          typeof candidate.showLineNumbers === 'boolean'
            ? candidate.showLineNumbers
            : DEFAULT_READER_PREFERENCES.showLineNumbers,
        fontSize:
          candidate.fontSize === 'sm' ||
          candidate.fontSize === 'md' ||
          candidate.fontSize === 'lg'
            ? candidate.fontSize
            : DEFAULT_READER_PREFERENCES.fontSize,
        view:
          candidate.view === 'single' || candidate.view === 'anthology'
            ? candidate.view
            : DEFAULT_READER_PREFERENCES.view,
      };
    }
    return DEFAULT_READER_PREFERENCES;
  } catch {
    return DEFAULT_READER_PREFERENCES;
  }
};

export const saveReaderPreferences = (preferences: ReaderPreferences): void => {
  safeSetItem(READER_PREFERENCES_KEY, JSON.stringify(preferences));
};

export const getGameHighScores = (): GameHighScoreMap => {
  const raw = safeGetItem(GAME_HIGH_SCORES_KEY);
  if (!raw) return {};

  try {
    const parsed: unknown = JSON.parse(raw);
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const result: GameHighScoreMap = {};
      for (const [key, value] of Object.entries(parsed as Record<string, unknown>)) {
        if (
          isValidGameId(key) &&
          typeof value === 'number' &&
          Number.isFinite(value) &&
          value >= 0
        ) {
          result[key] = Math.floor(value);
        }
      }
      return result;
    }
    return {};
  } catch {
    return {};
  }
};

export const saveGameHighScore = (gameId: GameId, score: number): GameHighScoreMap => {
  const scores = getGameHighScores();
  const normalized = Math.max(0, Math.floor(score));
  const currentBest = scores[gameId] ?? 0;

  if (normalized > currentBest) {
    const updated: GameHighScoreMap = {
      ...scores,
      [gameId]: normalized,
    };
    safeSetItem(GAME_HIGH_SCORES_KEY, JSON.stringify(updated));
    return updated;
  }

  return scores;
};

export const getTheme = (): ThemeId => {
  const stored = safeGetItem(THEME_STORAGE_KEY);
  return isValidThemeId(stored) ? stored : DEFAULT_THEME_ID;
};

export const saveTheme = (theme: ThemeId): void => {
  safeSetItem(THEME_STORAGE_KEY, theme);
};

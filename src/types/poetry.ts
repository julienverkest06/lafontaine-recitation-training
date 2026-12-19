export type AppMode =
  | 'recite'
  | 'read'
  | 'games'
  | 'illustrators'
  | 'blog'
  | 'progress'
  | 'static';
export type ReaderViewMode = 'single' | 'anthology';
export type ReaderFontSize = 'sm' | 'md' | 'lg';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type CharMatchStatus = 'correct' | 'incorrect' | 'pending';
export type WordMatchStatus = 'matched' | 'pending' | 'missed';
export type RecitationMode = 'text' | 'voice';

export interface Poem {
  id: number;
  slug: string;
  title: string;
  author: string;
  content: string[];
  enrichedContent?: string[];
  year?: string;
  livre: number;
  number: number;
  sort: number;
  /** Path relative to `public/` (e.g. `covers/le-renard-et-la-cigogne.jpg`). Resolve with `${import.meta.env.BASE_URL}${poem.cover}` for non-root Vite `base`. */
  cover?: string;
}

export interface PoemDisplayProps {
  poem: Poem;
  validatedLines?: boolean[];
  currentTypedText?: string;
  currentLineIndex?: number;
  difficulty?: Difficulty;
  spokenWordStatuses?: WordMatchStatus[] | null;
}

export interface RecitationProps {
  poem: Poem | null;
  difficulty: Difficulty;
  onDifficultyChange: (difficulty: Difficulty) => void;
  onValidation: (validatedLines: boolean[]) => void;
  onTextChange?: (text: string, lineIndex: number) => void;
  onWordStatusesChange?: (statuses: WordMatchStatus[] | null, lineIndex: number) => void;
  onFocusChange?: (isFocused: boolean) => void;
  onResetProgress?: () => void;
  initialValidatedLines?: boolean[];
}

export interface RecitedVerse {
  poemTitle: string;
  lines: string[];
  lineIndices?: number[];
}

export type RecitedVersesMap = Record<string, RecitedVerse>;

export interface ReaderPreferences {
  showLineNumbers: boolean;
  fontSize: ReaderFontSize;
  view: ReaderViewMode;
}

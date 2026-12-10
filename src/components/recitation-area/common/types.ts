import type { Difficulty, Poem, WordMatchStatus } from '../../../types/poetry';

export interface RecitationState {
  recitation: string;
  validatedLines: boolean[];
  correctCount: number;
  currentLineIndex: number;
  currentSection: number;
}

export interface BaseRecitationProps {
  poem: Poem;
  difficulty: Difficulty;
  initialValidatedLines?: boolean[];
  onDifficultyChange: (difficulty: Difficulty) => void;
  onValidation: (validatedLines: boolean[]) => void;
  onTextChange: (text: string, lineIndex: number) => void;
  onFocusChange: (isFocused: boolean) => void;
  onModeSwitch: () => void;
}

export interface VoiceRecitationProps extends BaseRecitationProps {
  onWordStatusesChange?: (statuses: WordMatchStatus[] | null, lineIndex: number) => void;
}

export interface UseRecitationProps {
  poem: Poem | null;
  initialValidatedLines?: boolean[];
  onValidation: (validatedLines: boolean[]) => void;
  onTextChange: (text: string, lineIndex: number) => void;
}

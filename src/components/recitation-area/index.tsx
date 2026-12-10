import type { RecitationMode, RecitationProps } from '../../types/poetry';
import { TextRecitation } from './modes/text/TextRecitation';
import { VoiceRecitation } from './modes/voice/VoiceRecitation';

const noop = () => {};

interface RecitationAreaProps extends RecitationProps {
  mode: RecitationMode;
  onModeChange: (mode: RecitationMode) => void;
  sessionKey?: number;
}

export function RecitationArea({
  poem,
  mode,
  onModeChange,
  sessionKey = 0,
  difficulty,
  initialValidatedLines,
  onDifficultyChange,
  onValidation,
  onTextChange,
  onWordStatusesChange,
  onFocusChange,
  onResetProgress,
}: RecitationAreaProps) {
  if (!poem) return null;

  const toggleMode = () => {
    onResetProgress?.();
    onModeChange(mode === 'text' ? 'voice' : 'text');
  };

  const baseProps = {
    poem,
    difficulty,
    initialValidatedLines,
    onDifficultyChange,
    onValidation,
    onTextChange: onTextChange ?? noop,
    onFocusChange: onFocusChange ?? noop,
    onModeSwitch: toggleMode,
  };

  const instanceKey = `${poem.id}-${sessionKey}`;

  return mode === 'text' ? (
    <TextRecitation key={instanceKey} {...baseProps} />
  ) : (
    <VoiceRecitation
      key={instanceKey}
      {...baseProps}
      onWordStatusesChange={onWordStatusesChange}
    />
  );
}

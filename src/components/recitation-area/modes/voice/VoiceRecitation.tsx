import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  Bug,
  Cpu,
  Globe,
  Keyboard,
  Loader2,
  Mic,
  MicOff,
  Radio,
  RefreshCw,
  Sparkles,
} from 'lucide-react';
import type { VoiceRecitationProps } from '../../common/types';
import { useRecitation } from '../../common/useRecitation';
import { RecitationShell } from '../../common/RecitationShell';
import { useVoiceRecognition } from '../../useVoiceRecognition';
import { CompletionMessage } from '../../CompletionMessage';
import { VoiceDebugPanel } from './VoiceDebugPanel';
import { DEFAULT_VAD_THRESHOLD } from '../../../../services/speech/audioCapture';
import type {
  DebugLogLevel,
  EngineDebugLogEvent,
  SpeechEngineId,
  TranscriptEvent,
  WhisperModelVariant,
} from '../../../../services/speech/types';
import {
  alignTranscriptToPoem,
  type VoiceAlignmentResult,
} from '../../../../utils/phoneticAligner';
import { extractFableGlossary } from '../../../../data/lafontaineLexicon';
import {
  appendDebugEntry,
  createDebugEntry,
  isDebugEnabledInUrl,
  type DebugLogSource,
  type VoiceDebugEntry,
} from '../../../../utils/voiceDebugLogger';
import { cn } from '../../../../lib/utils';

export function VoiceRecitation({
  poem,
  difficulty,
  initialValidatedLines,
  onDifficultyChange,
  onValidation,
  onTextChange,
  onWordStatusesChange,
  onFocusChange,
  onModeSwitch,
}: VoiceRecitationProps) {
  const [engineId, setEngineId] = useState<SpeechEngineId>('web-speech');
  const [whisperModel, setWhisperModel] = useState<WhisperModelVariant>('base');
  const [vadThreshold, setVadThresholdState] = useState<number>(DEFAULT_VAD_THRESHOLD);
  const [debugMode, setDebugMode] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? isDebugEnabledInUrl(window.location.search, window.location.hash)
      : false
  );
  const [debugLogs, setDebugLogs] = useState<VoiceDebugEntry[]>([]);
  const [lastAlignment, setLastAlignment] = useState<VoiceAlignmentResult | null>(null);
  const [transcriptHistory, setTranscriptHistory] = useState<string[]>([]);
  const [rawTranscript, setRawTranscript] = useState('');
  const [isInterim, setIsInterim] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | undefined>(undefined);
  const resetBufferRef = useRef<() => void>(() => {});

  const {
    state,
    validateMultipleVerses,
    updateRecitation,
    getCurrentSectionLines,
    getOpacity,
    VERSES_PER_SECTION,
    restart,
  } = useRecitation({ poem, initialValidatedLines, onValidation, onTextChange });

  const isCompleted =
    state.correctCount === poem.content.length && state.correctCount > 0;

  const glossary = useMemo(() => extractFableGlossary(poem, 12), [poem]);

  const startOptions = useMemo(() => ({ vadThreshold }), [vadThreshold]);

  useEffect(() => {
    const syncDebugFromUrl = () => {
      if (isDebugEnabledInUrl(window.location.search, window.location.hash)) {
        setDebugMode(true);
      }
    };

    window.addEventListener('hashchange', syncDebugFromUrl);
    window.addEventListener('popstate', syncDebugFromUrl);
    return () => {
      window.removeEventListener('hashchange', syncDebugFromUrl);
      window.removeEventListener('popstate', syncDebugFromUrl);
    };
  }, []);

  const pushDebugLog = useCallback(
    (
      level: DebugLogLevel,
      source: DebugLogSource,
      message: string,
      details?: Record<string, unknown>
    ) => {
      setDebugLogs((prev) =>
        appendDebugEntry(prev, createDebugEntry(level, source, message, details))
      );
    },
    []
  );

  const handleEngineDebugLog = useCallback(
    (event: EngineDebugLogEvent) => {
      pushDebugLog(event.level, event.source, event.message, event.details);
    },
    [pushDebugLog]
  );

  const showTransientNotice = useCallback((message: string) => {
    window.clearTimeout(noticeTimerRef.current);
    setStatusNotice(message);
    noticeTimerRef.current = window.setTimeout(() => {
      setStatusNotice(null);
    }, 2800);
  }, []);

  useEffect(() => {
    return () => {
      window.clearTimeout(noticeTimerRef.current);
    };
  }, []);

  const handleRestart = useCallback(() => {
    restart();
    resetBufferRef.current();
    setTranscriptHistory([]);
    setRawTranscript('');
    setIsInterim(false);
    setLastAlignment(null);
    setStatusNotice(null);
    onWordStatusesChange?.(null, 0);
    pushDebugLog('info', 'ui', 'Récitation vocale réinitialisée.');
  }, [onWordStatusesChange, pushDebugLog, restart]);

  const handleTranscript = useCallback(
    (event: TranscriptEvent) => {
      setRawTranscript(event.text);
      setIsInterim(!event.isFinal);

      const alignment = alignTranscriptToPoem(
        event.alternatives,
        poem.content,
        state.currentLineIndex,
        difficulty
      );
      setLastAlignment(alignment);

      pushDebugLog(
        'info',
        'aligner',
        `Alignement vers #${state.currentLineIndex + 1} : validés=${alignment.matchedVersesCount}, nettoyé=« ${alignment.bestCleanedText} »`,
        {
          restartDetected: alignment.restartDetected,
          removedFillers: alignment.removedFillers,
          wordStatuses: alignment.currentLineWordStatuses,
        }
      );

      if (alignment.resetFableRequested) {
        handleRestart();
        showTransientNotice('Commande vocale : récitation redémarrée depuis le début');
        return;
      }

      if (alignment.restartDetected) {
        showTransientNotice('Reprise détectée — tentative précédente ignorée');
      } else if (alignment.removedFillers.length > 0) {
        showTransientNotice('Hésitation filtrée automatiquement');
      }

      if (alignment.matchedVersesCount > 0) {
        const validated = validateMultipleVerses(alignment.matchedVersesCount);
        resetBufferRef.current();
        setTranscriptHistory((prev) => [...prev, ...validated]);
        setRawTranscript(alignment.remainingTranscript);
        setIsInterim(false);
        const nextIndex = state.currentLineIndex + alignment.matchedVersesCount;
        onWordStatusesChange?.(
          alignment.remainingTranscript ? alignment.currentLineWordStatuses : null,
          nextIndex
        );
        updateRecitation(alignment.remainingTranscript, nextIndex);
        if (alignment.matchedVersesCount > 1) {
          showTransientNotice(`${alignment.matchedVersesCount} vers validés en continu`);
        }
        return;
      }

      updateRecitation(alignment.bestCleanedText);
      onWordStatusesChange?.(alignment.currentLineWordStatuses, state.currentLineIndex);
    },
    [
      difficulty,
      handleRestart,
      onWordStatusesChange,
      poem.content,
      pushDebugLog,
      showTransientNotice,
      state.currentLineIndex,
      updateRecitation,
      validateMultipleVerses,
    ]
  );

  const {
    isListening,
    isLoadingModel,
    isSupported,
    status,
    errorMessage,
    modelProgress,
    inferenceDevice,
    audioState,
    telemetry,
    engineLabel,
    toggleMicrophone,
    stopListening,
    resetTranscriptBuffer,
    setVadThreshold,
    flushAudioNow,
  } = useVoiceRecognition({
    onTranscript: handleTranscript,
    onDebugLog: handleEngineDebugLog,
    startOptions,
    engineId,
    whisperModel,
  });

  useEffect(() => {
    resetBufferRef.current = resetTranscriptBuffer;
  }, [resetTranscriptBuffer]);

  const activeFocus = (isListening || isLoadingModel) && !isCompleted;

  useEffect(() => {
    onFocusChange(activeFocus);
  }, [activeFocus, onFocusChange]);

  useEffect(() => {
    return () => {
      onFocusChange(false);
      onWordStatusesChange?.(null, 0);
    };
  }, [onFocusChange, onWordStatusesChange]);

  useEffect(() => {
    if (isCompleted) {
      stopListening();
      onWordStatusesChange?.(null, state.currentLineIndex);
    }
  }, [isCompleted, onWordStatusesChange, state.currentLineIndex, stopListening]);

  if (isCompleted) {
    return <CompletionMessage poemTitle={poem.title} versesCount={poem.content.length} />;
  }

  const displayedLiveText = rawTranscript || state.recitation;

  return (
    <RecitationShell
      heading="Récitation vocale"
      isFocused={activeFocus}
      isDirty={isListening || state.correctCount > 0}
      difficulty={difficulty}
      onDifficultyChange={onDifficultyChange}
      onModeSwitch={() => {
        stopListening();
        onWordStatusesChange?.(null, 0);
        onModeSwitch();
      }}
      onRestart={() => {
        stopListening();
        handleRestart();
      }}
      modeSwitchTitle="Passer en mode texte"
      modeSwitchIcon={<Keyboard className="w-4 h-4" aria-hidden="true" />}
      modeSwitchTooltip={
        <div className="flex items-center gap-2">
          <span>Retour au mode texte</span>
          <span className="px-1.5 py-0.5 text-xs bg-gold-500 text-on-gold rounded-full">
            Clavier
          </span>
        </div>
      }
      totalVerses={poem.content.length}
      completedVerses={state.correctCount}
      sectionLines={getCurrentSectionLines()}
      currentSection={state.currentSection}
      versesPerSection={VERSES_PER_SECTION}
      getOpacity={getOpacity}
    >
      <div className="relative bg-surface-muted rounded-lg p-5 flex flex-col gap-4 border border-line/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <fieldset
              className="inline-flex rounded-lg border border-line bg-surface p-0.5 m-0"
              aria-label="Moteur de reconnaissance vocale"
            >
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  setEngineId('web-speech');
                  pushDebugLog('info', 'ui', 'Moteur sélectionné : Web Speech (Navigateur)');
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                  engineId === 'web-speech'
                    ? 'bg-accent-600 text-on-accent'
                    : 'text-ink-body hover:text-ink-strong'
                )}
              >
                <Globe className="w-3.5 h-3.5" aria-hidden="true" />
                Web Speech (0 Mo)
              </button>
              <button
                type="button"
                onClick={() => {
                  stopListening();
                  setEngineId('whisper-webgpu');
                  pushDebugLog('info', 'ui', `Moteur sélectionné : Whisper Local (${whisperModel})`);
                }}
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md transition-colors',
                  engineId === 'whisper-webgpu'
                    ? 'bg-accent-600 text-on-accent'
                    : 'text-ink-body hover:text-ink-strong'
                )}
              >
                <Cpu className="w-3.5 h-3.5" aria-hidden="true" />
                Whisper Local (IA)
              </button>
            </fieldset>

            {engineId === 'whisper-webgpu' && (
              <select
                aria-label="Taille du modèle Whisper"
                value={whisperModel}
                onChange={(e) => {
                  stopListening();
                  const next = e.target.value as WhisperModelVariant;
                  setWhisperModel(next);
                  pushDebugLog('info', 'ui', `Modèle Whisper changé : ${next}`);
                }}
                className="h-7 px-2 text-xs rounded-lg border border-line bg-surface text-ink-secondary focus:outline-none focus:ring-2 focus:ring-accent-500"
              >
                <option value="base">Whisper Base (~85 Mo, rapide)</option>
                <option value="small">Whisper Small (~240 Mo, précis)</option>
              </select>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => setDebugMode((prev) => !prev)}
              aria-pressed={debugMode}
              className={cn(
                'inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-medium transition-colors',
                debugMode
                  ? 'bg-slate-900 text-amber-300 border-slate-700'
                  : 'bg-surface text-ink-body border-line hover:bg-surface-subtle'
              )}
              title="Activer la console de diagnostic et le simulateur vocal"
            >
              <Bug className="w-3.5 h-3.5" aria-hidden="true" />
              Diagnostic
            </button>

            {isListening && (
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-medium',
                  audioState.speechDetected
                    ? 'bg-success-50 text-success-700 border-success-200'
                    : audioState.micActive
                      ? 'bg-warning-50 text-warning-700 border-warning-200'
                      : 'bg-surface-subtle text-ink-body border-line'
                )}
              >
                <Radio
                  className={cn(
                    'w-3 h-3',
                    audioState.speechDetected && 'animate-pulse text-success-600'
                  )}
                  aria-hidden="true"
                />
                {audioState.speechDetected
                  ? 'Parole détectée'
                  : audioState.micActive
                    ? 'Micro actif — parlez'
                    : 'Connexion micro…'}
              </span>
            )}

            {statusNotice && (
              <output className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-accent-50 text-accent-700 border border-accent-200 font-medium">
                <RefreshCw className="w-3 h-3" aria-hidden="true" />
                {statusNotice}
              </output>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-surface border border-line">
            <Sparkles className="w-3 h-3 text-accent-500" aria-hidden="true" />
            {engineLabel}
            {engineId === 'whisper-webgpu' && inferenceDevice
              ? ` · ${inferenceDevice.toUpperCase()}`
              : ''}
            {' · '}Filtre hésitations &amp; phonétique La Fontaine
          </span>
        </div>

        {isLoadingModel && (
          <div className="w-full space-y-1">
            <div className="flex items-center justify-between text-xs text-accent-700">
              <span className="inline-flex items-center gap-1.5">
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                Chargement du modèle Whisper (mis en cache navigateur)…
              </span>
              {modelProgress !== null && <span className="tabular-nums">{modelProgress}%</span>}
            </div>
            <div className="h-1.5 w-full bg-accent-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-accent-600 transition-all duration-300"
                style={{ width: `${modelProgress ?? 15}%` }}
              />
            </div>
          </div>
        )}

        <div
          aria-live="polite"
          className={cn(
            'min-h-28 w-full rounded-lg border bg-surface p-4 flex flex-col justify-between transition-colors',
            isListening ? 'border-accent-300 ring-2 ring-accent-50' : 'border-line'
          )}
        >
          <div className="space-y-1.5">
            <div className="text-xs font-medium uppercase tracking-wide text-ink-muted tabular-nums">
              Texte dicté en direct (vers {state.currentLineIndex + 1}/{poem.content.length})
            </div>
            {displayedLiveText ? (
              <p
                className={cn(
                  'theme-verse-text text-lg font-serif leading-relaxed',
                  isInterim ? 'text-accent-700 italic' : 'text-ink-strong'
                )}
              >
                {displayedLiveText}
              </p>
            ) : (
              <p className="text-base font-serif text-ink-muted italic">
                {!isSupported
                  ? "La reconnaissance vocale n'est pas disponible sur ce navigateur."
                  : isLoadingModel
                    ? 'Initialisation du modèle IA local en cours…'
                    : isListening
                      ? 'En écoute… commencez à réciter le vers à voix haute'
                      : 'Cliquez sur le micro ci-dessous puis récitez le vers à voix haute'}
              </p>
            )}
          </div>

          {state.recitation &&
            rawTranscript &&
            state.recitation !== rawTranscript.toLowerCase().trim() && (
              <p className="mt-2 pt-2 border-t border-line-subtle text-xs text-ink-muted">
                Analysé après filtrage :{' '}
                <span className="font-medium text-accent-700">{state.recitation}</span>
              </p>
            )}
        </div>

        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-lg border border-danger-200 bg-danger-50 p-3 text-xs text-danger-700"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={toggleMicrophone}
            disabled={!isSupported}
            className={cn(
              'inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-xs',
              isListening
                ? 'bg-danger-100 hover:bg-danger-200 text-danger-700 ring-4 ring-danger-50'
                : 'bg-accent-600 hover:bg-accent-700 text-on-accent'
            )}
            title={isListening ? "Arrêter l'écoute" : 'Commencer la dictée'}
            aria-label={isListening ? "Arrêter l'écoute" : 'Commencer la dictée'}
          >
            {isLoadingModel ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" aria-hidden="true" />
                Chargement…
              </>
            ) : isListening ? (
              <>
                <MicOff className="w-5 h-5" aria-hidden="true" />
                Arrêter l'écoute
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" aria-hidden="true" />
                Commencer la dictée
              </>
            )}
          </button>
        </div>
      </div>

      {debugMode && (
        <VoiceDebugPanel
          poemTitle={poem.title}
          poemLines={poem.content}
          currentLineIndex={state.currentLineIndex}
          glossary={glossary}
          engineId={engineId}
          status={status}
          inferenceDevice={inferenceDevice}
          errorMessage={errorMessage}
          audioState={audioState}
          telemetry={telemetry}
          vadThreshold={vadThreshold}
          lastAlignment={lastAlignment}
          logs={debugLogs}
          onVadThresholdChange={(next) => {
            setVadThresholdState(next);
            setVadThreshold(next);
          }}
          onFlushAudioNow={flushAudioNow}
          onSimulateTranscript={(text) => {
            pushDebugLog('info', 'ui', `Dictée simulée injectée : « ${text} »`);
            handleTranscript({
              text,
              alternatives: [text],
              isFinal: true,
              confidence: 1,
            });
          }}
          onClearLogs={() => setDebugLogs([])}
          onAddLog={(level, msg) => pushDebugLog(level, 'ui', msg)}
        />
      )}

      {transcriptHistory.length > 0 && (
        <div className="mt-4 space-y-1.5">
          {transcriptHistory.slice(-4).map((transcript, index) => (
            <p key={index} className="text-sm text-success-700/90 font-serif italic">
              ✓ {transcript}
            </p>
          ))}
        </div>
      )}
    </RecitationShell>
  );
}

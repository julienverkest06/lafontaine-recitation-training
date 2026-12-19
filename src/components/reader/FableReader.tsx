import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  PenLine,
} from 'lucide-react';
import type { Poem, ReaderFontSize, ReaderPreferences } from '../../types/poetry';
import { formatFableReference, getAdjacentFables } from '../../data/fablesQueries';
import { countEnrichedTerms } from '../../utils/enrichedText';
import Card from '../ui/Card';
import { PrevNextNav } from '../ui/PrevNextNav';
import { EnrichedVerses } from './EnrichedVerses';
import { FableCover } from './FableCover';
import { ReaderControls } from './ReaderControls';

interface FableReaderProps {
  poem: Poem;
  poems: Poem[];
  preferences: ReaderPreferences;
  isCompleted: boolean;
  onPreferencesChange: (next: ReaderPreferences) => void;
  onSelectPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
  onBackToAnthology?: () => void;
}

const FONT_SIZE_CLASSES: Record<ReaderFontSize, string> = {
  sm: 'text-lg leading-relaxed',
  md: 'text-xl leading-relaxed',
  lg: 'text-2xl leading-loose',
};

export function FableReader({
  poem,
  poems,
  preferences,
  isCompleted,
  onPreferencesChange,
  onSelectPoem,
  onStartRecitation,
  onBackToAnthology,
}: FableReaderProps) {
  const { prev, next } = getAdjacentFables(poems, poem.id);
  const definitionsCount = countEnrichedTerms(poem.enrichedContent);

  return (
    <div className="space-y-6">
      <Card className="w-full border border-accent-100/80">
        <div className="flex flex-col gap-4 pb-6 mb-6 border-b border-line-subtle">
          {onBackToAnthology && (
            <div>
              <button
                type="button"
                onClick={onBackToAnthology}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-700 hover:text-accent-900 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                Retour au recueil
              </button>
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <ReaderControls
              preferences={preferences}
              onChange={onPreferencesChange}
            />

            <button
              type="button"
              onClick={() => onStartRecitation(poem)}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-on-accent bg-accent-600 hover:bg-accent-700 rounded-lg shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
            >
              <PenLine className="w-4 h-4" aria-hidden="true" />
              Réciter cette fable
            </button>
          </div>

          <div className="flex items-start gap-3 pt-2">
            <div className="p-2.5 rounded-lg bg-accent-50 text-accent-600 shrink-0 mt-0.5">
              <BookOpen className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-3xl font-serif font-semibold text-ink-strong">
                  {poem.title}
                </h2>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium bg-success-100 text-success-800 rounded-full">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Maîtrisée
                  </span>
                )}
              </div>
              <p className="text-base text-ink-body mt-1 tabular-nums">
                {poem.author} · {formatFableReference(poem)}
                {poem.year ? ` (${poem.year})` : ''} · {poem.content.length} vers
              </p>
              {definitionsCount > 0 && (
                <p className="text-xs text-accent-700 mt-1 tabular-nums">
                  Survolez, sélectionnez au clavier ou touchez les mots soulignés en pointillés pour
                  afficher leur définition ({definitionsCount} terme
                  {definitionsCount > 1 ? 's' : ''}).
                </p>
              )}
            </div>
          </div>
        </div>

        <FableCover cover={poem.cover} title={poem.title} variant="featured" />

        <EnrichedVerses
          poem={poem}
          as="article"
          ariaLabel={poem.title}
          showLineNumbers={preferences.showLineNumbers}
          verseClassName={FONT_SIZE_CLASSES[preferences.fontSize]}
          containerClassName="space-y-2.5 px-1 sm:px-4"
          lineGapClassName="gap-4"
          lineNumberWidthClassName="w-7"
        />

        <PrevNextNav
          ariaLabel="Navigation entre les fables"
          prev={
            prev
              ? {
                  label: 'Fable précédente',
                  title: prev.title,
                  onClick: () => onSelectPoem(prev),
                }
              : null
          }
          next={
            next
              ? {
                  label: 'Fable suivante',
                  title: next.title,
                  onClick: () => onSelectPoem(next),
                }
              : null
          }
        />
      </Card>
    </div>
  );
}

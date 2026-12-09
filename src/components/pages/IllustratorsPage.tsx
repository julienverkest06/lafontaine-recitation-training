import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Palette,
  PenLine,
} from 'lucide-react';
import {
  ILLUSTRATOR_CENTURIES,
  illustrators,
  type Illustrator,
  type IllustratorCentury,
} from '../../data/illustrators';
import { findFableBySlug, toRomanNumeral } from '../../data/fablesQueries';
import type { Poem } from '../../types/poetry';
import { cn } from '../../lib/utils';
import Card from '../ui/Card';

interface IllustratorsPageProps {
  selectedSlug: string | null;
  poems: Poem[];
  onSelectIllustrator: (slug: string | null) => void;
  onReadPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
}

export function IllustratorsPage({
  selectedSlug,
  poems,
  onSelectIllustrator,
  onReadPoem,
  onStartRecitation,
}: IllustratorsPageProps) {
  const [selectedCentury, setSelectedCentury] = useState<IllustratorCentury | null>(null);

  const activeIllustrator = selectedSlug
    ? illustrators.find((item) => item.slug === selectedSlug) ?? null
    : null;

  if (activeIllustrator) {
    const currentIndex = illustrators.findIndex((item) => item.slug === activeIllustrator.slug);
    const prevIllustrator = currentIndex > 0 ? illustrators[currentIndex - 1] : null;
    const nextIllustrator =
      currentIndex >= 0 && currentIndex < illustrators.length - 1
        ? illustrators[currentIndex + 1]
        : null;

    return (
      <IllustratorDetailView
        illustrator={activeIllustrator}
        prevIllustrator={prevIllustrator}
        nextIllustrator={nextIllustrator}
        poems={poems}
        onBack={() => onSelectIllustrator(null)}
        onSelectIllustrator={onSelectIllustrator}
        onReadPoem={onReadPoem}
        onStartRecitation={onStartRecitation}
      />
    );
  }

  const filtered = selectedCentury
    ? illustrators.filter((item) => item.century === selectedCentury)
    : illustrators;

  return (
    <div className="space-y-6">
      <Card className="w-full border border-indigo-100/80">
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-gray-900">
              Les Illustrateurs des Fables
            </h2>
            <p className="text-sm text-gray-600 mt-1.5 max-w-2xl leading-relaxed">
              De la gravure sur cuivre de 1668 aux eaux-fortes du XXe siècle, chaque époque a
              redonné visage aux animaux de Jean de La Fontaine.
            </p>
          </div>

          <fieldset
            className="flex flex-wrap gap-1.5 border-0 p-0 m-0"
            aria-label="Filtrer par siècle"
          >
            <button
              type="button"
              onClick={() => setSelectedCentury(null)}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-full transition-colors',
                selectedCentury === null
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              Tous les siècles ({illustrators.length})
            </button>
            {ILLUSTRATOR_CENTURIES.map((century) => (
              <button
                type="button"
                key={century}
                onClick={() => setSelectedCentury(century)}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded-full transition-colors',
                  selectedCentury === century
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {century} siècle
              </button>
            ))}
          </fieldset>
        </div>
      </Card>

      <Card className="w-full border border-indigo-100/80 p-0 overflow-hidden">
        <ul className="divide-y divide-gray-100">
          {filtered.map((item) => (
            <li key={item.slug}>
              <button
                type="button"
                onClick={() => onSelectIllustrator(item.slug)}
                className="w-full text-left p-5 sm:p-6 hover:bg-indigo-50/40 transition-colors flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6 group"
              >
                <div className="sm:w-28 shrink-0">
                  <div className="font-serif text-lg font-semibold text-indigo-700 tabular-nums">
                    {item.editionYear}
                  </div>
                  <div className="text-xs text-gray-500 mt-0.5">{item.century} siècle</div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                    <h3 className="font-serif text-xl font-semibold text-gray-900">
                      {item.name}
                    </h3>
                    <span className="text-xs text-gray-500 tabular-nums">{item.lifespan}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1.5 leading-relaxed">{item.summary}</p>
                  <p className="text-xs text-indigo-700/90 font-medium mt-2">{item.technique}</p>
                </div>

                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 group-hover:text-indigo-800 shrink-0">
                  Découvrir
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

interface IllustratorDetailViewProps {
  illustrator: Illustrator;
  prevIllustrator: Illustrator | null;
  nextIllustrator: Illustrator | null;
  poems: Poem[];
  onBack: () => void;
  onSelectIllustrator: (slug: string | null) => void;
  onReadPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
}

function IllustratorDetailView({
  illustrator,
  prevIllustrator,
  nextIllustrator,
  poems,
  onBack,
  onSelectIllustrator,
  onReadPoem,
  onStartRecitation,
}: IllustratorDetailViewProps) {
  const relatedFables = illustrator.notableFableSlugs
    .map((slug) => findFableBySlug(poems, slug))
    .filter((poem): poem is Poem => poem !== undefined);

  return (
    <div className="space-y-6">
      <Card className="w-full border border-indigo-100/80">
        <div className="pb-6 mb-6 border-b border-gray-100 space-y-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            Tous les illustrateurs
          </button>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-indigo-50 text-indigo-600 shrink-0 mt-0.5">
              <Palette className="w-6 h-6" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="text-3xl font-serif font-semibold text-gray-900">
                {illustrator.name}
              </h2>
              <p className="text-sm text-gray-600 mt-1 tabular-nums">
                {illustrator.lifespan} · Édition {illustrator.editionYear} —{' '}
                {illustrator.editionTitle}
              </p>
              <p className="text-xs font-medium text-indigo-700 mt-1.5">
                Technique : {illustrator.technique}
              </p>
            </div>
          </div>
        </div>

        <article className="max-w-3xl space-y-6">
          <div className="space-y-4 text-base text-gray-700 leading-relaxed">
            {illustrator.biography.map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
          </div>

          <div className="pt-2">
            <h3 className="font-serif text-lg font-semibold text-gray-900 mb-3">
              Repères stylistiques
            </h3>
            <ul className="space-y-2 text-sm text-gray-700">
              {illustrator.signatureTraits.map((trait, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{trait}</span>
                </li>
              ))}
            </ul>
          </div>
        </article>

        {relatedFables.length > 0 && (
          <div className="mt-8 pt-6 border-t border-gray-100">
            <h3 className="font-serif text-lg font-semibold text-gray-900 mb-3">
              Fables emblématiques illustrées par {illustrator.name}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {relatedFables.map((poem) => (
                <div
                  key={poem.id}
                  className="p-3.5 rounded-lg bg-gray-50/80 border border-gray-200/80 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="font-serif font-medium text-gray-900 truncate">
                      {poem.title}
                    </div>
                    <div className="text-xs text-gray-600 tabular-nums mt-0.5">
                      Livre {toRomanNumeral(poem.livre)} · {poem.content.length} vers
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onReadPoem(poem)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-700 bg-white hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 rounded-lg transition-colors"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                      Lire
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartRecitation(poem)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                    >
                      <PenLine className="w-3.5 h-3.5" aria-hidden="true" />
                      Réciter
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <nav
          aria-label="Navigation entre les illustrateurs"
          className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3"
        >
          {prevIllustrator ? (
            <button
              type="button"
              onClick={() => onSelectIllustrator(prevIllustrator.slug)}
              className="flex items-center gap-2 px-4 py-2.5 text-left rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="text-xs text-gray-500">Illustrateur précédent</div>
                <div className="text-sm font-serif font-medium text-gray-800 truncate">
                  {prevIllustrator.name}
                </div>
              </div>
            </button>
          ) : (
            <span />
          )}

          {nextIllustrator && (
            <button
              type="button"
              onClick={() => onSelectIllustrator(nextIllustrator.slug)}
              className="flex items-center justify-end gap-2 px-4 py-2.5 text-right rounded-lg border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50/50 transition-colors"
            >
              <div className="min-w-0">
                <div className="text-xs text-gray-500">Illustrateur suivant</div>
                <div className="text-sm font-serif font-medium text-gray-800 truncate">
                  {nextIllustrator.name}
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" aria-hidden="true" />
            </button>
          )}
        </nav>
      </Card>
    </div>
  );
}

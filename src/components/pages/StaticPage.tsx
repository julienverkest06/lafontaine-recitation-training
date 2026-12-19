import { ArrowLeft, ArrowRight } from 'lucide-react';
import {
  staticPages,
  type StaticPageData,
  type StaticPageSlug,
} from '../../data/staticPages';
import Card from '../ui/Card';

export interface StaticPageProps {
  page: StaticPageData;
  onSelectPage: (slug: StaticPageSlug) => void;
  onBackToRecite: () => void;
}

export function StaticPage({ page, onSelectPage, onBackToRecite }: StaticPageProps) {
  const siblingPages = staticPages.filter((candidate) => candidate.slug !== page.slug);

  return (
    <Card className="w-full border border-indigo-100/80">
      <div className="pb-6 mb-6 border-b border-gray-100 space-y-4">
        <button
          type="button"
          onClick={onBackToRecite}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Retour à la récitation
        </button>

        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-medium">
              {page.eyebrow}
            </span>
            <span className="tabular-nums">Mis à jour en {page.updatedAt}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-gray-900 leading-tight">
            {page.title}
          </h2>

          <p className="font-serif text-base sm:text-lg text-gray-600 mt-2.5 max-w-3xl leading-relaxed">
            {page.subtitle}
          </p>
        </div>
      </div>

      <article className="max-w-3xl space-y-7">
        {page.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h3 className="font-serif text-xl font-semibold text-gray-900">{section.heading}</h3>

            {section.paragraphs.map((paragraph, pIndex) => (
              <p key={pIndex} className="text-base text-gray-700 leading-relaxed">
                {paragraph}
              </p>
            ))}

            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2 pt-1 text-sm sm:text-base text-gray-700 leading-relaxed">
                {section.bullets.map((bullet, bIndex) => (
                  <li key={bIndex} className="flex items-start gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2.5 shrink-0"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </article>

      <nav
        aria-label="Autres pages d’information"
        className="mt-10 pt-6 border-t border-gray-100"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-gray-500 mb-3">
          Autres informations
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {siblingPages.map((sibling) => (
            <li key={sibling.slug}>
              <button
                type="button"
                onClick={() => onSelectPage(sibling.slug)}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-gray-200 hover:border-indigo-200 hover:bg-indigo-50/40 transition-colors flex items-center justify-between gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                <span className="text-sm font-medium text-gray-800 group-hover:text-indigo-800">
                  {sibling.navLabel}
                </span>
                <ArrowRight
                  className="w-4 h-4 text-gray-400 group-hover:text-indigo-600 transition-transform group-hover:translate-x-0.5 shrink-0"
                  aria-hidden="true"
                />
              </button>
            </li>
          ))}
        </ul>
      </nav>
    </Card>
  );
}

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
    <Card className="w-full border border-accent-100/80">
      <div className="pb-6 mb-6 border-b border-line-subtle space-y-4">
        <button
          type="button"
          onClick={onBackToRecite}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-700 hover:text-accent-900 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500 rounded"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Retour à la récitation
        </button>

        <div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-accent-50 text-accent-800 font-medium">
              {page.eyebrow}
            </span>
            <span className="tabular-nums">Mis à jour en {page.updatedAt}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink-strong leading-tight">
            {page.title}
          </h2>

          <p className="font-serif text-base sm:text-lg text-ink-body mt-2.5 max-w-3xl leading-relaxed">
            {page.subtitle}
          </p>
        </div>
      </div>

      <article className="max-w-3xl space-y-7">
        {page.sections.map((section) => (
          <section key={section.heading} className="space-y-3">
            <h3 className="font-serif text-xl font-semibold text-ink-strong">{section.heading}</h3>

            {section.paragraphs.map((paragraph, pIndex) => (
              <p key={pIndex} className="text-base text-ink-secondary leading-relaxed">
                {paragraph}
              </p>
            ))}

            {section.bullets && section.bullets.length > 0 && (
              <ul className="space-y-2 pt-1 text-sm sm:text-base text-ink-secondary leading-relaxed">
                {section.bullets.map((bullet, bIndex) => (
                  <li key={bIndex} className="flex items-start gap-2.5">
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-accent-500 mt-2.5 shrink-0"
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
        className="mt-10 pt-6 border-t border-line-subtle"
      >
        <p className="text-xs font-medium uppercase tracking-wider text-ink-muted mb-3">
          Autres informations
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {siblingPages.map((sibling) => (
            <li key={sibling.slug}>
              <button
                type="button"
                onClick={() => onSelectPage(sibling.slug)}
                className="w-full text-left px-3.5 py-2.5 rounded-lg border border-line hover:border-accent-200 hover:bg-accent-50/40 transition-colors flex items-center justify-between gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500"
              >
                <span className="text-sm font-medium text-ink-verse group-hover:text-accent-800">
                  {sibling.navLabel}
                </span>
                <ArrowRight
                  className="w-4 h-4 text-ink-subtle group-hover:text-accent-600 transition-transform group-hover:translate-x-0.5 shrink-0"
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

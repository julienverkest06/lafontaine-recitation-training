import { useState } from 'react';
import { ArrowLeft, ArrowRight, Clock } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  blogPosts,
  type BlogCategory,
  type BlogPost,
} from '../../data/blogPosts';
import { findFableBySlug } from '../../data/fablesQueries';
import type { Poem } from '../../types/poetry';
import { cn } from '../../lib/utils';
import Card from '../ui/Card';
import { PrevNextNav } from '../ui/PrevNextNav';
import { RelatedFablesSection } from '../ui/RelatedFablesSection';

interface BlogPageProps {
  selectedSlug: string | null;
  poems: Poem[];
  onSelectPost: (slug: string | null) => void;
  onReadPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
}

function formatFrenchDate(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00`);
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function BlogPage({
  selectedSlug,
  poems,
  onSelectPost,
  onReadPoem,
  onStartRecitation,
}: BlogPageProps) {
  const [selectedCategory, setSelectedCategory] = useState<BlogCategory | null>(null);

  const activePost = selectedSlug
    ? blogPosts.find((post) => post.slug === selectedSlug) ?? null
    : null;

  if (activePost) {
    const currentIndex = blogPosts.findIndex((post) => post.slug === activePost.slug);
    const prevPost = currentIndex > 0 ? blogPosts[currentIndex - 1] : null;
    const nextPost =
      currentIndex >= 0 && currentIndex < blogPosts.length - 1
        ? blogPosts[currentIndex + 1]
        : null;

    return (
      <BlogArticleView
        post={activePost}
        prevPost={prevPost}
        nextPost={nextPost}
        poems={poems}
        onBack={() => onSelectPost(null)}
        onSelectPost={onSelectPost}
        onReadPoem={onReadPoem}
        onStartRecitation={onStartRecitation}
      />
    );
  }

  const filtered = selectedCategory
    ? blogPosts.filter((post) => post.category === selectedCategory)
    : blogPosts;

  return (
    <div className="space-y-6">
      <Card className="w-full border border-accent-100/80">
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink-strong">
              Blog &amp; Carnets de lecture
            </h2>
            <p className="text-sm text-ink-body mt-1.5 max-w-2xl leading-relaxed">
              Conseils de mémorisation, repères sur la langue du XVIIe siècle et regards sur l’art
              poétique de Jean de La Fontaine.
            </p>
          </div>

          <fieldset
            className="flex flex-wrap gap-1.5 border-0 p-0 m-0"
            aria-label="Filtrer par thématique"
          >
            <button
              type="button"
              onClick={() => setSelectedCategory(null)}
              aria-pressed={selectedCategory === null}
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
                selectedCategory === null
                  ? 'bg-accent-600 text-on-accent'
                  : 'bg-surface-subtle text-ink-secondary hover:bg-surface-hover'
              )}
            >
              Tous les articles ({blogPosts.length})
            </button>
            {BLOG_CATEGORIES.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => setSelectedCategory(category)}
                aria-pressed={selectedCategory === category}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-500',
                  selectedCategory === category
                    ? 'bg-accent-600 text-on-accent'
                    : 'bg-surface-subtle text-ink-secondary hover:bg-surface-hover'
                )}
              >
                {category}
              </button>
            ))}
          </fieldset>
        </div>
      </Card>

      <Card className="w-full border border-accent-100/80 p-0 overflow-hidden">
        <ul className="divide-y divide-line-subtle">
          {filtered.map((post) => (
            <li key={post.slug}>
              <button
                type="button"
                onClick={() => onSelectPost(post.slug)}
                className="w-full text-left p-5 sm:p-6 hover:bg-accent-50/40 transition-colors group"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted">
                  <span className="px-2.5 py-0.5 rounded-full bg-accent-50 text-accent-800 font-medium">
                    {post.category}
                  </span>
                  <span className="tabular-nums">{formatFrenchDate(post.publishedAt)}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {post.readingTimeMinutes} min de lecture
                  </span>
                </div>

                <h3 className="font-serif text-xl font-semibold text-ink-strong mt-2.5">
                  {post.title}
                </h3>

                <p className="text-sm text-ink-body mt-1.5 leading-relaxed max-w-3xl">
                  {post.excerpt}
                </p>

                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-600 group-hover:text-accent-800 mt-3">
                  Lire l’article
                  <ArrowRight
                    className="w-4 h-4 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

interface BlogArticleViewProps {
  post: BlogPost;
  prevPost: BlogPost | null;
  nextPost: BlogPost | null;
  poems: Poem[];
  onBack: () => void;
  onSelectPost: (slug: string | null) => void;
  onReadPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
}

function BlogArticleView({
  post,
  prevPost,
  nextPost,
  poems,
  onBack,
  onSelectPost,
  onReadPoem,
  onStartRecitation,
}: BlogArticleViewProps) {
  const relatedFables = post.relatedFableSlugs
    .map((slug) => findFableBySlug(poems, slug))
    .filter((poem): poem is Poem => poem !== undefined);

  return (
    <Card className="w-full border border-accent-100/80">
      <div className="pb-6 mb-6 border-b border-line-subtle space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-700 hover:text-accent-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Tous les articles
        </button>

        <div>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-ink-strong leading-tight">
            {post.title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-muted mt-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-accent-50 text-accent-800 font-medium">
              {post.category}
            </span>
            <span className="tabular-nums">{formatFrenchDate(post.publishedAt)}</span>
            <span className="inline-flex items-center gap-1 tabular-nums">
              <Clock className="w-3.5 h-3.5" aria-hidden="true" />
              {post.readingTimeMinutes} min de lecture
            </span>
          </div>
        </div>
      </div>

      <article className="max-w-3xl space-y-7">
        <p className="font-serif text-lg text-ink-secondary leading-relaxed">{post.excerpt}</p>

        {post.sections.map((section, index) => (
          <section key={index} className="space-y-3">
            <h3 className="font-serif text-xl font-semibold text-ink-strong">{section.heading}</h3>
            {section.paragraphs.map((paragraph, pIndex) => (
              <p key={pIndex} className="text-base text-ink-secondary leading-relaxed">
                {paragraph}
              </p>
            ))}
            {section.quote && (
              <blockquote className="my-4 p-4 rounded-lg bg-accent-50/60 border border-ornament/60">
                <p className="font-serif italic text-lg text-accent-950 leading-relaxed">
                  « {section.quote.text} »
                </p>
                <footer className="text-xs text-accent-800/80 mt-1.5">
                  — {section.quote.source}
                </footer>
              </blockquote>
            )}
          </section>
        ))}
      </article>

      <RelatedFablesSection
        heading="Fables citées dans cet article"
        fables={relatedFables}
        onReadPoem={onReadPoem}
        onStartRecitation={onStartRecitation}
      />

      <PrevNextNav
        ariaLabel="Navigation entre les articles"
        prev={
          prevPost
            ? {
                label: 'Article précédent',
                title: prevPost.title,
                onClick: () => onSelectPost(prevPost.slug),
              }
            : null
        }
        next={
          nextPost
            ? {
                label: 'Article suivant',
                title: nextPost.title,
                onClick: () => onSelectPost(nextPost.slug),
              }
            : null
        }
      />
    </Card>
  );
}

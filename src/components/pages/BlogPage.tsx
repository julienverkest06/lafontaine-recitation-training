import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Clock,
  PenLine,
} from 'lucide-react';
import {
  BLOG_CATEGORIES,
  blogPosts,
  type BlogCategory,
  type BlogPost,
} from '../../data/blogPosts';
import { findFableBySlug, toRomanNumeral } from '../../data/fablesQueries';
import type { Poem } from '../../types/poetry';
import { cn } from '../../lib/utils';
import Card from '../ui/Card';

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
    return (
      <BlogArticleView
        post={activePost}
        poems={poems}
        onBack={() => onSelectPost(null)}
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
      <Card className="w-full border border-indigo-100/80">
        <div className="flex flex-col gap-5">
          <div>
            <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-gray-900">
              Blog &amp; Carnets de lecture
            </h2>
            <p className="text-sm text-gray-600 mt-1.5 max-w-2xl leading-relaxed">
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
              className={cn(
                'px-3 py-1 text-xs font-medium rounded-full transition-colors',
                selectedCategory === null
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              )}
            >
              Tous les articles ({blogPosts.length})
            </button>
            {BLOG_CATEGORIES.map((category) => (
              <button
                type="button"
                key={category}
                onClick={() => setSelectedCategory(category)}
                className={cn(
                  'px-3 py-1 text-xs font-medium rounded-full transition-colors',
                  selectedCategory === category
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                )}
              >
                {category}
              </button>
            ))}
          </fieldset>
        </div>
      </Card>

      <Card className="w-full border border-indigo-100/80 p-0 overflow-hidden">
        <ul className="divide-y divide-gray-100">
          {filtered.map((post) => (
            <li key={post.slug}>
              <button
                type="button"
                onClick={() => onSelectPost(post.slug)}
                className="w-full text-left p-5 sm:p-6 hover:bg-indigo-50/40 transition-colors group"
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500">
                  <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-medium">
                    {post.category}
                  </span>
                  <span className="tabular-nums">{formatFrenchDate(post.publishedAt)}</span>
                  <span className="inline-flex items-center gap-1 tabular-nums">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    {post.readingTimeMinutes} min de lecture
                  </span>
                </div>

                <h3 className="font-serif text-xl font-semibold text-gray-900 mt-2.5">
                  {post.title}
                </h3>

                <p className="text-sm text-gray-600 mt-1.5 leading-relaxed max-w-3xl">
                  {post.excerpt}
                </p>

                <span className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 group-hover:text-indigo-800 mt-3">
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
  poems: Poem[];
  onBack: () => void;
  onReadPoem: (poem: Poem) => void;
  onStartRecitation: (poem: Poem) => void;
}

function BlogArticleView({
  post,
  poems,
  onBack,
  onReadPoem,
  onStartRecitation,
}: BlogArticleViewProps) {
  const relatedFables = post.relatedFableSlugs
    .map((slug) => findFableBySlug(poems, slug))
    .filter((poem): poem is Poem => poem !== undefined);

  return (
    <Card className="w-full border border-indigo-100/80">
      <div className="pb-6 mb-6 border-b border-gray-100 space-y-4">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Tous les articles
        </button>

        <div>
          <h2 className="text-2xl sm:text-3xl font-serif font-semibold text-gray-900 leading-tight">
            {post.title}
          </h2>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-gray-500 mt-2.5">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-800 font-medium">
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
        <p className="font-serif text-lg text-gray-700 leading-relaxed">{post.excerpt}</p>

        {post.sections.map((section, index) => (
          <section key={index} className="space-y-3">
            <h3 className="font-serif text-xl font-semibold text-gray-900">{section.heading}</h3>
            {section.paragraphs.map((paragraph, pIndex) => (
              <p key={pIndex} className="text-base text-gray-700 leading-relaxed">
                {paragraph}
              </p>
            ))}
            {section.quote && (
              <blockquote className="my-4 p-4 rounded-lg bg-indigo-50/50 border border-indigo-100">
                <p className="font-serif italic text-lg text-indigo-950 leading-relaxed">
                  « {section.quote.text} »
                </p>
                <footer className="text-xs text-indigo-800/80 mt-1.5">
                  — {section.quote.source}
                </footer>
              </blockquote>
            )}
          </section>
        ))}
      </article>

      {relatedFables.length > 0 && (
        <div className="mt-8 pt-6 border-t border-gray-100">
          <h3 className="font-serif text-lg font-semibold text-gray-900 mb-3">
            Fables citées dans cet article
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {relatedFables.map((poem) => (
              <div
                key={poem.id}
                className="p-3.5 rounded-lg bg-gray-50/80 border border-gray-200/80 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="font-serif font-medium text-gray-900 truncate">{poem.title}</div>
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
    </Card>
  );
}

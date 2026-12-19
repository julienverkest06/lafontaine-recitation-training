import { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { PoemDisplay } from './components/PoemDisplay';
import { RecitationArea } from './components/recitation-area';
import { TopNav } from './components/TopNav';
import { Footer } from './components/Footer';
import { Title } from './components/Title';
import { FableReader } from './components/reader/FableReader';
import { FableAnthology } from './components/reader/FableAnthology';
import { GamesHub } from './components/games/GamesHub';
import { RecitationCatalogPage } from './components/pages/RecitationCatalogPage';
import { IllustratorsPage } from './components/pages/IllustratorsPage';
import { BlogPage } from './components/pages/BlogPage';
import { ProgressPage } from './components/pages/ProgressPage';
import { StaticPage } from './components/pages/StaticPage';
import { fables } from './data/fables';
import { findFableBySlug, sortFablesByBookOrder } from './data/fablesQueries';
import { findGameBySlug } from './data/games';
import { findIllustratorBySlug } from './data/illustrators';
import { findBlogPostBySlug } from './data/blogPosts';
import {
  findStaticPageBySlug,
  staticPages,
  type StaticPageSlug,
} from './data/staticPages';
import type { GameHighScoreMap, GameId } from './types/games';
import type {
  AppMode,
  Difficulty,
  Poem,
  ReaderPreferences,
  RecitationMode,
  RecitedVersesMap,
  WordMatchStatus,
} from './types/poetry';
import { applyTheme, type ThemeId } from './data/themes';
import {
  getVersesCount,
  incrementVersesCount,
  getRecitedVerses,
  isPoemCompleted,
  saveLastSelectedPoem,
  getLastSelectedPoem,
  getReaderPreferences,
  saveReaderPreferences,
  getGameHighScores,
  saveGameHighScore,
  getTheme,
  saveTheme,
} from './utils/localStorage';

type ReciteView = 'catalog' | 'active';

interface HashRoute {
  mode: AppMode;
  reciteView?: ReciteView;
  view?: 'single' | 'anthology';
  slug?: string;
  gameId?: GameId;
  staticSlug?: StaticPageSlug;
}

function getHashQuerySuffix(hash: string): string {
  const queryIndex = hash.indexOf('?');
  return queryIndex >= 0 ? hash.slice(queryIndex) : '';
}

function parseHashRoute(hash: string): HashRoute | null {
  const withoutQuery = hash.split('?')[0] ?? '';
  const cleaned = withoutQuery.replace(/^#\/?/, '');
  if (!cleaned) return null;

  const [section, slug] = cleaned.split('/');
  if (section === 'lire') {
    return slug ? { mode: 'read', view: 'single', slug } : { mode: 'read', view: 'anthology' };
  }
  if (section === 'reciter') {
    return slug
      ? { mode: 'recite', reciteView: 'active', slug }
      : { mode: 'recite', reciteView: 'catalog' };
  }
  if (section === 'jeux') {
    const matched = findGameBySlug(slug);
    return { mode: 'games', gameId: matched?.id ?? 'corbeau-renard' };
  }
  if (section === 'illustrateurs') {
    const matched = findIllustratorBySlug(slug);
    return { mode: 'illustrators', slug: matched?.slug };
  }
  if (section === 'blog') {
    const matched = findBlogPostBySlug(slug);
    return { mode: 'blog', slug: matched?.slug };
  }
  if (section === 'progression') {
    return { mode: 'progress' };
  }
  const matchedStatic = findStaticPageBySlug(section);
  if (matchedStatic) {
    return { mode: 'static', staticSlug: matchedStatic.slug };
  }
  return null;
}

function pushHash(hash: string, preserveQuery = false): void {
  const query = preserveQuery ? getHashQuerySuffix(window.location.hash) : '';
  const target = `${hash}${query}`;
  if (window.location.hash !== target) {
    window.history.pushState(null, '', target);
  }
}

function replaceHash(hash: string, preserveQuery = false): void {
  const query = preserveQuery ? getHashQuerySuffix(window.location.hash) : '';
  const target = `${hash}${query}`;
  if (window.location.hash !== target) {
    window.history.replaceState(null, '', target);
  }
}

function buildCanonicalHash(state: {
  mode: AppMode;
  reciteView: ReciteView;
  selectedPoem: Poem | null;
  selectedGameId: GameId;
  selectedIllustratorSlug: string | null;
  selectedBlogSlug: string | null;
  selectedStaticSlug: StaticPageSlug | null;
  readerPreferences: ReaderPreferences;
}): string {
  switch (state.mode) {
    case 'games':
      return `#/jeux/${state.selectedGameId}`;
    case 'illustrators':
      return state.selectedIllustratorSlug
        ? `#/illustrateurs/${state.selectedIllustratorSlug}`
        : '#/illustrateurs';
    case 'blog':
      return state.selectedBlogSlug ? `#/blog/${state.selectedBlogSlug}` : '#/blog';
    case 'progress':
      return '#/progression';
    case 'static':
      return `#/${state.selectedStaticSlug ?? 'a-propos'}`;
    case 'read':
      if (state.readerPreferences.view === 'single' && state.selectedPoem) {
        return `#/lire/${state.selectedPoem.slug}`;
      }
      return '#/lire';
    case 'recite':
      if (state.reciteView === 'active' && state.selectedPoem) {
        return `#/reciter/${state.selectedPoem.slug}`;
      }
      return '#/reciter';
  }
}

function buildResumeValidatedLines(poem: Poem, recitedVerses: RecitedVersesMap): boolean[] {
  const entry = recitedVerses[String(poem.id)];
  if (!entry || poem.content.length === 0) return [];

  const flags = Array.from({ length: poem.content.length }, () => false);
  if (entry.lineIndices && entry.lineIndices.length > 0) {
    for (const idx of entry.lineIndices) {
      if (idx >= 0 && idx < poem.content.length) {
        flags[idx] = true;
      }
    }
  } else {
    const recitedSet = new Set(entry.lines);
    for (let i = 0; i < poem.content.length; i++) {
      if (recitedSet.has(poem.content[i])) {
        flags[i] = true;
      }
    }
  }

  let contiguousCount = 0;
  while (contiguousCount < flags.length && flags[contiguousCount]) {
    contiguousCount += 1;
  }

  if (contiguousCount === 0 || contiguousCount >= poem.content.length) {
    return [];
  }

  return Array.from({ length: contiguousCount }, () => true);
}

function getInitialState(): {
  mode: AppMode;
  reciteView: ReciteView;
  selectedPoem: Poem | null;
  selectedGameId: GameId;
  selectedIllustratorSlug: string | null;
  selectedBlogSlug: string | null;
  selectedStaticSlug: StaticPageSlug | null;
  readerPreferences: ReaderPreferences;
} {
  const basePrefs = getReaderPreferences();
  const lastPoemId = getLastSelectedPoem();
  const lastPoem = lastPoemId !== null ? fables.find((p) => p.id === lastPoemId) ?? null : null;
  const initialRoute = parseHashRoute(window.location.hash);

  if (initialRoute) {
    if (initialRoute.mode === 'games') {
      return {
        mode: 'games',
        reciteView: 'catalog',
        selectedPoem: lastPoem,
        selectedGameId: initialRoute.gameId ?? 'corbeau-renard',
        selectedIllustratorSlug: null,
        selectedBlogSlug: null,
        selectedStaticSlug: null,
        readerPreferences: basePrefs,
      };
    }

    if (initialRoute.mode === 'illustrators') {
      return {
        mode: 'illustrators',
        reciteView: 'catalog',
        selectedPoem: lastPoem,
        selectedGameId: 'corbeau-renard',
        selectedIllustratorSlug: initialRoute.slug ?? null,
        selectedBlogSlug: null,
        selectedStaticSlug: null,
        readerPreferences: basePrefs,
      };
    }

    if (initialRoute.mode === 'blog') {
      return {
        mode: 'blog',
        reciteView: 'catalog',
        selectedPoem: lastPoem,
        selectedGameId: 'corbeau-renard',
        selectedIllustratorSlug: null,
        selectedBlogSlug: initialRoute.slug ?? null,
        selectedStaticSlug: null,
        readerPreferences: basePrefs,
      };
    }

    if (initialRoute.mode === 'progress') {
      return {
        mode: 'progress',
        reciteView: 'catalog',
        selectedPoem: lastPoem,
        selectedGameId: 'corbeau-renard',
        selectedIllustratorSlug: null,
        selectedBlogSlug: null,
        selectedStaticSlug: null,
        readerPreferences: basePrefs,
      };
    }

    if (initialRoute.mode === 'static') {
      return {
        mode: 'static',
        reciteView: 'catalog',
        selectedPoem: lastPoem,
        selectedGameId: 'corbeau-renard',
        selectedIllustratorSlug: null,
        selectedBlogSlug: null,
        selectedStaticSlug: initialRoute.staticSlug ?? 'a-propos',
        readerPreferences: basePrefs,
      };
    }

    if (initialRoute.mode === 'read') {
      const found = initialRoute.slug ? findFableBySlug(fables, initialRoute.slug) ?? null : null;
      const view = initialRoute.slug && !found ? 'anthology' : initialRoute.view ?? basePrefs.view;
      return {
        mode: 'read',
        reciteView: 'catalog',
        selectedPoem: found ?? lastPoem,
        selectedGameId: 'corbeau-renard',
        selectedIllustratorSlug: null,
        selectedBlogSlug: null,
        selectedStaticSlug: null,
        readerPreferences: {
          ...basePrefs,
          view,
        },
      };
    }

    const found = initialRoute.slug ? findFableBySlug(fables, initialRoute.slug) ?? null : null;
    return {
      mode: 'recite',
      reciteView: found ? 'active' : 'catalog',
      selectedPoem: found ?? lastPoem,
      selectedGameId: 'corbeau-renard',
      selectedIllustratorSlug: null,
      selectedBlogSlug: null,
      selectedStaticSlug: null,
      readerPreferences: basePrefs,
    };
  }

  return {
    mode: 'recite',
    reciteView: lastPoem ? 'active' : 'catalog',
    selectedPoem: lastPoem,
    selectedGameId: 'corbeau-renard',
    selectedIllustratorSlug: null,
    selectedBlogSlug: null,
    selectedStaticSlug: null,
    readerPreferences: basePrefs,
  };
}

function App() {
  const orderedFables = useMemo(() => sortFablesByBookOrder(fables), []);
  const [initial] = useState(getInitialState);

  const [mode, setMode] = useState<AppMode>(initial.mode);
  const [reciteView, setReciteView] = useState<ReciteView>(initial.reciteView);
  const [recitationMode, setRecitationMode] = useState<RecitationMode>('text');
  const [recitationSessionKey, setRecitationSessionKey] = useState(0);
  const [initialValidatedLines, setInitialValidatedLines] = useState<boolean[]>([]);
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(initial.selectedPoem);
  const [selectedGameId, setSelectedGameId] = useState<GameId>(initial.selectedGameId);
  const [selectedIllustratorSlug, setSelectedIllustratorSlug] = useState<string | null>(
    initial.selectedIllustratorSlug
  );
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(initial.selectedBlogSlug);
  const [selectedStaticSlug, setSelectedStaticSlug] = useState<StaticPageSlug | null>(
    initial.selectedStaticSlug
  );
  const [gameHighScores, setGameHighScores] = useState<GameHighScoreMap>(() => getGameHighScores());
  const [validatedLines, setValidatedLines] = useState<boolean[]>([]);
  const [totalVersesCount, setTotalVersesCount] = useState<number>(() => getVersesCount());
  const [recitedVerses, setRecitedVerses] = useState<RecitedVersesMap>(() => getRecitedVerses());
  const [currentTypedText, setCurrentTypedText] = useState('');
  const [currentLineIndex, setCurrentLineIndex] = useState(0);
  const [spokenWordStatuses, setSpokenWordStatuses] = useState<WordMatchStatus[] | null>(null);
  const [difficulty, setDifficulty] = useState<Difficulty>('easy');
  const [isRecitationFocused, setIsRecitationFocused] = useState(false);
  const [readerPreferences, setReaderPreferences] = useState<ReaderPreferences>(
    initial.readerPreferences
  );
  const [theme, setTheme] = useState<ThemeId>(() => getTheme());

  useEffect(() => {
    applyTheme(theme);
  }, [theme]);

  const handleThemeChange = useCallback((nextTheme: ThemeId) => {
    setTheme(nextTheme);
    saveTheme(nextTheme);
    applyTheme(nextTheme);
  }, []);

  // Sync canonical URL hash on initial mount (normalizes empty hash with lastPoem or invalid slugs)
  useEffect(() => {
    const canonical = buildCanonicalHash(initial);
    if (window.location.hash || initial.reciteView === 'active') {
      replaceHash(canonical, initial.mode === 'recite');
    }
  }, [initial]);

  const completedPoemIds = useMemo(() => {
    const completed = new Set<number>();
    for (const poem of fables) {
      if (isPoemCompleted(poem, recitedVerses[String(poem.id)])) {
        completed.add(poem.id);
      }
    }
    return completed;
  }, [recitedVerses]);

  const applyHashRoute = useCallback((route: HashRoute) => {
    setIsRecitationFocused(false);

    if (route.mode === 'games') {
      const targetGameId = route.gameId ?? 'corbeau-renard';
      setMode('games');
      setSelectedGameId(targetGameId);
      replaceHash(`#/jeux/${targetGameId}`);
      return;
    }

    if (route.mode === 'illustrators') {
      setMode('illustrators');
      setSelectedIllustratorSlug(route.slug ?? null);
      replaceHash(route.slug ? `#/illustrateurs/${route.slug}` : '#/illustrateurs');
      return;
    }

    if (route.mode === 'blog') {
      setMode('blog');
      setSelectedBlogSlug(route.slug ?? null);
      replaceHash(route.slug ? `#/blog/${route.slug}` : '#/blog');
      return;
    }

    if (route.mode === 'progress') {
      setMode('progress');
      replaceHash('#/progression');
      return;
    }

    if (route.mode === 'static') {
      const targetSlug = route.staticSlug ?? 'a-propos';
      setMode('static');
      setSelectedStaticSlug(targetSlug);
      replaceHash(`#/${targetSlug}`);
      return;
    }

    if (route.mode === 'read') {
      setMode('read');
      if (route.view === 'anthology') {
        setReaderPreferences((prev) => {
          const next = { ...prev, view: 'anthology' as const };
          saveReaderPreferences(next);
          return next;
        });
        replaceHash('#/lire');
      } else if (route.slug) {
        const found = findFableBySlug(fables, route.slug);
        if (found) {
          setSelectedPoem(found);
          saveLastSelectedPoem(found.id);
          setReaderPreferences((prev) => {
            const next = { ...prev, view: 'single' as const };
            saveReaderPreferences(next);
            return next;
          });
          replaceHash(`#/lire/${found.slug}`);
        } else {
          setReaderPreferences((prev) => {
            const next = { ...prev, view: 'anthology' as const };
            saveReaderPreferences(next);
            return next;
          });
          replaceHash('#/lire');
        }
      }
      return;
    }

    setMode('recite');
    if (route.slug) {
      const found = findFableBySlug(fables, route.slug);
      if (found) {
        setSelectedPoem(found);
        setReciteView('active');
        setInitialValidatedLines([]);
        setValidatedLines([]);
        setCurrentTypedText('');
        setCurrentLineIndex(0);
        setSpokenWordStatuses(null);
        setRecitationSessionKey((prev) => prev + 1);
        saveLastSelectedPoem(found.id);
        replaceHash(`#/reciter/${found.slug}`, true);
        return;
      }
    }
    setReciteView('catalog');
    replaceHash('#/reciter', true);
  }, []);

  useEffect(() => {
    const syncFromLocation = () => {
      const route = parseHashRoute(window.location.hash);
      if (route) {
        applyHashRoute(route);
      } else {
        setMode('recite');
        setReciteView('catalog');
        setIsRecitationFocused(false);
      }
    };

    window.addEventListener('hashchange', syncFromLocation);
    window.addEventListener('popstate', syncFromLocation);
    return () => {
      window.removeEventListener('hashchange', syncFromLocation);
      window.removeEventListener('popstate', syncFromLocation);
    };
  }, [applyHashRoute]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePoemSelect = useCallback(
    (poem: Poem, options?: { resume?: boolean }) => {
      const resumed = options?.resume ? buildResumeValidatedLines(poem, recitedVerses) : [];
      const startIndex = resumed.length;

      setMode('recite');
      setReciteView('active');
      setIsRecitationFocused(false);
      setSelectedPoem(poem);
      setInitialValidatedLines(resumed);
      setValidatedLines(resumed);
      setCurrentTypedText('');
      setCurrentLineIndex(startIndex);
      setSpokenWordStatuses(null);
      setRecitationSessionKey((prev) => prev + 1);
      saveLastSelectedPoem(poem.id);
      pushHash(`#/reciter/${poem.slug}`, true);
      scrollToTop();
    },
    [recitedVerses, scrollToTop]
  );

  const handleOpenRecitationCatalog = useCallback(() => {
    setMode('recite');
    setReciteView('catalog');
    setIsRecitationFocused(false);
    pushHash('#/reciter', true);
    scrollToTop();
  }, [scrollToTop]);

  const handleReadPoem = useCallback(
    (poem: Poem) => {
      setMode('read');
      setSelectedPoem(poem);
      setIsRecitationFocused(false);
      saveLastSelectedPoem(poem.id);
      setReaderPreferences((prev) => {
        const next = { ...prev, view: 'single' as const };
        saveReaderPreferences(next);
        return next;
      });
      pushHash(`#/lire/${poem.slug}`);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleOpenAnthology = useCallback(() => {
    setMode('read');
    setIsRecitationFocused(false);
    setReaderPreferences((prev) => {
      const next = { ...prev, view: 'anthology' as const };
      saveReaderPreferences(next);
      return next;
    });
    pushHash('#/lire');
    scrollToTop();
  }, [scrollToTop]);

  const handleReaderPreferencesChange = useCallback(
    (next: ReaderPreferences) => {
      setReaderPreferences(next);
      saveReaderPreferences(next);

      if (next.view === 'anthology') {
        pushHash('#/lire');
      } else {
        const target = selectedPoem ?? orderedFables[0];
        if (target) {
          setSelectedPoem(target);
          saveLastSelectedPoem(target.id);
          pushHash(`#/lire/${target.slug}`);
        }
      }
    },
    [selectedPoem, orderedFables]
  );

  const handleRandomSelection = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * fables.length);
    const randomPoem = fables[randomIndex];
    if (randomPoem) {
      handlePoemSelect(randomPoem);
    }
  }, [handlePoemSelect]);

  const handleValidation = useCallback((newValidatedLines: boolean[]) => {
    setValidatedLines((previousLines) => {
      const previousCorrectCount = previousLines.filter(Boolean).length;
      const newCorrectCount = newValidatedLines.filter(Boolean).length;
      const newlyValidatedCount = newCorrectCount - previousCorrectCount;

      if (newlyValidatedCount > 0) {
        const newTotal = incrementVersesCount(newlyValidatedCount);
        setTotalVersesCount(newTotal);
      }

      return newValidatedLines;
    });
    setRecitedVerses(getRecitedVerses());
  }, []);

  const handleTextChange = useCallback((text: string, lineIndex: number) => {
    setCurrentTypedText(text);
    setCurrentLineIndex(lineIndex);
  }, []);

  const handleWordStatusesChange = useCallback(
    (statuses: WordMatchStatus[] | null, lineIndex: number) => {
      setSpokenWordStatuses(statuses);
      setCurrentLineIndex(lineIndex);
    },
    []
  );

  const handleResetProgress = useCallback(() => {
    setInitialValidatedLines([]);
    setValidatedLines([]);
    setCurrentTypedText('');
    setCurrentLineIndex(0);
    setSpokenWordStatuses(null);
  }, []);

  const handleSelectGame = useCallback(
    (gameId: GameId) => {
      setMode('games');
      setSelectedGameId(gameId);
      setIsRecitationFocused(false);
      pushHash(`#/jeux/${gameId}`);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleSelectIllustrator = useCallback(
    (slug: string | null) => {
      setMode('illustrators');
      setSelectedIllustratorSlug(slug);
      setIsRecitationFocused(false);
      pushHash(slug ? `#/illustrateurs/${slug}` : '#/illustrateurs');
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleSelectBlogPost = useCallback(
    (slug: string | null) => {
      setMode('blog');
      setSelectedBlogSlug(slug);
      setIsRecitationFocused(false);
      pushHash(slug ? `#/blog/${slug}` : '#/blog');
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleOpenProgress = useCallback(() => {
    setMode('progress');
    setIsRecitationFocused(false);
    pushHash('#/progression');
    scrollToTop();
  }, [scrollToTop]);

  const handleSelectStaticPage = useCallback(
    (slug: StaticPageSlug) => {
      setMode('static');
      setSelectedStaticSlug(slug);
      setIsRecitationFocused(false);
      pushHash(`#/${slug}`);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleTopNavigate = useCallback(
    (targetMode: AppMode) => {
      switch (targetMode) {
        case 'recite':
          handleOpenRecitationCatalog();
          break;
        case 'read':
          handleOpenAnthology();
          break;
        case 'games':
          handleSelectGame(selectedGameId);
          break;
        case 'illustrators':
          handleSelectIllustrator(null);
          break;
        case 'blog':
          handleSelectBlogPost(null);
          break;
        case 'progress':
          handleOpenProgress();
          break;
        case 'static':
          handleSelectStaticPage(selectedStaticSlug ?? 'a-propos');
          break;
      }
    },
    [
      handleOpenRecitationCatalog,
      handleOpenAnthology,
      handleSelectGame,
      selectedGameId,
      handleSelectIllustrator,
      handleSelectBlogPost,
      handleOpenProgress,
      handleSelectStaticPage,
      selectedStaticSlug,
    ]
  );

  const handleGameHighScoreChange = useCallback((gameId: GameId, score: number) => {
    setGameHighScores(saveGameHighScore(gameId, score));
  }, []);

  const activeReaderPoem = selectedPoem ?? orderedFables[0];
  const activeStaticPage =
    (selectedStaticSlug ? findStaticPageBySlug(selectedStaticSlug) : undefined) ?? staticPages[0];

  return (
    <div className="min-h-screen flex flex-col">
      <div className="background-overlay" />

      <TopNav
        mode={mode}
        versesCount={totalVersesCount}
        completedCount={completedPoemIds.size}
        totalFablesCount={fables.length}
        isFocused={isRecitationFocused}
        onNavigate={handleTopNavigate}
      />

      <main className="flex-1 container mx-auto px-4 py-8 sm:py-10">
        <Title text="Les Fables de La Fontaine" />

        <div className="max-w-4xl mx-auto space-y-8">
          {mode === 'games' ? (
            <GamesHub
              selectedGameId={selectedGameId}
              highScores={gameHighScores}
              poems={fables}
              onSelectGame={handleSelectGame}
              onHighScoreChange={handleGameHighScoreChange}
              onReadPoem={handleReadPoem}
              onStartRecitation={handlePoemSelect}
            />
          ) : mode === 'illustrators' ? (
            <IllustratorsPage
              selectedSlug={selectedIllustratorSlug}
              poems={fables}
              onSelectIllustrator={handleSelectIllustrator}
              onReadPoem={handleReadPoem}
              onStartRecitation={handlePoemSelect}
            />
          ) : mode === 'blog' ? (
            <BlogPage
              selectedSlug={selectedBlogSlug}
              poems={fables}
              onSelectPost={handleSelectBlogPost}
              onReadPoem={handleReadPoem}
              onStartRecitation={handlePoemSelect}
            />
          ) : mode === 'progress' ? (
            <ProgressPage
              versesCount={totalVersesCount}
              completedCount={completedPoemIds.size}
              totalFablesCount={fables.length}
              recitedVerses={recitedVerses}
              completedPoemIds={completedPoemIds}
              onGoToRecitation={handleOpenRecitationCatalog}
            />
          ) : mode === 'static' && activeStaticPage ? (
            <StaticPage
              page={activeStaticPage}
              onSelectPage={handleSelectStaticPage}
              onBackToRecite={handleOpenRecitationCatalog}
            />
          ) : mode === 'read' ? (
            readerPreferences.view === 'anthology' ? (
              <FableAnthology
                poems={fables}
                preferences={readerPreferences}
                completedPoemIds={completedPoemIds}
                onPreferencesChange={handleReaderPreferencesChange}
                onOpenSinglePoem={handleReadPoem}
                onStartRecitation={handlePoemSelect}
              />
            ) : activeReaderPoem ? (
              <FableReader
                poem={activeReaderPoem}
                poems={fables}
                preferences={readerPreferences}
                isCompleted={completedPoemIds.has(activeReaderPoem.id)}
                onPreferencesChange={handleReaderPreferencesChange}
                onSelectPoem={handleReadPoem}
                onStartRecitation={handlePoemSelect}
                onBackToAnthology={handleOpenAnthology}
              />
            ) : null
          ) : reciteView === 'active' && selectedPoem ? (
            <>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleOpenRecitationCatalog}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-accent-700 hover:text-accent-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  Choisir une autre fable
                </button>
                <button
                  type="button"
                  onClick={() => handleReadPoem(selectedPoem)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-ink-secondary bg-surface/90 hover:bg-accent-50 border border-line hover:border-accent-300 rounded-lg transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-accent-600" aria-hidden="true" />
                  Lire la fable annotée
                </button>
              </div>

              <div className="w-full">
                <RecitationArea
                  poem={selectedPoem}
                  mode={recitationMode}
                  onModeChange={setRecitationMode}
                  sessionKey={recitationSessionKey}
                  difficulty={difficulty}
                  initialValidatedLines={initialValidatedLines}
                  onDifficultyChange={setDifficulty}
                  onValidation={handleValidation}
                  onTextChange={handleTextChange}
                  onWordStatusesChange={handleWordStatusesChange}
                  onFocusChange={setIsRecitationFocused}
                  onResetProgress={handleResetProgress}
                />
              </div>

              <div className="w-full">
                <PoemDisplay
                  poem={selectedPoem}
                  validatedLines={validatedLines}
                  currentTypedText={currentTypedText}
                  currentLineIndex={currentLineIndex}
                  difficulty={difficulty}
                  spokenWordStatuses={spokenWordStatuses}
                />
              </div>
            </>
          ) : (
            <RecitationCatalogPage
              poems={fables}
              lastPoem={selectedPoem}
              recitedVerses={recitedVerses}
              completedPoemIds={completedPoemIds}
              onSelectPoem={handlePoemSelect}
              onReadPoem={handleReadPoem}
              onRandomSelection={handleRandomSelection}
            />
          )}
        </div>
      </main>

      <Footer
        mode={mode}
        theme={theme}
        onThemeChange={handleThemeChange}
        selectedGameId={selectedGameId}
        selectedStaticSlug={selectedStaticSlug}
        isFocused={isRecitationFocused}
        onNavigate={handleTopNavigate}
        onSelectStaticPage={handleSelectStaticPage}
      />
    </div>
  );
}

export default App;

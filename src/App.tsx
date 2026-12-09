import { useState, useEffect, useCallback, useMemo } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { PoemDisplay } from './components/PoemDisplay';
import { RecitationArea } from './components/recitation-area';
import { TopNav } from './components/TopNav';
import { Title } from './components/Title';
import { FableReader } from './components/reader/FableReader';
import { FableAnthology } from './components/reader/FableAnthology';
import { GamesHub } from './components/games/GamesHub';
import { RecitationCatalogPage } from './components/pages/RecitationCatalogPage';
import { IllustratorsPage } from './components/pages/IllustratorsPage';
import { BlogPage } from './components/pages/BlogPage';
import { ProgressPage } from './components/pages/ProgressPage';
import { fables } from './data/fables';
import { findFableBySlug, sortFablesByBookOrder } from './data/fablesQueries';
import { findIllustratorBySlug } from './data/illustrators';
import { findBlogPostBySlug } from './data/blogPosts';
import { findGameBySlug, type GameHighScoreMap, type GameId } from './types/games';
import type {
  AppMode,
  Difficulty,
  Poem,
  ReaderPreferences,
  RecitedVersesMap,
  WordMatchStatus,
} from './types/poetry';
import {
  getVersesCount,
  incrementVersesCount,
  getRecitedVerses,
  saveLastSelectedPoem,
  getLastSelectedPoem,
  getReaderPreferences,
  saveReaderPreferences,
  getGameHighScores,
  saveGameHighScore,
} from './utils/localStorage';

type ReciteView = 'catalog' | 'active';

interface HashRoute {
  mode: AppMode;
  reciteView?: ReciteView;
  view?: 'single' | 'anthology';
  slug?: string;
  gameId?: GameId;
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
  return null;
}

function writeHash(hash: string): void {
  if (window.location.hash !== hash) {
    window.history.replaceState(null, '', hash);
  }
}

function getInitialState(): {
  mode: AppMode;
  reciteView: ReciteView;
  selectedPoem: Poem | null;
  selectedGameId: GameId;
  selectedIllustratorSlug: string | null;
  selectedBlogSlug: string | null;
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
        readerPreferences: basePrefs,
      };
    }

    if (initialRoute.mode === 'read') {
      const found = initialRoute.slug ? findFableBySlug(fables, initialRoute.slug) ?? null : null;
      return {
        mode: 'read',
        reciteView: 'catalog',
        selectedPoem: found ?? lastPoem,
        selectedGameId: 'corbeau-renard',
        selectedIllustratorSlug: null,
        selectedBlogSlug: null,
        readerPreferences: {
          ...basePrefs,
          view: initialRoute.view ?? basePrefs.view,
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
    readerPreferences: basePrefs,
  };
}

function App() {
  const orderedFables = useMemo(() => sortFablesByBookOrder(fables), []);
  const [initial] = useState(getInitialState);

  const [mode, setMode] = useState<AppMode>(initial.mode);
  const [reciteView, setReciteView] = useState<ReciteView>(initial.reciteView);
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(initial.selectedPoem);
  const [selectedGameId, setSelectedGameId] = useState<GameId>(initial.selectedGameId);
  const [selectedIllustratorSlug, setSelectedIllustratorSlug] = useState<string | null>(
    initial.selectedIllustratorSlug
  );
  const [selectedBlogSlug, setSelectedBlogSlug] = useState<string | null>(initial.selectedBlogSlug);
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

  const completedPoemIds = useMemo(() => {
    const completed = new Set<string>();
    for (const poem of fables) {
      const id = String(poem.id);
      const entry = recitedVerses[id];
      if (entry && entry.lines.length >= poem.content.length && poem.content.length > 0) {
        completed.add(id);
      }
    }
    return completed;
  }, [recitedVerses]);

  const applyHashRoute = useCallback((route: HashRoute) => {
    setIsRecitationFocused(false);

    if (route.mode === 'games') {
      setMode('games');
      if (route.gameId) {
        setSelectedGameId(route.gameId);
      }
      return;
    }

    if (route.mode === 'illustrators') {
      setMode('illustrators');
      setSelectedIllustratorSlug(route.slug ?? null);
      return;
    }

    if (route.mode === 'blog') {
      setMode('blog');
      setSelectedBlogSlug(route.slug ?? null);
      return;
    }

    if (route.mode === 'progress') {
      setMode('progress');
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
      } else if (route.slug) {
        const found = findFableBySlug(fables, route.slug);
        if (found) {
          setSelectedPoem(found);
          saveLastSelectedPoem(found.id);
        }
        setReaderPreferences((prev) => {
          const next = { ...prev, view: 'single' as const };
          saveReaderPreferences(next);
          return next;
        });
      }
      return;
    }

    setMode('recite');
    if (route.slug) {
      const found = findFableBySlug(fables, route.slug);
      if (found) {
        setSelectedPoem(found);
        setReciteView('active');
        setValidatedLines([]);
        setCurrentTypedText('');
        setCurrentLineIndex(0);
        setSpokenWordStatuses(null);
        saveLastSelectedPoem(found.id);
        return;
      }
    }
    setReciteView('catalog');
  }, []);

  useEffect(() => {
    const handleHashChange = () => {
      const route = parseHashRoute(window.location.hash);
      if (route) {
        applyHashRoute(route);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [applyHashRoute]);

  const scrollToTop = useCallback(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handlePoemSelect = useCallback(
    (poem: Poem) => {
      setMode('recite');
      setReciteView('active');
      setSelectedPoem(poem);
      setValidatedLines([]);
      setCurrentTypedText('');
      setCurrentLineIndex(0);
      setSpokenWordStatuses(null);
      saveLastSelectedPoem(poem.id);
      writeHash(`#/reciter/${poem.Slug}`);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleOpenRecitationCatalog = useCallback(() => {
    setMode('recite');
    setReciteView('catalog');
    setIsRecitationFocused(false);
    writeHash('#/reciter');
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
      writeHash(`#/lire/${poem.Slug}`);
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
    writeHash('#/lire');
    scrollToTop();
  }, [scrollToTop]);

  const handleReaderPreferencesChange = useCallback(
    (next: ReaderPreferences) => {
      setReaderPreferences(next);
      saveReaderPreferences(next);

      if (next.view === 'anthology') {
        writeHash('#/lire');
      } else {
        const target = selectedPoem ?? orderedFables[0];
        if (target) {
          setSelectedPoem(target);
          writeHash(`#/lire/${target.Slug}`);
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
      writeHash(`#/jeux/${gameId}`);
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleSelectIllustrator = useCallback(
    (slug: string | null) => {
      setMode('illustrators');
      setSelectedIllustratorSlug(slug);
      setIsRecitationFocused(false);
      writeHash(slug ? `#/illustrateurs/${slug}` : '#/illustrateurs');
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleSelectBlogPost = useCallback(
    (slug: string | null) => {
      setMode('blog');
      setSelectedBlogSlug(slug);
      setIsRecitationFocused(false);
      writeHash(slug ? `#/blog/${slug}` : '#/blog');
      scrollToTop();
    },
    [scrollToTop]
  );

  const handleOpenProgress = useCallback(() => {
    setMode('progress');
    setIsRecitationFocused(false);
    writeHash('#/progression');
    scrollToTop();
  }, [scrollToTop]);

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
    ]
  );

  const handleGameHighScoreChange = useCallback((gameId: GameId, score: number) => {
    setGameHighScores(saveGameHighScore(gameId, score));
  }, []);

  const activeReaderPoem = selectedPoem ?? orderedFables[0];

  return (
    <div className="min-h-screen">
      <div className="background-overlay" />

      <TopNav
        mode={mode}
        versesCount={totalVersesCount}
        completedCount={completedPoemIds.size}
        totalFablesCount={fables.length}
        isFocused={isRecitationFocused}
        onNavigate={handleTopNavigate}
      />

      <main className="container mx-auto px-4 py-8 sm:py-10">
        <Title text="Fables de La Fontaine" />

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
                isCompleted={completedPoemIds.has(String(activeReaderPoem.id))}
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
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-700 hover:text-indigo-900 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  Choisir une autre fable
                </button>
                <button
                  type="button"
                  onClick={() => handleReadPoem(selectedPoem)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-gray-700 bg-white/90 hover:bg-indigo-50 border border-gray-200 hover:border-indigo-300 rounded-lg transition-colors"
                >
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600" aria-hidden="true" />
                  Lire la fable annotée
                </button>
              </div>

              <div className="w-full">
                <RecitationArea
                  poem={selectedPoem}
                  difficulty={difficulty}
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
    </div>
  );
}

export default App;

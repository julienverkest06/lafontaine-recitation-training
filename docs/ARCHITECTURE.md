# Architecture du projet

Ce document décrit l'architecture de l'application **Les Fables de La Fontaine**, ses flux de données, ses règles métier et ses choix techniques.

## Vue d'ensemble

L'application est une **Single Page Application (SPA)** 100 % statique construite avec React 19, TypeScript 5.9, Vite 8 et Tailwind CSS v4. Les **36 fables (964 vers)** sont embarquées dans `src/data/fables.ts`, accompagnées de 6 portraits d'illustrateurs (`src/data/illustrators.ts`), de 4 articles éditoriaux (`src/data/blogPosts.ts`) et du catalogue des mini-jeux (`src/data/games.ts`). La progression, les préférences de lecture et les meilleurs scores sont sauvegardés localement dans `localStorage`.

```mermaid
flowchart TD
    App["App.tsx (état racine + routage hash + historique)"]
    TopNav["TopNav (barre horizontale + Progression)"]
    Catalog["RecitationCatalogPage"]
    RecitationArea["recitation-area/RecitationArea"]
    RecitationShell["RecitationShell"]
    TextMode["TextRecitation"]
    VoiceMode["VoiceRecitation + VoiceDebugPanel"]
    UseRecitation["useRecitation (hook)"]
    PoemDisplay["PoemDisplay"]
    FableReader["reader/FableReader + EnrichedVerses"]
    FableAnthology["reader/FableAnthology"]
    GamesHub["games/GamesHub + CorbeauRenardGame"]
    Illustrators["pages/IllustratorsPage"]
    Blog["pages/BlogPage"]
    Progress["pages/ProgressPage + RecitedVersesList"]
    Speech["services/speech (WebSpeech / Whisper Worker)"]
    Validation["utils/validation + speechCleaner + phoneticAligner"]
    Queries["data/fablesQueries.ts"]
    Storage["utils/localStorage.ts"]
    Data["data/ (fables, games, illustrators, blogPosts)"]

    Data --> Queries
    Queries --> App
    Storage <--> App
    App --> TopNav
    App --> Catalog
    App --> RecitationArea
    App --> PoemDisplay
    App --> FableReader
    App --> FableAnthology
    App --> GamesHub
    App --> Illustrators
    App --> Blog
    App --> Progress

    RecitationArea --> TextMode
    RecitationArea --> VoiceMode
    TextMode --> RecitationShell
    VoiceMode --> RecitationShell
    TextMode --> UseRecitation
    VoiceMode --> UseRecitation
    VoiceMode --> Speech
    UseRecitation --> Validation
    UseRecitation --> Storage
    PoemDisplay --> Validation
```

## Organisation des modules

### 1. Orchestration et routage (`src/App.tsx`)

`App.tsx` coordonne les **6 modes** (`'recite' | 'read' | 'games' | 'illustrators' | 'blog' | 'progress'`) et synchronise l'état avec le hash d'URL via `history.pushState` (pour préserver les boutons Précédent/Suivant du navigateur avec `popstate` + `hashchange`) et `history.replaceState` (pour normaliser les URLs initiales ou slugs inconnus) :

- `#/reciter` : catalogue de récitation avec reprise éventuelle de la dernière fable en cours.
- `#/reciter/:slug` : récitation active (conserve le mode texte/vocal et le paramètre `?debug=voice`).
- `#/lire` : mode lecture intégrale en vue *Recueil complet*.
- `#/lire/:slug` : mode lecture intégrale sur une fable précise.
- `#/jeux` et `#/jeux/:gameId` : rubrique Jeux des Fables (`corbeau-renard`).
- `#/illustrateurs` et `#/illustrateurs/:slug` : galerie et fiches des illustrateurs.
- `#/blog` et `#/blog/:slug` : liste et articles du blog.
- `#/progression` : bilan global, vers récités et fables maîtrisées.

### 2. Navigation horizontale (`src/components/TopNav.tsx`)

Barre sticky en haut d'écran exposant les 5 rubriques principales (`Réciter`, `Lire`, `Jeux`, `Illustrateurs`, `Blog`), une pilule Progression (`#/progression`) et un tiroir mobile sous `md`. Pendant une séance de récitation active (`isFocused`), la barre s'estompe (`opacity-55`) et réapparaît au survol ou au focus clavier.

### 3. Lecture intégrale & annotations (`src/components/reader/`)

- **`FableReader.tsx`** : affiche tous les vers d'une fable en continu, le badge **Maîtrisée**, le bouton **« Réciter cette fable »** et la navigation Précédent / Suivant (`PrevNextNav` + `getAdjacentFables`).
- **`FableAnthology.tsx`** : recueil complet groupé par Livre (`groupFablesByBook`), avec `BookFilterBar` et recherche plein texte dans les titres et les vers.
- **`EnrichedVerses.tsx`** : parse sans `dangerouslySetInnerHTML` (`src/utils/enrichedText.ts`) les annotations `<span data-terme="..." data-definition="...">` en boutons accessibles au clavier et à la souris, avec infobulle flottante positionnée dynamiquement.
- **`ReaderControls.tsx`** : bascule *Fable* / *Recueil complet*, numérotation des vers et réglage de taille (`sm` / `md` / `lg`).

### 4. Zone de récitation (`src/components/recitation-area/`)

- **`common/RecitationShell.tsx`** : socle partagé (en-tête, `Toolbar`, sélecteur de difficulté, `ProgressBar` visible sur mobile et bureau, `VerseProgressList` et `ConfirmDialog` natif via `showModal()`).
- **`common/useRecitation.ts`** : hook métier gérant le vers courant, la reprise (`initialValidatedLines`), les blocs de `VERSES_PER_SECTION = 4`, la validation et l'enregistrement des indices de vers en `localStorage`.
- **`modes/text/TextRecitation.tsx`** & **`modes/voice/VoiceRecitation.tsx`** : modes texte et vocal (ce dernier intégrant le sélecteur Web Speech / Whisper Local, `useVoiceRecognition.ts` et `VoiceDebugPanel.tsx`). Le choix du mode (`text`/`voice`) est conservé dans `App.tsx` lors des allers-retours vers la lecture.

### 5. Affichage et niveaux de difficulté (`src/components/PoemDisplay.tsx`)

Affiche les vers par tranches de 4 selon le niveau choisi :
- **Facile** (`easy`) : texte complet avec coloration caractère par caractère (`correct` vert, `pending` gris, `incorrect` rouge) ou mot à mot en dictée vocale.
- **Moyen** (`medium`) : masque les mots en conservant leur initiale.
- **Difficile** (`hard`) : récitation de mémoire (révélation progressive des vers validés).

### 6. Validation, traitement vocal & requêtes métier

- **`src/utils/validation.ts`** : `normalizeText`, `tokenizeNormalized`, `validateLine` et `compareCharacters` (normalisation unifiée des accents, ponctuations droites et typographiques `“”‘’`, et ligatures `œ`/`oe`, `æ`/`ae`).
- **`src/utils/speechCleaner.ts`** : filtrage déterministe des disfluences orales (protégées par frontières de mots contre les mots du vers cible), détection des reprises (*« oh non je recommence »*), déduplication des faux départs et commande *« recommencer la fable »*.
- **`src/utils/phoneticAligner.ts` & `src/data/lafontaineLexicon.ts`** : clé phonétique française (`toFrenchPhonetic`), table d'équivalences archaïques La Fontaine (*l'Oût*, *nenni*, *vermisseau*, *Ésope*, *gabelle*…), alignement glissant multi-vers et extracteur de glossaire (`extractFableGlossary`).
- **`src/services/speech/` & `src/workers/whisper.worker.ts`** : contrat `SpeechEngine` partagé entre `WebSpeechEngine` (Web Speech API) et `WhisperWebGPUEngine` (Web Worker ONNX WebGPU/WASM + `AudioWorklet` + VAD RMS), avec protocole typé `WhisperWorkerRequest` / `WhisperWorkerResponse`.
- **`src/data/fablesQueries.ts`** : `sortFablesByBookOrder`, `groupFablesByBook`, `getAdjacentFables`, `searchFables`, `findFableBySlug` (avec alias historique) et `formatFableReference` (gère la dédicace `number: 0`).

### 7. Persistance locale (`src/utils/localStorage.ts`)

Toutes les lectures/écritures `localStorage` sont protégées contre le JSON corrompu, les schémas invalides et la navigation privée :

| Clé | Rôle |
| --- | --- |
| `recitedVerses` | Compteur cumulé de vers validés |
| `recitedVersesDetails` | Vers et indices validés par ID de fable (`RecitedVersesMap` + `lineIndices` pour gérer les vers répétés comme *Le Coq et la Perle*) |
| `lastSelectedPoem` | ID de la dernière fable consultée |
| `readerPreferences` | Préférences du mode Lecture (`showLineNumbers`, `fontSize`, `view`) |
| `gameHighScores` | Meilleurs scores validés contre `GAMES_CATALOG` (`GameHighScoreMap`) |

### 8. Rubrique Jeux & 3D HTML-in-Canvas (`src/components/games/`, `src/games/corbeau-renard/`)

- **`GamesHub.tsx` & `CorbeauRenardGame.tsx`** : hub branché sur `src/data/games.ts` (`GAMES_CATALOG`) présentant *Le Corbeau et le Renard* en 3D.
- **`src/games/corbeau-renard/engine.ts`** : simulation physique pure (déplacement `←`/`→`, jauge de *Vanité du Corbeau* sur `VANITY_MAX = 260`, flatterie active sur `↑`, bonus Fromage d’Or).
- **`src/games/corbeau-renard/renderer.ts` & `htmlInCanvasBridge.ts`** : moteur 3D WebGL2 cel-shading à contours encrés (avec libération complète des VAOs/VBOs dans `dispose()`), couplé à l'API WICG **HTML-in-Canvas**, un pont de compatibilité WebGL2 et un moteur de secours Canvas 2D (avec rendu des bulles et popups de score).

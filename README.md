# Les Fables de La Fontaine — Récitation, lecture, jeux et illustrateurs

Application web interactive permettant de **réciter** (par écrit ou par dictée vocale), **lire intégralement** avec annotations du XVIIe siècle, **découvrir les grands illustrateurs**, consulter le **blog éditorial** et **jouer** autour des Fables de Jean de La Fontaine.

## Fonctionnalités

- **Catalogue de 36 fables** (964 vers répartis sur les Livres I, III, IV, V, VI, VII et XII) avec recherche plein texte insensible aux accents (titres et vers), tri (Recueil, Titre, Longueur) et filtres par Livre.
- **Récitation écrite et vocale (`#/reciter`, `#/reciter/:slug`)** :
  - saisie vers par vers avec validation tolérante (casse, accents, ponctuation droite et typographique, ligatures `œ`/`oe`, `æ`/`ae`), retour visuel en temps réel et reprise au dernier vers validé ;
  - 3 niveaux de difficulté (*Facile* : texte visible ; *Moyen* : initiales des mots ; *Difficile* : récitation de mémoire) ;
  - **dictée vocale (Bêta)** avec deux moteurs au choix : **Web Speech API** (navigateur, 0 Mo) ou **Whisper Local (IA)** (`@huggingface/transformers`, WebGPU/WASM 100 % navigateur et hors-ligne après mise en cache), couplés au filtrage des hésitations/reprises, à l'alignement phonétique La Fontaine et à une **console de diagnostic vocal** intégrée (`?debug=voice`).
- **Lecture intégrale annotée (`#/lire`, `#/lire/:slug`)** :
  - lecture continue d'une fable ou parcours du **recueil intégral** groupé par Livre ;
  - définitions interactives du vocabulaire du XVIIe siècle (`[data-terme]`, accessibles à la souris, au toucher et au clavier) ;
  - confort de lecture personnalisable (numérotation des vers, taille de police) persisté en `localStorage`, navigation Précédent / Suivant et bascule directe **« Réciter cette fable »**.
- **Jeux des Fables (`#/jeux`, `#/jeux/:gameId`)** : mini-jeu 3D *Le Corbeau et le Renard* en rendu cel-shading WebGL2 + pont WICG HTML-in-Canvas (avec moteur de secours Canvas 2D), relié à la lecture et à la récitation de la fable.
- **Illustrateurs (`#/illustrateurs`, `#/illustrateurs/:slug`)** : galerie filtrable par siècle des 6 grands illustrateurs historiques (Chauveau, Oudry, Grandville, Doré, Rabier, Chagall) et de leurs fables emblématiques.
- **Blog & Carnets de lecture (`#/blog`, `#/blog/:slug`)** : 4 articles pédagogiques et littéraires filtrables par thématique.
- **Suivi de progression local (`#/progression`)** : sauvegarde sécurisée dans `localStorage` des vers récités, de l'historique par fable, des fables maîtrisées et des records de jeux.

## Stack technique

| Outil | Version | Rôle |
| --- | --- | --- |
| React | `19.3` | Interface utilisateur |
| TypeScript | `5.9` | Typage statique strict |
| Vite | `8.3` | Serveur de développement et bundling |
| Tailwind CSS | `4.3` | Styling utilitaire (plugin `@tailwindcss/vite`) |
| `@huggingface/transformers` | `4.3` | Inférence locale Whisper ONNX (WebGPU / WASM) |
| Lucide React | `1.77` | Icônes SVG |
| `clsx` / `tailwind-merge` | `2.1` / `3.0` | Composition de classes utilitaires (`cn`) |
| Oxlint | `1.94` | Linting ultra-rapide (TypeScript, React, jsx-a11y, Unicorn) |
| Vitest | `5.1` | Tests unitaires et composants (`jsdom` + Testing Library) |
| Playwright | `1.65` | Tests end-to-end navigateur |

## Démarrage rapide

### Prérequis

- Node.js `26` (voir [`.nvmrc`](./.nvmrc))
- npm

### Installation et commandes

```bash
# Installer les dépendances
npm install

# Lancer le serveur de développement (http://localhost:3003/lafontaine-recitation-training/)
npm run dev

# Vérifier lint + typage + tests unitaires
npm run check

# Lancer les scripts individuellement
npm run lint
npm run typecheck
npm run test
npm run test:watch
npm run test:e2e

# Compiler pour la production
npm run build

# Prévisualiser le build de production
npm run preview
```

## Structure du projet

```text
.
├── .github/workflows/
│   ├── ci.yml                     # Vérification automatique sur Pull Requests
│   └── deploy.yml                 # Checks + build + déploiement GitHub Pages
├── docs/                          # Documentation technique, audit et feuille de route
│   ├── ARCHITECTURE.md            # Architecture, flux de données et modèle métier
│   ├── AUDIT.md                   # Audit technique initial (historique)
│   ├── MODERNIZATION.md           # Journal & stratégie de modernisation de la stack
│   ├── ROADMAP.md                 # Feuille de route & évolutions
│   └── WHISPER_WEBGPU.md          # Architecture vocale locale Whisper WebGPU / WASM
├── e2e/                           # Tests end-to-end Playwright (jeux & récitation vocale)
├── public/                        # Ressources statiques (favicon book.svg)
├── src/
│   ├── components/
│   │   ├── games/                 # Hub Jeux & scène 3D CorbeauRenardGame
│   │   ├── pages/                 # RecitationCatalogPage, IllustratorsPage, BlogPage, ProgressPage, RecitedVersesList
│   │   ├── reader/                # Mode Lecture intégrale (FableReader, FableAnthology, EnrichedVerses, ReaderControls)
│   │   ├── recitation-area/       # Zone de récitation (RecitationShell, modes texte & vocal, VoiceDebugPanel, toolbar)
│   │   ├── ui/                    # Composants UI partagés (Card, ConfirmDialog, Tooltip, Textarea, BookFilterBar, PrevNextNav, RelatedFablesSection)
│   │   ├── PoemDisplay.tsx        # Affichage des vers par section de 4 et niveaux de difficulté
│   │   ├── Stats.tsx              # Compteur de vers récités
│   │   ├── Title.tsx              # En-tête éditorial Cormorant Garamond
│   │   └── TopNav.tsx             # Barre de navigation horizontale sticky + menu mobile
│   ├── constants/recitation.ts    # Constantes métier partagées (VERSES_PER_SECTION)
│   ├── data/
│   │   ├── fables.ts              # Dataset nettoyé et synchronisé des 36 fables (964 vers)
│   │   ├── fablesQueries.ts       # Tri par recueil, groupement par Livre, recherche plein texte, formatage
│   │   ├── games.ts               # Catalogue des mini-jeux (GAMES_CATALOG)
│   │   ├── illustrators.ts        # 6 grands illustrateurs historiques
│   │   ├── blogPosts.ts           # 4 articles pédagogiques & littéraires
│   │   └── lafontaineLexicon.ts   # Lexique XVIIe et extracteur de glossaire
│   ├── games/corbeau-renard/      # Moteur 3D, géométrie, shaders WebGL2, pont HTML-in-Canvas, audio procédural
│   ├── lib/utils.ts               # Utilitaire cn (clsx + tailwind-merge)
│   ├── services/speech/           # Contrat SpeechEngine, WebSpeechEngine, WhisperWebGPUEngine, capture AudioWorklet/VAD
│   ├── types/                     # Types TypeScript (Poem, GameDefinition, Web Speech / HTML-in-Canvas)
│   ├── utils/
│   │   ├── enrichedText.ts        # Parseur sûr des annotations [data-terme]
│   │   ├── localStorage.ts        # Persistance locale validée (progression, préférences, records)
│   │   ├── phoneticAligner.ts     # Alignement phonétique multi-vers français
│   │   ├── speechCleaner.ts       # Filtrage des hésitations, reprises et faux départs
│   │   ├── validation.ts          # Normalisation unifiée et comparaison caractère par caractère
│   │   └── voiceDebugLogger.ts    # Diagnostics navigateur et journal horodaté vocal
│   ├── workers/whisper.worker.ts  # Web Worker d'inférence Whisper ONNX
│   ├── App.tsx                    # Composant racine, orchestration et routage hash
│   ├── index.css                  # Tailwind v4 (@import "tailwindcss") et tokens typographiques
│   └── main.tsx                   # Point d'entrée React
├── .oxlintrc.json                 # Configuration Oxlint
├── index.html                     # Document HTML (polices Google Fonts)
├── playwright.config.ts           # Configuration Playwright E2E
├── vite.config.ts                 # Configuration Vite + Tailwind v4
└── vitest.config.ts               # Configuration Vitest + jsdom (étend vite.config.ts)
```

## Déploiement

Le projet est vérifié (`npm run check`) puis déployé automatiquement sur GitHub Pages à chaque push sur `main` via [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) avec la base `/lafontaine-recitation-training/`.

## Documentation

- [**Produit (`PRODUCT.md`)**](./PRODUCT.md)
- [**Design System (`DESIGN.md`)**](./DESIGN.md)
- [**Architecture du projet**](./docs/ARCHITECTURE.md)
- [**Whisper WebGPU Local (IA vocale navigateur)**](./docs/WHISPER_WEBGPU.md)
- [**Feuille de route**](./docs/ROADMAP.md)
- [**Modernisation de la stack**](./docs/MODERNIZATION.md)
- [**Audit technique initial (historique)**](./docs/AUDIT.md)

# Feuille de route du projet

Ce document suit les chantiers réalisés depuis l'[audit technique initial](./AUDIT.md) et les évolutions envisagées pour **Les Fables de La Fontaine**.

---

## 1. Chantiers terminés

### Phase 1 — Stabilisation & qualité des données
- [x] Nettoyer et synchroniser `src/data/fables.ts` : 36 fables / 964 vers propres, 100 % alignés entre `content` et `enrichedContent`, années de publication exactes (1668, 1678, 1694), numérotation canonique (dont *Le Lièvre et la Tortue* L6 #10 et l'ordre *Le Héron* L7 #4 → *La Fille* L7 #5), suppression des champs CMS morts et des 29 liens `prev`/`next` cassés.
- [x] Corriger `CustomTextarea` (`ref`), `compareCharacters` (état `pending`, accents, ponctuations typographiques `“”‘’` et ligatures `œ`/`oe`) et `useVoiceRecognition` (stabilité du callback).
- [x] Sécuriser et valider `src/utils/localStorage.ts` (`try/catch`, validation de schéma, suivi par indices `lineIndices` permettant de maîtriser les fables à vers répétés comme *Le Coq et la Perle*).
- [x] Factoriser le socle commun entre `TextRecitation` et `VoiceRecitation` (`RecitationShell`) et mutualiser `BookFilterBar`, `PrevNextNav` et `RelatedFablesSection`.

### Phase 2 — Modernisation de la stack
- [x] Migrer vers Vite 8, Oxlint, Vitest 5 + Testing Library, Playwright E2E, Tailwind CSS v4 (`@tailwindcss/vite`), React 19, TypeScript 5.9, Node 26 (`.nvmrc`) et CI GitHub Actions (`ci.yml` + `deploy.yml`).
- [x] Donner un comportement métier complet aux 3 niveaux de difficulté (*Facile*, *Moyen*, *Difficile*).

### Phase 3 — Lecture intégrale annotée & reconnaissance vocale avancée
- [x] Implémenter le mode **Lecture intégrale** (`FableReader`, `FableAnthology`, `EnrichedVerses`, `ReaderControls`) avec définitions `[data-terme]` accessibles au clavier et au toucher.
- [x] Intégrer la reconnaissance vocale double moteur (`Web Speech API` + `Whisper Local (IA)` WebGPU/WASM dans un Web Worker), le filtrage d'hésitations/reprises (`speechCleaner`), l'alignement phonétique La Fontaine (`phoneticAligner`, `lafontaineLexicon`) et la console de diagnostic vocal (`VoiceDebugPanel`).

### Phase 4 — Navigation horizontale, culture & mini-jeu 3D
- [x] Remplacer l'ancien menu latéral (`SideMenu`, supprimé) par la barre horizontale sticky `TopNav` avec 6 modes (`recite`, `read`, `games`, `illustrators`, `blog`, `progress`) et historique navigateur complet (`pushState` + `popstate`/`hashchange`).
- [x] Ajouter la rubrique **Jeux des Fables** (`GamesHub` + *Le Corbeau et le Renard* en 3D WebGL2 / HTML-in-Canvas + secours Canvas 2D), les **Illustrateurs** (`src/data/illustrators.ts`), le **Blog** (`src/data/blogPosts.ts`) et **Ma progression** (`ProgressPage`).

---

## 2. Prochaines pistes d'évolution (Backlog)

- [ ] Enrichir le corpus au-delà des 36 fables actuelles (Livres II, VIII, IX, X, XI) et ajouter la séparation explicite en strophes.
- [ ] Ajouter un mode « Quiz / Vers à trous » ou une révision espacée (SRS) sur les fables en cours d'apprentissage.
- [ ] Exporter / importer la progression utilisateur en JSON.
- [ ] Ajouter de nouveaux mini-jeux dans `src/data/games.ts` (*La Cigale et la Fourmi*, *Le Lièvre et la Tortue*…).
- [ ] Ajouter l'exécution des tests E2E Playwright en CI GitHub Actions et activer un formateur automatique (ex. Oxfmt ou Prettier).

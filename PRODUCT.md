# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Public mixte autour de l'apprentissage ludique des Fables** : élèves (primaire, collège), parents qui accompagnent les révisions à la maison, enseignants en classe ou en préparation de séance, et curieux/amateurs de littérature qui souhaitent relire ou mémoriser Jean de La Fontaine.
- **Situations d'usage** : séances courtes de mémorisation vers par vers (à l'écrit ou à voix haute), consultation libre d'une fable ou du recueil complet avec aide sur le vocabulaire du XVIIe siècle, découverte culturelle (illustrateurs, blog) et prolongement ludique par mini-jeux.

## Product Purpose

Permettre d'apprendre, de réviser et de réciter activement les Fables de Jean de La Fontaine de façon autonome, progressive et ludique, directement dans le navigateur.

Le succès du produit se mesure à la capacité de l'utilisateur à passer facilement de la découverte d'une fable (lecture intégrale annotée, illustrateurs, carnets de lecture) à sa mémorisation active (récitation écrite ou vocale par niveaux de difficulté croissants), puis à sa maîtrise complète, sans friction d'inscription ni perte de progression locale.

## Positioning

Un outil d'entraînement actif à la récitation conçu spécifiquement pour le français versifié du XVIIe siècle :

- **Récitation progressive au cœur du produit** : saisie écrite tolérante (casse, accents, ponctuation droite/typographique, ligatures `œ`/`oe`) et dictée vocale (`Web Speech API` navigateur par défaut pour un démarrage instantané sans téléchargement, ou `Whisper Local (IA)` WebGPU/WASM 100 % navigateur et hors-ligne en option), couplées au nettoyage d'hésitations/reprises et à un alignement phonétique dédié au lexique de La Fontaine.
- **Lecture intégrale, culture et mini-jeux en soutien** : lecture continue annotée (`[data-terme]`), galerie des illustrateurs historiques, blog pédagogique et mini-jeux inspirés des fables (ex. *Le Corbeau et le Renard* en 3D) servent de portes d'entrée et de renforcement vers la récitation.
- **Zéro serveur applicatif, zéro compte** : tout s'exécute côté client sur un hébergement 100 % statique ; en sélectionnant le moteur *Whisper Local (IA)*, aucun flux audio ne quitte le navigateur.

## Operating Context

- **Accès & partage** : application web statique (SPA) hébergée sur GitHub Pages sous le chemin `/lafontaine-recitation-training/`, avec routage par hash partageable et historique navigateur complet (`#/reciter`, `#/reciter/:slug`, `#/lire`, `#/lire/:slug`, `#/jeux`, `#/jeux/:gameId`, `#/illustrateurs`, `#/illustrateurs/:slug`, `#/blog`, `#/blog/:slug`, `#/progression`).
- **Persistance locale** : progression (vers récités, indices de vers et historique par fable, fables maîtrisées), préférences de lecture (numéros de vers, taille du texte, vue fable/recueil) et meilleurs scores de jeux stockés exclusivement dans `localStorage`.
- **Environnement vocal** : usage au micro sur poste ou mobile/tablette ; Web Speech API fonctionne sans téléchargement (via le service vocal du navigateur) ; le moteur optionnel *Whisper Local (IA)* met en cache les poids ONNX dans la Cache API du navigateur pour un fonctionnement 100 % local et hors-ligne après premier chargement.

## Capabilities and Constraints

- **Fonctionnalités confirmées** :
  - Catalogue de **36 fables (964 vers)** réparties sur les Livres I, III, IV, V, VI, VII et XII avec années de publication exactes (1668, 1678, 1694), recherche plein texte insensible aux accents et filtrage par Livre.
  - Mode **Récitation** (cœur) : catalogue dédié avec reprise au dernier vers validé, découpage en sections de 4 vers, 3 niveaux de difficulté (*Facile* : texte visible ; *Moyen* : initiales des mots ; *Difficile* : de mémoire), saisie écrite caractère par caractère et dictée vocale (`Web Speech` + `Whisper Local (IA)`).
  - Mode **Lecture intégrale** (soutien) : vue fable unique ou recueil complet groupé par Livre, annotations accessibles de termes archaïques du XVIIe siècle, options de confort de lecture et bascule directe vers la récitation.
  - Mode **Jeux** (soutien) : hub extensible avec le mini-jeu 3D *Le Corbeau et le Renard* (WebGL2 + pont HTML-in-Canvas + secours Canvas 2D) relié à la lecture et à la récitation de la fable.
  - Rubriques **Illustrateurs**, **Blog** et **Ma progression** accessibles depuis la barre de navigation horizontale (`TopNav`).
- **Contraintes durables impératives** :
  - **100 % statique, gratuit, sans compte ni serveur applicatif** (compatible GitHub Pages, aucune dépendance backend ni clé API requise).
  - **Confidentialité maîtrisée** : aucune donnée personnelle ni progression n'est collectée ou transmise ; pour la dictée vocale, le mode *Whisper Local (IA)* garantit un traitement 100 % local sans envoi audio externe (le mode *Web Speech* par défaut s'appuie sur le service vocal natif du navigateur).
  - **Langue** : interface et corpus en français (`fr`).
- **Décisions produit explicitement ouvertes** :
  - Priorisation future du backlog (`docs/ROADMAP.md`) : extension du corpus au-delà des 36 fables (Livres II, VIII, IX, X, XI), séparation explicite en strophes, mode quiz / révision espacée (SRS), export/import JSON de la progression, ajout d'autres mini-jeux.
  - Cible formelle de conformité accessibilité (ex. WCAG AA/AAA) non encore figée.

## Brand Commitments

- **Nom** : *Les Fables de La Fontaine*.
- **Voix et registre** : français clair, accueillant, pédagogique et ludique, respectueux du patrimoine littéraire de Jean de La Fontaine sans lourdeur académique.

## Evidence on Hand

- **Corpus réel** : 36 fables nettoyées et synchronisées (964 vers) dans `src/data/fables.ts`.
- **Contenu éditorial** : 6 illustrateurs (`src/data/illustrators.ts`) et 4 articles de blog (`src/data/blogPosts.ts`).
- **Lexique XVIIe et alignement phonétique** : table d'équivalences et glossaire dans `src/data/lafontaineLexicon.ts` et `src/utils/phoneticAligner.ts`.
- **Moteurs vocaux fonctionnels** : `src/services/speech/webSpeechEngine.ts`, `src/services/speech/whisperWebGPUEngine.ts` et `src/workers/whisper.worker.ts` (documentés dans `docs/WHISPER_WEBGPU.md`).
- **Mini-jeu 3D fonctionnel** : `src/games/corbeau-renard/` et `src/components/games/CorbeauRenardGame.tsx`.
- **Documentation technique et feuille de route** : `README.md`, `DESIGN.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/AUDIT.md`, `docs/MODERNIZATION.md`.
- **Absences à ne jamais inventer** : aucun témoignage utilisateur, aucune statistique d'adoption, aucun partenariat scolaire ou label institutionnel, aucune tarification.

## Product Principles

1. **La récitation d'abord, la lecture, la culture et le jeu en soutien** — chaque mode secondaire facilite l'envie ou le passage vers la mémorisation active d'une fable.
2. **Statique, sans compte et respectueux de la vie privée** — aucune inscription, aucun serveur applicatif, et une option vocale 100 % hors-ligne (`Whisper Local`).
3. **Bienveillant dans l'évaluation, fidèle au texte** — tolérer les hésitations orales, les accents et la prononciation humaine tout en préservant l'exactitude des vers et du lexique du XVIIe siècle.
4. **Accessible à tous les publics** — rester lisible, clair et motivant aussi bien pour un élève qui révise sa poésie que pour un parent, un enseignant ou un adulte curieux.

## Accessibility & Inclusion

- Public intergénérationnel (élèves, parents, enseignants, adultes) nécessitant une navigation claire au clavier, des libellés accessibles et un confort de lecture réglable (taille de police, numérotation des vers).
- Bonnes pratiques sémantiques en place : `<dialog>` modal natif (`showModal()`), annotations lexicales accessibles au clavier (`<button>` + `aria-describedby`), repères ARIA (`aria-current="page"`, `aria-live`), hiérarchie de titres cohérente et respect de `prefers-reduced-motion`.

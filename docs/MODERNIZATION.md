# Journal de modernisation de la stack

> **Statut : Appliqué** — La migration complète vers Vite 8, Oxlint, Tailwind CSS v4, React 19, TypeScript 5.9, Vitest 5, Playwright et CI GitHub Actions a été réalisée et validée (`npm run check && npm run build`).

Ce document récapitule la modernisation technique réalisée pour passer de la stack initiale de 2023 (Vite 4, ESLint 8 sans configuration, Tailwind 3, React 18, zéro tests) à l'environnement actuel.

---

## 1. Comparatif Avant / État actuel

| Domaine | Stack initiale (2023) | État actuel | Bénéfice principal |
| --- | --- | --- | --- |
| **Bundler / Dev server** | Vite `4.4.5` + `@vitejs/plugin-react` `4.0.3` | **Vite `8.3`** + `@vitejs/plugin-react` `6.3` | Démarrage et build rapides, support natif Node 26 |
| **Linting** | ESLint `8.45.0` (EOL, non configuré) | **Oxlint `1.94`** (`oxlint --deny-warnings`) | Exécution en ~100 ms, règles TypeScript, React, `jsx-a11y` et Unicorn |
| **Formatage** | Aucun | Non installé *(piste backlog : Oxfmt / Prettier)* | À envisager ultérieurement si besoin |
| **CSS** | Tailwind CSS `3.3.3` + PostCSS + Autoprefixer | **Tailwind CSS `4.3`** via `@tailwindcss/vite` | Suppression de `postcss.config.js`, `tailwind.config.js` et `autoprefixer` |
| **Framework UI** | React `18.2.0` | **React `19.3`** + `@types/react` `19.2` | Simplification des `ref`, performances et typage améliorés |
| **Langage** | TypeScript `5.0.2` | **TypeScript `5.9`** (`tsc -b --noEmit` sur `app`, `node`, `e2e`) | Vérification stricte de tout le dépôt (code, configs, E2E) |
| **Tests** | Aucun | **Vitest `5.1`** + Testing Library + **Playwright `1.65`** | Couverture unitaire, composants et scénarios E2E navigateur |
| **IA vocale locale** | Aucune | **`@huggingface/transformers` `4.3`** | Whisper ONNX WebGPU/WASM 100 % navigateur dans un Web Worker |
| **Icônes & utilitaires CSS** | `lucide-react` `0.279.0`, `clsx`/`tailwind-merge` inutilisés | **`lucide-react` `1.77`**, `cn()` (`src/lib/utils.ts`) actif | Tree-shaking et composition de classes homogène |
| **Node / CI** | Node 20 (déploiement seul) | **Node `26`** (`.nvmrc`) + CI (`ci.yml`) & Pages (`deploy.yml`) | Vérification systématique lint + typecheck + tests + build |

---

## 2. Configuration réelle en place

### `.oxlintrc.json`
Oxlint est configuré avec les plugins `typescript`, `react`, `jsx-a11y` et `unicorn`, catégories `correctness: "error"` et `suspicious: "warn"`, règles `react/react-in-jsx-scope: "off"`, `unicorn/no-null: "off"`, `unicorn/require-post-message-target-origin: "off"`, et ignore `dist`, `node_modules`, `coverage`, `playwright-report`, `test-results`, `.agent`, `.agents`, `.impeccable`.

### Scripts `package.json`
```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "lint": "oxlint --deny-warnings",
    "typecheck": "tsc -b --noEmit",
    "test": "vitest run",
    "test:watch": "vitest",
    "test:e2e": "playwright test",
    "check": "npm run lint && npm run typecheck && npm run test"
  }
}
```

### CI / Déploiement GitHub Actions
- `.github/workflows/ci.yml` : exécute `npm ci`, `npm run check` et `npm run build` sur Pull Requests vers `main` avec Node `26` (`.nvmrc`), `actions/checkout@v7` et `actions/setup-node@v7`.
- `.github/workflows/deploy.yml` : exécute les mêmes vérifications puis déploie `./dist` sur GitHub Pages via `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5` et `actions/deploy-pages@v5`, avec `base: '/lafontaine-recitation-training/'` dans `vite.config.ts`.

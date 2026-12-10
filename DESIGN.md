---
name: Les Fables de La Fontaine
description: Rigueur éditoriale contemporaine et contrôles discrets au service de la lecture annotée, de la récitation active, des illustrateurs, du blog et des jeux autour des Fables.
colors:
  encre-indigo: "#4f46e5"
  encre-indigo-profonde: "#4338ca"
  encre-indigo-titre: "#312e81"
  lavis-indigo: "#eef2ff"
  filet-indigo: "#e0e7ff"
  filet-ornement: "#c7d2fe"
  plume-dor: "#fbbf24"
  ambre-vocal: "#d97706"
  lavis-ambre: "#fffbeb"
  laurier-vif: "#16a34a"
  laurier-barre: "#22c55e"
  laurier-badge-fond: "#dcfce7"
  laurier-badge-encre: "#166534"
  lavis-laurier: "#f0fdf4"
  carmin-erreur: "#dc2626"
  papier-blanc: "#ffffff"
  brume-lavande: "#f9fafb"
  papier-cendre: "#f3f4f6"
  filet-neutre: "#e5e7eb"
  filet-champ: "#d1d5db"
  encre-noire: "#111827"
  encre-vers: "#1f2937"
  encre-secondaire: "#374151"
  encre-corps: "#4b5563"
  encre-discrete: "#6b7280"
  encre-attente: "#6b7280"
typography:
  display:
    fontFamily: "Cormorant Garamond, Georgia, serif"
    fontSize: "clamp(1.65rem, 3vw, 2.45rem)"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.04em"
  headline:
    fontFamily: "Lora, Georgia, Cambria, Times New Roman, Times, serif"
    fontSize: "1.875rem"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "Lora, Georgia, Cambria, Times New Roman, Times, serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  verse:
    fontFamily: "Lora, Georgia, Cambria, Times New Roman, Times, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.625
  body:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, Roboto, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.33
    letterSpacing: "0.025em"
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "40px"
components:
  button-primary:
    backgroundColor: "{colors.encre-indigo}"
    textColor: "{colors.papier-blanc}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  button-primary-hover:
    backgroundColor: "{colors.encre-indigo-profonde}"
    textColor: "{colors.papier-blanc}"
  button-secondary:
    backgroundColor: "{colors.papier-blanc}"
    textColor: "{colors.encre-secondaire}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  nav-link-active:
    backgroundColor: "{colors.encre-indigo}"
    textColor: "{colors.papier-blanc}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "8px 14px"
  card-sheet:
    backgroundColor: "{colors.papier-blanc}"
    textColor: "{colors.encre-vers}"
    rounded: "{rounded.lg}"
    padding: "24px"
  input-field:
    backgroundColor: "{colors.papier-blanc}"
    textColor: "{colors.encre-noire}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "12px"
  chip-filter-active:
    backgroundColor: "{colors.encre-indigo}"
    textColor: "{colors.papier-blanc}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "4px 12px"
  badge-mastered:
    backgroundColor: "{colors.laurier-badge-fond}"
    textColor: "{colors.laurier-badge-encre}"
    typography: "{typography.label}"
    rounded: "{rounded.full}"
    padding: "2px 10px"
  verse-validated:
    backgroundColor: "{colors.lavis-laurier}"
    textColor: "{colors.encre-vers}"
    typography: "{typography.verse}"
    rounded: "{rounded.sm}"
    padding: "4px 16px"
---

# Design System : Les Fables de La Fontaine

## Overview

**Creative North Star : « La Bibliothèque Éclairée »**

L'interface des *Fables de La Fontaine* marie une rigueur éditoriale contemporaine à une grande clarté pédagogique. Les feuillets de lecture, de récitation, de portraits d'illustrateurs et d'articles reposent en papier blanc sur un fond lumineux à peine teinté, laissant aux vers classiques toute leur respiration. Le chrome applicatif — barre de navigation horizontale `TopNav`, réglages de lecture et filtres — reste sobre et retenu afin de s'effacer devant le texte dès que la mémorisation commence.

Deux îlots thématiques assument un registre visuel dédié sans contaminer les feuillets littéraires :
- la **scène 3D gravée** du mini-jeu *Le Corbeau et le Renard* (palette parchemin/encre de gravure `#f7eed4` / `#1f1610` / `#a62e1c`) ;
- la **console de diagnostic vocal** (`VoiceDebugPanel`, surface technique sombre `bg-slate-950`, uniquement ouverte à la demande ou via `?debug=voice`).

## Colors

### Primary
- **Encre Indigo** (`#4f46e5`) : accent principal — boutons primaires (*Réciter*, *Réciter cette fable*, *Confirmer*), lien de navigation actif, filtres actifs, soulignement pointillé des termes XVIIe (`[data-terme]`) et anneaux de focus clavier.
- **Encre Indigo Profonde** (`#4338ca`) : état de survol des boutons primaires et libellés actifs des contrôles segmentés.
- **Encre Indigo Titre** (`#312e81`) : titre principal `.bookplate-title` et couleur de sélection de texte (`::selection`).
- **Lavis Indigo** (`#eef2ff`), **Filet Indigo** (`#e0e7ff`) & **Filet Ornement** (`#c7d2fe`) : fonds doux, bordures des feuillets et filets décoratifs de l'en-tête.

### Secondary
- **Plume d'Or** (`#fbbf24`) & **Lavis Ambre** (`#fffbeb`) : pastille plume du logo dans `TopNav` et carte sélectionnée dans le hub *Jeux des Fables*.
- **Ambre Vocal** (`#d97706`) : signalement bienveillant des mots manqués lors de la récitation vocale (accompagné d'un soulignement en pointillés).

### Tertiary
- **Laurier Vif** (`#16a34a`), **Laurier Barre** (`#22c55e`), **Lavis Laurier** (`#f0fdf4`) & **Badge Laurier** (`#dcfce7` / `#166534`) : retour positif de mémorisation — caractères et mots validés en temps réel, barre de progression, badge **Maîtrisée**, icône de fable maîtrisée et bande latérale gauche sur un vers validé.
- **Carmin Erreur** (`#dc2626`) : signalement immédiat d'un caractère erroné en mode récitation écrite.

### Neutral
- **Papier Blanc** (`#ffffff`) : surface normative des feuillets (`Card`), de la barre `TopNav` (`bg-white/95`), des champs de saisie, des modales et des infobulles de définitions.
- **Brume Lavande** (`#f9fafb`) : base claire du document, habillée par le voile fixe `background-overlay` en léger dégradé lavande-indigo (`rgba(238, 242, 255, 0.85)` vers `rgba(250, 245, 255, 0.65)`).
- **Papier Cendré** (`#f3f4f6`), **Filet Neutre** (`#e5e7eb`) & **Filet Champ** (`#d1d5db`) : filtres inactifs, séparateurs internes et contours de champs.
- **Hiérarchie d'encre** (`#111827` → `#6b7280`) : de l'encre profonde pour les titres jusqu'au gris discret pour les métadonnées, les numéros de vers et les caractères en attente de saisie (`text-gray-500`).

### Named Rules
**The Quiet Ink Rule.** L'Encre Indigo signale l'action active, le focus et les annotations du lexique ; les grandes surfaces de lecture restent en Papier Blanc.

**The Semantic Feedback Rule.** Le Laurier, l'Ambre Vocal et le Carmin Erreur portent exclusivement l'état pédagogique (validé, manqué à l'oral, erreur de frappe).

## Typography

- **Display Font** (`--font-display`) : `Cormorant Garamond` (fallback `Georgia, serif`) — titre principal `.bookplate-title` (`clamp(1.65rem, 3vw, 2.45rem)`, graisse `600`, interlettrage `0.04em`).
- **Literary Font** (`--font-serif`) : `Lora` (graisses `400;500;600;700` + italique `400;600;700`) — titres de fables, vers, citations, définitions du XVIIe siècle et liste des vers récités.
- **UI Font** (`--font-sans`) : `Inter` (`400;500;600;700`) — navigation, boutons, filtres, métadonnées, compteurs et numéros de vers.

### Hierarchy
- **Display** : `clamp(1.65rem, 3vw, 2.45rem)`, graisse `600`, `Cormorant Garamond` (*Les Fables de La Fontaine*).
- **Headline** : `1.875rem` (`text-3xl`), graisse `600`, `Lora` — titre de la fable, de l'illustrateur ou de l'article actif.
- **Title** : `1.125rem` (`text-lg`), graisse `600`, `Lora` — titres de sections éditoriales et dialogues.
- **Verse** : `Lora`, taille réglable `sm` (`1.125rem` / `text-lg`), `md` (`1.25rem` / `text-xl`), `lg` (`1.5rem` / `text-2xl`), identique entre `FableReader` et `FableAnthology`.
- **Body & Label** : `Inter`, `0.875rem` (`text-sm`) et `0.75rem` (`text-xs`).

### Named Rules
**The Two-Voice Type Rule.** Tout ce qui appartient à l'œuvre (titres de fables, vers, citations, définitions du XVIIe siècle) se compose en sérif (*Lora* ou *Cormorant Garamond*) ; tout ce qui appartient à l'outil se compose en *Inter*.

**The Tabular Verse-Number Rule.** Tous les numéros de vers, scores et compteurs utilisent `tabular-nums`.

## Layout & Navigation

- **Barre horizontale sticky (`TopNav.tsx`)** : hauteur `64px` (`h-16`), largeur max `1152px` (`max-w-6xl`), `bg-white/95 backdrop-blur-sm`, 5 liens principaux (`Réciter`, `Lire`, `Jeux`, `Illustrateurs`, `Blog`) avec `aria-current="page"`, pilule Progression (`#/progression`) à droite et menu déroulant mobile sous `768px` (`md`).
- **Mode concentration** : lorsque la récitation est active (`isFocused`), `TopNav` s'estompe (`opacity-55`, réapparition au survol ou au focus clavier).
- **Pupitre principal** : colonne centrée `max-w-4xl` (`896px`), cartes `Card` à padding uniforme `24px` (`p-6`), coins `8px` (`rounded-lg`), ombre `shadow-md` et bordure fine `border-indigo-100/80`.

## Signature Components

- **Vers validé (`PoemDisplay`)** : fond *Lavis Laurier*, marge gauche `16px`, filet gauche `4px` en *Laurier Barre*, caractères en attente en `text-gray-500` passant en temps réel au vert (`text-green-600`) ou au rouge (`text-red-600`).
- **Terme annoté XVIIe (`EnrichedVerses`)** : bouton inline souligné en pointillés *Encre Indigo* (`1.5px`, décalage `4px`), accessible à la souris, au toucher et au clavier (`<button>` + `aria-describedby`), ouvrant `terme-popover` (largeur max `300px`, terme en *Lora* italique semi-gras indigo suivi de la définition).
- **Dialogue modal (`ConfirmDialog`)** : `<dialog>` natif ouvert via `.showModal()` avec fermeture Échap et clic sur l'arrière-plan.
- **Navigation Précédent / Suivant (`PrevNextNav`) & Fables associées (`RelatedFablesSection`)** : composants mutualisés entre Lecture, Illustrateurs et Blog.

## Do's and Don'ts

### Do
- Composer les œuvres en *Lora* / *Cormorant Garamond* et les contrôles en *Inter* (**The Two-Voice Type Rule**).
- Garder les feuillets éditoriaux en *Papier Blanc* (`#ffffff`) et limiter la largeur de lecture à `896px`.
- Utiliser la terminologie unifiée : badge **Maîtrisée**, action **Réciter** / **Réciter cette fable**, compteur **vers récités**.
- Assurer la navigation clavier complète (anneaux `focus-visible:ring-2`, `<dialog>` modal natif, termes `[data-terme]` focusables).

### Don't
- Ne pas réintroduire de texte en dégradé (`bg-clip-text`) ni de palettes parchemin/sombres en dehors des deux îlots dédiés (scène 3D du jeu et console de diagnostic vocal).
- Ne pas empiler d'ombres fortes sur des sous-blocs à l'intérieur d'une carte déjà élevée.
- Ne pas utiliser l'*Encre Indigo* en grand aplat de fond derrière des vers (**The Quiet Ink Rule**).

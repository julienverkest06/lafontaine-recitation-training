export type ThemeId = 'bibliotheque' | 'versailles-vimar';

export interface ThemeDefinition {
  id: ThemeId;
  name: string;
  shortName: string;
  description: string;
  footerTagline: string;
  themeColor: string;
  preview: {
    canvas: string;
    surface: string;
    accent: string;
    ornament: string;
    ink: string;
  };
}

export const THEME_STORAGE_KEY = 'appTheme';
export const DEFAULT_THEME_ID: ThemeId = 'bibliotheque';

export const THEMES: readonly ThemeDefinition[] = [
  {
    id: 'bibliotheque',
    name: 'Bibliothèque éclairée',
    shortName: 'Bibliothèque',
    description: 'Papier blanc, encre indigo et Lora',
    footerTagline: 'Bibliothèque éclairée · Apprentissage de la récitation',
    themeColor: '#4f46e5',
    preview: {
      canvas: '#eef2ff',
      surface: '#ffffff',
      accent: '#4f46e5',
      ornament: '#c7d2fe',
      ink: '#312e81',
    },
  },
  {
    id: 'versailles-vimar',
    name: 'Versailles · Vimar',
    shortName: 'Versailles',
    description: 'Vélin crème, bleu royal, or fin et Garamond',
    footerTagline: 'Esprit Versailles & Auguste Vimar · Apprentissage de la récitation',
    themeColor: '#223d69',
    preview: {
      canvas: '#f2ead9',
      surface: '#fcf8f0',
      accent: '#223d69',
      ornament: '#b8892a',
      ink: '#1d1a16',
    },
  },
] as const;

const THEME_IDS = new Set<string>(THEMES.map((theme) => theme.id));

export function isValidThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.has(value);
}

export function getThemeDefinition(themeId: ThemeId): ThemeDefinition {
  return THEMES.find((theme) => theme.id === themeId) ?? THEMES[0];
}

export function applyTheme(themeId: ThemeId): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.theme = themeId;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) {
    meta.setAttribute('content', getThemeDefinition(themeId).themeColor);
  }
}

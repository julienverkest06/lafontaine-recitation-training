import { beforeEach, describe, expect, it } from 'vitest';
import { fables } from '../../data/fables';
import {
  addRecitedVerse,
  getGameHighScores,
  getLastSelectedPoem,
  getReaderPreferences,
  getRecitedVerses,
  getTheme,
  getVersesCount,
  incrementVersesCount,
  isPoemCompleted,
  saveGameHighScore,
  saveLastSelectedPoem,
  saveReaderPreferences,
  saveTheme,
} from '../localStorage';

describe('localStorage utils', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('gère le compteur de vers récités', () => {
    expect(getVersesCount()).toBe(0);
    expect(incrementVersesCount(3)).toBe(3);
    expect(incrementVersesCount()).toBe(4);
    expect(getVersesCount()).toBe(4);
  });

  it('ajoute des vers récités sans doublons et résiste au JSON corrompu ou partiel', () => {
    localStorage.setItem('recitedVersesDetails', '{not valid json');
    expect(getRecitedVerses()).toEqual({});

    localStorage.setItem(
      'recitedVersesDetails',
      JSON.stringify({ '999': { broken: true }, '291': { poemTitle: 'Ok', lines: [123, 'Vers'] } })
    );
    expect(getRecitedVerses()).toEqual({
      '291': { poemTitle: 'Ok', lines: ['Vers'] },
    });

    localStorage.clear();
    addRecitedVerse(291, 'La Cigale et la Fourmi', 'La Cigale, ayant chanté', 0);
    addRecitedVerse(291, 'La Cigale et la Fourmi', 'La Cigale, ayant chanté', 0);
    addRecitedVerse(291, 'La Cigale et la Fourmi', "Tout l'été,", 1);

    expect(getRecitedVerses()).toEqual({
      '291': {
        poemTitle: 'La Cigale et la Fourmi',
        lines: ['La Cigale, ayant chanté', "Tout l'été,"],
        lineIndices: [0, 1],
      },
    });
  });

  it('marque comme maîtrisée une fable contenant un vers répété (Le Coq et la Perle)', () => {
    const coq = fables.find((f) => f.slug === 'le-coq-et-la-perle')!;
    for (let i = 0; i < coq.content.length; i++) {
      addRecitedVerse(coq.id, coq.title, coq.content[i], i);
    }

    const stored = getRecitedVerses()[String(coq.id)];
    expect(isPoemCompleted(coq, stored)).toBe(true);
    // Vérifie aussi la rétrocompatibilité sans lineIndices
    expect(isPoemCompleted(coq, { poemTitle: coq.title, lines: stored.lines })).toBe(true);
  });

  it('sauvegarde la dernière fable sélectionnée', () => {
    expect(getLastSelectedPoem()).toBeNull();

    saveLastSelectedPoem(292);
    expect(getLastSelectedPoem()).toBe(292);
  });

  it('sauvegarde et valide les préférences de lecture', () => {
    expect(getReaderPreferences()).toEqual({
      showLineNumbers: true,
      fontSize: 'md',
      view: 'single',
    });

    saveReaderPreferences({ showLineNumbers: false, fontSize: 'lg', view: 'anthology' });
    expect(getReaderPreferences()).toEqual({
      showLineNumbers: false,
      fontSize: 'lg',
      view: 'anthology',
    });
  });

  it('sauvegarde les meilleurs scores de jeux et ignore les identifiants inconnus', () => {
    localStorage.setItem(
      'gameHighScores',
      JSON.stringify({ 'corbeau-renard': 120.9, unknownGame: 999, invalid: -5 })
    );
    expect(getGameHighScores()).toEqual({ 'corbeau-renard': 120 });

    // Un score inférieur n'écrase pas le record
    expect(saveGameHighScore('corbeau-renard', 80)).toEqual({ 'corbeau-renard': 120 });
    expect(saveGameHighScore('corbeau-renard', 250)).toEqual({ 'corbeau-renard': 250 });
  });

  it('sauvegarde et valide le thème graphique avec repli sur le thème par défaut', () => {
    expect(getTheme()).toBe('bibliotheque');

    saveTheme('versailles-vimar');
    expect(getTheme()).toBe('versailles-vimar');
    expect(localStorage.getItem('appTheme')).toBe('versailles-vimar');

    localStorage.setItem('appTheme', 'theme-inconnu');
    expect(getTheme()).toBe('bibliotheque');

    saveTheme('bibliotheque');
    expect(getTheme()).toBe('bibliotheque');
  });
});

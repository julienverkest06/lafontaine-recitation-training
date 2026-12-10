import { describe, expect, it } from 'vitest';
import { compareCharacters, normalizeText, validateLine } from '../validation';

describe('normalizeText', () => {
  it('supprime la casse, les accents, la ponctuation (droite et typographique) et normalise les ligatures', () => {
    expect(normalizeText('Maître Corbeau, sur un arbre perché,')).toBe(
      'maitre corbeau sur un arbre perche'
    );
    expect(normalizeText('Œuvre de cœur : « bonjour ! »')).toBe('oeuvre de coeur bonjour');
    expect(normalizeText('“Bonjour” ‘ami’')).toBe('bonjour ami');
  });

  it('normalise les espaces multiples et apostrophes courbes', () => {
    expect(normalizeText('  Tout   l’été  ;  ')).toBe('tout lete');
  });
});

describe('validateLine', () => {
  it('valide un vers sans accents ni ponctuation', () => {
    expect(
      validateLine(
        'Maitre Corbeau sur un arbre perche',
        'Maître Corbeau, sur un arbre perché,'
      )
    ).toBe(true);
  });

  it('valide la saisie avec apostrophe courbe ou droite et ligature œ', () => {
    expect(validateLine('un boeuf', 'un bœuf')).toBe(true);
    expect(validateLine('Tout l’été', "Tout l'été,")).toBe(true);
  });

  it('rejette un vers vide ou incomplet', () => {
    expect(validateLine('', '')).toBe(false);
    expect(validateLine('Maître Corbeau', 'Maître Corbeau, sur un arbre perché,')).toBe(false);
  });
});

describe('compareCharacters', () => {
  it('marque les caractères non encore tapés comme pending (jamais incorrect)', () => {
    const statuses = compareCharacters('', 'Bonjour');
    expect(statuses).toEqual([
      'pending',
      'pending',
      'pending',
      'pending',
      'pending',
      'pending',
      'pending',
    ]);
  });

  it('laisse les espaces et ponctuations non atteints en pending et valide la ponctuation finale une fois le vers saisi', () => {
    const partial = compareCharacters('M', 'Maître Corbeau,');
    expect(partial[0]).toBe('correct');
    // L'espace entre Maître et Corbeau ainsi que la virgule finale restent pending
    expect(partial[6]).toBe('pending');
    expect(partial[14]).toBe('pending');

    const full = compareCharacters('Maitre Corbeau', 'Maître Corbeau,');
    expect(full.every((status) => status === 'correct')).toBe(true);
  });

  it('tolère les accents et les ligatures en temps réel', () => {
    const statuses = compareCharacters('Maitre', 'Maître !');
    expect(statuses).toEqual([
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
      'correct',
    ]);

    const ligature = compareCharacters('boeuf', 'bœuf');
    expect(ligature).toEqual(['correct', 'correct', 'correct', 'correct']);
  });

  it('signale les erreurs de frappe en incorrect', () => {
    const statuses = compareCharacters('Bx', 'Bonjour');
    expect(statuses[0]).toBe('correct');
    expect(statuses[1]).toBe('incorrect');
    expect(statuses[2]).toBe('pending');
  });
});

import type { CharMatchStatus } from '../types/poetry';

const SIMPLE_PUNCTUATION = /[.,«»"“”'‘’()\-—:;!?…]/;

function isIgnoredChar(char: string): boolean {
  return SIMPLE_PUNCTUATION.test(char) || /\s/.test(char);
}

function stripAccents(str: string): string {
  return str
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function normalizeChar(char: string): string {
  return stripAccents(char).replace(/œ/g, 'oe').replace(/æ/g, 'ae');
}

export function normalizeText(text: string): string {
  const normalized = stripAccents(text.trim())
    .replace(/œ/g, 'oe')
    .replace(/æ/g, 'ae');

  let result = '';
  for (let i = 0; i < normalized.length; i++) {
    if (SIMPLE_PUNCTUATION.test(normalized[i])) {
      continue;
    }
    result += normalized[i];
  }

  return result.replace(/\s+/g, ' ').trim();
}

export function tokenizeNormalized(normalized: string): string[] {
  return normalized.split(/\s+/).filter(Boolean);
}

export function validateLine(recited: string, original: string): boolean {
  const normalizedOriginal = normalizeText(original);
  if (!normalizedOriginal) return false;
  return normalizeText(recited) === normalizedOriginal;
}

function extractComparableLetters(text: string): string {
  return normalizeText(text).replace(/\s+/g, '');
}

export function compareCharacters(typed: string, original: string): CharMatchStatus[] {
  const typedLetters = extractComparableLetters(typed);
  const results: CharMatchStatus[] = [];

  let firstComparableIndex = -1;
  let lastComparableIndex = -1;
  for (let i = 0; i < original.length; i++) {
    if (!isIgnoredChar(original[i])) {
      if (firstComparableIndex === -1) firstComparableIndex = i;
      lastComparableIndex = i;
    }
  }

  let typedIndex = 0;
  let reachedAllComparableLetters = false;

  for (let i = 0; i < original.length; i++) {
    const originalChar = original[i];

    if (isIgnoredChar(originalChar)) {
      if (typedLetters.length === 0) {
        results.push('pending');
      } else if (firstComparableIndex !== -1 && i < firstComparableIndex) {
        results.push('correct');
      } else if (lastComparableIndex !== -1 && i > lastComparableIndex) {
        results.push(reachedAllComparableLetters ? 'correct' : 'pending');
      } else {
        results.push(typedIndex > 0 && typedIndex < typedLetters.length ? 'correct' : 'pending');
      }
      continue;
    }

    const expectedSequence = normalizeChar(originalChar);

    if (typedIndex >= typedLetters.length) {
      results.push('pending');
      continue;
    }

    const typedSlice = typedLetters.slice(typedIndex, typedIndex + expectedSequence.length);
    if (typedSlice === expectedSequence) {
      results.push('correct');
    } else {
      results.push('incorrect');
    }

    typedIndex += Math.min(expectedSequence.length, typedLetters.length - typedIndex);

    if (i === lastComparableIndex && typedSlice.length === expectedSequence.length) {
      reachedAllComparableLetters = true;
    }
  }

  return results;
}

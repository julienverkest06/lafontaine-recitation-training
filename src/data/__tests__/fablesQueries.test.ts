import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { blogPosts } from '../blogPosts';
import { fables } from '../fables';
import {
  findFableBySlug,
  formatFableReference,
  getAdjacentFables,
  getAvailableBooks,
  groupFablesByBook,
  searchFables,
  sortFablesByBookOrder,
  toRomanNumeral,
} from '../fablesQueries';
import { GAMES_CATALOG } from '../games';
import { illustrators } from '../illustrators';

describe('fables dataset integrity', () => {
  it('ne contient aucune ligne vide ni espace en début/fin et synchronise content et enrichedContent', () => {
    expect(fables.length).toBe(38);
    const ids = new Set<number>();
    const slugs = new Set<string>();

    for (const fable of fables) {
      expect(ids.has(fable.id)).toBe(false);
      expect(slugs.has(fable.slug)).toBe(false);
      ids.add(fable.id);
      slugs.add(fable.slug);

      expect(fable.title).toBe(fable.title.trim());
      expect(fable.content.length).toBeGreaterThan(0);
      expect(fable.enrichedContent).toBeDefined();
      expect(fable.enrichedContent?.length).toBe(fable.content.length);

      for (let i = 0; i < fable.content.length; i++) {
        const line = fable.content[i];
        const enriched = fable.enrichedContent![i];
        expect(line.trim().length).toBeGreaterThan(0);
        expect(line).toBe(line.trim());
        expect(enriched).toBe(enriched.trim());
        expect(enriched.replace(/<[^>]+>/g, '')).toBe(line);
      }
    }
  });

  it('respecte les années de publication et la numérotation canonique des recueils', () => {
    for (const fable of fables) {
      if (fable.livre <= 6) expect(fable.year).toBe('1668');
      if (fable.livre === 7) expect(fable.year).toBe('1678');
      if (fable.livre === 12) expect(fable.year).toBe('1694');
    }

    const mortMalheureux = findFableBySlug(fables, 'la-mort-et-le-malheureux');
    const mortBucheron = findFableBySlug(fables, 'la-mort-et-le-bucheron');
    expect(mortMalheureux?.livre).toBe(1);
    expect(mortMalheureux?.number).toBe(15);
    expect(mortMalheureux?.content).toHaveLength(15);

    const lievre = findFableBySlug(fables, 'le-lievre-et-la-tortue');
    expect(lievre?.livre).toBe(6);
    expect(lievre?.number).toBe(10);

    const heron = findFableBySlug(fables, 'le-heron');
    const fille = findFableBySlug(fables, 'la-fille');
    expect(heron?.number).toBe(4);
    expect(fille?.number).toBe(5);

    const ordered = sortFablesByBookOrder(fables);
    expect(ordered.indexOf(mortMalheureux!)).toBeLessThan(ordered.indexOf(mortBucheron!));
    expect(ordered.indexOf(heron!)).toBeLessThan(ordered.indexOf(fille!));

    const renardCigogne = findFableBySlug(fables, 'le-renard-et-la-cigogne');
    const hommeDeuxAges = findFableBySlug(fables, 'lhomme-entre-deux-ages-et-ses-deux-maitresses');
    const enfantMaitre = findFableBySlug(fables, 'lenfant-et-le-maitre-decole');
    expect(renardCigogne?.livre).toBe(1);
    expect(renardCigogne?.number).toBe(18);
    expect(renardCigogne?.content).toHaveLength(28);
    expect(ordered.indexOf(hommeDeuxAges!)).toBeLessThan(ordered.indexOf(renardCigogne!));
    expect(ordered.indexOf(renardCigogne!)).toBeLessThan(ordered.indexOf(enfantMaitre!));
  });

  it('fournit une couverture existante pour chaque fable du Livre I', () => {
    const book1 = fables.filter((fable) => fable.livre === 1);
    expect(book1).toHaveLength(23);

    const publicDir = resolve(process.cwd(), 'public');
    for (const fable of book1) {
      expect(fable.cover, `couverture manquante pour ${fable.slug}`).toBe(`covers/${fable.slug}.png`);
      const filePath = resolve(publicDir, fable.cover!);
      expect(existsSync(filePath), `fichier manquant: ${filePath}`).toBe(true);
      expect(statSync(filePath).size).toBeGreaterThan(0);
    }
  });

  it('résout tous les slugs référencés par le blog, les illustrateurs et les jeux', () => {
    for (const post of blogPosts) {
      for (const slug of post.relatedFableSlugs) {
        expect(findFableBySlug(fables, slug), `slug blog introuvable: ${slug}`).toBeDefined();
      }
    }
    for (const illustrator of illustrators) {
      for (const slug of illustrator.notableFableSlugs) {
        expect(
          findFableBySlug(fables, slug),
          `slug illustrateur introuvable: ${slug}`
        ).toBeDefined();
      }
    }
    for (const game of GAMES_CATALOG) {
      expect(findFableBySlug(fables, game.fableSlug)).toBeDefined();
    }
  });
});

describe('fablesQueries', () => {
  it('trie et groupe les fables par Livre', () => {
    const books = getAvailableBooks(fables);
    expect(books).toEqual([1, 3, 4, 5, 6, 7, 12]);

    const grouped = groupFablesByBook(fables);
    expect(grouped.map((g) => g.livre)).toEqual(books);
    expect(grouped.reduce((sum, g) => sum + g.poems.length, 0)).toBe(fables.length);
  });

  it('calcule correctement les fables précédente et suivante sans liens cassés', () => {
    const ordered = sortFablesByBookOrder(fables);
    const first = getAdjacentFables(fables, ordered[0].id);
    expect(first.prev).toBeNull();
    expect(first.next?.id).toBe(ordered[1].id);

    const last = getAdjacentFables(fables, ordered[ordered.length - 1].id);
    expect(last.prev?.id).toBe(ordered[ordered.length - 2].id);
    expect(last.next).toBeNull();
  });

  it('recherche dans les titres et dans le contenu des vers sans sensibilité aux accents', () => {
    const byTitle = searchFables(fables, 'chene');
    expect(byTitle.some((f) => f.slug === 'le-chene-et-le-roseau')).toBe(true);

    const byVerse = searchFables(fables, 'fromage', { includeContent: true });
    expect(byVerse.some((f) => f.slug === 'le-corbeau-et-le-renard')).toBe(true);
  });

  it('trouve une fable par slug (y compris alias historique) et formate les références', () => {
    expect(findFableBySlug(fables, 'la-cigale-et-la-fourmi')?.title).toBe(
      'La Cigale et la Fourmi'
    );
    expect(
      findFableBySlug(fables, 'la-grenouille-qui-se-veut-faire-aussi-grosse-que-le-buf')?.slug
    ).toBe('la-grenouille-qui-se-veut-faire-aussi-grosse-que-le-boeuf');

    expect(formatFableReference({ livre: 1, number: 0 })).toBe('Livre I, Dédicace');
    expect(formatFableReference({ livre: 6, number: 10 })).toBe('Livre VI, fable 10');

    expect(toRomanNumeral(1)).toBe('I');
    expect(toRomanNumeral(4)).toBe('IV');
    expect(toRomanNumeral(12)).toBe('XII');
  });
});

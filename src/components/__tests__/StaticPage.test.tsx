import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { fables } from '../../data/fables';
import {
  findStaticPageBySlug,
  staticPages,
  type StaticPageSlug,
} from '../../data/staticPages';
import { StaticPage } from '../pages/StaticPage';

describe('StaticPage', () => {
  it.each(staticPages)('affiche le titre, le sous-titre et les sections de "$slug"', (page) => {
    render(
      <StaticPage
        page={page}
        onSelectPage={vi.fn()}
        onBackToRecite={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { level: 2, name: page.title })).toBeInTheDocument();
    expect(screen.getByText(page.subtitle)).toBeInTheDocument();
    expect(screen.getByText(page.eyebrow)).toBeInTheDocument();

    for (const section of page.sections) {
      expect(
        screen.getByRole('heading', { level: 3, name: section.heading })
      ).toBeInTheDocument();
      for (const paragraph of section.paragraphs) {
        expect(screen.getByText(paragraph)).toBeInTheDocument();
      }
      if (section.bullets) {
        for (const bullet of section.bullets) {
          expect(screen.getByText(bullet)).toBeInTheDocument();
        }
      }
    }
  });

  it('déclenche onBackToRecite au clic sur le bouton de retour', () => {
    const onBackToRecite = vi.fn();
    const page = findStaticPageBySlug('a-propos')!;

    render(
      <StaticPage
        page={page}
        onSelectPage={vi.fn()}
        onBackToRecite={onBackToRecite}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Retour à la récitation/i }));
    expect(onBackToRecite).toHaveBeenCalledTimes(1);
  });

  it('affiche les liens vers les autres pages et déclenche onSelectPage', () => {
    const onSelectPage = vi.fn();
    const page = findStaticPageBySlug('a-propos')!;

    render(
      <StaticPage
        page={page}
        onSelectPage={onSelectPage}
        onBackToRecite={vi.fn()}
      />
    );

    const siblingNav = screen.getByRole('navigation', { name: /Autres pages d’information/i });
    expect(within(siblingNav).queryByRole('button', { name: 'À propos' })).not.toBeInTheDocument();

    const expectedSiblings: Array<{ slug: StaticPageSlug; label: string }> = [
      { slug: 'mentions-legales', label: 'Mentions légales' },
      { slug: 'confidentialite', label: 'Confidentialité' },
      { slug: 'credits', label: 'Crédits & sources' },
    ];

    for (const sibling of expectedSiblings) {
      fireEvent.click(within(siblingNav).getByRole('button', { name: sibling.label }));
      expect(onSelectPage).toHaveBeenCalledWith(sibling.slug);
    }
    expect(onSelectPage).toHaveBeenCalledTimes(3);
  });

  it('retrouve une page par slug ou renvoie undefined si inconnu', () => {
    expect(findStaticPageBySlug('confidentialite')?.slug).toBe('confidentialite');
    expect(findStaticPageBySlug('inexistant')).toBeUndefined();
    expect(findStaticPageBySlug(undefined)).toBeUndefined();
  });

  it('reflète dynamiquement le nombre exact de fables du corpus dans la page À propos', () => {
    const aboutPage = findStaticPageBySlug('a-propos')!;
    const fullText = aboutPage.sections.flatMap((section) => section.paragraphs).join(' ');
    expect(fullText).toContain(`${fables.length} fables`);
  });
});

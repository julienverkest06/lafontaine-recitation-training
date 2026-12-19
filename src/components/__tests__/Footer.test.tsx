import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../App';
import { staticPages } from '../../data/staticPages';

describe('Pied de page (Footer) et pages statiques', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '#/');
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    window.localStorage.clear();
    window.history.replaceState(null, '', '#/');
    vi.restoreAllMocks();
  });

  it('place le lien Jeux dans le pied de page et non dans la navigation principale', () => {
    render(<App />);

    const topNav = screen.getByRole('navigation', { name: 'Navigation principale' });
    expect(within(topNav).queryByRole('link', { name: 'Jeux' })).not.toBeInTheDocument();

    const footer = screen.getByRole('contentinfo');
    const gamesLink = within(footer).getByRole('link', { name: 'Jeux' });
    expect(gamesLink).toHaveAttribute('href', '#/jeux/corbeau-renard');

    fireEvent.click(gamesLink);
    expect(window.location.hash).toBe('#/jeux/corbeau-renard');
    expect(gamesLink).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('heading', { name: 'Jeux des Fables' })).toBeInTheDocument();
  });

  it('affiche les 4 pages statiques dans le pied de page et y navigue avec état actif', () => {
    render(<App />);

    const footer = screen.getByRole('contentinfo');

    for (const page of staticPages) {
      const link = within(footer).getByRole('link', { name: page.navLabel });
      expect(link).toHaveAttribute('href', `#/${page.slug}`);

      fireEvent.click(link);
      expect(window.location.hash).toBe(`#/${page.slug}`);
      expect(link).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('heading', { name: page.title })).toBeInTheDocument();
    }
  });

  it('charge directement une page statique à partir du hash initial', () => {
    const targetPage = staticPages.find((p) => p.slug === 'confidentialite')!;
    window.history.replaceState(null, '', `#/${targetPage.slug}`);

    render(<App />);

    expect(screen.getByRole('heading', { name: targetPage.title })).toBeInTheDocument();
    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('link', { name: targetPage.navLabel })).toHaveAttribute(
      'aria-current',
      'page'
    );
  });
});

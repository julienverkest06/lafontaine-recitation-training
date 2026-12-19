import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../App';

describe('Navigation horizontale et pages distinctes', () => {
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

  it('affiche un menu horizontal en haut avec tous les liens de premier niveau cliquables', () => {
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    expect(within(nav).getByRole('link', { name: 'Réciter' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(within(nav).getByRole('link', { name: 'Lire' })).toBeInTheDocument();
    expect(within(nav).queryByRole('link', { name: 'Jeux' })).not.toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Illustrateurs' })).toBeInTheDocument();
    expect(within(nav).getByRole('link', { name: 'Blog' })).toBeInTheDocument();

    // Le catalogue de récitation est affiché dans sa propre page
    expect(
      screen.getByRole('heading', { name: 'Choisir une fable à réciter' })
    ).toBeInTheDocument();
  });

  it('navigue vers la rubrique Illustrateurs, affiche une fiche détaillée et permet de lire une fable', () => {
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    fireEvent.click(within(nav).getByRole('link', { name: 'Illustrateurs' }));

    expect(window.location.hash).toBe('#/illustrateurs');
    expect(within(nav).getByRole('link', { name: 'Illustrateurs' })).toHaveAttribute(
      'aria-current',
      'page'
    );
    expect(
      screen.getByRole('heading', { name: 'Les Illustrateurs des Fables' })
    ).toBeInTheDocument();

    // Filtrage par siècle
    fireEvent.click(screen.getByRole('button', { name: 'XVIIe siècle' }));
    expect(screen.getByText('François Chauveau')).toBeInTheDocument();
    expect(screen.queryByText('Gustave Doré')).not.toBeInTheDocument();

    // Ouverture de la fiche dédiée
    fireEvent.click(screen.getByText('François Chauveau'));
    expect(window.location.hash).toBe('#/illustrateurs/francois-chauveau');
    expect(screen.getByRole('heading', { name: 'François Chauveau' })).toBeInTheDocument();

    // Lien direct vers la lecture d'une fable emblématique
    const readButtons = screen.getAllByRole('button', { name: 'Lire' });
    fireEvent.click(readButtons[0]);
    expect(window.location.hash).toMatch(/^#\/lire\//);
    expect(within(nav).getByRole('link', { name: 'Lire' })).toHaveAttribute('aria-current', 'page');
  });

  it('navigue vers la rubrique Blog, filtre par catégorie et ouvre un article complet', () => {
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    fireEvent.click(within(nav).getByRole('link', { name: 'Blog' }));

    expect(window.location.hash).toBe('#/blog');
    expect(within(nav).getByRole('link', { name: 'Blog' })).toHaveAttribute('aria-current', 'page');
    expect(
      screen.getByRole('heading', { name: 'Blog & Carnets de lecture' })
    ).toBeInTheDocument();

    // Filtre par catégorie
    fireEvent.click(screen.getByRole('button', { name: 'Poétique' }));
    expect(
      screen.getByText(/Vers libres et musicalité/i)
    ).toBeInTheDocument();
    expect(
      screen.queryByText(/Comment mémoriser une fable/i)
    ).not.toBeInTheDocument();

    // Ouverture de l'article
    fireEvent.click(screen.getByText(/Vers libres et musicalité/i));
    expect(window.location.hash).toBe('#/blog/vers-libres-et-musicalite-chez-la-fontaine');
    expect(screen.getByRole('button', { name: /Tous les articles/i })).toBeInTheDocument();
  });

  it('navigue vers la rubrique Jeux depuis le pied de page et vers la page Progression', () => {
    render(<App />);

    const footer = screen.getByRole('contentinfo');
    fireEvent.click(within(footer).getByRole('link', { name: 'Jeux' }));
    expect(window.location.hash).toBe('#/jeux/corbeau-renard');
    expect(screen.getByRole('heading', { name: 'Jeux des Fables' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('link', { name: /0 vers/i }));
    expect(window.location.hash).toBe('#/progression');
    expect(screen.getByRole('heading', { name: 'Ma progression' })).toBeInTheDocument();
  });

  it('alimente l’historique navigateur via pushState et affiche le recueil complet dans Lire', () => {
    const pushStateSpy = vi.spyOn(window.history, 'pushState');
    render(<App />);

    const nav = screen.getByRole('navigation', { name: 'Navigation principale' });
    fireEvent.click(within(nav).getByRole('link', { name: 'Lire' }));

    expect(pushStateSpy).toHaveBeenCalledWith(null, '', '#/lire');
    expect(screen.getByRole('heading', { name: 'Recueil intégral des fables' })).toBeInTheDocument();
    expect(screen.getByText(/Livre I, Dédicace|Dédicace \(1668\)/i)).toBeInTheDocument();
  });
});

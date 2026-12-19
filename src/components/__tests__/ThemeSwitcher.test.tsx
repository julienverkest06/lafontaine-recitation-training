import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import App from '../../App';
import { THEME_STORAGE_KEY } from '../../data/themes';

describe('Thèmes configurables stockés en localStorage', () => {
  beforeEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    window.history.replaceState(null, '', '#/');
    vi.spyOn(window, 'scrollTo').mockImplementation(() => {});
  });

  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    window.history.replaceState(null, '', '#/');
    vi.restoreAllMocks();
  });

  it('applique le thème actuel Bibliothèque éclairée par défaut', () => {
    render(<App />);

    expect(document.documentElement.dataset.theme).toBe('bibliotheque');
    expect(
      screen.getByText('Bibliothèque éclairée · Apprentissage de la récitation')
    ).toBeInTheDocument();
  });

  it('place le sélecteur de thème dans le pied de page et non dans l’en-tête', () => {
    render(<App />);

    for (const banner of screen.getAllByRole('banner')) {
      expect(
        within(banner).queryByRole('button', { name: /Changer de thème/i })
      ).not.toBeInTheDocument();
    }

    const footer = screen.getByRole('contentinfo');
    expect(
      within(footer).getByRole('button', {
        name: /Changer de thème \(actuel : Bibliothèque éclairée\)/i,
      })
    ).toBeInTheDocument();
  });

  it('permet de basculer vers Versailles · Vimar, persiste en localStorage et restaure au rechargement', () => {
    const { unmount } = render(<App />);

    const trigger = screen.getByRole('button', {
      name: /Changer de thème \(actuel : Bibliothèque éclairée\)/i,
    });
    fireEvent.click(trigger);

    const menu = screen.getByRole('menu', { name: 'Choisir un thème graphique' });
    expect(menu).toBeInTheDocument();

    const defaultOption = screen.getByRole('menuitemradio', {
      name: /Bibliothèque éclairée/i,
    });
    const vimarOption = screen.getByRole('menuitemradio', {
      name: /Versailles · Vimar/i,
    });
    expect(defaultOption).toHaveAttribute('aria-checked', 'true');
    expect(vimarOption).toHaveAttribute('aria-checked', 'false');

    fireEvent.click(vimarOption);

    expect(document.documentElement.dataset.theme).toBe('versailles-vimar');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('versailles-vimar');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(
      screen.getByText('Esprit Versailles & Auguste Vimar · Apprentissage de la récitation')
    ).toBeInTheDocument();

    // Simule un rechargement complet de l'application
    unmount();
    delete document.documentElement.dataset.theme;
    render(<App />);

    expect(document.documentElement.dataset.theme).toBe('versailles-vimar');
    expect(
      screen.getByRole('button', { name: /Changer de thème \(actuel : Versailles · Vimar\)/i })
    ).toBeInTheDocument();
  });

  it('ferme le menu de thèmes avec la touche Échap et rend le focus au bouton', () => {
    render(<App />);

    const trigger = screen.getByRole('button', { name: /Changer de thème/i });
    fireEvent.click(trigger);
    expect(screen.getByRole('menu')).toBeInTheDocument();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('revient au thème par défaut si la valeur stockée en localStorage est invalide', () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, 'theme-obsolete');
    render(<App />);

    expect(document.documentElement.dataset.theme).toBe('bibliotheque');
  });
});

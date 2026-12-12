import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { fables } from '../../data/fables';
import type { Poem } from '../../types/poetry';
import { PoemDisplay } from '../PoemDisplay';
import { RecitationArea } from '../recitation-area';
import { resolveCoverUrl } from '../reader/FableCover';
import { FableReader } from '../reader/FableReader';

describe('FableReader', () => {
  it('affiche tous les vers de la fable et permet de lancer la récitation', () => {
    const poem = fables.find((f) => f.slug === 'le-corbeau-et-le-renard')!;
    const onStartRecitation = vi.fn();

    render(
      <FableReader
        poem={poem}
        poems={fables}
        preferences={{ showLineNumbers: true, fontSize: 'md', view: 'single' }}
        isCompleted={false}
        onPreferencesChange={vi.fn()}
        onSelectPoem={vi.fn()}
        onStartRecitation={onStartRecitation}
      />
    );

    expect(screen.getByRole('heading', { name: poem.title })).toBeInTheDocument();
    expect(screen.getByText(poem.content[0])).toBeInTheDocument();
    expect(screen.getByText(poem.content[poem.content.length - 1])).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Réciter cette fable/i }));
    expect(onStartRecitation).toHaveBeenCalledWith(poem);
  });

  it('affiche la définition d’un mot annoté au survol, au clavier et la masque à la sortie ou avec Échap', () => {
    const poem = fables.find((f) => f.slug === 'le-loup-et-le-chien')!;

    render(
      <FableReader
        poem={poem}
        poems={fables}
        preferences={{ showLineNumbers: true, fontSize: 'md', view: 'single' }}
        isCompleted={false}
        onPreferencesChange={vi.fn()}
        onSelectPoem={vi.fn()}
        onStartRecitation={vi.fn()}
      />
    );

    const dogueTerm = screen.getByText('Dogue');
    expect(dogueTerm).toHaveAttribute('data-terme', 'Dogue');
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    fireEvent.mouseOver(dogueTerm);
    const tooltip = screen.getByRole('tooltip');
    expect(tooltip).toHaveTextContent('Dogue');
    expect(tooltip).toHaveTextContent('Grand chien de garde puissant.');

    fireEvent.mouseOut(dogueTerm);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // Épinglage au clic puis fermeture via Échap
    fireEvent.click(dogueTerm);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Grand chien de garde puissant.');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    // Accès au clavier (élément bouton natif focusable)
    expect(dogueTerm.tagName).toBe('BUTTON');
    fireEvent.focusIn(dogueTerm);
    expect(screen.getByRole('tooltip')).toHaveTextContent('Grand chien de garde puissant.');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('gère les termes imbriqués dans la dédicace À Monseigneur le Dauphin', () => {
    const poem = fables.find((f) => f.slug === 'a-monseigneur-le-dauphin')!;

    render(
      <FableReader
        poem={poem}
        poems={fables}
        preferences={{ showLineNumbers: false, fontSize: 'md', view: 'single' }}
        isCompleted={false}
        onPreferencesChange={vi.fn()}
        onSelectPoem={vi.fn()}
        onStartRecitation={vi.fn()}
      />
    );

    const esopeTerm = screen.getByText('Esope');
    fireEvent.mouseOver(esopeTerm);
    expect(screen.getByRole('tooltip')).toHaveTextContent(/Fabuliste grec/i);
  });

  it('affiche l’illustration de couverture en mode lecture lorsque poem.cover est fourni', () => {
    const basePoem = fables.find((f) => f.slug === 'le-corbeau-et-le-renard')!;
    const poemWithCover: Poem = {
      ...basePoem,
      cover: 'covers/le-corbeau-et-le-renard.jpg',
    };

    render(
      <FableReader
        poem={poemWithCover}
        poems={fables}
        preferences={{ showLineNumbers: true, fontSize: 'md', view: 'single' }}
        isCompleted={false}
        onPreferencesChange={vi.fn()}
        onSelectPoem={vi.fn()}
        onStartRecitation={vi.fn()}
      />
    );

    const coverImg = screen.getByRole('img', {
      name: `Illustration de la fable « ${poemWithCover.title} »`,
    });
    expect(coverImg).toBeInTheDocument();
    expect(coverImg).toHaveAttribute('src', resolveCoverUrl('covers/le-corbeau-et-le-renard.jpg'));
    expect(coverImg.getAttribute('src')).toContain('covers/le-corbeau-et-le-renard.jpg');
  });

  it('n’affiche aucune image cassée lorsque poem.cover est absent ou échoue au chargement', () => {
    const basePoem = fables.find((f) => f.slug === 'le-corbeau-et-le-renard')!;
    const poemWithoutCover: Poem = {
      ...basePoem,
      cover: undefined,
    };

    const { rerender } = render(
      <FableReader
        poem={poemWithoutCover}
        poems={fables}
        preferences={{ showLineNumbers: true, fontSize: 'md', view: 'single' }}
        isCompleted={false}
        onPreferencesChange={vi.fn()}
        onSelectPoem={vi.fn()}
        onStartRecitation={vi.fn()}
      />
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    // Si une image fournie échoue au chargement, elle est masquée proprement
    const poemWithBrokenCover: Poem = {
      ...basePoem,
      cover: 'covers/inexistante.jpg',
    };
    rerender(
      <FableReader
        poem={poemWithBrokenCover}
        poems={fables}
        preferences={{ showLineNumbers: true, fontSize: 'md', view: 'single' }}
        isCompleted={false}
        onPreferencesChange={vi.fn()}
        onSelectPoem={vi.fn()}
        onStartRecitation={vi.fn()}
      />
    );

    const brokenImg = screen.getByRole('img');
    fireEvent.error(brokenImg);
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    // Le changement vers une autre fable avec couverture réaffiche l’image
    const anotherPoemWithCover: Poem = {
      ...basePoem,
      id: 999,
      title: 'La Cigale et la Fourmi',
      cover: 'covers/la-cigale-et-la-fourmi.jpg',
    };
    rerender(
      <FableReader
        poem={anotherPoemWithCover}
        poems={fables}
        preferences={{ showLineNumbers: true, fontSize: 'md', view: 'single' }}
        isCompleted={false}
        onPreferencesChange={vi.fn()}
        onSelectPoem={vi.fn()}
        onStartRecitation={vi.fn()}
      />
    );

    expect(
      screen.getByRole('img', {
        name: `Illustration de la fable « ${anotherPoemWithCover.title} »`,
      })
    ).toBeInTheDocument();
  });

  it('n’affiche pas l’illustration de couverture en mode récitation', () => {
    const basePoem = fables.find((f) => f.slug === 'le-corbeau-et-le-renard')!;
    const poemWithCover: Poem = {
      ...basePoem,
      cover: 'covers/le-corbeau-et-le-renard.jpg',
    };

    render(
      <div>
        <RecitationArea
          poem={poemWithCover}
          mode="text"
          onModeChange={vi.fn()}
          difficulty="easy"
          onDifficultyChange={vi.fn()}
          onValidation={vi.fn()}
        />
        <PoemDisplay poem={poemWithCover} />
      </div>
    );

    expect(screen.getByRole('heading', { name: poemWithCover.title })).toBeInTheDocument();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });
});

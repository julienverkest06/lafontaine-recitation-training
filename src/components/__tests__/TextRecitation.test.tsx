import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { fables } from '../../data/fables';
import { PoemDisplay } from '../PoemDisplay';
import { TextRecitation } from '../recitation-area/modes/text/TextRecitation';
import { ProgressPage } from '../pages/ProgressPage';
import { RecitationCatalogPage } from '../pages/RecitationCatalogPage';

describe('TextRecitation, PoemDisplay, RecitationCatalogPage & ProgressPage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    window.localStorage.clear();
    vi.restoreAllMocks();
  });

  it('affiche le placeholder attendu au premier vers dans le textarea', () => {
    const poem = fables.find((f) => f.slug === 'le-corbeau-et-le-renard')!;

    render(
      <TextRecitation
        poem={poem}
        difficulty="easy"
        onDifficultyChange={vi.fn()}
        onValidation={vi.fn()}
        onTextChange={vi.fn()}
        onFocusChange={vi.fn()}
        onModeSwitch={vi.fn()}
      />
    );

    const textarea = screen.getByLabelText(`Zone de récitation pour ${poem.title}`);
    expect(textarea).toHaveAttribute(
      'placeholder',
      `Veuillez, cher ami, réciter le premier vers de la fable ${poem.title}`
    );
  });

  it('valide les vers en saisie écrite (y compris apostrophes courbes) et reprend au bon vers', () => {
    const poem = fables.find((f) => f.slug === 'la-cigale-et-la-fourmi')!;
    const onValidation = vi.fn();

    render(
      <TextRecitation
        poem={poem}
        difficulty="easy"
        initialValidatedLines={[true]}
        onDifficultyChange={vi.fn()}
        onValidation={onValidation}
        onTextChange={vi.fn()}
        onFocusChange={vi.fn()}
        onModeSwitch={vi.fn()}
      />
    );

    const textarea = screen.getByLabelText(`Zone de récitation pour ${poem.title}`);
    expect(screen.getByText(`1/${poem.content.length}`)).toBeInTheDocument();

    // Saisie du vers 2 ("Tout l'été,") avec apostrophe typographique courbe
    fireEvent.change(textarea, { target: { value: 'Tout l’été' } });

    expect(onValidation).toHaveBeenCalledWith([true, true]);
    expect(screen.getByText(`2/${poem.content.length}`)).toBeInTheDocument();
  });

  it('affiche les modes facile, moyen (initiales) et difficile (masqué) dans PoemDisplay', () => {
    const poem = fables.find((f) => f.slug === 'a-monseigneur-le-dauphin')!;

    const { rerender } = render(
      <PoemDisplay poem={poem} difficulty="easy" currentLineIndex={0} />
    );
    expect(screen.getByText(/Livre I, Dédicace/i)).toBeInTheDocument();

    rerender(<PoemDisplay poem={poem} difficulty="medium" currentLineIndex={0} />);
    expect(screen.getByText(/J• c•••••/)).toBeInTheDocument();

    rerender(<PoemDisplay poem={poem} difficulty="hard" currentLineIndex={0} />);
    expect(screen.getByText(/Mode difficile : récitez le vers 1 de mémoire/i)).toBeInTheDocument();
  });

  it('propose de reprendre uniquement lorsqu’une fable est partiellement récitée', () => {
    const poem = fables.find((f) => f.slug === 'le-corbeau-et-le-renard')!;
    const onSelectPoem = vi.fn();

    render(
      <RecitationCatalogPage
        poems={fables}
        lastPoem={poem}
        recitedVerses={{
          [String(poem.id)]: {
            poemTitle: poem.title,
            lines: [poem.content[0], poem.content[1]],
            lineIndices: [0, 1],
          },
        }}
        completedPoemIds={new Set()}
        onSelectPoem={onSelectPoem}
        onReadPoem={vi.fn()}
        onRandomSelection={vi.fn()}
      />
    );

    expect(screen.getByRole('heading', { name: `Reprendre : ${poem.title}` })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Continuer la récitation/i }));
    expect(onSelectPoem).toHaveBeenCalledWith(poem, { resume: true });
  });

  it('affiche la page Progression avec les vers récités et les fables maîtrisées', () => {
    const poem = fables.find((f) => f.slug === 'le-corbeau-et-le-renard')!;

    render(
      <ProgressPage
        versesCount={18}
        completedCount={1}
        totalFablesCount={fables.length}
        recitedVerses={{
          [String(poem.id)]: {
            poemTitle: poem.title,
            lines: poem.content,
            lineIndices: poem.content.map((_, idx) => idx),
          },
        }}
        completedPoemIds={new Set([poem.id])}
        onGoToRecitation={vi.fn()}
      />
    );

    expect(
      screen.getByText(new RegExp(`1 sur ${fables.length} fables maîtrisées · 18 vers récités`, 'i'))
    ).toBeInTheDocument();
    expect(screen.getByText(poem.title)).toBeInTheDocument();
  });
});

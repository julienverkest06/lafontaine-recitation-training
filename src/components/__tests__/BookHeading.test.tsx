import { existsSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { fables } from '../../data/fables';
import { BOOK_HEADER_IMAGES, BookHeading } from '../reader/BookHeading';
import { FableAnthology } from '../reader/FableAnthology';
import { resolveCoverUrl } from '../reader/FableCover';

describe('BookHeading & FableAnthology', () => {
  it('fournit un fichier PNG existant et non vide pour chaque vignette de Livre configurée', () => {
    const publicDir = resolve(process.cwd(), 'public');
    expect(Object.keys(BOOK_HEADER_IMAGES).map(Number)).toEqual([1, 3, 4, 5, 6, 7, 8, 11, 12]);

    for (const [livre, relativePath] of Object.entries(BOOK_HEADER_IMAGES)) {
      const filePath = resolve(publicDir, relativePath);
      expect(existsSync(filePath), `vignette manquante pour Livre ${livre}: ${filePath}`).toBe(true);
      expect(statSync(filePath).size).toBeGreaterThan(0);
    }
  });

  it('affiche la vignette illustrée dans un <h3> accessible pour les livres dotés d’une image', () => {
    render(<BookHeading livre={1} fableCount={23} />);

    const heading = screen.getByRole('heading', { level: 3, name: 'Livre I' });
    expect(heading).toBeInTheDocument();

    const img = screen.getByRole('img', { name: 'Livre I' });
    expect(heading).toContainElement(img);
    expect(img).toHaveAttribute('src', resolveCoverUrl('books/livre-1.png'));
    expect(screen.getByText('23 fables')).toBeInTheDocument();
  });

  it('bascule proprement vers un titre typographique si la vignette échoue au chargement', () => {
    render(<BookHeading livre={8} fableCount={1} />);

    const img = screen.getByRole('img', { name: 'Livre VIII' });
    fireEvent.error(img);

    expect(screen.queryByRole('img', { name: 'Livre VIII' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Livre VIII' })).toHaveTextContent(
      'Livre VIII'
    );
    expect(screen.getByText('1 fable')).toBeInTheDocument();
  });

  it('affiche un titre <h3> typographique pour les livres sans vignette illustrée', () => {
    render(<BookHeading livre={2} fableCount={1} />);

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Livre II' })).toHaveTextContent(
      'Livre II'
    );
    expect(screen.getByText('1 fable')).toBeInTheDocument();
  });

  it('utilise les vignettes illustrées pour tous les Livres du recueil actuel dans FableAnthology', () => {
    render(
      <FableAnthology
        poems={fables}
        preferences={{ showLineNumbers: true, fontSize: 'md', view: 'anthology' }}
        completedPoemIds={new Set()}
        onPreferencesChange={vi.fn()}
        onOpenSinglePoem={vi.fn()}
        onStartRecitation={vi.fn()}
      />
    );

    expect(screen.getByRole('img', { name: 'Livre I' })).toHaveAttribute(
      'src',
      resolveCoverUrl('books/livre-1.png')
    );
    expect(screen.getByRole('img', { name: 'Livre III' })).toHaveAttribute(
      'src',
      resolveCoverUrl('books/livre-3.png')
    );
    expect(screen.getByRole('img', { name: 'Livre IV' })).toHaveAttribute(
      'src',
      resolveCoverUrl('books/livre-4.png')
    );
    expect(screen.getByRole('img', { name: 'Livre V' })).toHaveAttribute(
      'src',
      resolveCoverUrl('books/livre-5.png')
    );
    expect(screen.getByRole('img', { name: 'Livre VI' })).toHaveAttribute(
      'src',
      resolveCoverUrl('books/livre-6.png')
    );
    expect(screen.getByRole('img', { name: 'Livre VII' })).toHaveAttribute(
      'src',
      resolveCoverUrl('books/livre-7.png')
    );
    expect(screen.getByRole('img', { name: 'Livre XII' })).toHaveAttribute(
      'src',
      resolveCoverUrl('books/livre-12.png')
    );
  });
});

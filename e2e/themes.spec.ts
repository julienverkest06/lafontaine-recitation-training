import { expect, test } from '@playwright/test';

const THEME_STORAGE_KEY = 'appTheme';

test.describe('Thèmes configurables (E2E)', () => {
  test.beforeEach(async ({ page }) => {
    await page.route('https://fonts.googleapis.com/**', (route) => route.abort());
    await page.route('https://fonts.gstatic.com/**', (route) => route.abort());
  });

  test('applique le thème par défaut Bibliothèque éclairée avec ses couleurs d’origine', async ({
    page,
  }) => {
    await page.goto('#/reciter');

    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('bibliotheque');

    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#4f46e5');

    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(249, 250, 251)');
    await expect(page.locator('.theme-card').first()).toHaveCSS(
      'background-color',
      'rgb(255, 255, 255)'
    );

    await expect(
      page.getByText('Bibliothèque éclairée · Apprentissage de la récitation')
    ).toBeVisible();

    await expect(
      page.locator('header').getByRole('button', { name: /Changer de thème/i })
    ).toHaveCount(0);
    await expect(
      page.locator('footer').getByRole('button', {
        name: /Changer de thème \(actuel : Bibliothèque éclairée\)/i,
      })
    ).toBeVisible();
  });

  test('bascule vers Versailles · Vimar, persiste en localStorage, traverse les vues et revient au défaut', async ({
    page,
  }) => {
    await page.goto('#/reciter');

    const trigger = page.getByRole('button', {
      name: /Changer de thème \(actuel : Bibliothèque éclairée\)/i,
    });
    await trigger.click();

    const menu = page.getByRole('menu', { name: 'Choisir un thème graphique' });
    await expect(menu).toBeVisible();
    await expect(
      page.getByRole('menuitemradio', { name: /Bibliothèque éclairée/i })
    ).toHaveAttribute('aria-checked', 'true');
    await expect(
      page.getByRole('menuitemradio', { name: /Versailles · Vimar/i })
    ).toHaveAttribute('aria-checked', 'false');

    await page.getByRole('menuitemradio', { name: /Versailles · Vimar/i }).click();

    await expect(menu).toBeHidden();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('versailles-vimar');
    await expect
      .poll(() => page.evaluate((key) => window.localStorage.getItem(key), THEME_STORAGE_KEY))
      .toBe('versailles-vimar');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#223d69');

    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(242, 234, 217)');
    const firstCard = page.locator('.theme-card').first();
    await expect(firstCard).toHaveCSS('background-color', 'rgb(252, 248, 240)');
    await expect(firstCard).toHaveCSS('border-top-color', 'rgb(194, 155, 72)');

    await expect(
      page.getByText('Esprit Versailles & Auguste Vimar · Apprentissage de la récitation')
    ).toBeVisible();

    // Recharge complète de la page : le thème doit rester appliqué
    await page.reload();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('versailles-vimar');
    await expect(
      page.getByRole('button', { name: /Changer de thème \(actuel : Versailles · Vimar\)/i })
    ).toBeVisible();

    // Vérifie la fusion des gravures sur le vélin crème en mode Lecture
    await page.goto('#/lire/le-corbeau-et-le-renard');
    const coverImg = page.locator('.theme-cover-img');
    await expect(coverImg).toBeVisible();
    const coverBlend = await coverImg.evaluate((el) => getComputedStyle(el).mixBlendMode);
    expect(coverBlend).toBe('multiply');

    // Vérifie le cartouche bosquet intégral d'un vers validé en mode Récitation
    await page.goto('#/reciter/le-corbeau-et-le-renard');
    await page.locator('textarea').fill('Maître Corbeau, sur un arbre perché,');
    const validatedVerse = page.locator('.theme-validated-verse').first();
    await expect(validatedVerse).toBeVisible();
    await expect(validatedVerse).toHaveCSS('border-left-width', '1px');
    await expect(validatedVerse).toHaveCSS('border-left-color', 'rgb(142, 184, 157)');

    // Retour au thème par défaut
    await page
      .getByRole('button', { name: /Changer de thème \(actuel : Versailles · Vimar\)/i })
      .click();
    await page.getByRole('menuitemradio', { name: /Bibliothèque éclairée/i }).click();

    await expect
      .poll(() => page.evaluate((key) => window.localStorage.getItem(key), THEME_STORAGE_KEY))
      .toBe('bibliotheque');
    await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(249, 250, 251)');
    await expect(page.locator('.theme-card').first()).toHaveCSS(
      'background-color',
      'rgb(255, 255, 255)'
    );
  });

  test('ferme le menu avec Échap (retour du focus) et au clic extérieur', async ({ page }) => {
    await page.goto('#/reciter');

    const trigger = page.getByRole('button', { name: /Changer de thème/i });
    await trigger.click();

    const menu = page.getByRole('menu', { name: 'Choisir un thème graphique' });
    await expect(menu).toBeVisible();

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(trigger).toBeFocused();

    await trigger.click();
    await expect(menu).toBeVisible();

    await page.getByRole('heading', { level: 1 }).click();
    await expect(menu).toBeHidden();
  });

  test('revient au thème par défaut si localStorage contient une valeur invalide', async ({
    page,
  }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, 'theme-inconnu');
    }, THEME_STORAGE_KEY);

    await page.goto('#/reciter');

    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('bibliotheque');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#4f46e5');
  });

  test('applique Versailles · Vimar dès le premier chargement si présent en localStorage', async ({
    page,
  }) => {
    await page.addInitScript((key) => {
      window.localStorage.setItem(key, 'versailles-vimar');
    }, THEME_STORAGE_KEY);

    await page.goto('#/reciter');

    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('versailles-vimar');
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute('content', '#223d69');
  });

  test('affiche le menu sans débordement sur mobile (390×844)', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('#/reciter');

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    await page.getByRole('button', { name: /Changer de thème/i }).click();
    const menu = page.getByRole('menu', { name: 'Choisir un thème graphique' });
    await expect(menu).toBeVisible();

    const box = await menu.boundingBox();
    expect(box).not.toBeNull();
    expect(box!.x).toBeGreaterThanOrEqual(0);
    expect(box!.x + box!.width).toBeLessThanOrEqual(390);

    await page.getByRole('menuitemradio', { name: /Versailles · Vimar/i }).click();
    await expect
      .poll(() => page.evaluate(() => document.documentElement.dataset.theme))
      .toBe('versailles-vimar');
  });
});

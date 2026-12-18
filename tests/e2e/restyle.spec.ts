import { backgrounds } from '../../src/data/backgrounds';
import { confirmRestart } from './confirm-restart';
import { expect, test } from '@playwright/test';
import type { Locator, Page } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { catalog } from '../../src/data/catalog';
import { layouts } from '../fixtures/layouts';

const { regionPalette: originalPalette } = JSON.parse(
  readFileSync('docs/f61/art/ui-kit/tokens/palette.json', 'utf8'),
) as { regionPalette: string[] };
const regionPalette = originalPalette.map((hex, index) => (index === 9 ? '#D95765' : hex));
const regression = 'http://127.0.0.1:4174/pawzzle/';

async function bounds(locator: Locator) {
  return locator.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect();
    return { x: x + scrollX, y: y + scrollY, width, height };
  });
}

function command(page: Page, name: string) {
  return page.getByRole('button', { name, exact: true });
}

for (const viewport of [
  { width: 320, height: 568 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 1280, height: 900 },
]) {
  for (const { size, solution } of layouts) {
    test(`kit e geometria ${size}×${size} a ${viewport.width}×${viewport.height}`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.clock.install();
      await page.goto(`${regression}?fixture=${size}`);
      await page.getByRole('button', { name: /Continua/ }).click();
      await page.evaluate(() => document.fonts.ready);
      const grid = page.getByRole('group', { name: `Tabellone ${size} per ${size}` });
      const cells = grid.getByRole('button');
      const medals = page.getByRole('region', { name: 'Stato delle regioni' });
      await expect(cells).toHaveCount(size ** 2);
      await expect(grid).toHaveCSS('gap', '2px');
      const geometry = await bounds(grid);
      const actions = page.locator('.game-actions');
      const panel = await bounds(medals);
      const controls = await bounds(actions);
      expect(controls.y - panel.y - panel.height).toBeGreaterThanOrEqual(6);
      if (viewport.height > 568) {
        expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(
          viewport.height,
        );
        expect(viewport.height - controls.y - controls.height).toBeGreaterThanOrEqual(15);
        expect(viewport.height - controls.y - controls.height).toBeLessThanOrEqual(20);
      }
      const frame = page.locator('.board-frame');
      const frameBounds = await bounds(frame);
      await expect(frame).toHaveCSS('padding-top', '5px');
      await expect(frame).toHaveCSS('border-radius', '12px');
      await expect(frame).toHaveCSS('background-color', 'rgb(255, 249, 239)');
      expect(frameBounds.width).toBeCloseTo(geometry.width + 10, 1);
      expect(frameBounds.x).toBeCloseTo(geometry.x - 5, 1);
      await expect(medals).toHaveCSS('padding-top', '5px');
      await expect(medals.locator('img')).toHaveCount(size);
      const artwork = page.locator('.ambient-scene');
      await artwork.evaluate((image: HTMLImageElement) => {
        image.src = image.src.replace('il-rifugio', 'orizzonte-orbitale');
        return image.decode();
      });
      expect(await bounds(grid)).toEqual(geometry);
      expect(geometry.width).toBeCloseTo(geometry.height, 0);
      expect(
        await grid.evaluate(
          (board) => getComputedStyle(board.firstElementChild!, '::before').borderRadius,
        ),
      ).toBe('6px');
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(viewport.width);
      const cellSizes = await cells.evaluateAll((elements) =>
        elements.map((cell) => {
          const { width, height } = cell.getBoundingClientRect();
          return { width, height };
        }),
      );
      for (const { width, height } of cellSizes) {
        expect(width).toBeCloseTo(height, 0);
      }
      const colors = await grid
        .locator('button')
        .evaluateAll(
          (buttons, size) =>
            Array.from(
              { length: size },
              (_, i) => getComputedStyle(buttons[i * size], '::before').backgroundColor,
            ),
          size,
        );
      const medalColors = async () =>
        medals.locator('img').evaluateAll((images) =>
          Promise.all(
            images.map(async (image) => {
              const svg = await (await fetch((image as HTMLImageElement).src)).text();
              return new DOMParser()
                .parseFromString(svg, 'image/svg+xml')
                .querySelector('circle')
                ?.getAttribute('stroke');
            }),
          ),
        );
      const expected = regionPalette.slice(0, size);
      expect(await medalColors()).toEqual(expected);
      expect(colors).toEqual(
        expected.map(
          (hex) =>
            `rgb(${hex
              .slice(1)
              .match(/../g)!
              .map((part) => parseInt(part, 16))
              .join(', ')})`,
        ),
      );
      for (const name of ['Prova', 'Aiuto 10', 'Ricomincia']) {
        const button = command(page, name);
        await expect(button).toBeEnabled();
        await expect(button.locator('.command-disc')).toHaveCSS('border-radius', '50%');
        const { width, height } = await bounds(button);
        expect(Math.min(width, height)).toBeGreaterThanOrEqual(44);
      }
      await command(page, 'Prova').click();
      expect(await bounds(grid)).toEqual(geometry);
      await expect(command(page, 'Undo')).toBeDisabled();
      await command(page, 'Annulla').click();
      for (const index of solution) await cells.nth(index).dblclick();
      await expect(page.getByRole('heading', { name: 'Ben fatto!' })).toBeVisible();
      expect(await bounds(grid)).toEqual(geometry);
      const stats = page.locator('.game-result-slot .flow-stats');
      await expect(stats).toHaveCount(1);
      expect((await bounds(stats)).y + (await bounds(stats)).height).toBeLessThan(geometry.y);
      const next = page.getByText('Hai completato tutti i livelli disponibili!');
      await next.scrollIntoViewIfNeeded();
      await expect(next).toBeInViewport({ ratio: 1 });
      if (viewport.height > 568) await expect(stats).toBeInViewport({ ratio: 1 });
      await expect(medals.locator('[data-state=complete]')).toHaveCount(size);
      expect(await medalColors()).toEqual(expected);
    });
  }
}

test('medaglioni certificati, ipotesi e vite sopravvivono al ripristino', async ({ page }) => {
  await page.addInitScript(() => {
    Math.random = () => 0;
    sessionStorage.setItem('pawzzle-test-legacy', 'true');
  });
  await page.goto(regression);
  await page.getByRole('button', { name: /Continua/ }).click();
  const puzzle = catalog[0];
  const cells = page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
  const medals = page.getByRole('region', { name: 'Stato delle regioni' });
  const complete = medals.locator('[data-state=complete]');
  const [first, second, third] = puzzle.solution;
  const medal = (cell: number) => medals.locator(`[data-region="${puzzle.regions[cell]}"]`);
  await cells.nth(first).dblclick();
  await expect(medal(first)).toHaveAttribute('data-state', 'complete');
  const wrong = puzzle.regions.findIndex((_, i) => !puzzle.solution.includes(i));
  const hearts = page.locator('.game-lives img');
  const full = await hearts.first().getAttribute('src');
  await cells.nth(wrong).dblclick();
  await expect(hearts.nth(1)).toHaveAttribute('src', full!);
  await expect(hearts.last()).not.toHaveAttribute('src', full!);
  await expect(hearts.last()).toHaveAttribute('data-spent', 'true');
  await command(page, 'Aiuto 10').click();
  await page.getByRole('button', { name: /^Rivela impronta/ }).click();
  await command(page, 'Utilizza aiuto').click();
  await expect(cells.nth(second)).toHaveAccessibleName(/impronta rivelata$/);
  await expect(medal(second)).toHaveAttribute('data-state', 'complete');
  await command(page, 'Prova').click();
  await cells.nth(first).click();
  await cells.nth(third).dblclick();
  await expect(cells.nth(first)).toHaveAccessibleName(/vuota \(ipotesi\)$/);
  await expect(cells.nth(third)).toHaveAccessibleName(/impronta \(ipotesi\)$/);
  await expect(complete).toHaveCount(2);
  await expect(medal(third)).toHaveAttribute('data-state', 'pending');
  await page.reload();
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(complete).toHaveCount(2);
  await command(page, 'Undo').click();
  await expect(cells.nth(third)).toHaveAccessibleName(/vuota$/);
  await expect(complete).toHaveCount(2);
  await command(page, 'Annulla').click();
  await expect(cells.nth(first)).toHaveAccessibleName(/impronta$/);
  await command(page, 'Prova').click();
  await cells.nth(third).dblclick();
  await command(page, 'Conferma').click();
  await expect(medal(third)).toHaveAttribute('data-state', 'complete');
  await expect(complete).toHaveCount(3);
  await confirmRestart(page);
  await expect(complete).toHaveCount(0);
  await expect(hearts.last()).toHaveAttribute('src', full!);
  await cells.nth(first).dblclick();
  await expect(complete).toHaveCount(1);
  await command(page, 'Home').click();
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await command(page, 'Reset profilo').click();
  await page.getByRole('dialog').getByRole('button', { name: 'Reset profilo' }).click();
  await page.getByRole('button', { name: /Continua/ }).click();
  await expect(complete).toHaveCount(0);
});

test('font, icone, marchio e marcature disponibili offline sotto Pages', async ({
  page,
  context,
}) => {
  const remote: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1') remote.push(url.href);
  });
  await page.goto('./');
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Pawzzle' })).toBeVisible();
  const packaging = await page.evaluate(async () => {
    const manifestLink = document.querySelector<HTMLLinkElement>('link[rel=manifest]')!;
    const touchIcon = document.querySelector<HTMLLinkElement>('link[rel=apple-touch-icon]')!;
    const manifest = await (await fetch(manifestLink.href)).json();
    const icons = await Promise.all(
      [
        ...manifest.icons.map(({ src }: { src: string }) => new URL(src, manifestLink.href).href),
        touchIcon.href,
      ].map(async (url) => {
        const image = new Image();
        image.src = url;
        await image.decode();
        return image.naturalWidth;
      }),
    );
    const font = await document.fonts.load('740 16px "Nunito Sans"', 'Perché è già qui');
    const logo = await fetch('./icons/logo-negative.svg');
    const cached = await Promise.all(
      (await caches.keys()).map(async (cache) => (await caches.open(cache)).keys()),
    );
    return {
      manifest,
      icons,
      font: font.map((face) => [face.status, face.weight]),
      logo: logo.ok && (await logo.text()).includes('<svg'),
      files: cached.flat().map((entry) => new URL(entry.url).pathname),
    };
  });
  expect(packaging.manifest).toMatchObject({
    start_url: './',
    scope: './',
    display: 'standalone',
    theme_color: '#eee5dc',
    icons: [
      ...[192, 512].flatMap((size) =>
        ['any', 'maskable'].map((purpose) => ({
          sizes: `${size}x${size}`,
          purpose,
          type: 'image/png',
        })),
      ),
      { sizes: '1024x1024', purpose: 'any', type: 'image/png' },
    ],
  });
  expect(packaging.icons).toEqual([192, 192, 512, 512, 1024, 180]);
  expect(packaging.font).toEqual([['loaded', '400 800']]);
  expect(packaging.logo).toBe(true);
  expect(packaging.files.some((path) => path.endsWith('.woff2'))).toBe(true);
  expect(packaging.files.some((path) => path.endsWith('/nunito-sans-OFL.txt'))).toBe(true);
  expect(packaging.files.filter((path) => /\/assets\/album-[\w-]+\.webp$/.test(path))).toHaveLength(
    1,
  );
  expect(
    packaging.files
      .filter((path) => path.startsWith('/pawzzle/art/backgrounds/') && path.endsWith('.webp'))
      .sort(),
  ).toEqual(
    backgrounds
      .flatMap((b) => [b.scene, b.thumbnail])
      .map((path) => '/pawzzle/' + path)
      .sort(),
  );
  await page.getByRole('button', { name: /Continua/ }).click();
  const cells = page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
  await cells.first().click();
  await expect(cells.first()).toHaveAccessibleName(/croce$/);
  expect(
    await page.locator('main img').evaluateAll(async (images) => {
      await Promise.all(images.map((image) => (image as HTMLImageElement).decode()));
      return images.length;
    }),
  ).toBeGreaterThan(10);
  expect(remote).toEqual([]);
});

test('le istruzioni sono in Impostazioni e la partita mantiene l’intestazione compatta', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto('./');
  await page.getByRole('button', { name: 'Impostazioni' }).click();
  await page.locator('summary').filter({ hasText: 'Come si gioca' }).click();
  const guide = page.getByRole('region', { name: 'Come si gioca' });
  await expect(guide).toContainText('riga, colonna e regione');
  await expect(guide).toContainText('250 ms');
  await expect(guide).toContainText('Trascina');
  await expect(guide).toContainText('modalità Prova');
  await page.getByRole('button', { name: 'Torna alla Home' }).click();
  await page.getByRole('button', { name: /Continua/ }).click();
  const game = page.locator('main.game');
  await expect(game.getByText('riga, colonna e regione', { exact: false })).toHaveCount(0);
  await expect(game.locator('.game-header')).toContainText('Livello 1');
  await expect(game.locator('.game-header').getByRole('img', { name: 'Pawzzle' })).toBeVisible();
  await expect(game.getByText('MODALITÀ NORMALE')).toBeVisible();
  await expect(game.getByLabel('Contatori')).toHaveCount(0);
  await expect(game.locator('.game-mode').getByRole('img', { name: /Vite residue/ })).toBeVisible();
});

test('la spaziatura rispetta le safe area e lascia raggiungibili i comandi su schermi corti', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(`${regression}?fixture=10`);
  await page.getByRole('button', { name: /Continua/ }).click();
  const grid = page.getByRole('group', { name: /Tabellone/ });
  const actions = page.locator('.game-actions');
  const controls = actions.getByRole('button');
  const initial = await bounds(grid);
  const gap = () =>
    page.locator('.game-result-slot').evaluate((element) => element.getBoundingClientRect().height);
  const initialGap = await gap();
  // Desktop engines expose zero device insets. Inject the resolved iOS paddings.
  await page.evaluate(() => {
    document.body.style.setProperty('--safe-top', '44px');
    document.body.style.setProperty('--inset-bottom', '34px');
  });
  const withInsets = await bounds(grid);
  expect(withInsets.width).toBe(initial.width);
  expect(withInsets.height).toBe(initial.height);
  expect(await gap()).toBeLessThan(initialGap);
  await expect(page.locator('body')).toHaveCSS('padding-bottom', '50px');
  const last = await controls.last().boundingBox();
  expect(last!.y + last!.height).toBeLessThanOrEqual(844 - 49);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBe(844);
  await page.getByRole('button', { name: 'Prova' }).click();
  expect(await bounds(grid)).toEqual(withInsets);
  await page.getByRole('button', { name: 'Annulla' }).click();
  await page.setViewportSize({ width: 320, height: 568 });
  expect(await gap()).toBe(46);
  expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeGreaterThan(568);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const bottom = await controls.last().boundingBox();
  expect(bottom!.y + bottom!.height).toBeLessThanOrEqual(568 - 49);
});

for (const { size, solution } of layouts) {
  test(`anello bordeaux su tutte le regioni ${size}×${size}`, async ({ page }) => {
    await page.goto(`${regression}?fixture=${size}`);
    await page.getByRole('button', { name: /Continua/ }).click();
    for (let region = 0; region < size; region++) {
      if (region > 0 && region % 2 === 0) await confirmRestart(page);
      const index = region * size + ((solution[region] + 1) % size);
      const cell = page.locator('.cell').nth(index);
      await cell.dblclick();
      await expect(cell).toHaveAccessibleName(/croce di errore$/);
      const rings = await cell.locator('img').evaluate(async (img: HTMLImageElement) => {
        const xml = await (await fetch(img.src)).text();
        const doc = new DOMParser().parseFromString(xml, 'image/svg+xml');
        return Array.from(doc.querySelectorAll('circle'), (circle) => [
          circle.getAttribute('stroke'),
          circle.getAttribute('stroke-width'),
        ]);
      });
      expect(rings).toEqual([
        ['#641B36', '5'],
        ['#641B36', '3'],
      ]);
    }
  });
}

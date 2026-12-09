import { catalogV2 } from '../../src/data/catalog-v2';
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, join } from 'node:path';
import { expect, test } from '@playwright/test';
import { catalog } from '../../src/data/catalog';
import { profileKey } from '../../src/infrastructure/profile-storage';
import type { Profile } from '../../src/application/progression';

const types: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'application/javascript',
  '.css': 'text/css',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

for (const procedural of [false, true]) {
  test(`una nuova revisione resta in attesa e preserva offline una partita ${procedural ? 'procedurale' : 'statica'}`, async ({
    context,
  }) => {
    const files = new Map(
      await Promise.all(
        (await readdir('dist', { recursive: true, withFileTypes: true }))
          .filter((entry) => entry.isFile())
          .map(async (entry) => {
            const path = join(entry.parentPath, entry.name);
            const url = '/pawzzle/' + path.slice(5).replaceAll('\\', '/');
            return [url, await readFile(path)] as const;
          }),
      ),
    );
    const html = files.get('/pawzzle/index.html')!.toString();
    const nextHtml = html.replace(
      '</head>',
      '<meta name="pawzzle-test-version" content="2"></head>',
    );
    const hash = createHash('md5').update(nextHtml).digest('hex');
    const worker = files.get('/pawzzle/sw.js')!.toString();
    const nextWorker = worker.replace(
      /(url:"index.html",revision:")[^"]+/,
      (_, prefix) => prefix + hash,
    );
    expect(nextWorker).not.toBe(worker);

    let updated = false;
    const server = createServer((request, response) => {
      let path = new URL(request.url!, 'http://127.0.0.1').pathname;
      if (path === '/pawzzle/') path += 'index.html';
      const body = files.get(path);
      if (!body) {
        response.writeHead(404).end();
        return;
      }
      response.setHeader('content-type', types[extname(path)] ?? 'application/octet-stream');
      response.setHeader('cache-control', 'no-store');
      if (updated && path === '/pawzzle/index.html') response.end(nextHtml);
      else if (updated && path === '/pawzzle/sw.js') response.end(nextWorker);
      else response.end(body);
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('Missing test server address');
    const url = `http://127.0.0.1:${address.port}/pawzzle/`;
    try {
      const page = await context.newPage();
      if (procedural) {
        await page.addInitScript(
          ({ key, ids }) => {
            if (!localStorage.getItem(key)) {
              localStorage.setItem(
                key,
                JSON.stringify({
                  schemaVersion: 3,
                  completedLevelIds: ids,
                  availableHints: 10,
                  session: null,
                  procedural: {
                    seed: 20261204,
                    completed: 0,
                    active: null,
                    reserve: [],
                    recent: [],
                    search: null,
                  },
                }),
              );
            }
          },
          { key: profileKey, ids: catalog.map(({ id }) => id) },
        );
      }
      await page.goto(url);
      await page.waitForFunction(() => !!navigator.serviceWorker.controller);
      await page.getByRole('button', { name: /Continua/ }).click();
      const active = await page.evaluate((key) => {
        const profile = JSON.parse(localStorage.getItem(key)!) as Profile;
        return profile.procedural?.active;
      }, profileKey);
      if (procedural) expect(active?.level).toBe(11);
      const correct = active?.solution[0] ?? catalogV2[0].solution[0];
      const wrong = active
        ? active.regions.findIndex((_, cell) => !active.solution.includes(cell))
        : catalogV2[0].regions.findIndex((_, cell) => !catalogV2[0].solution.includes(cell));
      const cells = page.getByRole('group').getByRole('button');
      await cells.nth(correct).dblclick();
      await expect(cells.nth(correct)).toHaveAccessibleName(/impronta$/);
      await page.getByRole('button', { name: 'Aiuto 10' }).click();
      await page.getByRole('button', { name: /^Rivela impronta/ }).click();
      await page.getByRole('button', { name: 'Utilizza aiuto' }).click();
      const revealed = page.getByRole('button', { name: /impronta rivelata$/ });
      await expect(revealed).toHaveCount(1);
      const revealedLabel = await revealed.getAttribute('aria-label');
      let navigations = 0;
      page.on('framenavigated', (frame) => {
        if (frame === page.mainFrame()) navigations++;
      });
      await page.evaluate(() => {
        navigator.serviceWorker.addEventListener('controllerchange', () => {
          document.documentElement.dataset.controllerChanged = 'true';
        });
      });

      updated = true;
      await page.evaluate(async () => {
        await (await navigator.serviceWorker.ready).update();
      });
      await page.waitForFunction(
        async () =>
          (await navigator.serviceWorker.getRegistration())?.waiting?.state === 'installed',
      );
      await expect(page.getByRole('button', { name: 'Aggiorna Pawzzle' })).toBeVisible();
      await cells.nth(wrong).dblclick();
      await expect(cells.nth(wrong)).toHaveAccessibleName(/croce di errore$/);
      await expect(page.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
      await expect(page.locator('meta[name=pawzzle-test-version]')).toHaveCount(0);
      await expect(page.locator('html[data-controller-changed]')).toHaveCount(0);
      expect(navigations).toBe(0);
      await page.close();

      const reopened = await context.newPage();
      await reopened.goto(url);
      await expect(reopened.locator('meta[name=pawzzle-test-version]')).toHaveCount(1);
      await reopened.waitForFunction(() => !!navigator.serviceWorker.controller);
      await context.setOffline(true);
      await reopened.reload();
      await expect(reopened.locator('meta[name=pawzzle-test-version]')).toHaveCount(1);
      await reopened.getByRole('button', { name: /Continua/ }).click();
      const restored = reopened.getByRole('group').getByRole('button');
      await expect(restored.nth(correct)).toHaveAccessibleName(/impronta$/);
      await expect(restored.nth(wrong)).toHaveAccessibleName(/croce di errore$/);
      if (procedural) {
        const reloaded = await reopened.evaluate(
          (key) => JSON.parse(localStorage.getItem(key)!),
          profileKey,
        );
        expect(reloaded.procedural.active).toEqual(active);
      }
      await expect(
        reopened.getByRole('button', { name: revealedLabel!, exact: true }),
      ).toBeVisible();
      await expect(reopened.getByRole('button', { name: 'Aiuto 9' })).toBeVisible();
      await expect(reopened.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
      await restored.nth(wrong).dblclick();
      await expect(reopened.getByRole('img', { name: 'Vite residue: 2 su 3' })).toBeVisible();
    } finally {
      await new Promise<void>((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
        server.closeAllConnections();
      });
    }
  });
}

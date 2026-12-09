import { expect, test } from '@playwright/test';
import { DEMO_STORAGE_KEY, LEGACY_STORAGE_KEY } from '../../src/infrastructure/demo-storage';

test.use({ baseURL: 'http://127.0.0.1:4174/pawzzle/' });

for (const elapsed of [249, 250, 251]) {
  test(`singolo immediato e secondo tap a ${elapsed} ms`, async ({ page }) => {
    await page.clock.install();
    await page.goto('./');
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    const cells = page.getByRole('group').getByRole('button');
    const first = cells.nth(0);
    await expect(cells).toHaveCount(16);
    await first.tap();
    await expect(first).toHaveAccessibleName(/croce$/);
    expect(
      await page.evaluate(
        (key) => JSON.parse(localStorage.getItem(key)!).board[0],
        DEMO_STORAGE_KEY,
      ),
    ).toBe('cross');
    await page.clock.runFor(elapsed);
    await first.tap();
    await expect(first).toHaveAccessibleName(elapsed <= 250 ? /impronta$/ : /vuota$/);
  });
}

test('pointercancel e multitouch prima del trascinamento non producono mosse', async ({ page }) => {
  await page.goto('./');
  const cell = page.getByRole('button', { name: /^Riga 1, colonna 1:/ });
  await cell.evaluate((button) => {
    button.addEventListener(
      'pointerdown',
      (event) => {
        button.dispatchEvent(
          new PointerEvent('pointercancel', {
            bubbles: true,
            pointerId: (event as PointerEvent).pointerId,
          }),
        );
      },
      { once: true },
    );
  });
  await cell.tap();
  expect(await page.evaluate((key) => localStorage.getItem(key), DEMO_STORAGE_KEY)).toBeNull();
  await cell.evaluate((button) => {
    button.addEventListener(
      'pointerdown',
      (event) => {
        const pointerId = (event as PointerEvent).pointerId + 100;
        window.dispatchEvent(new PointerEvent('pointerdown', { pointerId, pointerType: 'touch' }));
        window.addEventListener(
          'pointerup',
          () => {
            window.dispatchEvent(
              new PointerEvent('pointerup', { pointerId, pointerType: 'touch' }),
            );
          },
          { once: true },
        );
      },
      { once: true },
    );
  });
  await cell.tap();
  await expect(cell).toHaveAccessibleName(/vuota$/);
  expect(await page.evaluate((key) => localStorage.getItem(key), DEMO_STORAGE_KEY)).toBeNull();
});

test('pressioni rapide su celle diverse e tastiera applicano subito il singolo', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cells = page.getByRole('group').getByRole('button');
  for (const index of [0, 1, 2, 3]) {
    const cell = cells.nth(index);
    const box = (await cell.boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await page.mouse.down();
    await expect(cell).toHaveCSS('filter', 'brightness(0.96)');
    await expect(cell).toHaveAccessibleName(/vuota$/);
    await page.mouse.up();
    await expect(cell).toHaveCSS('filter', 'none');
    await expect(cell).toHaveAccessibleName(/croce$/);
  }
  await cells.nth(0).press('Enter');
  await expect(cells.nth(0)).toHaveAccessibleName(/vuota$/);
});

test('il trascinamento interrompe un possibile doppio tap sulla stessa cella', async ({ page }) => {
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cells = page.getByRole('group').getByRole('button');
  const first = cells.nth(0);
  await first.tap();
  await expect(first).toHaveAccessibleName(/croce$/);
  const a = (await first.boundingBox())!;
  const b = (await cells.nth(1).boundingBox())!;
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await page.mouse.up();
  await expect(first).toHaveAccessibleName(/vuota$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/vuota$/);
  await first.tap();
  await expect(first).toHaveAccessibleName(/croce$/);
});

for (const { name, marked, path, expected } of [
  { name: 'riga', marked: 1, path: [0, 3, 0, 3], expected: [0, 1, 2, 3] },
  { name: 'colonna', marked: 4, path: [0, 12, 0, 12], expected: [0, 4, 8, 12] },
  { name: 'regione', marked: 0, path: [1, 0, 8, 0, 1], expected: [0, 1, 4, 8] },
]) {
  test(`INSERT_CROSS completa una ${name} parzialmente segnata anche ripassando`, async ({
    page,
  }) => {
    await page.goto('./');
    const cells = page.getByRole('group').getByRole('button');
    await cells.nth(marked).tap();
    await expect(cells.nth(marked)).toHaveAccessibleName(/croce$/);
    for (const [step, index] of path.entries()) {
      const box = (await cells.nth(index).boundingBox())!;
      await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
      if (step === 0) await page.mouse.down();
    }
    for (const index of expected) await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
    await page.mouse.up();
    await expect(page.getByRole('button', { name: /: croce$/ })).toHaveCount(expected.length);
  });
}

test('REMOVE_CROSS cancella più croci su stati misti e resta idempotente alle inversioni', async ({
  page,
}) => {
  await page.addInitScript((key) => {
    if (!localStorage.getItem(key)) {
      localStorage.setItem(
        key,
        JSON.stringify(['cross', 'empty', 'paw', 'cross', ...Array(12).fill('empty')]),
      );
    }
  }, LEGACY_STORAGE_KEY);
  await page.goto('./');
  const cells = page.getByRole('group').getByRole('button');
  for (const [step, index] of [0, 3, 0, 3].entries()) {
    const box = (await cells.nth(index).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    if (step === 0) await page.mouse.down();
  }
  for (const index of [0, 1, 3]) await expect(cells.nth(index)).toHaveAccessibleName(/vuota$/);
  await expect(cells.nth(2)).toHaveAccessibleName(/impronta$/);
  await page.mouse.up();
  await page.reload();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(15);
  await expect(cells.nth(2)).toHaveAccessibleName(/impronta$/);
});

test('impronta immutabile con tap e drag, rimovibile con reset generale confermato', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('./');
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const cells = page.getByRole('group').getByRole('button');
  const paw = cells.nth(0);
  await paw.tap();
  await paw.tap();
  await expect(paw).toHaveAccessibleName(/impronta$/);
  await page.clock.runFor(251);
  await paw.tap();
  await expect(paw).toHaveAccessibleName(/impronta$/);
  await paw.tap();
  await expect(paw).toHaveAccessibleName(/impronta$/);
  for (const [step, index] of [0, 3, 0].entries()) {
    const box = (await cells.nth(index).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    if (step === 0) await page.mouse.down();
  }
  await page.mouse.up();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(15);
  await expect(paw).toHaveAccessibleName(/impronta$/);
  await cells.nth(1).tap();
  const reset = page.getByRole('button', { name: 'Azzera demo' });
  page.once('dialog', (dialog) => dialog.dismiss());
  await reset.click();
  await expect(paw).toHaveAccessibleName(/impronta$/);
  await expect(cells.nth(1)).toHaveAccessibleName(/croce$/);
  page.once('dialog', (dialog) => dialog.accept());
  await reset.click();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(16);
  await page.reload();
  await expect(page.getByRole('button', { name: /: vuota$/ })).toHaveCount(16);
});

test('trascinamento rapido traccia diagonale, verticale e orizzontale preservando le marcature', async ({
  page,
}) => {
  await page.addInitScript((key) => {
    const board = Array(16).fill('empty');
    board[5] = 'paw';
    board[6] = 'cross';
    localStorage.setItem(key, JSON.stringify(board));
  }, LEGACY_STORAGE_KEY);
  await page.goto('./');
  const cells = page.getByRole('group').getByRole('button');
  async function move(index: number) {
    const box = (await cells.nth(index).boundingBox())!;
    await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  }
  await move(0);
  await page.mouse.down();
  await move(15);
  for (const index of [0, 10, 15]) await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
  await expect(cells.nth(5)).toHaveAccessibleName(/impronta$/);
  await move(3);
  await move(0);
  for (const index of [1, 2, 3, 7, 11])
    await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
  await expect(cells.nth(6)).toHaveAccessibleName(/croce$/);
  await expect(cells.nth(4)).toHaveAccessibleName(/vuota$/);
  await page.mouse.up();
  const stored = await page.evaluate(
    (key) => JSON.parse(localStorage.getItem(key)!).board,
    DEMO_STORAGE_KEY,
  );
  expect(stored).toEqual([
    'cross',
    'cross',
    'cross',
    'cross',
    'empty',
    'paw',
    'cross',
    'cross',
    'empty',
    'empty',
    'cross',
    'cross',
    'empty',
    'empty',
    'empty',
    'cross',
  ]);
});

test('il trascinamento touch attraversa tutte le celle della riga', async ({
  page,
  context,
  browserName,
}) => {
  test.skip(browserName !== 'chromium', 'L’iniezione di una sequenza touch usa CDP');
  await page.goto('./');
  const cells = page.getByRole('group').getByRole('button');
  const first = (await cells.nth(0).boundingBox())!;
  const last = (await cells.nth(3).boundingBox())!;
  const y = first.y + first.height / 2;
  const session = await context.newCDPSession(page);
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x: first.x + first.width / 2, y }],
  });
  await session.send('Input.dispatchTouchEvent', {
    type: 'touchMove',
    touchPoints: [{ x: last.x + last.width / 2, y }],
  });
  for (const index of [0, 1, 2, 3]) await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
  await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await session.detach();
  await page.reload();
  for (const index of [0, 1, 2, 3]) await expect(cells.nth(index)).toHaveAccessibleName(/croce$/);
});

for (const interruption of ['uscita', 'pointercancel', 'multitouch'] as const) {
  test(`il trascinamento termina su ${interruption} conservando le croci`, async ({ page }) => {
    await page.goto('./');
    const cells = page.getByRole('group').getByRole('button');
    const first = cells.nth(0);
    const box = (await first.boundingBox())!;
    const rowY = box.y + box.height / 2;
    await first.evaluate((button) => {
      button.addEventListener(
        'pointerdown',
        (event) => {
          button.dataset.testPointer = String((event as PointerEvent).pointerId);
        },
        { once: true },
      );
    });
    await page.mouse.move(box.x + box.width / 2, rowY);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width * 1.5, rowY);
    await expect(first).toHaveAccessibleName(/croce$/);
    await expect(cells.nth(1)).toHaveAccessibleName(/croce$/);
    if (interruption === 'uscita') {
      await page.mouse.move(box.x + box.width * 1.5, box.y - 5);
    } else {
      await first.evaluate((button, kind) => {
        const pointerId = Number(button.dataset.testPointer);
        if (kind === 'pointercancel') {
          button.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true, pointerId }));
        } else {
          window.dispatchEvent(new PointerEvent('pointerdown', { pointerId: pointerId + 100 }));
          window.dispatchEvent(new PointerEvent('pointerup', { pointerId: pointerId + 100 }));
        }
      }, interruption);
    }
    await page.mouse.move(box.x + box.width * 3.5, rowY);
    await page.mouse.up();
    await expect(first).toHaveAccessibleName(/croce$/);
    await expect(cells.nth(1)).toHaveAccessibleName(/croce$/);
    await expect(cells.nth(2)).toHaveAccessibleName(/vuota$/);
    await expect(cells.nth(3)).toHaveAccessibleName(/vuota$/);
  });
}

test('precache sotto il percorso Pages, avvio offline e ripristino delle modifiche', async ({
  page,
  context,
}) => {
  await page.goto('./');
  const cell = page.getByRole('button', { name: /^Riga 1, colonna 1:/ });
  await cell.tap();
  await expect(cell).toHaveAccessibleName(/croce$/);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const cached = await page.evaluate(async () => {
    const keys = await caches.keys();
    const entries = await Promise.all(keys.map(async (key) => (await caches.open(key)).keys()));
    return entries.flat().map((entry) => new URL(entry.url).pathname);
  });
  expect(cached).toEqual(
    expect.arrayContaining([
      '/pawzzle/index.html',
      '/pawzzle/manifest.webmanifest',
      '/pawzzle/icons/app-icon-192.png',
      '/pawzzle/icons/app-icon-512.png',
      '/pawzzle/icons/app-icon-180.png',
    ]),
  );
  await context.setOffline(true);
  await page.close();
  const reopened = await context.newPage();
  await reopened.goto('./');
  const restored = reopened.getByRole('button', { name: /^Riga 1, colonna 1:/ });
  await expect(restored).toHaveAccessibleName(/croce$/);
  await restored.tap();
  await expect(restored).toHaveAccessibleName(/vuota$/);
  await reopened.reload();
  await expect(restored).toHaveAccessibleName(/vuota$/);
  expect(
    await reopened.evaluate(
      (key) => JSON.parse(localStorage.getItem(key)!).board[0],
      DEMO_STORAGE_KEY,
    ),
  ).toBe('empty');
});

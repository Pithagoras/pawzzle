/* global document, window, localStorage, MutationObserver, PerformanceObserver, performance, requestAnimationFrame, setTimeout */
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { writeFile } from 'node:fs/promises';
import { catalogV2 } from '../src/data/catalog-v2.ts';

const baseline = process.argv[2] ?? 'dist-regression/f67-baseline/dist';
const candidate = process.argv[3] ?? 'dist';
const samples = Number(process.env.PAWZZLE_F67_RUNS ?? 10);
const sites = [];
const rows = [];
const evidence = 'docs/f67';

function completed(level) {
  return catalogV2.slice(0, level - 1).map(({ id }) => id);
}

function profile(level) {
  return {
    schemaVersion: 4,
    catalogVersion: 2,
    availableHints: 10,
    session: null,
    completedLevelIds: completed(level),
    soundEffects: true,
    microanimations: true,
  };
}

async function instrument(page, save) {
  await page.addInitScript((save) => {
    localStorage.setItem('pawzzle.savegame', JSON.stringify(save));
    const supported = PerformanceObserver.supportedEntryTypes.includes('longtask');
    const longTasks = [];
    if (supported) {
      new PerformanceObserver((entries) => {
        for (const entry of entries.getEntries()) {
          longTasks.push([entry.startTime, entry.duration]);
        }
      }).observe({ type: 'longtask', buffered: true });
    }
    const measure = { supported, longTasks, result: null, target: null };
    window.measure = measure;
    for (const type of ['click', 'pointerdown', 'pointerup', 'pointermove']) {
      document.addEventListener(
        type,
        (event) => {
          const target = measure.target;
          if (!target || target.started) return;
          if (!event.isTrusted || !event.target.closest(target.trigger)) return;
          if (type === 'pointerdown' && target.duringWave === undefined) {
            target.duringWave = Boolean(document.querySelector('[data-opening-wave]'));
          }
          if (type !== target.type) return;
          if (target.skip > 0) {
            target.skip--;
            return;
          }
          target.started = performance.now();
        },
        true,
      );
    }
    new MutationObserver(() => {
      const target = measure.target;
      if (!target?.started) return;
      const element = document.querySelector(target.selector);
      if (!element || (target.label && !element.getAttribute('aria-label')?.endsWith(target.label)))
        return;
      const dom = performance.now() - target.started;
      measure.target = null;
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          measure.result = {
            dom,
            frame: performance.now() - target.started,
            duringWave: target.duringWave,
          };
        }),
      );
    }).observe(document, { subtree: true, childList: true, attributes: true });
  }, save);
}

async function timed(page, target, operate) {
  await page.evaluate((target) => {
    window.measure.target = target;
    window.measure.result = null;
  }, target);
  await operate();
  const result = await page.waitForFunction(() => window.measure.result);
  return result.jsonValue();
}

async function capture(browser, url, candidateBuild) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await instrument(page, { ...profile(11), soundEffects: false });
  await page.goto(url);
  await page.getByRole('button', { name: 'La mia collezione' }).click();
  await page
    .locator('.ambient-card img')
    .evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
  await page.screenshot({
    path: `${evidence}/collezione-${candidateBuild ? 'dopo' : 'prima'}.png`,
    fullPage: true,
  });
  await page.close();
  if (!candidateBuild) return;
  const wave = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  await instrument(wave, { ...profile(9), soundEffects: false });
  await wave.addInitScript(() =>
    document.addEventListener('animationstart', function freeze(event) {
      if (event.animationName !== 'opening-wave') return;
      document.removeEventListener('animationstart', freeze);
      for (const animation of event.target.closest('.board').getAnimations({ subtree: true })) {
        animation.pause();
        animation.currentTime = 0;
      }
    }),
  );
  await wave.goto(url);
  await wave.getByRole('button', { name: /Continua/ }).click();
  const board = wave.locator('.board-frame');
  const grid = wave.locator('.board');
  await wave.waitForFunction(
    () => document.querySelector('.board .cell').getAnimations()[0]?.playState === 'paused',
  );
  for (const time of [0, 105, 270, 435, 540]) {
    await grid.evaluate((element, time) => {
      for (const animation of element.getAnimations({ subtree: true }))
        animation.currentTime = time;
    }, time);
    await board.screenshot({ path: `${evidence}/onda-${time}ms.png` });
  }
  await wave.close();
}

async function run(browser, url, level, mode) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true });
  try {
    const puzzle = catalogV2[level - 1];
    const save = profile(level);
    if (mode === 'successivo') {
      save.session = {
        puzzleId: puzzle.id,
        game: {
          board: puzzle.regions.map((_, index) =>
            puzzle.solution.slice(0, -1).includes(index) ? 'paw' : 'empty',
          ),
          status: 'playing',
          lives: 3,
          errors: 0,
        },
        trial: null,
        elapsedMs: 0,
        hasUnknownPriorTime: false,
        hintsUsed: 0,
      };
    }
    await instrument(page, save);
    const start = performance.now();
    await page.goto(url);
    const home = page.getByRole('button', { name: /Continua/ });
    await home.waitFor();
    const ready = performance.now() - start;
    const board = page.locator('.board[data-game-grid]');
    const cells = board.locator('.cell');
    const gridSelector = '.board[data-game-grid]';
    const cellSelector = (index) => `${gridSelector} .cell:nth-child(${index + 1})`;
    const open = await timed(
      page,
      {
        type: 'click',
        trigger: 'button',
        selector: gridSelector,
      },
      () => home.click(),
    );
    if (mode === 'successivo') {
      await cells.nth(puzzle.solution.at(-1)).dblclick();
      const next = await timed(
        page,
        {
          type: 'click',
          trigger: 'button',
          selector: `${gridSelector}:not(:has(button:disabled))`,
        },
        () => page.getByRole('button', { name: 'Prossimo livello' }).click(),
      );
      const tasks = await page.evaluate(() =>
        window.measure.supported ? window.measure.longTasks : null,
      );
      return { ready, open: next, tasks };
    }
    const point = async (index) => {
      const box = await cells.nth(index).boundingBox();
      return [box.x + box.width / 2, box.y + box.height / 2];
    };
    const first = await point(0);
    const third = await point(2);
    const gesture =
      mode === 'drag' || mode === 'drag-dopo'
        ? async () => {
            await page.mouse.move(...first);
            await page.mouse.down();
            await page.mouse.move(...third);
            await page.mouse.up();
          }
        : mode === 'doppio'
          ? async () => {
              await page.mouse.click(...first);
              await page.mouse.click(...first);
            }
          : () => page.mouse.click(...first);
    if (mode === 'drag-dopo') {
      // Same elapsed window in both builds, independent of CSS and JS completion signals.
      await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 570)));
    }
    const drag = mode.startsWith('drag');
    const interaction = await timed(
      page,
      {
        type: drag ? 'pointermove' : 'pointerup',
        trigger: '.cell',
        selector: cellSelector(drag ? 2 : 0),
        label: mode === 'doppio' ? (puzzle.solution.includes(0) ? 'impronta' : 'errore') : 'croce',
        skip: mode === 'doppio' || drag ? 1 : 0,
      },
      gesture,
    );
    const tasks = await page.evaluate(() =>
      window.measure.supported ? window.measure.longTasks : null,
    );
    return { ready, open, interaction, tasks };
  } finally {
    await page.close();
  }
}

try {
  for (const [index, directory] of [baseline, candidate].entries()) {
    const port = 4195 + index;
    sites.push(
      await preview({
        base: '/pawzzle/',
        preview: { host: '127.0.0.1', port, strictPort: true, open: false },
        build: { outDir: directory },
      }),
    );
  }
  for (const [name, engine] of Object.entries({ chromium, webkit })) {
    const browser = await engine.launch();
    try {
      for (let repetition = 0; repetition < samples; repetition++) {
        for (const level of [1, 9]) {
          for (const mode of ['tap', 'doppio', 'drag', 'drag-dopo', 'successivo']) {
            for (const index of repetition % 2 ? [1, 0] : [0, 1]) {
              const url = `http://127.0.0.1:${4195 + index}/pawzzle/`;
              const measurement = await run(browser, url, level, mode);
              rows.push({
                name,
                build: index ? 'F6.7' : '2a4ca57',
                size: catalogV2[level - 1].size,
                mode,
                ...measurement,
              });
            }
          }
        }
        console.log(name, repetition + 1, samples);
        await writeFile(`${evidence}/benchmark.json`, JSON.stringify(rows));
      }
      if (name === 'chromium') {
        for (const index of [0, 1])
          await capture(browser, `http://127.0.0.1:${4195 + index}/pawzzle/`, index === 1);
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  for (const { httpServer } of sites) await new Promise((resolve) => httpServer.close(resolve));
}

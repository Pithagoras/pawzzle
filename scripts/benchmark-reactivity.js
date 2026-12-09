/* global document, window, localStorage, Storage, Worker, MutationObserver, PerformanceObserver, performance, requestAnimationFrame */
import { readdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { catalogV2 } from '../src/data/catalog-v2.ts';

const directories = process.argv.slice(2);
if (directories.length < 2) throw new Error('Specificare almeno due build di produzione');
const repetitions = Number(process.env.PAWZZLE_REACTIVITY_RUNS ?? 3);
const modes = ['insert', 'remove', 'double', 'drag'];

function distribution(values) {
  const sorted = values.slice().sort((a, b) => a - b);
  const n = sorted.length;
  if (!n) return null;
  return {
    n,
    median: (sorted[Math.floor((n - 1) / 2)] + sorted[Math.floor(n / 2)]) / 2,
    p95: sorted[Math.ceil(n * 0.95) - 1],
    max: sorted[n - 1],
  };
}

async function setup(context, puzzle, workerFile, loaded) {
  await context.addInitScript(
    ({ level, workerFile, loaded }) => {
      const key = 'pawzzle.savegame';
      localStorage.setItem(
        key,
        JSON.stringify({
          schemaVersion: 4,
          catalogVersion: 2,
          availableHints: 10,
          session: null,
          completedLevelIds: Array.from(
            { length: level - 1 },
            (_, i) => 'LEVEL_' + String(i + 1).padStart(3, '0'),
          ),
        }),
      );
      const BrowserWorker = Worker;
      // Disable the app's variable reserve workload in both conditions.
      window.Worker = class extends BrowserWorker {
        postMessage() {}
      };
      let jobs = 0;
      let active = false;
      let writes = 0;
      let pending;
      const samples = [];
      const longTasks = [];
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) writes++;
        return write.call(this, name, value);
      };
      const longTaskSupported = PerformanceObserver.supportedEntryTypes?.includes('longtask');
      if (longTaskSupported) {
        new PerformanceObserver((list) => {
          longTasks.push(...list.getEntries().map((entry) => entry.duration));
        }).observe({ type: 'longtask', buffered: true });
      }
      window.reactivity = {
        samples,
        longTasks,
        longTaskSupported,
        get jobs() {
          return jobs;
        },
        start() {
          if (!loaded) return;
          const worker = new BrowserWorker('./assets/' + workerFile, { type: 'module' });
          const next = () => {
            active = true;
            worker.postMessage({
              id: jobs + 1,
              level: 101,
              seed: 20261204,
              round: 0,
              excluded: [],
              selectionVersion: 2,
            });
          };
          worker.onmessage = () => {
            jobs++;
            next();
          };
          next();
        },
        arm(gesture, cell, expected) {
          const target = document.querySelectorAll('.board .cell')[cell];
          const observer = new MutationObserver(() => {
            if (!pending.event || !target.getAttribute('aria-label').endsWith(expected)) return;
            observer.disconnect();
            const sample = pending;
            const committed = performance.now();
            const persisted = writes - sample.writes;
            const image = target.querySelector('img');
            function observeFrame() {
              if (image && (!image.complete || !image.naturalWidth)) {
                requestAnimationFrame(observeFrame);
                return;
              }
              requestAnimationFrame(() => {
                samples.push({
                  gesture,
                  busy: sample.busy,
                  dom: committed - sample.event,
                  frame: performance.now() - sample.event,
                  writes: persisted,
                });
              });
            }
            requestAnimationFrame(observeFrame);
          });
          pending = { gesture };
          observer.observe(target, { attributes: true, attributeFilter: ['aria-label'] });
        },
      };
      for (const type of ['pointerup', 'pointermove']) {
        document.addEventListener(
          type,
          (event) => {
            if (!pending || !event.target.closest('.board .cell')) return;
            if (
              pending.gesture === 'drag'
                ? type !== 'pointermove' || !event.buttons
                : type !== 'pointerup'
            )
              return;
            pending.event = performance.now();
            pending.busy = active;
            pending.writes = writes;
          },
          true,
        );
      }
    },
    { level: puzzle.level, workerFile, loaded },
  );
}

async function run(browser, url, puzzle, workerFile, loaded, traceLayout) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    await setup(context, puzzle, workerFile, loaded);
    const page = await context.newPage();
    await page.goto(url);
    await page.getByRole('button', { name: /Continua/ }).click();
    await page.evaluate(() => document.fonts.ready);
    const [scene] = await page.locator('.ambient-scene').elementHandles();
    const sceneRequests =
      scene &&
      (await scene.evaluate(async (image) => {
        await image.decode();
        return performance.getEntriesByName(image.src).length;
      }));
    const points = await page.locator('.board .cell').evaluateAll((buttons) =>
      buttons.map((button) => {
        const { x, y, width, height } = button.getBoundingClientRect();
        return [x + width / 2, y + height / 2];
      }),
    );
    const cdp = traceLayout && (await context.newCDPSession(page));
    const metrics = async () =>
      Object.fromEntries(
        (await cdp.send('Performance.getMetrics')).metrics.map(({ name, value }) => [name, value]),
      );
    if (cdp) await cdp.send('Performance.enable');
    const before = cdp && (await metrics());
    await page.evaluate(() => window.reactivity.start());
    let count = 0;
    async function gesture(name, cell, expected, action) {
      await page.evaluate(
        ([name, cell, expected]) => window.reactivity.arm(name, cell, expected),
        [name, cell, expected],
      );
      await action();
      await page.waitForFunction((count) => window.reactivity.samples.length === count, ++count, {
        timeout: 3000,
      });
    }
    for (let pair = 0; pair < 6; pair++) {
      for (const [name, expected] of [
        ['insert', ': croce'],
        ['remove', ': vuota'],
      ]) {
        for (const index of [0, 1]) {
          await gesture(name, index, expected, () => page.mouse.click(...points[index]));
        }
      }
    }
    for (let i = 0; i < 6; i++) {
      const from = puzzle.size;
      const to = from + puzzle.size - 1;
      await page.mouse.move(...points[from]);
      await page.mouse.down();
      await gesture('drag', from, i % 2 ? ': vuota' : ': croce', () =>
        page.mouse.move(...points[to]),
      );
      await page.mouse.up();
    }
    for (const cell of puzzle.solution.slice(0, -1)) {
      await gesture('double', cell, ': impronta', () => page.mouse.dblclick(...points[cell]));
    }
    const after = cdp && (await metrics());
    if (scene) {
      const afterSceneRequests = await scene.evaluate((image) =>
        image.isConnected ? performance.getEntriesByName(image.src).length : -1,
      );
      if (afterSceneRequests !== sceneRequests)
        throw new Error('Sfondo ricaricato durante le gesture');
    }

    const data = await page.evaluate(() => {
      const { samples, jobs, longTasks, longTaskSupported } = window.reactivity;
      return { samples, jobs, longTasks, longTaskSupported };
    });
    const first = new Set();
    for (const sample of data.samples) {
      sample.first = !first.has(sample.gesture);
      first.add(sample.gesture);
    }
    const renderMetrics = cdp
      ? Object.fromEntries(
          [
            'RecalcStyleCount',
            'RecalcStyleDuration',
            'LayoutCount',
            'LayoutDuration',
            'ScriptDuration',
            'TaskDuration',
          ].map((key) => [key, after[key] - before[key]]),
        )
      : null;
    return { ...data, renderMetrics };
  } finally {
    await context.close();
  }
}

const sites = [];
try {
  for (const [index, directory] of directories.entries()) {
    const port = 4370 + index;
    const workerFile = (await readdir(directory + '/assets')).find((file) =>
      file.startsWith('puzzle.worker-'),
    );
    if (!workerFile) throw new Error('Worker di produzione assente');
    const site = await preview({
      configFile: false,
      base: '/pawzzle/',
      build: { outDir: directory },
      preview: { host: '127.0.0.1', port, strictPort: true },
    });
    sites.push({ directory, site, workerFile, url: `http://127.0.0.1:${port}/pawzzle/` });
  }
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      for (const puzzle of [catalogV2[0], catalogV2[8]]) {
        for (const loaded of [false, true]) {
          const runs = sites.map(() => []);
          for (let repetition = 0; repetition < repetitions; repetition++) {
            for (let schedule = 0; schedule < sites.length; schedule++) {
              const index = (repetition + schedule) % sites.length;
              const { url, workerFile } = sites[index];
              runs[index].push(
                await run(browser, url, puzzle, workerFile, loaded, engine === chromium),
              );
            }
          }
          for (const [index, { directory }] of sites.entries()) {
            const samples = runs[index];
            const byGesture = Object.fromEntries(
              modes.map((gesture) => {
                const entries = samples.flatMap((run) =>
                  run.samples.filter((sample) => sample.gesture === gesture),
                );
                const warm = entries.filter((entry) => !entry.first);
                return [
                  gesture,
                  {
                    dom: distribution(warm.map((entry) => entry.dom)),
                    frame: distribution(warm.map((entry) => entry.frame)),
                    first: distribution(
                      entries.filter((entry) => entry.first).map((entry) => entry.frame),
                    ),
                    busy: entries.filter((entry) => entry.busy).length,
                    writes: [...new Set(entries.map((entry) => entry.writes))],
                  },
                ];
              }),
            );
            console.log(
              JSON.stringify({
                engine: engine.name(),
                version: browser.version(),
                directory,
                size: puzzle.size,
                loaded,
                byGesture,
                jobs: samples.map((run) => run.jobs),
                longTasks: samples[0].longTaskSupported
                  ? samples.flatMap((run) => run.longTasks)
                  : null,
                renderMetrics: samples.map((run) => run.renderMetrics),
              }),
            );
          }
        }
      }
    } finally {
      await browser.close();
    }
  }
} finally {
  for (const { site } of sites) {
    await new Promise((resolve) => site.httpServer.close(resolve));
  }
}

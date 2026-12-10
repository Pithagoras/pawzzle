/* global navigator, localStorage, window, Worker, performance, Storage, TextEncoder, document, Element, MutationObserver, PerformanceObserver, setTimeout, clearTimeout, requestAnimationFrame */
import { arch, cpus, platform, release } from 'node:os';
import { readdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import { preview } from 'vite';

const trials = Number(process.argv[2] ?? 4);
if (!Number.isSafeInteger(trials) || trials < 1 || process.argv.length > 3) {
  throw new Error('Uso: node scripts/benchmark-integration.js [prove per condizione]');
}

function distribution(values) {
  if (!values.length) return null;
  const sorted = [...values].sort((a, b) => a - b);
  const median =
    (sorted[Math.floor((sorted.length - 1) / 2)] + sorted[Math.floor(sorted.length / 2)]) / 2;
  return {
    samples: sorted.length,
    mean: sorted.reduce((total, value) => total + value, 0) / sorted.length,
    median,
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
    max: sorted.at(-1),
  };
}

async function setup(page, seed, disabled, staticCompleted) {
  await page.addInitScript(
    ({ disabled, seed, staticCompleted }) => {
      localStorage.setItem(
        'pawzzle.savegame',
        JSON.stringify({
          schemaVersion: 3,
          completedLevelIds: Array.from(
            { length: staticCompleted },
            (_, index) => `LEVEL_${String(index + 1).padStart(3, '0')}`,
          ),
          availableHints: 10,
          session: null,
          procedural: { seed, completed: 0, active: null, reserve: [], recent: [], search: null },
        }),
      );
      const measurements = {
        interactions: [],
        persistence: [],
        jobs: [],
        longTasks: [],
        longTaskSupported: PerformanceObserver.supportedEntryTypes.includes('longtask'),
        firstJob: null,
        firstFill: null,
        bytes: 0,
      };
      window.pawzzleMeasurements = measurements;
      const pending = new Map();
      const Original = Worker;
      window.Worker = class extends Original {
        constructor(url, options) {
          super(url, options);
          this.addEventListener('message', ({ data }) => {
            const start = pending.get(data.id);
            if (start === undefined) return;
            pending.delete(data.id);
            measurements.jobs.push({
              kind: data.kind,
              ms: performance.now() - start,
              attempts: data.attempts,
              requested: data.puzzle?.requested,
              effective: data.puzzle?.effective,
            });
          });
        }
        postMessage(job) {
          if (disabled) return;
          const now = performance.now();
          measurements.firstJob ??= now;
          pending.set(job.id, now);
          super.postMessage(job);
        }
        terminate() {
          pending.clear();
          super.terminate();
        }
      };
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (key, value) {
        const start = performance.now();
        write.call(this, key, value);
        const now = performance.now();
        if (key !== 'pawzzle.savegame') return;
        measurements.persistence.push(now - start);
        measurements.bytes = Math.max(measurements.bytes, new TextEncoder().encode(value).length);
        if (JSON.parse(value).procedural?.reserve.length === 5 && measurements.firstFill === null) {
          measurements.firstFill = now;
        }
      };
      function measureTap(event) {
        const cell = event.target instanceof Element && event.target.closest('button.cell');
        const gesture = document.documentElement.dataset.benchmarkGesture;
        if (!cell || (gesture !== 'tap' && gesture !== 'double')) return;
        const start = performance.now();
        const workerBusy = pending.size > 0;
        const observer = new MutationObserver(() => {
          observer.disconnect();
          if (
            gesture === 'double' &&
            !cell.getAttribute('aria-label')?.endsWith(': impronta (ipotesi)')
          )
            return;
          measurements.interactions.push({ gesture, workerBusy, ms: performance.now() - start });
        });
        observer.observe(cell, { attributes: true, attributeFilter: ['aria-label'] });
        setTimeout(() => observer.disconnect(), 0);
      }

      let dragStart = null;
      let dragBoard = null;
      const dragObserver = new MutationObserver(() => {
        if (!dragStart) return;
        measurements.interactions.push({
          gesture: 'drag',
          workerBusy: dragStart.workerBusy,
          ms: performance.now() - dragStart.time,
        });
        dragStart = null;
      });

      document.addEventListener('pointerup', measureTap, true);
      document.addEventListener('pointerdown', () => (dragStart = null), true);
      document.addEventListener(
        'pointermove',
        (event) => {
          if (document.documentElement.dataset.benchmarkGesture !== 'drag' || !event.buttons)
            return;
          const board = event.target instanceof Element && event.target.closest('.board');
          if (!board) return;
          if (board !== dragBoard) {
            dragObserver.disconnect();
            dragObserver.observe(board, {
              subtree: true,
              attributes: true,
              attributeFilter: ['aria-label'],
            });
            dragBoard = board;
          }
          // React may commit continuous pointer updates on a later frame.
          dragStart = { time: performance.now(), workerBusy: pending.size > 0 };
        },
        true,
      );
      if (measurements.longTaskSupported) {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) measurements.longTasks.push(entry.duration);
        }).observe({ type: 'longtask', buffered: true });
      }
    },
    { disabled, seed, staticCompleted },
  );
}

const dist = process.env.PAWZZLE_BENCHMARK_DIST ?? 'dist';
const server = await preview({
  build: { outDir: dist },
  configFile: false,
  base: '/pawzzle/',
  preview: { host: '127.0.0.1', port: 4187, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch();
  const url = 'http://127.0.0.1:4187/pawzzle/';
  console.log(
    JSON.stringify({
      platform: platform(),
      release: release(),
      arch: arch(),
      cpu: cpus()[0]?.model,
      node: process.version,
      chromium: browser.version(),
      trials,
    }),
  );
  const groups = { active: [], idle: [] };
  for (let trial = 0; trial < trials; trial++) {
    for (const [name, disabled] of [
      ['active', false],
      ['idle', true],
    ]) {
      const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
      await setup(page, 20261204 + trial, disabled, 0);
      const cdp = await page.context().newCDPSession(page);
      await cdp.send('Performance.enable');
      await page.goto(url);
      await page.getByRole('button', { name: /Continua/ }).click();
      const cells = page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
      async function point(index) {
        const { x, y, width, height } = await cells.nth(index).boundingBox();
        return [x + width / 2, y + height / 2];
      }
      const points = await Promise.all([1, 2].map(point));
      await page.evaluate(() => (document.documentElement.dataset.benchmarkGesture = 'tap'));
      for (let click = 0; click < 60; click++) await page.mouse.click(...points[click % 2]);
      await page.getByRole('button', { name: 'Prova' }).click();
      await page.evaluate(() => (document.documentElement.dataset.benchmarkGesture = 'double'));
      for (let index = 0; index < 30; index++) {
        const target = points[index % 2];
        await page.mouse.dblclick(...target);
        // In Prova, a single tap removes the temporary paw before the next double.
        await page.evaluate(() => (document.documentElement.dataset.benchmarkGesture = 'cleanup'));
        await page.mouse.click(...target);
        await page.evaluate(() => (document.documentElement.dataset.benchmarkGesture = 'double'));
      }
      await page.getByRole('button', { name: 'Annulla' }).click();
      await page.evaluate(() => (document.documentElement.dataset.benchmarkGesture = 'drag'));
      const from = await point(7);
      const to = await point(13);
      for (let index = 0; index < 30; index++) {
        await page.mouse.move(...from);
        await page.mouse.down();
        await page.mouse.move(...to, { steps: 6 });
        await page.mouse.up();
      }
      const duringPlay = await page.evaluate(async () => {
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return structuredClone(window.pawzzleMeasurements);
      });
      if (
        !['tap', 'double', 'drag'].every((gesture) =>
          duringPlay.interactions.some((sample) => sample.gesture === gesture),
        )
      )
        throw new Error('Campione di gesture incompleto');
      const resources = (await cdp.send('Performance.getMetrics')).metrics;
      if (!disabled) {
        await page.waitForFunction(
          () => {
            const snapshot = JSON.parse(localStorage.getItem('pawzzle.savegame'));
            return snapshot.procedural.reserve.length === 5 || snapshot.procedural.search?.blocked;
          },
          undefined,
          { timeout: 20000 },
        );
      }
      const filled = await page.evaluate(() => structuredClone(window.pawzzleMeasurements));
      groups[name].push({
        ...duringPlay,
        jobs: filled.jobs,
        fillMs: filled.firstFill === null ? null : filled.firstFill - filled.firstJob,
        bytes: filled.bytes,
        heapBytes: resources.find(({ name }) => name === 'JSHeapUsedSize')?.value,
        taskMs: 1000 * (resources.find(({ name }) => name === 'TaskDuration')?.value ?? 0),
      });
      await page.context().close();
    }
  }
  for (const [name, measurements] of Object.entries(groups)) {
    const jobs = measurements.flatMap((m) => m.jobs);
    const profiles = {};
    for (const job of jobs) {
      if (!job.requested) continue;
      const key = `${job.requested.size}:${job.requested.category}`;
      (profiles[key] ??= []).push(job.ms);
    }
    console.log(
      JSON.stringify({
        name,
        interactions: Object.fromEntries(
          ['tap', 'double', 'drag'].map((gesture) => [
            gesture,
            distribution(
              measurements.flatMap((m) =>
                m.interactions.filter((sample) => sample.gesture === gesture).map(({ ms }) => ms),
              ),
            ),
          ]),
        ),
        interactionsWhileBusy: distribution(
          measurements.flatMap((m) =>
            m.interactions.filter(({ workerBusy }) => workerBusy).map(({ ms }) => ms),
          ),
        ),
        persistenceMs: distribution(measurements.flatMap((m) => m.persistence)),
        reserveFillMs: distribution(
          measurements.map((m) => m.fillMs).filter((value) => value !== null),
        ),
        fullReserves: measurements.filter((m) => m.fillMs !== null).length,
        storedBytes: distribution(measurements.map((m) => m.bytes)),
        taskMs: distribution(measurements.map((m) => m.taskMs)),
        heapBytes: distribution(measurements.map((m) => m.heapBytes)),
        longTasksMs: distribution(measurements.flatMap((m) => m.longTasks)),
        longTaskSupported: measurements.every((m) => m.longTaskSupported),
        profiles: Object.fromEntries(
          Object.entries(profiles).map(([key, values]) => [key, distribution(values)]),
        ),
        fallbacks: jobs
          .filter(
            ({ requested, effective }) =>
              requested &&
              (requested.size !== effective.size || requested.category !== effective.category),
          )
          .map(({ requested, effective }) => [
            `${requested.size}:${requested.category}`,
            `${effective.size}:${effective.category}`,
          ]),
        jobs: jobs.length,
      }),
    );
  }

  const page = await browser.newPage();
  await setup(page, 20261204, false, 10);
  await page.goto(url);
  const full = () => page.waitForFunction(() => window.pawzzleMeasurements.firstFill !== null);
  await full();
  await page.getByRole('button', { name: 'Continua Livello 11' }).click();
  let emptyAtWin = 0;
  const assignmentMs = [];
  await page.waitForFunction(() => !!navigator.serviceWorker.controller);
  await page.context().setOffline(true);
  const transitions = 10;
  const memory =
    process.env.PAWZZLE_BENCHMARK_MEMORY === '1' ? await page.context().newCDPSession(page) : null;
  const resourceSamples = [];
  async function sampleResources(transition) {
    if (!memory) return;
    await memory.send('HeapProfiler.collectGarbage');
    const { usedSize } = await memory.send('Runtime.getHeapUsage');
    const { documents, nodes, jsEventListeners } = await memory.send('Memory.getDOMCounters');
    const progress = await page.evaluate(
      () => JSON.parse(localStorage.getItem('pawzzle.savegame')).procedural,
    );
    resourceSamples.push({
      transition,
      usedSize,
      documents,
      nodes,
      jsEventListeners,
      reserve: progress.reserve.length,
    });
  }
  await sampleResources(0);
  for (let index = 0; index < transitions; index++) {
    const solution = await page.evaluate(
      () => JSON.parse(localStorage.getItem('pawzzle.savegame')).procedural.active.solution,
    );
    const cells = page.getByRole('group', { name: /Tabellone/ }).getByRole('button');
    for (const cell of solution) await cells.nth(cell).dblclick();
    await page.getByRole('heading', { name: 'Ben fatto!' }).waitFor();
    const next = page.getByRole('button', { name: 'Prossimo livello' });
    if (!(await next.isVisible())) emptyAtWin++;
    const start = performance.now();
    await next.click({ timeout: 15000 });
    await page.getByRole('group', { name: /Tabellone/ }).waitFor();
    assignmentMs.push(performance.now() - start);
    await sampleResources(index + 1);
  }
  const progression = await page.evaluate(() => structuredClone(window.pawzzleMeasurements));
  console.log(
    JSON.stringify({
      transitions,
      ...(memory ? { resourceSamples } : {}),
      emptyAtWin,
      assignmentMs: distribution(assignmentMs),
      initialReserve: 5,
      seed: 20261204,
      storedBytes: progression.bytes,
      persistenceMs: distribution(progression.persistence),
    }),
  );
  await page.context().close();

  const workerFile = (await readdir(dist + '/assets')).find((file) =>
    /^puzzle.worker-.*.js$/.test(file),
  );
  if (!workerFile) throw new Error('Bundle del Worker assente');
  const late = await browser.newPage();
  const icon = (await readdir(dist + '/icons')).find(
    (file) => file.endsWith('-192.png') && !file.includes('maskable'),
  );
  if (!icon) throw new Error('Icona PNG 192 assente');
  await late.goto(url + 'icons/' + icon);
  const lateJobs = await late.evaluate(
    async (workerUrl) => {
      const worker = new Worker(workerUrl, { type: 'module' });
      const jobs = [];
      const excluded = [];
      try {
        for (let level = 101; level <= 120; level++) {
          const start = performance.now();
          const result = await new Promise((resolve, reject) => {
            const timeout = setTimeout(() => reject(new Error('Timeout del benchmark')), 15000);
            worker.onmessage = ({ data }) => {
              clearTimeout(timeout);
              resolve(data);
            };
            worker.onerror = (error) => {
              clearTimeout(timeout);
              reject(error);
            };
            worker.postMessage({
              id: level,
              level,
              seed: 20261204,
              round: 0,
              excluded,
              selectionVersion: 2,
            });
          });
          jobs.push({
            level,
            ms: performance.now() - start,
            kind: result.kind,
            attempts: result.attempts,
            requested: result.puzzle?.requested,
            effective: result.puzzle?.effective,
          });
          if (result.puzzle) excluded.push(result.puzzle.fingerprint);
        }
        return jobs;
      } finally {
        worker.terminate();
      }
    },
    url + 'assets/' + workerFile,
  );
  console.log(JSON.stringify({ lateJobs }));
  await late.context().close();
} finally {
  await browser?.close();
  await new Promise((resolve) => server.httpServer.close(resolve));
}

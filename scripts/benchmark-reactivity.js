/* global document, window, localStorage, Storage, Worker, MutationObserver, PerformanceObserver, performance, requestAnimationFrame, AudioContext, AudioBufferSourceNode */
import { readdir } from 'node:fs/promises';
import { chromium, webkit } from '@playwright/test';
import { preview } from 'vite';
import { catalogV2 } from '../src/data/catalog-v2.ts';

import { layoutFingerprint } from '../src/domain/procedural-puzzle.ts';

const f66 = process.argv.includes('--f66');
const effects = process.env.PAWZZLE_REACTIVITY_EFFECTS !== 'off';
const f65a = process.argv.includes('--f65a');
const f65 = f66 || f65a || process.argv.includes('--f65');
const f64 = process.argv.includes('--f64');
const compare = f64 || f65;
const worker10 = compare && process.argv.includes('--worker-10');
const directories = process.argv
  .slice(2)
  .filter(
    (argument) =>
      argument !== '--f64' &&
      argument !== '--f65' &&
      argument !== '--f65a' &&
      argument !== '--f66' &&
      argument !== '--worker-10',
  );
if (directories.length < 2) throw new Error('Specificare almeno due build di produzione');
const repetitions = Number(process.env.PAWZZLE_REACTIVITY_RUNS ?? 3);
const engineFilter = process.env.PAWZZLE_REACTIVITY_ENGINE;
const modes = ['insert', 'remove', 'double', 'drag', ...(compare ? ['confirm', 'victory'] : [])];
if (compare && directories.length !== (f65a ? 2 : 3))
  throw new Error(f65a ? 'Specificare le build F6.5 e F6.5a' : 'Specificare le build A, B e C');

// A paired fixture keeps the same certified layout after the unlock threshold.
function orbitalProfile(puzzle) {
  const active = {
    ...puzzle,
    id: 'PROC_11',
    level: 11,
    seed: 20261204,
    generatorVersion: 1,
    difficultyVersion: 2,
    selectionVersion: 2,
    fingerprint: layoutFingerprint(puzzle),
  };
  active.requested = active.effective = {
    size: active.size,
    category: active.difficulty,
    recovery: false,
    maxContradictions: 0,
    maxProofEffects: 0,
    techniques: ['T1'],
  };
  return {
    completedLevelIds: catalogV2.map(({ id }) => id),
    backgroundId: 'orizzonte-orbitale',
    procedural: {
      curveVersion: 3,
      seed: active.seed,
      completed: 0,
      active,
      reserve: [],
      recent: [],
      search: null,
    },
    session: {
      puzzleId: active.id,
      game: { board: active.regions.map(() => 'empty'), lives: 3, errors: 0, status: 'playing' },
      trial: null,
      elapsedMs: 0,
      hasUnknownPriorTime: false,
      hintsUsed: 0,
    },
  };
}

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

async function setup(context, puzzle, workerFile, loaded, orbital, microanimations, soundEffects) {
  await context.addInitScript(
    ({
      level,
      workerFile,
      loaded,
      profile,
      microanimations,
      measureMotion,
      measureAudio,
      measureEntry,
      soundEffects,
    }) => {
      const key = 'pawzzle.savegame';
      localStorage.setItem(
        key,
        JSON.stringify({
          schemaVersion: 4,
          catalogVersion: 2,
          availableHints: 10,
          session: null,
          microanimations,
          soundEffects,
          completedLevelIds: Array.from(
            { length: level - 1 },
            (_, i) => 'LEVEL_' + String(i + 1).padStart(3, '0'),
          ),
          ...profile,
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
      const entries = {};
      const audio = {
        decodes: 0,
        decoded: 0,
        starts: 0,
        readyMs: null,
        eightBuffersMs: null,
        entryTime: null,
        constructorMs: null,
        constructorError: null,
        available: typeof AudioContext === 'function',
        resumes: [],
        longTasks: [],
      };
      if (measureAudio && typeof AudioContext === 'function') {
        const BrowserAudioContext = AudioContext;
        window.AudioContext = class extends BrowserAudioContext {
          constructor(...args) {
            const start = performance.now();
            try {
              super(...args);
              audio.constructorMs = performance.now() - start;
            } catch (error) {
              audio.constructorError = String(error);
              throw error;
            }
          }
        };
        const resume = AudioContext.prototype.resume;
        AudioContext.prototype.resume = function () {
          const attempt = { before: this.state, after: null };
          audio.resumes.push(attempt);
          return resume.call(this).then(
            () => {
              attempt.after = this.state;
            },
            (error) => {
              attempt.after = String(error);
              throw error;
            },
          );
        };
        const decode = AudioContext.prototype.decodeAudioData;
        AudioContext.prototype.decodeAudioData = function (...args) {
          audio.decodes++;
          return decode.apply(this, args).then((buffer) => {
            audio.decoded++;
            if (audio.entryTime !== null) {
              if (audio.decoded === 7) audio.readyMs = performance.now() - audio.entryTime;
              if (audio.decoded === 8) audio.eightBuffersMs = performance.now() - audio.entryTime;
            }
            return buffer;
          });
        };
        const start = AudioBufferSourceNode.prototype.start;
        AudioBufferSourceNode.prototype.start = function (...args) {
          const result = start.apply(this, args);
          audio.starts++;
          if (pending?.event !== undefined) pending.sound = performance.now() - pending.event;
          return result;
        };
      }
      const longTasks = [];
      const write = Storage.prototype.setItem;
      Storage.prototype.setItem = function (name, value) {
        if (name === key) writes++;
        return write.call(this, name, value);
      };
      const longTaskSupported = PerformanceObserver.supportedEntryTypes?.includes('longtask');
      if (longTaskSupported) {
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            longTasks.push(entry.duration);
            if (measureAudio)
              audio.longTasks.push({ at: entry.startTime, duration: entry.duration });
          }
        }).observe({ type: 'longtask', buffered: true });
      }
      window.reactivity = {
        samples,
        entries,
        longTasks,
        longTaskSupported,
        audio,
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
          const target = () => document.querySelectorAll('.board .cell')[cell];
          const container = document.querySelector('main.game');
          const observer = new MutationObserver(() => {
            if (!pending.event || !target().getAttribute('aria-label').endsWith(expected)) return;
            if (gesture === 'victory' && !container.querySelector('.flow-stats')) return;
            observer.disconnect();
            const sample = pending;
            const committed = performance.now();
            const persisted = writes - sample.writes;
            const image = target().querySelector('img');
            pending = undefined;
            function observeFrame() {
              if (image && (!image.complete || !image.naturalWidth)) {
                requestAnimationFrame(observeFrame);
                return;
              }
              requestAnimationFrame(() => {
                samples.push({
                  gesture,
                  busy: sample.busy,
                  duringMotion: sample.duringMotion,
                  sound: sample.sound,
                  dom: committed - sample.event,
                  frame: performance.now() - sample.event,
                  writes: persisted,
                });
              });
            }
            requestAnimationFrame(observeFrame);
          });
          pending = {
            gesture,
            duringMotion:
              measureMotion &&
              container
                .getAnimations({ subtree: true })
                .some((animation) => animation.playState === 'running'),
          };
          observer.observe(gesture === 'confirm' ? container : target(), {
            childList: gesture === 'confirm',
            subtree: gesture === 'confirm',
            attributes: true,
            attributeFilter: ['aria-label'],
          });
        },
      };
      for (const type of ['pointerup', 'pointermove', 'click']) {
        document.addEventListener(
          type,
          (event) => {
            if (
              measureAudio &&
              type === 'click' &&
              event.target.closest('button')?.textContent.includes('Continua')
            ) {
              audio.entryTime = performance.now();
            }
            if (measureEntry && type === 'click') {
              const command = event.target.closest('button')?.textContent.trim();
              const entry = command?.includes('Continua')
                ? 'first'
                : command?.endsWith('Prossimo livello')
                  ? 'next'
                  : null;
              if (entry) {
                const started = performance.now();
                const board = document.querySelector('.board');
                const observer = new MutationObserver(() => {
                  const current = document.querySelector('.board');
                  if (!current || current === board) return;
                  observer.disconnect();
                  const dom = performance.now() - started;
                  requestAnimationFrame(() =>
                    requestAnimationFrame(() => {
                      entries[entry] = { dom, frame: performance.now() - started };
                    }),
                  );
                });
                observer.observe(document.querySelector('#root'), {
                  childList: true,
                  subtree: true,
                });
              }
            }
            if (!pending) return;
            const onTarget =
              pending.gesture === 'confirm'
                ? type === 'click' &&
                  event.target.closest('button')?.textContent.trim().endsWith('Conferma')
                : event.target.closest('.board .cell');
            if (!onTarget) return;
            if (
              pending.gesture === 'drag'
                ? type !== 'pointermove' || !event.buttons
                : type !== (pending.gesture === 'confirm' ? 'click' : 'pointerup')
            )
              return;
            pending.event = performance.now();
            pending.sound = undefined;
            pending.busy = active;
            pending.writes = writes;
          },
          true,
        );
      }
    },
    {
      level: puzzle.level,
      workerFile,
      loaded,
      profile: orbital ? orbitalProfile(puzzle) : null,
      microanimations,
      measureMotion: compare,
      measureAudio: f65,
      measureEntry: f66,
      soundEffects,
    },
  );
}

async function run(
  browser,
  url,
  puzzle,
  workerFile,
  loaded,
  traceLayout,
  orbital,
  microanimations,
  soundEffects,
) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  try {
    await setup(context, puzzle, workerFile, loaded, orbital, microanimations, soundEffects);
    const page = await context.newPage();
    await page.goto(url);
    if (f66) await page.evaluate(() => window.reactivity.start());
    await page.getByRole('button', { name: /Continua/ }).click();
    await page.evaluate(() => document.fonts.ready);
    if (
      compare &&
      (!f66 || orbital || (await page.locator('.ambient-scene').count())) &&
      !(await page.locator('.ambient-scene').getAttribute('src')).includes(
        orbital ? 'orizzonte-orbitale' : 'il-rifugio',
      )
    ) {
      throw new Error('Ambientazione della prova non applicata');
    }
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
    if (!f66) await page.evaluate(() => window.reactivity.start());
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
    if (compare) {
      const wrong = points.map((_, cell) => cell).filter((cell) => !puzzle.solution.includes(cell));
      await page.getByRole('button', { name: 'Prova', exact: true }).click();
      for (const cell of wrong.slice(0, 2)) await page.mouse.dblclick(...points[cell]);
      await gesture('confirm', wrong[0], ': croce di errore', () =>
        page.getByRole('button', { name: 'Conferma', exact: true }).click(),
      );
      const lives = await page.locator('.game-lives').getAttribute('aria-label');
      if (lives !== 'Vite residue: 1 su 3') throw new Error('Conferma senza due errori');
      // Let the higher-priority 245 ms life sound finish before sampling the first stamp.
      if (f65 && worker10) await page.waitForTimeout(260);
    }
    for (const cell of puzzle.solution.slice(0, -1)) {
      await gesture('double', cell, ': impronta', () => page.mouse.dblclick(...points[cell]));
    }
    if (compare) {
      const last = puzzle.solution.at(-1);
      await gesture('victory', last, ': impronta', () => page.mouse.dblclick(...points[last]));
    }
    const after = cdp && (await metrics());
    if (scene) {
      const afterSceneRequests = await scene.evaluate((image) =>
        image.isConnected ? performance.getEntriesByName(image.src).length : -1,
      );
      if (afterSceneRequests !== sceneRequests)
        throw new Error('Sfondo ricaricato durante le gesture');
    }

    if (f66 && !orbital) {
      await page.getByRole('button', { name: 'Prossimo livello' }).click();
      await page.waitForFunction(() => window.reactivity.entries.next, undefined, {
        timeout: 5000,
      });
    }
    const data = await page.evaluate(() => {
      const { samples, jobs, longTasks, longTaskSupported, audio, entries } = window.reactivity;
      return { samples, jobs, longTasks, longTaskSupported, audio, entries };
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
    if (engineFilter && engine.name() !== engineFilter) continue;
    const browser = await engine.launch();
    try {
      for (const orbital of compare ? [false, true] : [false]) {
        for (const puzzle of worker10 ? [catalogV2[8]] : [catalogV2[0], catalogV2[8]]) {
          for (const loaded of worker10 ? [true] : [false, true]) {
            const activeSites = sites
              .map((_, index) => index)
              .filter((index) => !f66 || !orbital || index > 0);
            const runs = sites.map(() => []);
            for (let repetition = 0; repetition < repetitions; repetition++) {
              for (let schedule = 0; schedule < activeSites.length; schedule++) {
                const index = activeSites[(repetition + schedule) % activeSites.length];
                const { url, workerFile } = sites[index];
                runs[index].push(
                  await run(
                    browser,
                    url,
                    puzzle,
                    workerFile,
                    loaded,
                    engine === chromium,
                    orbital,
                    f66 ? effects : f64 ? index !== 1 : f65 ? true : undefined,
                    f66 ? effects : f65 ? f65a || index === 2 : undefined,
                  ),
                );
              }
            }
            for (const [index, { directory }] of sites.entries()) {
              const samples = runs[index];
              if (!samples.length) continue;
              const byGesture = Object.fromEntries(
                modes.map((gesture) => {
                  const entries = samples.flatMap((run) =>
                    run.samples.filter((sample) => sample.gesture === gesture),
                  );
                  const warm = compare ? entries : entries.filter((entry) => !entry.first);
                  return [
                    gesture,
                    {
                      dom: distribution(warm.map((entry) => entry.dom)),
                      frame: distribution(warm.map((entry) => entry.frame)),
                      first: distribution(
                        entries.filter((entry) => entry.first).map((entry) => entry.frame),
                      ),
                      busy: entries.filter((entry) => entry.busy).length,
                      ...(f64
                        ? { duringMotion: entries.filter((entry) => entry.duringMotion).length }
                        : {}),
                      ...(f65
                        ? {
                            audioStart: distribution(
                              entries
                                .filter((entry) => entry.sound !== undefined)
                                .map((entry) => entry.sound),
                            ),
                            firstAudioStart: distribution(
                              entries
                                .filter((entry) => entry.first && entry.sound !== undefined)
                                .map((entry) => entry.sound),
                            ),
                          }
                        : {}),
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
                  ...(compare ? { configuration: ['A', 'B', 'C'][index], orbital } : {}),
                  size: puzzle.size,
                  loaded,
                  byGesture,
                  ...(f66
                    ? {
                        effects,
                        entry: Object.fromEntries(
                          ['first', 'next'].map((name) => {
                            const values = samples.flatMap((run) =>
                              run.entries[name] ? [run.entries[name]] : [],
                            );
                            return [
                              name,
                              {
                                dom: distribution(values.map((item) => item.dom)),
                                frame: distribution(values.map((item) => item.frame)),
                              },
                            ];
                          }),
                        ),
                      }
                    : {}),
                  jobs: samples.map((run) => run.jobs),
                  longTasks: samples[0].longTaskSupported
                    ? samples.flatMap((run) => run.longTasks)
                    : null,
                  ...(f65 ? { audio: samples.map((run) => run.audio) } : {}),
                  renderMetrics: samples.map((run) => run.renderMetrics),
                }),
              );
            }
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

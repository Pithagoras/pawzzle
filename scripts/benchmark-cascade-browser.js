import { build } from 'vite';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';

const policy = process.argv[2] ?? 'A';
if (!['A', 'B', 'C'].includes(policy)) throw Error('Configurazione attesa A, B o C');
const output = resolve('dist-regression', 'cascade-' + policy);
const source = resolve('scripts/analysis/cascade-preference.js').replaceAll('\\', '/');

await build({
  build: { outDir: output },
  worker: {
    plugins: () => [
      {
        name: 'cascade-selection-benchmark',
        transform(code, id) {
          if (
            policy === 'A' ||
            !id.replaceAll('\\', '/').endsWith('/src/infrastructure/puzzle.worker.ts')
          )
            return;
          return (
            'import { policies } from ' +
            JSON.stringify(source) +
            ';\n' +
            code.replace(
              'selectProceduralPuzzle(job)',
              'selectProceduralPuzzle(job, undefined, undefined, policies[' +
                JSON.stringify(policy) +
                '])',
            )
          );
        },
      },
    ],
  },
});

const result = spawnSync(process.execPath, ['scripts/benchmark-integration.js', '2'], {
  stdio: 'inherit',
  env: { ...process.env, PAWZZLE_BENCHMARK_DIST: output },
});
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;

import { readFileSync, writeFileSync } from 'node:fs';
import { build } from 'vite';
import react from '@vitejs/plugin-react';

const [path, htmlPath = 'docs/f57d-blind-trial.html', keyPath = 'docs/f57d-trial-key.json'] =
  process.argv.slice(2);
if (!path)
  throw new Error('Uso: node scripts/build-blind-trial.js pool.json [pagina.html] [chiave.json]');
const { ordered } = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
if (ordered.length !== 12 || new Set(ordered.map((row) => row.code)).size !== 12)
  throw new Error('Servono 12 codici distinti');
const playable = ordered.map(({ code, puzzle }, index) => ({
  id: code,
  code,
  level: index + 1,
  size: puzzle.size,
  regions: puzzle.regions,
  solution: puzzle.solution,
}));
const lookup = ordered.map(({ code, name, puzzle }) => ({
  code,
  case: name,
  size: puzzle.size,
  seed: puzzle.seed,
  strategy: puzzle.strategy,
  v1: puzzle.v1,
  v2: puzzle.v2,
  canonical: puzzle.canonical,
  group: puzzle.group,
  load: puzzle.load,
  ambiguity: puzzle.ambiguity,
  longest: puzzle.longest,
  maxCascade: puzzle.maxCascade,
  proofs: puzzle.proofs,
  geometry: puzzle.geometry,
}));
const result = await build({
  configFile: false,
  plugins: [react()],
  logLevel: 'error',
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  publicDir: false,
  build: {
    write: false,
    sourcemap: false,
    minify: true,
    lib: { entry: 'tests/fixtures/blind-entry.tsx', formats: ['iife'], name: 'PawzzleTrial' },
  },
});
const outputs = (Array.isArray(result) ? result : [result]).flatMap((entry) => entry.output ?? []);
const bundle = outputs.find((item) => item.type === 'chunk');
if (!bundle || bundle.imports.length || bundle.dynamicImports.length || outputs.length !== 1)
  throw new Error('La pagina deve essere autonoma');
const theme = readFileSync('src/presentation/style.css', 'utf8');
const boardStyles = theme.slice(theme.indexOf('.board {'), theme.indexOf('.game {'));
const styles = `
*{box-sizing:border-box}
body{margin:0 auto;width:min(100%,42rem);padding:12px;background:#faf7ef;color:#302b29;font:1rem system-ui,sans-serif}
main{width:min(100%,26rem);margin:auto}h1{font-size:1.55rem;margin:0 0 .45rem}h2{font-size:1.15rem;margin:.75rem 0 .25rem}
p{margin:.4rem 0 .65rem}summary{cursor:pointer;min-height:44px;padding:.65rem 0}
.board{width:100%}form,footer{margin-top:1rem}label{display:grid;gap:.3rem;margin-bottom:.6rem}
select,textarea,button:not(.cell){font:inherit;min-height:44px;color:inherit}
button:not(.cell){padding:.55rem .7rem;border:1px solid #766452;border-radius:.45rem;background:#fffdf8}
button:not(.cell):disabled{opacity:.55}
.controls{display:flex;flex-wrap:wrap;gap:.5rem;margin-top:.7rem}
`;
const json = JSON.stringify(playable).replaceAll('<', '\\u003c');
const js = bundle.code.replaceAll('</script', '<\\/script');
const html = `<!doctype html>
<html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Collaudo Pawzzle</title><style>${boardStyles}${styles}</style>
<div id="trial-root"></div>
<script id="trial-puzzles" type="application/json">${json}</script>
<script>${js}</script></html>`;
writeFileSync(htmlPath, html + '\n');
writeFileSync(
  keyPath,
  JSON.stringify({ version: 1, trial: 'F5.7d.1', puzzles: lookup }, null, 2) + '\n',
);

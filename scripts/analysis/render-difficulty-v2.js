import { readFileSync } from 'node:fs';

const [path] = process.argv.slice(2);
if (!path) throw new Error('Uso: node scripts/analysis/render-difficulty-v2.js verifica.json');
const { examples } = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const labels = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'];
const strategies = ['repair', 'less-compact', 'multi-front', 'less-compact-multi-front'];
const ten = examples.filter((row) => row.size === 10);
const ranges = [...ten].sort((a, b) => a.rawRun - b.rawRun);
let pair = [];
for (const left of ten) {
  const right = ten.find(
    (row) =>
      row.v2 === left.v2 &&
      row.required === left.required &&
      Math.abs(row.load - left.load) <= 0.4 &&
      Math.abs(row.geometry.compactness - left.geometry.compactness) >= 0.15,
  );
  if (right) {
    pair = [left, right];
    break;
  }
}
const picks = new Set(
  [
    ...labels.map((label) => examples.find((row) => row.v2 === label)),
    ten.find((row) => labels.indexOf(row.v2) > labels.indexOf(row.v1)),
    examples.find((row) => labels.indexOf(row.v2) < labels.indexOf(row.v1)),
    ten.find((row) => row.v2 === 'EXPERT' && row.required === 'T6'),
    ranges[0],
    ranges.at(-1),
    ...pair,
  ].filter(Boolean),
);
const palette = [
  '#f0b078',
  '#85ba8c',
  '#f2d769',
  '#b69adf',
  '#88c4ed',
  '#e7a0d4',
  '#b8df83',
  '#c5afa3',
  '#6dcfc0',
  '#ec9198',
];
const format = (value) => Number(value).toLocaleString('it-IT', { maximumFractionDigits: 2 });
const boards = [...picks]
  .map((row, index) => {
    const {
      size,
      regions,
      v1,
      v2,
      seed,
      strategy,
      required,
      rawRun,
      maxCascade,
      load,
      ambiguity,
      geometry,
    } = row;
    if (
      ![6, 7, 8, 9, 10].includes(size) ||
      !labels.includes(v1) ||
      !labels.includes(v2) ||
      !['T2', 'T5', 'T6', 'T7'].includes(required) ||
      !strategies.includes(strategy) ||
      regions.length !== size * size ||
      regions.some((r) => !Number.isInteger(r) || r < 0 || r >= size)
    )
      throw new Error('Esempio non valido');
    return `<article><h2>Tabellone ${index + 1} · ${size}×${size}</h2>
  <div class="board" style="--size:${size}" role="img" aria-label="Griglia ${size} per ${size}. I numeri identificano le regioni">${regions.map((id) => `<span style="background:${palette[id]}">${id + 1}</span>`).join('')}</div>
  <details><summary>Classificazioni e misure</summary>
  <p>v1 ${v1} · v2 ${v2} · gruppo ${required}</p>
  <p>${strategy} · seed ${Number(seed)}</p>
  <dl><div><dt>Serie oltre T2</dt><dd>${Number(rawRun)}</dd></div>
  <div><dt>Cascata massima</dt><dd>${Number(maxCascade)}</dd></div>
  <div><dt>Carico sequenziale</dt><dd>${format(load)}</dd></div>
  <div><dt>Ambiguità al picco</dt><dd>${format(100 * ambiguity)}%</dd></div>
  <div><dt>Compattezza</dt><dd>${format(geometry.compactness)}</dd></div></dl></details></article>`;
  })
  .join('');
console.log(`<!doctype html>
<html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pawzzle · Esempi F5.7c</title>
<style>
*{box-sizing:border-box}body{margin:0 auto;padding:1rem;width:min(100%,75rem);background:#faf7ef;color:#302b29;font:1rem system-ui,sans-serif}
article{background:#fffdf8;padding:.9rem;border:1px solid #d5ccbd;border-radius:.75rem}
h1,h2,p{margin:0 0 .65rem}h2{font-size:1.15rem}summary{cursor:pointer;min-height:44px;padding:.7rem 0}
.examples{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1rem}
.board{display:grid;grid-template-columns:repeat(var(--size),1fr);gap:2px;max-width:23rem}
.board span{display:grid;place-items:center;aspect-ratio:1;border-radius:4px;font-size:.75rem;font-weight:650}
dl{margin-bottom:0}dl div{display:flex;justify-content:space-between;gap:.5rem}dd{margin:0;font-variant-numeric:tabular-nums}
</style><main><h1>Esempi Pawzzle F5.7c</h1><p>I numeri identificano le regioni. Le classificazioni sono disponibili sotto ciascuna griglia.</p>
<div class="examples">${boards}</div></main></html>`);

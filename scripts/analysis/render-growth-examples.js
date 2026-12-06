import { readFileSync } from 'node:fs';

const [path] = process.argv.slice(2);
if (!path) throw new Error('Uso: node scripts/analysis/render-growth-examples.js <verifica.json>');
const data = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
const labels = {
  repair: 'Baseline',
  'less-compact': 'A · Riduzione dei blocchi',
  'multi-front': 'B · Più fronti',
  'less-compact-multi-front': 'A+B · Preferenze combinate',
};
const colors = [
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
const categories = ['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'];
const fmt = (n) => Number(n).toLocaleString('it-IT', { maximumFractionDigits: 3 });
const sections = [8, 9, 10]
  .map((size) => {
    const boards = data.groups
      .filter((g) => g.size === size && g.example)
      .map(({ example: p }) => {
        if (
          !Object.hasOwn(labels, p.strategy) ||
          !categories.includes(p.category) ||
          p.regions.length !== size * size ||
          !p.regions.every((id) => Number.isInteger(id) && id >= 0 && id < size)
        )
          throw new Error('Esempio non valido');
        const g = p.geometry,
          r = p.metrics;
        return `<article><h3>${labels[p.strategy]}</h3>
      <p>Seed ${fmt(p.seed)} · ${p.category}</p>
      <div class="board" style="--size:${size}" role="img" aria-label="Griglia ${size} per ${size}; i numeri identificano le regioni">${p.regions.map((id) => `<span style="background:${colors[id]}">${id + 1}</span>`).join('')}</div>
      <dl>
        <div><dt>Compattezza</dt><dd>${fmt(g.compactness)}</dd></div>
        <div><dt>Densità 2×2</dt><dd>${fmt(g.squareDensity)}</dd></div>
        <div><dt>Articolazioni per cella</dt><dd>${fmt(g.articulationShare)}</dd></div>
        <div><dt>Segmenti</dt><dd>${fmt(g.segments)}</dd></div>
        <div><dt>Serie oltre T2</dt><dd>${fmt(r.longestAdvanced)}</dd></div>
        <div><dt>Cascata di impronte</dt><dd>${fmt(r.maxElementaryPawCascade)}</dd></div>
      </dl></article>`;
      })
      .join('');
    return `<section><h2>${size}×${size}</h2><div class="examples">${boards}</div></section>`;
  })
  .join('');
console.log(`<!doctype html>
<html lang="it"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Pawzzle · Esempi F5.7b</title>
<style>
*{box-sizing:border-box} body{margin:0 auto;padding:1rem;width:min(100%,75rem);background:#faf7ef;color:#302b29;font:1rem system-ui,sans-serif}
.examples{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16rem),1fr));gap:1rem}
article{background:#fffdf8;padding:.9rem;border:1px solid #d5ccbd;border-radius:.75rem}
h1,h2,h3,p{margin:0 0 .65rem} section{margin:1.75rem 0}
.board{display:grid;grid-template-columns:repeat(var(--size),1fr);gap:2px;max-width:23rem}
.board span{display:grid;place-items:center;aspect-ratio:1;border-radius:4px;font-size:.75rem;font-weight:650}
dl{margin-bottom:0} dl div{display:flex;justify-content:space-between;gap:.5rem} dd{margin:0;font-variant-numeric:tabular-nums}
</style>
<main><h1>Esempi Pawzzle F5.7b</h1><p>Puzzle originali certificati. I numeri indicano le regioni. Ogni esempio si avvicina alla compattezza mediana della propria configurazione.</p>${sections}</main></html>`);

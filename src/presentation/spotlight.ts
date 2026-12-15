import type { HintSuggestion } from '../application/logical-hint';
import type { LogicalUnit } from '../domain/puzzle-deduction';
import type { DirectDeduction } from '../domain/deduction-rules';
import type { PuzzleLayout } from '../domain/puzzle';
import type { CellState } from '../domain/board';

const colors = [
  'arancione',
  'verde',
  'gialla',
  'viola',
  'azzurra',
  'rosa',
  'verde lime',
  'marrone',
  'turchese',
  'fragola',
  'ardesia',
];
const singular = { row: 'riga', column: 'colonna', region: 'regione' };
const plural = { row: 'righe', column: 'colonne', region: 'regioni' };
function label(u: LogicalUnit) {
  return u.kind === 'region' ? colors[u.index] : String(u.index + 1);
}
function unit(u: LogicalUnit) {
  return singular[u.kind] + ' ' + label(u);
}
function join(items: string[]) {
  return items.length < 2 ? items.join('') : items.slice(0, -1).join(', ') + ' e ' + items.at(-1);
}
function group(units: readonly LogicalUnit[]) {
  return plural[units[0].kind] + ' ' + join(units.map(label));
}
function count(n: number) {
  return (
    [
      'zero',
      'una',
      'due',
      'tre',
      'quattro',
      'cinque',
      'sei',
      'sette',
      'otto',
      'nove',
      'dieci',
      'undici',
    ][n] ?? String(n)
  );
}
export function position(i: number, size: number) {
  return 'riga ' + (Math.floor(i / size) + 1) + ', colonna ' + ((i % size) + 1);
}

// Prefer a shared line (including side neighbours), then a shared
// region or diagonal. A reason must hold for every member of its group.
function relation(paw: number, i: number, { size, regions }: PuzzleLayout) {
  const dr = Math.abs(Math.floor(paw / size) - Math.floor(i / size)),
    dc = Math.abs((paw % size) - (i % size));
  if (dr === 0) return 'row';
  if (dc === 0) return 'column';
  if (regions[paw] === regions[i]) return 'region';
  if (dr === 1 && dc === 1) return 'diagonal';
  throw Error('Alternativa senza relazione certificata');
}
function reasons(paw: number, cells: readonly number[], layout: PuzzleLayout) {
  const groups = new Map<ReturnType<typeof relation>, number[]>();
  for (const i of cells) {
    const reason = relation(paw, i, layout);
    const group = groups.get(reason) ?? [];
    group.push(i);
    groups.set(reason, group);
  }
  return Array.from(groups, ([reason, cells]) => ({
    paw,
    reason,
    cells,
    orthogonal: cells.filter(
      (i) => Math.abs(paw - i) === layout.size || (reason === 'row' && Math.abs(paw - i) === 1),
    ),
  }));
}
type Reason = ReturnType<typeof reasons>[number];
function because({ reason, paw }: Reason, layout: PuzzleLayout) {
  return {
    row: 'sulla stessa riga',
    column: 'nella stessa colonna',
    region: 'nella stessa regione ' + colors[layout.regions[paw]],
    diagonal: 'a contatto in diagonale',
  }[reason];
}
type Proof = NonNullable<HintSuggestion['contradiction']>;
type ProofPart = string | { strong: string };
type Consequence = { step: DirectDeduction; effects: number[] };
export interface Explanation extends Pick<HintSuggestion, 'action' | 'actions'> {
  text: string;
  proofParts?: readonly ProofPart[];
  lit: ReadonlySet<number>;
  support: Reason[];
  hypothesis?: { cell: number; consequences: Consequence[]; conflictCells: readonly number[] };
}

// Follow existing facts backwards. A T1 needs its paw. Every other
// direct rule needs all previous exclusions in its source units.
// No search, new fact, or change of order within the proof.
function relevant({ assumption, trace, conflict }: Proof) {
  const needed = new Set(conflict.cells);
  const consequences: Consequence[] = [];
  for (let j = trace.length - 1; j >= 0; j--) {
    const step = trace[j];
    const effects = [...step.confirmed, ...step.excluded].filter((i) => needed.has(i));
    if (!effects.length) continue;
    consequences.push({ step, effects });
    for (const i of step.technique === 'T1' ? step.premises : step.premiseExclusions) needed.add(i);
  }
  consequences.reverse();
  const changed = new Set([assumption.cell, ...consequences.flatMap((c) => c.effects)]);
  const conflictCells =
    conflict.kind === 'empty-unit' ? conflict.cells.filter((i) => changed.has(i)) : conflict.cells;
  return { cell: assumption.cell, consequences, conflictCells };
}

function places(cells: readonly number[], size: number) {
  if (cells.length > 1 && cells.every((i) => i % size === cells[0] % size))
    return (
      'in colonna ' +
      ((cells[0] % size) + 1) +
      ', righe ' +
      join(cells.map((i) => String(Math.floor(i / size) + 1)))
    );
  const rows = new Map<number, string[]>();
  for (const i of [...cells].sort((a, b) => a - b)) {
    const r = Math.floor(i / size) + 1;
    const cols = rows.get(r) ?? [];
    cols.push(String((i % size) + 1));
    rows.set(r, cols);
  }
  return join(
    Array.from(
      rows,
      ([r, cols]) =>
        'in riga ' + r + ', ' + (cols.length === 1 ? 'colonna ' : 'colonne ') + join(cols),
    ),
  );
}

function reserve(units: readonly LogicalUnit[], n: number, hypothetical: boolean) {
  const sources = group(units.slice(0, n)),
    targets = group(units.slice(n)),
    kind = plural[units[n].kind];
  return (
    'Le impronte delle ' +
    sources +
    (hypothetical ? ' potrebbero' : ' possono') +
    ' stare soltanto nelle ' +
    targets +
    (hypothetical ? '. Servirebbero ' : '. Servono ') +
    count(n) +
    ' ' +
    kind +
    ' diverse, quindi ' +
    (n === 2 ? 'entrambe' : 'tutte e tre') +
    (hypothetical ? ' sarebbero' : ' sono') +
    ' riservate.'
  );
}

function proofParts(proof: Proof, plan: ReturnType<typeof relevant>, layout: PuzzleLayout) {
  const { size } = layout;
  const where = (i: number) => position(i, size);
  const start =
    proof.assumption.value === 'confirmed'
      ? 'Se mettessi un’impronta in '
      : 'Se escludessi la casella in ';
  const parts: ProofPart[] = [{ strong: start + where(plan.cell) }];
  let lastPaw = proof.assumption.value === 'confirmed' ? plan.cell : undefined;
  for (const [index, { step, effects }] of plan.consequences.entries()) {
    const [source, target] = step.units;
    const cells = places(effects, size);
    const options = places(step.premises, size);
    let sentence = '';
    let forced: string | undefined;
    switch (step.technique) {
      case 'T1': {
        const paw = step.premises[0];
        const exclusions = join(
          reasons(paw, effects, layout).map(
            (g) =>
              (g.cells.length === 1 ? 'la casella ' : 'le caselle ') +
              places(g.cells, size) +
              ' (' +
              because(g, layout) +
              ')',
          ),
        );
        if (paw === lastPaw) {
          parts.push(index === 0 ? ', escluderesti ' + exclusions : '. Escluderebbe ' + exclusions);
          lastPaw = undefined;
          continue;
        }
        sentence = 'L’impronta in ' + where(paw) + ' escluderebbe ' + exclusions;
        break;
      }
      case 'T2': {
        forced =
          source.kind === 'region'
            ? cells
            : source.kind === 'row'
              ? 'in colonna ' + ((effects[0] % size) + 1)
              : 'in riga ' + (Math.floor(effects[0] / size) + 1);
        sentence = 'Nella ' + unit(source) + ' l’impronta potrebbe stare solo ';
        break;
      }
      case 'T3':
      case 'T4':
        sentence =
          'Per la ' +
          unit(source) +
          ' resterebbero solo le posizioni ' +
          options +
          ', tutte nella ' +
          unit(target) +
          '. L’impronta occuperebbe quindi la ' +
          unit(target) +
          ' ed escluderebbe ' +
          (effects.length === 1 ? 'la casella ' : 'le caselle ') +
          cells;
        break;
      case 'T5':
        sentence =
          'Per la ' +
          unit(source) +
          ' resterebbero solo le posizioni ' +
          options +
          '. Ciascuna toccherebbe ' +
          (effects.length === 1 ? 'la casella ' : 'le caselle ') +
          cells +
          ', ' +
          (effects.length === 1 ? 'che sarebbe quindi esclusa' : 'che sarebbero quindi escluse');
        break;
      case 'T6':
        sentence =
          reserve(step.units, step.sourceUnitCount!, true) +
          ' Le posizioni ' +
          options +
          ' escluderebbero quindi ' +
          (effects.length === 1 ? 'la casella ' : 'le caselle ') +
          cells;
        break;
    }
    parts.push(
      index === 0 ? ', ' + sentence[0].toLowerCase() + sentence.slice(1) : '.\n\n' + sentence,
    );
    if (forced) parts.push({ strong: forced });
    lastPaw = step.confirmed[0];
  }
  const c = proof.conflict;
  const end =
    c.kind === 'adjacent-paws'
      ? 'Le impronte ' + places(c.cells, size) + ' si toccherebbero'
      : c.kind === 'multiple-in-unit'
        ? 'La ' + unit(c.unit) + ' avrebbe due impronte, ' + places(c.cells, size)
        : 'La ' + unit(c.unit) + ' rimarrebbe senza posizioni possibili';
  const conclusion =
    proof.assumption.value === 'confirmed' ? 'Escludi la casella in ' : 'Metti l’impronta in ';
  parts.push(
    plan.consequences.length ? '.\n\n' + end : ', ' + end[0].toLowerCase() + end.slice(1),
    '. ',
    { strong: conclusion + where(plan.cell) + '.' },
  );
  return parts;
}

export function explainHint(
  h: HintSuggestion,
  layout: PuzzleLayout,
  board: readonly CellState[],
): Explanation {
  const { size, regions } = layout;
  const { actions, action, candidates, directSupport: d } = h;
  const [source, target] = h.units;
  const dest = actions[0];
  const lit = new Set([...actions, ...candidates]);
  const support = d ? reasons(d.paw, d.excluded, layout) : [];
  const exclude =
    actions.length === 1
      ? 'Escludi la casella con la X vuota.'
      : 'Escludi le caselle con la X vuota.';
  const result = (text: string): Explanation => ({ text, lit, action, actions, support });
  switch (h.technique) {
    case 'T1':
      lit.add(h.premises[0]);
      return result(
        (source
          ? 'La ' + unit(source) + ' contiene già un’impronta e non può averne un’altra. '
          : 'Due impronte non possono toccarsi, nemmeno in diagonale. ') + exclude,
      );
    case 'T2': {
      if (source.kind === 'region' && !h.premises.length)
        return result('La ' + unit(source) + ' ha una sola casella. Metti l’impronta lì.');
      const place =
        'Metti l’impronta nella casella ' +
        colors[regions[dest]] +
        ' in ' +
        position(dest, size) +
        '.';
      if (!d) {
        for (const i of h.premises) lit.add(i);
        return result(
          'Tutte le altre caselle della ' + unit(source) + ' sono già escluse. ' + place,
        );
      }
      lit.add(d.paw);
      const n = d.excluded.length + 1;
      const opening =
        'Nella ' +
        unit(source) +
        (board[dest] === 'empty'
          ? ' rimangono ' + count(n) + ' caselle senza marcatura'
          : ' ci sono ' + count(n) + ' posizioni da valutare') +
        '. ';
      const alternatives = support.map((g) => {
        for (const i of g.cells) lit.add(i);
        const cells =
          source.kind === 'region'
            ? places(g.cells, size)
            : 'in ' +
              (source.kind === 'row'
                ? g.cells.length === 1
                  ? 'colonna '
                  : 'colonne '
                : g.cells.length === 1
                  ? 'riga '
                  : 'righe ') +
              join(
                g.cells.map((i) =>
                  String(source.kind === 'row' ? (i % size) + 1 : Math.floor(i / size) + 1),
                ),
              );
        return (
          (g.cells.length === 1 ? 'quella ' : 'quelle ') +
          cells +
          ' perché ' +
          (g.cells.length === 1 ? 'è ' : 'sono ') +
          because(g, layout)
        );
      });
      return result(
        opening +
          'L’impronta ' +
          colors[regions[d.paw]] +
          ' esclude ' +
          join(alternatives) +
          '. ' +
          place,
      );
    }
    case 'T3':
      return result(
        (h.premises.length
          ? 'Le uniche posizioni ancora possibili della '
          : 'Tutte le caselle della ') +
          unit(source) +
          ' sono nella ' +
          unit(target) +
          '. L’impronta di questa regione occuperà quindi la ' +
          unit(target) +
          '. ' +
          exclude,
      );
    case 'T4':
      return result(
        'Le uniche ' +
          count(candidates.length) +
          ' posizioni possibili della ' +
          unit(source) +
          ' appartengono alla ' +
          unit(target) +
          '. Questa regione dovrà quindi avere la sua impronta nella ' +
          unit(source) +
          '. ' +
          exclude,
      );
    case 'T5':
      return result(
        'Per la ' +
          unit(source) +
          ' restano ' +
          count(candidates.length) +
          ' posizioni possibili. Da ciascuna l’impronta toccherebbe ' +
          (actions.length === 1
            ? 'la casella con la X vuota. Escludila.'
            : (actions.length === 2 ? 'entrambe' : 'tutte e ' + count(actions.length)) +
              ' le caselle con la X vuota. Escludile.'),
      );
    case 'T6':
      return result(reserve(h.units, h.sourceUnitCount, false) + ' ' + exclude);
    case 'T7': {
      const proof = h.contradiction!;
      const hypothesis = relevant(proof);
      for (const i of hypothesis.conflictCells) lit.add(i);
      for (const { step, effects } of hypothesis.consequences) {
        for (const i of step.premises) lit.add(i);
        for (const i of effects) lit.add(i);
      }
      const parts = proofParts(proof, hypothesis, layout);
      const text = parts.map((part) => (typeof part === 'string' ? part : part.strong)).join('');
      return { ...result(text), proofParts: parts, hypothesis };
    }
  }
}

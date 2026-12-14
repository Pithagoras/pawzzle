import { execFileSync } from 'node:child_process';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { readFileSync } from 'node:fs';
import { performance } from 'node:perf_hooks';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { isDeepStrictEqual } from 'node:util';

// Local audit with the actual F6.8a selector and rules from Git. No duplicate selector.
const base = 'c73a0ce';
const root = new URL('../', import.meta.url);
const hooks = registerHooks({
  resolve(id, context, next) {
    if (
      context.parentURL?.startsWith(root.href) &&
      id.startsWith('.') &&
      context.parentURL.includes('.ts')
    ) {
      return {
        shortCircuit: true,
        url: new URL(id + '.ts' + new URL(context.parentURL).search, context.parentURL).href,
      };
    }
    return next(id, context);
  },
  load(url, context, next) {
    if (!url.startsWith(root.href) || !url.includes('.ts')) return next(url, context);
    const source = url.endsWith('?old')
      ? execFileSync('git', ['show', base + ':' + url.slice(root.href.length, -4)], {
          encoding: 'utf8',
        })
      : readFileSync(new URL(url), 'utf8');
    return { shortCircuit: true, format: 'module', source: stripTypeScriptTypes(source) };
  },
});
const { findLogicalHint: old } = await import('../src/application/logical-hint.ts?old');
const { analyzeLogicalHint: current } = await import('../src/application/logical-hint.ts');
const { hintStates } = await import('../tests/fixtures/hint-states.ts');
const { createDeductionState, analyzeDeduction, nextDeduction, TECHNIQUES } =
  await import('../src/domain/puzzle-deduction.ts');
const { analyzeDeduction: reference } = await import('../src/domain/puzzle-deduction.ts?old');
const { findDirectDeduction } = await import('../src/domain/deduction-rules.ts');
hooks.deregister();

// Recheck the selected rule from just the displayed facts. An unmarked
// exclusion is allowed only if the cited visible paw directly implies it.
function certified(layout, confirmed, exclusions, support, step) {
  const state = createDeductionState(layout, { confirmed, certifiedExclusions: exclusions });
  if (step.technique === 'T7') return isDeepStrictEqual(nextDeduction(state).deduction, step);
  if (support) {
    let supported = false;
    findDirectDeduction(
      state,
      new Set(['T1']),
      () => true,
      (d) => {
        if (d.premises[0] === support.paw && support.excluded.every((i) => d.excluded.includes(i)))
          supported = true;
      },
    );
    if (!supported || step.technique !== 'T2') return false;
  }
  const probe = support
    ? createDeductionState(layout, {
        confirmed,
        certifiedExclusions: [...exclusions, ...support.excluded],
      })
    : state;
  let valid = false;
  findDirectDeduction(
    probe,
    new Set([step.technique]),
    () => true,
    (d) => {
      if (
        isDeepStrictEqual(d.units, step.units) &&
        isDeepStrictEqual(d.premises, step.premises) &&
        isDeepStrictEqual(d.premiseExclusions, step.premiseExclusions) &&
        isDeepStrictEqual(d.confirmed, step.confirmed) &&
        step.excluded.every((i) => d.excluded.includes(i))
      )
        valid = true;
    },
  );
  return valid;
}

function stats(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return {
    mean: values.reduce((a, b) => a + b) / values.length,
    median: sorted[Math.ceil(values.length * 0.5) - 1],
    p95: sorted[Math.ceil(values.length * 0.95) - 1],
    max: sorted.at(-1),
  };
}
function audit(states) {
  const counts = () => ({
    byTechnique: {},
    bySize: {},
    alreadyApplied: 0,
    partial: 0,
    repeatedActions: 0,
    precedence: 0,
    unsupported: 0,
    wrong: 0,
    unavailable: [],
    unstable: 0,
    work: [],
    ms: [],
  });
  const before = counts(),
    after = counts(),
    immediate = [],
    lost = [],
    t7 = [],
    changes = {};
  const ranks = { T2: 0, T1: 1, T3: 2, T4: 2, T5: 3, T6: 4, T7: 5 };
  let changed = 0,
    withSupport = 0;
  for (const { id, layout, board, solution } of states) {
    if (id.endsWith('-0')) assert.deepEqual(analyzeDeduction(layout), reference(layout), id);
    let work = 0;
    const earlier = old(layout, board, {
      isCancelled: () => {
        work++;
        return false;
      },
    });
    const latest = current(layout, board);
    before.work.push(work);
    after.work.push(latest.work);
    const confirmed = board.flatMap((v, i) => (v === 'paw' ? [i] : []));
    const initial = createDeductionState(layout, { confirmed });
    const original = earlier?.step.technique,
      selected = latest.hint?.step.technique;
    if (original && !selected) lost.push(id);
    if (original !== selected) changed++;
    const transition = original + '->' + selected;
    changes[transition] = (changes[transition] ?? 0) + 1;
    if (
      original === 'T1' &&
      nextDeduction(initial, { techniques: ['T2'] }).status === 'DEDUCTION'
    ) {
      immediate.push(id);
      assert.equal(selected, 'T2', id);
    }
    for (const [row, hint, trace] of [
      [before, earlier, earlier?.reconstructed],
      [after, latest.hint, latest.reconstructed],
    ]) {
      if (!hint) {
        row.unavailable.push(id);
        continue;
      }
      const { step, suggestion } = hint;
      const t = step.technique;
      row.byTechnique[t] = (row.byTechnique[t] ?? 0) + 1;
      const sizes = (row.bySize[layout.size] ??= {});
      sizes[t] = (sizes[t] ?? 0) + 1;
      const useful =
        step.confirmed.length + step.excluded.filter((i) => board[i] === 'empty').length;
      const repeated = step.excluded.filter((i) => board[i] === 'cross').length;
      row.repeatedActions += repeated;
      if (!useful) row.alreadyApplied++;
      else if (repeated || suggestion?.represented.length) row.partial++;
      if (
        step.confirmed.some((i) => !solution.includes(i)) ||
        step.excluded.some((i) => solution.includes(i))
      )
        row.wrong++;
      const exclusions = trace.flatMap((d) => d.excluded);
      const support = suggestion?.directSupport;
      if (support) withSupport++;
      if (
        !certified(layout, confirmed, exclusions, support, step) ||
        exclusions.some((i) => board[i] !== 'cross' || solution.includes(i)) ||
        step.premiseExclusions.some(
          (i) => !exclusions.includes(i) && !support?.excluded.includes(i),
        )
      )
        row.unsupported++;
      const state = createDeductionState(layout, { confirmed, certifiedExclusions: exclusions });
      // Independent priority check on proved visible facts, plus T2 within one visible paw.
      let violation = false;
      const higher = new Set(TECHNIQUES.filter((rule) => ranks[rule] < ranks[t]));
      findDirectDeduction(
        state,
        higher,
        () => true,
        (d) => {
          if (d.confirmed.length || d.excluded.some((i) => board[i] === 'empty')) violation = true;
        },
      );
      if (t !== 'T2') {
        findDirectDeduction(
          state,
          new Set(['T1']),
          () => true,
          (d) => {
            const probe = createDeductionState(layout, {
              confirmed,
              certifiedExclusions: [...exclusions, ...d.excluded],
            });
            if (nextDeduction(probe, { techniques: ['T2'] }).status === 'DEDUCTION')
              violation = true;
          },
        );
      }
      if (violation) row.precedence++;
      if (t === 'T7') {
        assert.deepEqual(nextDeduction(state).deduction, step);
        if (row === after)
          t7.push({
            id,
            action: suggestion.action,
            steps: step.proof.trace.length,
            conflict: step.proof.conflict.kind,
            work: latest.work,
          });
      }
      const repeat = row === before ? old(layout, board) : current(layout, board).hint;
      if (JSON.stringify(hint) !== JSON.stringify(repeat)) row.unstable++;
    }
  }
  // Warm both implementations, alternate order, exclude oracle, logging and assertions.
  for (let round = -1; round < 6; round++) {
    for (const { layout, board } of states) {
      for (const row of round % 2 ? [after, before] : [before, after]) {
        const start = performance.now();
        if (row === before) old(layout, board);
        else current(layout, board);
        const elapsed = performance.now() - start;
        if (round >= 0) row.ms.push(elapsed);
      }
    }
  }
  for (const row of [before, after]) {
    row.work = stats(row.work);
    row.ms = stats(row.ms);
  }
  return {
    states: states.length,
    before,
    after,
    changed,
    changes,
    withSupport,
    immediate,
    lost,
    t7,
  };
}
const corpus = audit([...hintStates()]);
assert.equal(corpus.states, 633);
assert.equal(corpus.immediate.length, 13);
console.log(
  JSON.stringify(
    { base, node: process.version, corpus, legacySix: audit([...hintStates(true)]) },
    null,
    2,
  ),
);

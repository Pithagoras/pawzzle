import { expect, it } from 'vitest';
import { hintStates } from '../fixtures/hint-states';
import { findLogicalHint } from '../../src/application/logical-hint';
import { hintText, spotlight } from '../../src/presentation/spotlight';

it('una motivazione e una sola azione sui 688 stati certificati', () => {
  const corpus = [...hintStates(), ...hintStates(true)];
  expect(corpus).toHaveLength(688);
  const lengths: number[] = [];
  let partial = 0;
  for (const { layout, board } of corpus) {
    const { step, suggestion: h } = findLogicalHint(layout, board)!;
    const text = hintText(h, layout.size);
    expect(text).toMatch(/^[^.]+\. [^.]+\.$/);
    expect(text).not.toMatch(/T[1-7]|undefined|NaN|errat/);
    if (h.represented.length) partial++;
    if (h.action === 'exclude')
      for (const i of h.actions) {
        expect(board[i]).toBe('empty');
        expect(h.represented).not.toContain(i);
      }
    const lit = spotlight(h);
    expect(text).not.toMatch(/cerchio|tratteggiat|angoli|cornic/);
    if (h.action === 'place') expect(text).toMatch(/Metti (lì )?l’impronta/);
    if (h.action === 'exclude')
      expect(text).toMatch(
        h.actions.length === 1
          ? /Escludila|Escludi (l’altra|la|quella) casella/
          : /Escludile|Escludi le (altre )?caselle/,
      );
    for (const cell of [...h.actions, ...h.candidates]) expect(lit.has(cell)).toBe(true);
    for (const cell of h.represented) expect(lit.has(cell)).toBe(false);
    if (h.technique === 'T1' || h.technique === 'T7')
      for (const i of h.premises) expect(lit.has(i)).toBe(true);
    else for (const i of h.premises) expect(lit.has(i)).toBe(false);
    if (h.directSupport) expect(lit.has(h.directSupport.paw)).toBe(true);
    if (step.technique === 'T7') {
      const { assumption, trace, conflict } = step.proof;
      lengths.push(trace.length);
      expect(text.startsWith(assumption.value === 'excluded' ? 'Senza ' : 'Con ')).toBe(true);
      expect(text.includes('dopo altre deduzioni')).toBe(trace.length > 0);
      expect(conflict.kind).toBe('empty-unit');
      expect(text).toContain('senza candidati');
      if ('unit' in conflict && conflict.unit.kind !== 'region')
        expect(text).toContain(
          (conflict.unit.kind === 'column' ? 'colonna ' : 'riga ') + (conflict.unit.index + 1),
        );
    }
  }
  expect(partial).toBe(90);
  expect(lengths.sort((a, b) => a - b)).toEqual([2, 2, 4, 8, 15, 15, 16]);
});

import { expect, it } from 'vitest';
import { hintStates } from '../fixtures/hint-states';
import { findLogicalHint } from '../../src/application/logical-hint';
import { hintText } from '../../src/presentation/LogicalHintPanel';

it('una motivazione e una sola azione sui 688 stati certificati', () => {
  const corpus = [...hintStates(), ...hintStates(true)];
  expect(corpus).toHaveLength(688);
  const lengths: number[] = [];
  for (const { layout, board } of corpus) {
    const { step, suggestion: h } = findLogicalHint(layout, board)!;
    const text = hintText(h);
    expect(text).toMatch(/^[^.]+\. [^.]+\.$/);
    expect(text).not.toMatch(/T[1-7]|undefined|NaN|errat/);
    if (h.action === 'place') expect(text).toContain('nel cerchio');
    if (h.action === 'exclude')
      expect(text).toContain(
        h.actions.length === 1
          ? h.technique === 'T5'
            ? 'Escludila'
            : 'Escludi la cella'
          : h.technique === 'T5'
            ? 'Escludile'
            : 'Escludi le celle',
      );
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
  expect(lengths.sort((a, b) => a - b)).toEqual([2, 2, 4, 8, 15, 15, 16]);
});

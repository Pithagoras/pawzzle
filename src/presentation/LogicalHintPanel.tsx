import { useLayoutEffect, useRef } from 'react';
import type { HintSuggestion } from '../application/logical-hint';
import type { LogicalUnit } from '../domain/puzzle-deduction';

function unit({ kind, index }: LogicalUnit) {
  if (kind === 'region') return 'regione indicata';
  return (kind === 'row' ? 'riga ' : 'colonna ') + (index + 1);
}

const plurals = { region: 'regioni', row: 'righe', column: 'colonne' };

function reason(h: HintSuggestion) {
  const [source, target] = h.units;
  switch (h.technique) {
    case 'T1':
      return source
        ? 'C’è già un’impronta nella ' + unit(source)
        : (h.actions.length === 1 ? 'La cella tocca' : 'Le celle toccano') +
            ' l’impronta tratteggiata';
    case 'T2':
      return (
        'Nella ' +
        unit(source) +
        (h.directSupport ? ', grazie all’impronta tratteggiata,' : '') +
        ' resta un solo posto'
      );
    case 'T3':
      return 'Il gatto di questa regione deve stare nella ' + unit(target);
    case 'T4':
      return 'Il gatto della ' + unit(source) + ' deve stare nella regione indicata dagli angoli';
    case 'T5':
      return (
        (h.actions.length === 1 ? 'La cella incorniciata tocca' : 'Le celle incorniciate toccano') +
        ' tutte le posizioni possibili nella ' +
        unit(source)
      );
    case 'T6': {
      const n = h.sourceUnitCount;
      const count = n === 2 ? 'due' : 'tre';
      return (
        'I gatti delle ' +
        count +
        ' ' +
        plurals[source.kind] +
        ' indicate dagli angoli devono occupare ' +
        count +
        ' ' +
        plurals[h.units[n].kind]
      );
    }
    case 'T7': {
      const { assumption, conflict, indirect } = h.contradiction!;
      const start =
        (assumption.value === 'confirmed' ? 'Con' : 'Senza') +
        ' un’impronta qui, ' +
        (indirect ? 'dopo altre deduzioni ' : '');
      if (conflict.kind === 'adjacent-paws') return start + 'due impronte si toccherebbero';
      return (
        start +
        'la ' +
        unit(conflict.unit) +
        (conflict.kind === 'empty-unit' ? ' resterebbe senza candidati' : ' avrebbe due impronte')
      );
    }
  }
}

export function hintText(h: HintSuggestion) {
  if (h.technique === 'T5')
    return reason(h) + (h.actions.length === 1 ? '. Escludila.' : '. Escludile.');
  const action =
    h.action === 'place'
      ? 'Metti l’impronta nel cerchio.'
      : h.actions.length === 1
        ? 'Escludi la cella incorniciata.'
        : 'Escludi le celle incorniciate.';
  return reason(h) + '. ' + action;
}

interface Props {
  hint: HintSuggestion;
  size: number;
  onClose: () => void;
}

export function LogicalHintPanel({ hint, size, onClose }: Props) {
  const close = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => close.current?.focus({ preventScroll: true }), []);
  const positions = hint.actions.map(
    (i) => 'riga ' + (Math.floor(i / size) + 1) + ', colonna ' + ((i % size) + 1),
  );
  return (
    <div className="hint-slot">
      <section className="logical-hint" aria-labelledby="hint-title">
        <div>
          <h2 id="hint-title">Suggerimento logico</h2>
          <p id="hint-text">{hintText(hint)}</p>
          <span hidden id="hint-targets">
            {positions.join('; ')}
          </span>
        </div>
        <button
          type="button"
          ref={close}
          aria-describedby="hint-text hint-targets"
          onClick={onClose}
        >
          Ho capito
        </button>
      </section>
    </div>
  );
}

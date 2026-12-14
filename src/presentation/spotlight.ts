import type { HintSuggestion } from '../application/logical-hint';
import type { LogicalUnit } from '../domain/puzzle-deduction';

// Same indexes as --paw-region-* in visual-tokens.css.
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
const plurals = { row: 'righe', column: 'colonne', region: 'regioni' };
function label(u: LogicalUnit) {
  return u.kind === 'region' ? colors[u.index] : String(u.index + 1);
}
function unit(u: LogicalUnit) {
  return { row: 'riga', column: 'colonna', region: 'regione' }[u.kind] + ' ' + label(u);
}
function group(units: readonly LogicalUnit[]) {
  const names = units.map(label);
  return plurals[units[0].kind] + ' ' + names.slice(0, -1).join(', ') + ' e ' + names.at(-1);
}

export function spotlight(h: HintSuggestion) {
  // Previously proved exclusions are context. Only an explicit supporting paw
  // or the actual terminal conflict needs to be shown alongside the move.
  const lit = new Set(h.actions);
  if (h.technique === 'T1' || h.technique === 'T7') for (const i of h.premises) lit.add(i);
  for (const i of h.candidates) lit.add(i);
  if (h.directSupport) lit.add(h.directSupport.paw);
  return lit;
}
export function position(i: number, size: number) {
  return 'riga ' + (Math.floor(i / size) + 1) + ', colonna ' + ((i % size) + 1);
}
export function hintText(h: HintSuggestion, size: number) {
  const [source, target] = h.units;
  const single = h.actions.length === 1;
  const exclude = single ? 'Escludi la casella illuminata' : 'Escludi le caselle illuminate';
  const outside = () =>
    source.kind === 'region'
      ? ' fuori da quella regione.'
      : ' delle altre ' + plurals[source.kind] + '.';
  switch (h.technique) {
    case 'T1':
      return source
        ? 'C’è già un’impronta nella ' +
            unit(source) +
            '. ' +
            (single
              ? 'Escludi l’altra casella illuminata.'
              : 'Escludi le altre caselle illuminate.')
        : single
          ? 'L’altra casella illuminata tocca l’impronta. Escludila.'
          : 'Le altre caselle illuminate toccano l’impronta. Escludile.';
    case 'T2':
      return (
        (h.directSupport ? 'Con l’impronta illuminata, nella ' : 'Nella ') +
        unit(source) +
        ' resta un solo posto. ' +
        (h.directSupport
          ? 'Metti l’impronta in ' + position(h.actions[0], size) + '.'
          : 'Metti l’impronta nella casella illuminata.')
      );
    case 'T3':
    case 'T4':
      return (
        'Il gatto della ' +
        unit(source) +
        ' deve stare nella ' +
        unit(target) +
        '. ' +
        exclude +
        outside()
      );
    case 'T5':
      return (
        'Il gatto della ' +
        unit(source) +
        ' toccherebbe sempre ' +
        (single ? 'la casella illuminata' : 'le caselle illuminate') +
        outside() +
        (single ? ' Escludila.' : ' Escludile.')
      );
    case 'T6': {
      const n = h.sourceUnitCount;
      return (
        'I gatti delle ' +
        group(h.units.slice(0, n)) +
        ' occupano le ' +
        group(h.units.slice(n)) +
        '. ' +
        exclude +
        ' delle altre ' +
        plurals[source.kind] +
        '.'
      );
    }
    case 'T7': {
      const { assumption, conflict, indirect } = h.contradiction!;
      const start =
        (assumption.value === 'confirmed' ? 'Con' : 'Senza') +
        ' un’impronta in ' +
        position(assumption.cell, size) +
        ', ' +
        (indirect ? 'dopo altre deduzioni ' : '');
      const end =
        conflict.kind === 'adjacent-paws'
          ? 'due impronte si toccherebbero'
          : 'la ' +
            unit(conflict.unit) +
            (conflict.kind === 'empty-unit'
              ? ' resterebbe senza candidati'
              : ' avrebbe due impronte');
      return (
        start +
        end +
        (h.action === 'place'
          ? '. Metti l’impronta in quella casella.'
          : '. Escludi quella casella.')
      );
    }
  }
}

import type { LogicalHint } from '../application/logical-hint';
import type { DeductionStep, LogicalUnit } from '../domain/puzzle-deduction';

const names = {
  T1: 'Celle incompatibili',
  T2: 'Candidato unico',
  T3: 'Regione confinata',
  T4: 'Riga o colonna confinata',
  T5: 'Adiacenza inevitabile',
  T6: 'Gruppi vincolati',
  T7: 'Prova per contraddizione',
};

function unit({ kind, index }: LogicalUnit) {
  return `${{ row: 'riga', column: 'colonna', region: 'regione' }[kind]} ${index + 1}`;
}

function position(cell: number, size: number) {
  return `riga ${Math.floor(cell / size) + 1}, colonna ${(cell % size) + 1}`;
}

function explain(step: DeductionStep, size: number): string {
  const cells = (indices: readonly number[]) =>
    [...new Set(indices)].map((cell) => `(${position(cell, size)})`).join(', ');
  const units = step.units.map(unit).join(', ');
  let reason: string;
  switch (step.technique) {
    case 'T1':
      reason = `L’impronta in ${cells(step.premises)} occupa già ${units} ed esclude anche le celle adiacenti, comprese le diagonali.`;
      break;
    case 'T2':
      reason = `In ${units} resta un solo candidato: ${cells(step.premises)}.`;
      break;
    case 'T3':
    case 'T4':
      reason = `I candidati di ${unit(step.units[0])}, ${cells(step.premises)}, appartengono tutti a ${unit(step.units[1])}. L’impronta comune esclude le altre celle di questa seconda unità.`;
      break;
    case 'T5':
      reason = `Le celle da escludere sono adiacenti a ogni candidato di ${units}: ${cells(step.premises)}. Qualunque candidato ospiti l’impronta, quelle celle devono restare vuote.`;
      break;
    case 'T6': {
      const count = step.sourceUnitCount ?? 1;
      const source = step.units.slice(0, count).map(unit).join(', ');
      const target = step.units.slice(count).map(unit).join(', ');
      reason = `I candidati di ${source} (${cells(step.premises)}) sono tutti in ${target}. Le ${count} impronte occupano tutte queste unità, quindi nessuna delle loro altre celle può ospitarne una.`;
      break;
    }
    case 'T7': {
      const { assumption, conflict, trace } = step.proof;
      const outcome =
        conflict.kind === 'empty-unit'
          ? `${unit(conflict.unit)} rimane senza candidati`
          : conflict.kind === 'multiple-in-unit'
            ? `${unit(conflict.unit)} avrebbe due impronte`
            : 'due impronte risulterebbero adiacenti';
      reason = `Se ${position(assumption.cell, size)} ${assumption.value === 'confirmed' ? 'contenesse' : 'non contenesse'} un’impronta, ${outcome} (${cells(conflict.cells)}). Vale quindi l’ipotesi opposta.`;
      if (units) reason += ` Unità coinvolte: ${units}.`;
      if (trace.length)
        reason += ` Passi della prova. ${trace.map((entry) => explain(entry, size)).join(' ')}`;
      break;
    }
  }
  return [
    reason,
    step.premiseExclusions.length
      ? `Celle già escluse nelle premesse: ${cells(step.premiseExclusions)}.`
      : '',
    step.confirmed.length ? `Posiziona un’impronta in ${cells(step.confirmed)}.` : '',
    step.excluded.length ? `Escludi ${cells(step.excluded)}.` : '',
  ]
    .filter(Boolean)
    .join(' ');
}

export function LogicalHintPanel({
  hint,
  size,
  expanded,
  onExplain,
  onClose,
}: {
  hint: LogicalHint;
  size: number;
  expanded: boolean;
  onExplain: () => void;
  onClose: () => void;
}) {
  const { step, reconstructed } = hint;
  return (
    <section className="logical-hint" aria-label="Suggerimento logico">
      <strong>{names[step.technique]}</strong>
      {expanded ? (
        <div className="logical-explanation" tabIndex={0} aria-label="Spiegazione del suggerimento">
          <p>Contorno tratteggiato per le premesse. Contorno doppio per le conseguenze.</p>
          {reconstructed.length > 0 && (
            <details>
              <summary>Come si ricavano le esclusioni precedenti</summary>
              <ol>
                {reconstructed.map((previous, index) => (
                  <li key={index}>{explain(previous, size)}</li>
                ))}
              </ol>
            </details>
          )}
          <p>{explain(step, size)}</p>
          {hint.crossedConfirmations.length > 0 && (
            <p>
              La croce manuale in {position(hint.crossedConfirmations[0], size)} va sostituita con
              un’impronta usando la normale mossa di inserimento.
            </p>
          )}
        </div>
      ) : (
        <p>
          {step.units.length
            ? `Osserva ${step.units.slice(0, 3).map(unit).join(', ')}.`
            : 'Osserva le celle evidenziate.'}
        </p>
      )}
      <div className="logical-hint-actions">
        {!expanded && (
          <button type="button" onClick={onExplain}>
            Spiegazione completa
          </button>
        )}
        <button type="button" onClick={onClose}>
          Chiudi suggerimento
        </button>
      </div>
    </section>
  );
}

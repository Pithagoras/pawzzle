import { useRef, useState } from 'react';
import type { ReactNode } from 'react';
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

function cells(indices: readonly number[], size: number) {
  const distinct = [...new Set(indices)].sort((a, b) => a - b);
  if (distinct.length <= 4) return distinct.map((cell) => `(${position(cell, size)})`).join(', ');
  const columnsByRow = new Map<number, number[]>();
  for (const cell of distinct) {
    const row = Math.floor(cell / size) + 1;
    const columns = columnsByRow.get(row) ?? [];
    columns.push((cell % size) + 1);
    columnsByRow.set(row, columns);
  }
  return [...columnsByRow]
    .map(
      ([row, columns]) =>
        `riga ${row} (${columns.length === 1 ? 'colonna' : 'colonne'} ${columns.join(', ')})`,
    )
    .join(', ');
}

type DirectStep = Exclude<DeductionStep, { technique: 'T7' }>;

function reason(step: DirectStep, size: number) {
  const candidates = cells(step.premises, size);
  const units = step.units.map(unit).join(', ');
  switch (step.technique) {
    case 'T1':
      return `L’impronta in ${candidates} occupa già ${units} ed esclude anche le celle adiacenti, comprese le diagonali.`;
    case 'T2':
      return `In ${units} resta un solo candidato: ${candidates}.`;
    case 'T3':
    case 'T4':
      return `I candidati di ${unit(step.units[0])}, ${candidates}, appartengono tutti a ${unit(step.units[1])}. L’impronta comune esclude le altre celle di questa seconda unità.`;
    case 'T5':
      return `Le celle da escludere sono adiacenti a ogni candidato di ${units}: ${candidates}. Qualunque candidato ospiti l’impronta, quelle celle devono restare vuote.`;
    case 'T6': {
      const count = step.sourceUnitCount ?? 1;
      const source = step.units.slice(0, count).map(unit).join(', ');
      const target = step.units.slice(count).map(unit).join(', ');
      return `I candidati di ${source} (${candidates}) sono tutti in ${target}. Le ${count} impronte occupano tutte queste unità, quindi le altre celle sono escluse.`;
    }
  }
}

function consequences({ confirmed, excluded }: DeductionStep, size: number, hypothetical = false) {
  return [
    confirmed.length
      ? `${hypothetical ? 'Ne seguirebbe un’impronta' : 'Posiziona un’impronta'} in ${cells(confirmed, size)}.`
      : '',
    excluded.length
      ? `${hypothetical ? 'Resterebbero escluse le celle' : 'Escludi'} ${cells(excluded, size)}.`
      : '',
  ]
    .filter(Boolean)
    .join(' ');
}

interface HintPage {
  title: string;
  text: string;
  premises: readonly number[];
  effects: readonly number[];
}

function directPage(step: DirectStep, size: number, hypothetical = false): HintPage {
  const exclusions = step.premiseExclusions.length
    ? `Celle già escluse nelle premesse: ${cells(step.premiseExclusions, size)}.`
    : '';
  return {
    title: hypothetical
      ? `Conseguenza dell’ipotesi · ${names[step.technique]}`
      : names[step.technique],
    text: [reason(step, size), exclusions, consequences(step, size, hypothetical)]
      .filter(Boolean)
      .join(' '),
    premises: [...step.premises, ...step.premiseExclusions],
    effects: [...step.confirmed, ...step.excluded],
  };
}

function pagesFor(step: DeductionStep, size: number): HintPage[] {
  if (step.technique !== 'T7') return [directPage(step, size)];
  const { assumption, conflict, trace } = step.proof;
  const outcome =
    conflict.kind === 'empty-unit'
      ? `${unit(conflict.unit)} rimane senza candidati.`
      : conflict.kind === 'multiple-in-unit'
        ? `${unit(conflict.unit)} avrebbe due impronte.`
        : 'Le due impronte evidenziate sarebbero adiacenti.';
  return [
    {
      title: 'Ipotesi',
      text: `Supponi che ${position(assumption.cell, size)} ${assumption.value === 'confirmed' ? 'contenga' : 'non contenga'} un’impronta.`,
      premises: [assumption.cell],
      effects: [],
    },
    ...trace.map((deduction) => directPage(deduction, size, true)),
    { title: 'Contraddizione', text: outcome, premises: conflict.cells, effects: [] },
    {
      title: 'Deduzione conclusiva',
      text: `L’ipotesi in ${position(assumption.cell, size)} porta a una contraddizione. Vale quindi l’ipotesi opposta. ${consequences(step, size)}`,
      premises: [],
      effects: [...step.confirmed, ...step.excluded],
    },
  ];
}

export function LogicalHintPanel({
  hint,
  size,
  renderBoard,
  onClose,
}: {
  hint: LogicalHint;
  size: number;
  renderBoard: (page: Pick<HintPage, 'premises' | 'effects'>) => ReactNode;
  onClose: () => void;
}) {
  const [index, setIndex] = useState<number | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const { step, reconstructed } = hint;
  const pages =
    index === null
      ? []
      : [
          ...reconstructed.flatMap((previous) =>
            pagesFor(previous, size).map((page) => ({
              ...page,
              title: `Esclusione ricostruita · ${page.title}`,
            })),
          ),
          ...pagesFor(step, size),
        ];
  const page = index === null ? null : pages[index];

  function show(next: number) {
    setIndex(next);
    heading.current?.focus();
  }

  return (
    <section className="logical-hint" aria-labelledby="logical-hint-title">
      <h1 id="logical-hint-title" ref={heading} tabIndex={-1}>
        Suggerimento logico
      </h1>
      <p className="logical-technique">{names[step.technique]}</p>
      <div aria-live="polite">
        {page ? (
          <>
            {pages.length > 1 && <h2>{page.title}</h2>}
            <p>{page.text}</p>
            {index === pages.length - 1 &&
              hint.crossedConfirmations.map((cell) => (
                <p key={cell}>
                  La croce manuale in {position(cell, size)} va sostituita con un’impronta quando
                  torni alla partita.
                </p>
              ))}
          </>
        ) : (
          <p>
            {step.units.length
              ? `Osserva ${step.units.slice(0, 3).map(unit).join(', ')}.`
              : 'Osserva le celle evidenziate.'}
          </p>
        )}
      </div>
      {renderBoard(page ?? { premises: step.premises, effects: [] })}
      <ul className="logical-legend" aria-label="Legenda">
        <li className="logical-premise">Premesse</li>
        <li className="logical-effect">Conseguenze</li>
      </ul>
      <div className="logical-hint-actions">
        {index === null ? (
          <button type="button" onClick={() => show(0)}>
            Spiegazione completa
          </button>
        ) : (
          pages.length > 1 && (
            <nav aria-label="Passaggi della spiegazione">
              <button type="button" disabled={index === 0} onClick={() => show(index - 1)}>
                Indietro
              </button>
              <span aria-live="polite">
                Passaggio {index + 1} di {pages.length}
              </span>
              <button
                type="button"
                disabled={index === pages.length - 1}
                onClick={() => show(index + 1)}
              >
                Avanti
              </button>
            </nav>
          )
        )}
        <button type="button" onClick={onClose}>
          Ho capito, continua
        </button>
      </div>
    </section>
  );
}

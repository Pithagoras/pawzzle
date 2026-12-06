import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import bulb from '../assets/bulb.svg';

interface GameActionsProps {
  trial: boolean;
  canUndo: boolean;
  availableHints: number;
  canReveal: boolean;
  paidHint: boolean;
  onLogicalHint: () => void;
  onTrial: () => void;
  onCancel: () => void;
  onUndo: () => void;
  onConfirm: () => void;
  onHome: () => void;
  onReset: () => void;
  onReveal: () => void;
  updateButton: ReactNode;
}

export function GameActions({
  trial,
  canUndo,
  availableHints,
  canReveal,
  paidHint,
  onLogicalHint,
  onTrial,
  onCancel,
  onUndo,
  onConfirm,
  onHome,
  onReset,
  onReveal,
  updateButton,
}: GameActionsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  const [selected, setSelected] = useState<'reveal' | 'logical' | null>(null);

  function confirmHint() {
    const current = dialog.current;
    if (!current?.open || !selected) return;
    current.close();
    if (selected === 'reveal' && canReveal) onReveal();
    if (selected === 'logical' && (paidHint || availableHints > 0)) onLogicalHint();
  }

  return (
    <>
      <div className="game-actions">
        {trial ? (
          <>
            <button
              type="button"
              className="action-main action-trial"
              onClick={onUndo}
              disabled={!canUndo}
            >
              <span aria-hidden="true">↶</span> Undo
            </button>
            <button type="button" className="action-main action-trial" onClick={onConfirm}>
              <span aria-hidden="true">✓</span> Conferma
            </button>
          </>
        ) : (
          <>
            <button type="button" className="action-main action-trial" onClick={onTrial}>
              <span aria-hidden="true">◇</span> Prova
            </button>
            <button
              type="button"
              className="action-main action-hint"
              disabled={!paidHint && availableHints <= 0}
              onClick={() => {
                setSelected(null);
                dialog.current?.showModal();
              }}
            >
              <img src={bulb} alt="" /> Aiuto <span className="hint-balance">{availableHints}</span>
            </button>
          </>
        )}
        <button type="button" onClick={onHome}>
          <span aria-hidden="true">⌂</span> Home
        </button>
        {trial ? (
          <button type="button" onClick={onCancel}>
            <span aria-hidden="true">×</span> Annulla
          </button>
        ) : (
          <button type="button" onClick={onReset}>
            <span aria-hidden="true">↻</span> Ricomincia
          </button>
        )}
        {updateButton}
      </div>
      <dialog
        ref={dialog}
        className="hint-dialog"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <img src={bulb} alt="" />
        <h2 id={titleId}>
          {selected === 'reveal'
            ? 'Rivela impronta'
            : selected === 'logical'
              ? 'Suggerimento logico'
              : 'Scegli un aiuto'}
        </h2>
        <p id={descriptionId}>Aiuti disponibili: {availableHints}</p>
        {selected ? (
          <>
            <p>
              {selected === 'reveal'
                ? 'Rivela la posizione di un’impronta.'
                : 'Ottieni un indizio e la sua spiegazione.'}{' '}
              {selected === 'logical' && paidHint ? 'Già acquistato.' : 'Costo: 1 aiuto.'}
            </p>
            <button type="button" className="flow-primary" onClick={confirmHint}>
              {selected === 'logical' && paidHint ? 'Riapri suggerimento' : 'Utilizza aiuto'}
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={!canReveal} onClick={() => setSelected('reveal')}>
              Rivela impronta <small>1 aiuto</small>
            </button>
            <button
              type="button"
              disabled={!paidHint && availableHints <= 0}
              onClick={() => setSelected('logical')}
            >
              Suggerimento logico <small>{paidHint ? 'Già acquistato' : '1 aiuto'}</small>
            </button>
          </>
        )}
        <button type="button" className="flow-secondary" onClick={() => dialog.current?.close()}>
          Annulla
        </button>
      </dialog>
    </>
  );
}

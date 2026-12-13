import { canUseHint, HINT_CONSUMPTION_ENABLED } from '../application/hints';
import { useId, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Command } from './Command';
import hint from '../assets/commands/hint.svg';
import trialIcon from '../assets/commands/trial.svg';
import undo from '../assets/commands/undo.svg';
import confirm from '../assets/commands/confirm.svg';
import cancel from '../assets/commands/cancel.svg';
import restart from '../assets/commands/restart.svg';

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
  onReset,
  onReveal,
  updateButton,
}: GameActionsProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const restartDialog = useRef<HTMLDialogElement>(null);
  const restartTitleId = useId();
  const restartDescriptionId = useId();
  const titleId = useId();
  const descriptionId = useId();
  const [selected, setSelected] = useState<'reveal' | 'logical' | null>(null);

  function confirmHint() {
    const current = dialog.current;
    if (!current?.open || !selected) return;
    current.close();
    if (selected === 'reveal' && canReveal) onReveal();
    if (selected === 'logical' && (paidHint || canUseHint(availableHints))) onLogicalHint();
  }

  return (
    <>
      <div className="game-actions">
        {trial ? (
          <>
            <Command icon={undo} onClick={onUndo} disabled={!canUndo}>
              Undo
            </Command>
            <Command icon={confirm} onClick={onConfirm}>
              Conferma
            </Command>
          </>
        ) : (
          <>
            <Command
              icon={hint}
              disabled={!paidHint && !canUseHint(availableHints)}
              onClick={() => {
                setSelected(null);
                dialog.current?.showModal();
              }}
              aria-label={`Aiuto ${availableHints}`}
            >
              Aiuto · {availableHints}
            </Command>
            <Command icon={trialIcon} onClick={onTrial}>
              Prova
            </Command>
          </>
        )}
        {trial ? (
          <Command icon={cancel} onClick={onCancel}>
            Annulla
          </Command>
        ) : (
          <Command icon={restart} onClick={() => restartDialog.current?.showModal()}>
            Ricomincia
          </Command>
        )}
        {updateButton}
      </div>
      <dialog
        ref={restartDialog}
        className="hint-dialog"
        aria-labelledby={restartTitleId}
        aria-describedby={restartDescriptionId}
      >
        <img src={restart} alt="" />
        <h2 id={restartTitleId}>Ricominciare il puzzle?</h2>
        <p id={restartDescriptionId}>Le marcature verranno azzerate e le vite ripristinate.</p>
        <button
          type="button"
          className="flow-secondary"
          onClick={() => restartDialog.current?.close()}
        >
          Annulla
        </button>
        <button
          type="button"
          className="flow-primary"
          onClick={() => {
            if (!restartDialog.current?.open) return;
            restartDialog.current.close();
            onReset();
          }}
        >
          Ricomincia
        </button>
      </dialog>
      <dialog
        ref={dialog}
        className="hint-dialog"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
      >
        <img src={hint} alt="" />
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
              {HINT_CONSUMPTION_ENABLED &&
                (selected === 'logical' && paidHint ? 'Già acquistato.' : 'Costo: 1 aiuto.')}
            </p>
            <button type="button" className="flow-primary" onClick={confirmHint}>
              {selected === 'logical' && paidHint ? 'Riapri suggerimento' : 'Utilizza aiuto'}
            </button>
          </>
        ) : (
          <>
            <button type="button" disabled={!canReveal} onClick={() => setSelected('reveal')}>
              Rivela impronta {HINT_CONSUMPTION_ENABLED && <small>1 aiuto</small>}
            </button>
            <button
              type="button"
              disabled={!paidHint && !canUseHint(availableHints)}
              onClick={() => setSelected('logical')}
            >
              Suggerimento logico{' '}
              {HINT_CONSUMPTION_ENABLED && <small>{paidHint ? 'Già acquistato' : '1 aiuto'}</small>}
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

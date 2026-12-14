import { useLayoutEffect, useRef } from 'react';
import type { HintSuggestion } from '../application/logical-hint';
import { hintText, position } from './spotlight';
interface Props {
  hint: HintSuggestion;
  size: number;
  onClose: () => void;
}

export function LogicalHintPanel({ hint, size, onClose }: Props) {
  const close = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => close.current?.focus({ preventScroll: true }), []);
  const positions = hint.actions.map((i) => position(i, size));
  return (
    <div className="hint-slot">
      <section className="logical-hint" aria-labelledby="hint-title">
        <div>
          <h2 id="hint-title">Suggerimento logico</h2>
          <p id="hint-text">{hintText(hint, size)}</p>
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

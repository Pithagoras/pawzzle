import { memo } from 'react';
import type { CSSProperties } from 'react';
import { isPaw } from '../domain/board';
import type { CellState } from '../domain/board';

const medals = import.meta.glob<string>('../assets/hud/region-*.svg', {
  eager: true,
  import: 'default',
});

export function completedRegions(board: readonly CellState[], regions: readonly number[]) {
  let mask = 0;
  board.forEach((cell, index) => {
    if (isPaw(cell)) mask |= 1 << regions[index];
  });
  return mask;
}

// At most eleven regions. A cross leaves this mask unchanged.
export const RegionMedals = memo(function RegionMedals({
  size,
  mask,
  motionMask = 0,
}: {
  size: number;
  mask: number;
  motionMask?: number;
}) {
  let completed = 0;
  const images = Array.from({ length: size }, (_, region) => {
    const complete = Boolean(mask & (1 << region));
    if (complete) completed++;
    const id = String(region).padStart(2, '0');
    const state = complete ? 'complete' : 'pending';
    return (
      <img
        key={region}
        src={medals[`../assets/hud/region-${id}-${state}.svg`]}
        alt={`Regione ${region + 1} ${complete ? 'completata' : 'irrisolta'}`}
        data-region={region}
        data-state={state}
        data-motion={motionMask & (1 << region) ? 'medal' : undefined}
      />
    );
  });
  return (
    <div className="region-progress" role="region" aria-label="Stato delle regioni">
      <div className="region-medals" style={{ '--regions': size } as CSSProperties}>
        {images}
      </div>
      <span>
        {completed} / {size} regioni completate
      </span>
    </div>
  );
});

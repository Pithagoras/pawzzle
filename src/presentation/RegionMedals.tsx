import type { CSSProperties } from 'react';
import { isPaw } from '../domain/board';
import type { CellState } from '../domain/board';
import type { PuzzleDefinition } from '../domain/puzzle';

const medals = import.meta.glob<string>('../assets/hud/region-*.svg', {
  eager: true,
  import: 'default',
});

export function RegionMedals({
  puzzle,
  certifiedBoard,
}: {
  puzzle: PuzzleDefinition;
  certifiedBoard: readonly CellState[];
}) {
  const completed = new Set<number>();
  certifiedBoard.forEach((cell, index) => {
    if (isPaw(cell)) completed.add(puzzle.regions[index]);
  });
  return (
    <div className="region-progress" role="region" aria-label="Stato delle regioni">
      <div className="region-medals" style={{ '--regions': puzzle.size } as CSSProperties}>
        {Array.from({ length: puzzle.size }, (_, region) => {
          const complete = completed.has(region);
          const id = String(region).padStart(2, '0');
          const state = complete ? 'complete' : 'pending';
          return (
            <img
              key={region}
              src={medals[`../assets/hud/region-${id}-${state}.svg`]}
              alt={`Regione ${region + 1} ${complete ? 'completata' : 'irrisolta'}`}
              data-region={region}
              data-state={state}
            />
          );
        })}
      </div>
      <span>
        {completed.size} / {puzzle.size} regioni completate
      </span>
    </div>
  );
}

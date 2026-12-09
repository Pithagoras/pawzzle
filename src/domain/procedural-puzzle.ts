import type { DifficultyTarget } from './puzzle-difficulty';
import type { PuzzleDefinition, PuzzleLayout } from './puzzle';

export const RESERVE_CAPACITY = 5;
export const RECENT_CAPACITY = 12;

export interface ProceduralPuzzle extends PuzzleDefinition {
  seed: number;
  generatorVersion: number;
  difficultyVersion: number;
  selectionVersion?: number;
  requested: DifficultyTarget;
  effective: DifficultyTarget;
  fingerprint: string;
}

export interface ProceduralSearch {
  level: number;
  round: number;
  blocked: boolean;
}

export interface ProceduralProgress {
  curveVersion: number;
  seed: number;
  completed: number;
  active: ProceduralPuzzle | null;
  reserve: ProceduralPuzzle[];
  recent: string[];
  search: ProceduralSearch | null;
}

export function proceduralId(level: number) {
  return `PROC_${level}`;
}

export function layoutFingerprint({ size, regions }: PuzzleLayout) {
  const keys: string[] = [];
  for (let swap = 0; swap < 2; swap++) {
    for (let flipRow = 0; flipRow < 2; flipRow++) {
      for (let flipColumn = 0; flipColumn < 2; flipColumn++) {
        const labels = new Map<number, number>();
        let key = '';
        for (let cell = 0; cell < regions.length; cell++) {
          let row = Math.floor(cell / size);
          let column = cell % size;
          if (swap) [row, column] = [column, row];
          if (flipRow) row = size - 1 - row;
          if (flipColumn) column = size - 1 - column;
          const label = regions[row * size + column];
          if (!labels.has(label)) labels.set(label, labels.size);
          key += labels.get(label);
        }
        keys.push(key);
      }
    }
  }
  return keys.sort()[0];
}

export function expectedReserveLevel(progress: ProceduralProgress, staticCount: number) {
  return Math.max(staticCount + progress.completed + 1, (progress.active?.level ?? 0) + 1);
}

export function nextGenerationLevel(progress: ProceduralProgress, staticCount: number) {
  return expectedReserveLevel(progress, staticCount) + progress.reserve.length;
}

export function reservedFingerprints(progress: ProceduralProgress) {
  return [
    ...progress.recent,
    ...progress.reserve.map((puzzle) => puzzle.fingerprint),
    ...(progress.active ? [progress.active.fingerprint] : []),
  ];
}

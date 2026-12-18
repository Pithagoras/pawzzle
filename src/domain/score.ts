export interface Score {
  total: number;
  multiplier: number;
}

export const initialScore: Readonly<Score> = { total: 0, multiplier: 1 };
export const maxMultiplier = 5;

// A result is independent of the lifetime balance and of any calendar or level.
export function scoreResult(status: 'won' | 'lost', lives: number, multiplier: number) {
  return {
    points: status === 'won' ? lives * multiplier : 0,
    nextMultiplier: status === 'won' ? Math.min(multiplier + 1, maxMultiplier) : 1,
  };
}

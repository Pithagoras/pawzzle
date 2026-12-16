import { describe, expect, it } from 'vitest';
import { firstPuzzle } from '../../src/data/first-puzzle';
import { newGame, playTap } from '../../src/application/game';
import {
  changeTrialBoard,
  confirmTrial,
  startTrial,
  tapTrial,
  undoTrial,
} from '../../src/application/trial';

describe('modalità Prova', () => {
  it('isola la copia e ammette impronte ipotetiche anche errate', () => {
    const game = playTap(firstPuzzle, newGame(6), 0, 'double');
    let trial = startTrial(game)!;
    expect(trial.workingBoard).not.toBe(game.board);
    trial = tapTrial(trial, 0, 'single');
    trial = tapTrial(trial, 1, 'double');
    expect(trial.workingBoard.slice(0, 2)).toEqual(['empty', 'paw']);
    expect(game.board.slice(0, 2)).toEqual(['paw', 'empty']);
    expect(game).toMatchObject({ lives: 3, errors: 0, status: 'playing' });
    expect(startTrial({ ...game, status: 'won' })).toBe(null);
    expect(startTrial({ ...game, status: 'lost' })).toBe(null);
  });

  it('unisce i due tap e omette il doppio con esito netto invariato', () => {
    const game = playTap(firstPuzzle, newGame(6), 0, 'double');
    const trial = startTrial(game)!;
    const crossed = tapTrial(trial, 1, 'single');
    const doubled = tapTrial(crossed, 1, 'double', true);
    expect(doubled.undoHistory).toHaveLength(1);
    expect(undoTrial(doubled)).toEqual(trial);
    const restored = tapTrial(tapTrial(trial, 0, 'single'), 0, 'double', true);
    expect(restored).toEqual(trial);
    expect(undoTrial(restored)).toBe(restored);
  });

  it('raggruppa modifiche incrementali di un drag, poi annulla più mosse', () => {
    const trial = startTrial(newGame(6))!;
    const tapped = tapTrial(trial, 0, 'single');
    const first = [...tapped.workingBoard];
    first[1] = 'cross';
    const begin = changeTrialBoard(tapped, first);
    const second = [...begin.workingBoard];
    second[2] = 'cross';
    const drag = changeTrialBoard(begin, second, true);
    expect(drag.undoHistory).toHaveLength(2);
    expect(changeTrialBoard(drag, [...drag.workingBoard])).toBe(drag);
    expect(undoTrial(drag)).toEqual(tapped);
    expect(undoTrial(undoTrial(drag))).toEqual(trial);
  });

  it('protegge croci di errore e impronte rivelate', () => {
    const game = playTap(firstPuzzle, newGame(6), 1, 'double');
    game.board[0] = 'revealed-paw';
    const trial = startTrial(game)!;
    for (const index of [0, 1]) {
      expect(tapTrial(trial, index, 'single')).toBe(trial);
      expect(tapTrial(trial, index, 'double')).toBe(trial);
    }
  });

  it('conferma tutte le ipotesi e non detrae più vite di quelle disponibili', () => {
    const game = playTap(firstPuzzle, newGame(6), 5, 'double');
    const trial = [0, 1, 2, 3].reduce(
      (state, index) => tapTrial(state, index, 'double'),
      startTrial(game)!,
    );
    const result = confirmTrial(firstPuzzle, game, trial);
    expect(result).toMatchObject({ lives: 0, errors: 4, status: 'lost' });
    expect(result.board.slice(0, 6)).toEqual([
      'paw',
      'error-cross',
      'error-cross',
      'error-cross',
      'empty',
      'error-cross',
    ]);
    expect(game).toMatchObject({ lives: 2, errors: 1, status: 'playing' });
  });

  it('vince solo dopo conferma e dà precedenza alla sconfitta', () => {
    const game = newGame(6);
    const trial = firstPuzzle.solution.reduce(
      (state, index) => tapTrial(state, index, 'double'),
      startTrial(game)!,
    );
    expect(game.status).toBe('playing');
    expect(trial.workingBoard).toContain('empty');
    const confirmed = confirmTrial(firstPuzzle, game, trial);
    expect(confirmed.board).not.toContain('empty');
    expect(trial.workingBoard).toContain('empty');
    expect(confirmed).toMatchObject({
      lives: 3,
      errors: 0,
      status: 'won',
    });
    const errors = [1, 2, 3].reduce((state, index) => tapTrial(state, index, 'double'), trial);
    expect(confirmTrial(firstPuzzle, game, errors).board).toContain('empty');
    expect(confirmTrial(firstPuzzle, game, errors)).toMatchObject({
      lives: 0,
      errors: 3,
      status: 'lost',
    });
    const oneError = confirmTrial(firstPuzzle, game, tapTrial(trial, 1, 'double'));
    expect(oneError).toMatchObject({ lives: 2, errors: 1, status: 'won' });
  });
});

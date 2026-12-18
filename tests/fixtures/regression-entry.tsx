import type { HintSuggestion } from '../../src/application/logical-hint';
import type { PuzzleDefinition } from '../../src/domain/puzzle';
import type { CellState } from '../../src/domain/board';
import { newGame } from '../../src/application/game';
import { backgrounds } from '../../src/data/backgrounds';
import { Game } from '../../src/presentation/Game';
import { Scene } from '../../src/presentation/Collection';
import { catalog } from '../../src/data/catalog';
import { RESERVE_CAPACITY } from '../../src/domain/procedural-puzzle';
import type { Root } from 'react-dom/client';
import { App } from '../../src/presentation/App';
import { Demo } from '../../src/presentation/Demo';
import { layouts } from './layouts';

export function renderRegression(root: Root) {
  const example = sessionStorage.getItem('hint-example');
  if (example) {
    const {
      puzzle,
      board,
      suggestion,
    }: { puzzle: PuzzleDefinition; board: CellState[]; suggestion: HintSuggestion } =
      JSON.parse(example);
    const errors = board.filter((cell) => cell === 'error-cross').length;
    const game = newGame(puzzle.size);
    const noop = () => undefined;
    root.render(
      <>
        <Scene item={backgrounds[0]} />
        <Game
          multiplier={1}
          puzzle={puzzle}
          initialGame={{ ...game, board, errors, lives: game.lives - errors }}
          initialOpeningWave={false}
          initialPaidLogicalHint={false}
          initialTrial={null}
          availableHints={10}
          onLogicalHint={() => ({ suggestion })}
          onFeedback={noop}
          onChange={noop}
          onHome={noop}
          onReset={noop}
          onHint={() => null}
          updateButton={null}
          message=""
        />
      </>,
    );
    return;
  }
  const size = Number(new URLSearchParams(location.search).get('fixture'));
  const fixture = layouts.find((entry) => entry.size === size);
  root.render(
    fixture ? (
      <App catalog={[fixture]} />
    ) : sessionStorage.getItem('pawzzle-test-legacy') ? (
      <App catalog={catalog} reserveCapacity={RESERVE_CAPACITY} enableProfileReset />
    ) : (
      <Demo />
    ),
  );
}

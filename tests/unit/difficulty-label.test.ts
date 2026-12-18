import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { test, expect } from 'vitest';
import { Home } from '../../src/presentation/Screens';
import { Game } from '../../src/presentation/Game';
import { newGame } from '../../src/application/game';
import { puzzle } from '../fixtures/production-difficulty';

test.each(['EASY', 'NORMAL', 'HARD', 'EXPERT', 'MASTER'] as const)(
  'mostra %s anche con target diverso',
  (difficulty) => {
    const assigned = puzzle(51);
    assigned.difficulty = difficulty;
    assigned.requested.category = difficulty === 'HARD' ? 'NORMAL' : 'HARD';
    const noop = () => null;
    const home = renderToStaticMarkup(
      createElement(Home, {
        puzzle: assigned,
        onContinue: noop,
        onCollection: noop,
        onAchievements: noop,
        onSettings: noop,
        onProfile: noop,
        updateButton: null,
        message: '',
      }),
    );
    expect(home).toContain('data-difficulty="' + difficulty + '">' + difficulty + '</span>');
    const html = renderToStaticMarkup(
      createElement(Game, {
        multiplier: 1,
        puzzle: assigned,
        initialGame: newGame(assigned.size),
        initialOpeningWave: false,
        initialPaidLogicalHint: false,
        availableHints: 0,
        initialTrial: null,
        onHome: noop,
        onChange: noop,
        onReset: noop,
        onFeedback: noop,
        onHint: noop,
        onLogicalHint: noop,
        updateButton: null,
        message: '',
      }),
    );
    expect(html).toContain('data-difficulty="' + difficulty + '">' + difficulty + '</span>');
  },
);

test.each(['working', 'failed'] as const)('Home senza difficoltà durante %s', (preparing) => {
  const noop = () => null;
  const html = renderToStaticMarkup(
    createElement(Home, {
      puzzle: undefined,
      preparing,
      onContinue: noop,
      onRetry: noop,
      onCollection: noop,
      onAchievements: noop,
      onSettings: noop,
      onProfile: noop,
      updateButton: null,
      message: '',
    }),
  );
  expect(html).not.toContain('data-difficulty');
  expect(html).toContain(preparing === 'working' ? 'Preparazione del prossimo puzzle' : 'Riprova');
});

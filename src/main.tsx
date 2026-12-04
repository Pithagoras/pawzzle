import { createRoot } from 'react-dom/client';
import { App } from './presentation/App';
import { catalog } from './data/catalog';
import { RESERVE_CAPACITY } from './domain/procedural-puzzle';

const root = createRoot(document.getElementById('root')!);
if (import.meta.env.MODE === 'regression') {
  void import('../tests/fixtures/regression-entry').then(({ renderRegression }) =>
    renderRegression(root),
  );
} else {
  root.render(
    <App
      catalog={catalog}
      reserveCapacity={RESERVE_CAPACITY}
      enableProfileReset={import.meta.env.VITE_ENABLE_PROFILE_RESET !== 'false'}
    />,
  );
}

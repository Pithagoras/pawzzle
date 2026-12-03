import { createRoot } from 'react-dom/client';
import { App } from './presentation/App';
import { catalog } from './data/catalog';

const root = createRoot(document.getElementById('root')!);
if (import.meta.env.MODE === 'regression') {
  void import('../tests/fixtures/regression-entry').then(({ renderRegression }) =>
    renderRegression(root),
  );
} else {
  root.render(<App catalog={catalog} />);
}

import type { Root } from 'react-dom/client';
import { App } from '../../src/presentation/App';
import { Demo } from '../../src/presentation/Demo';
import { layouts } from './layouts';

export function renderRegression(root: Root) {
  const size = Number(new URLSearchParams(location.search).get('fixture'));
  const fixture = layouts.find((entry) => entry.size === size);
  root.render(fixture ? <App catalog={[fixture]} /> : <Demo />);
}

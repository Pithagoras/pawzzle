import { registerSW } from 'virtual:pwa-register';

export function registerUpdate(onNeedRefresh: () => void) {
  if (import.meta.env.PROD) return registerSW({ onNeedRefresh });
}

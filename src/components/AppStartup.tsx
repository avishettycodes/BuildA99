import { useLayoutEffect } from 'react';
import type { ReactNode } from 'react';

/** Reveal the app and retire the static fallback in the same render commit. */
export function AppStartup({ children }: { children: ReactNode }) {
  useLayoutEffect(() => {
    document.documentElement.dataset.appBoot = 'ready';
    document.querySelector('[data-initial-content]')?.remove();
    document.dispatchEvent(new Event('builda99:ready'));
  }, []);
  return children;
}

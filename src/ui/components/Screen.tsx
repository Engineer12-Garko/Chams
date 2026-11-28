import type { ReactNode } from 'react';

import { BackIcon } from './Icons';

type ScreenProps = {
  children: ReactNode;
  footer?: ReactNode;
  title?: string;
  className?: string;
  onBack?: () => void;
  tone?: 'plain' | 'light';
};

/**
 * Shared phone-width and desktop shell. The status time is part of the
 * Figma frames; it is hidden from assistive tech because it is not a live clock.
 */
export function Screen({
  children,
  footer,
  title,
  className,
  onBack,
  tone = 'plain',
}: ScreenProps) {
  return (
    <main
      id="main"
      className={className ? `column ${className}` : 'column'}
      data-testid="app-column"
      tabIndex={-1}
    >
      <div className={tone === 'light' ? 'status light' : 'status'} aria-hidden="true">
        9:41
      </div>
      {title ? (
        <header className="topbar">
          {onBack ? (
            <button type="button" className="icon-button" onClick={onBack} aria-label="Back">
              <BackIcon />
            </button>
          ) : (
            <span />
          )}
          <h1>{title}</h1>
          <span />
        </header>
      ) : null}
      <div className="column-body">{children}</div>
      {footer ? <div className="column-footer">{footer}</div> : null}
    </main>
  );
}

export function LoadingScreen() {
  return (
    <Screen>
      <h1 className="sr">Opening Charms</h1>
      <p className="lede">Opening Charms…</p>
    </Screen>
  );
}

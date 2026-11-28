import { HashRouter } from 'react-router-dom';

import { SessionProvider, useSession } from '../hooks/useSession';
import { ErrorBoundary } from './ErrorBoundary';
import { AppRoutes } from './router';

export function App() {
  return (
    <ErrorBoundary>
      <SessionProvider>
        <HashRouter>
          <a className="skip" href="#main">
            Skip to content
          </a>
          <StorageBanner />
          <AppRoutes />
        </HashRouter>
      </SessionProvider>
    </ErrorBoundary>
  );
}

function StorageBanner() {
  const { warning } = useSession();
  if (!warning) return null;
  return (
    <p className="banner" role="status">
      {warning}
    </p>
  );
}

import { Component, type ErrorInfo, type ReactNode } from 'react';

type Props = { children: ReactNode };
type State = { failed: boolean };

/** Last resort for a render error. The visitor can return to welcome without a blank page. */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { failed: false };

  static getDerivedStateFromError(): State {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error(error.message, info.componentStack);
  }

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main" className="column" data-testid="app-column">
        <div className="column-body">
          <div className="lede">
            <h2>Something went wrong</h2>
            <p>Charms hit a problem on this page. Your saved demo data is still on this browser.</p>
          </div>
          <p className="text-link">
            <a href="#/">Back to home</a>
          </p>
        </div>
      </main>
    );
  }
}

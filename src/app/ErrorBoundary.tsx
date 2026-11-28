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

  private recover = (): void => {
    this.setState({ failed: false });
    window.location.hash = '#/';
  };

  render(): ReactNode {
    if (!this.state.failed) return this.props.children;
    return (
      <main id="main" className="column" data-testid="app-column" tabIndex={-1}>
        <div className="column-body">
          <div className="lede">
            <h2>Something went wrong</h2>
            <p>Charms hit a problem on this page. Your saved demo data is still on this browser.</p>
          </div>
          <div className="column-footer flush">
            <button type="button" className="btn" onClick={this.recover}>
              Back to home
            </button>
          </div>
        </div>
      </main>
    );
  }
}

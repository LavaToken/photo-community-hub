import { Component, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback ?? (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', padding: '2rem', color: 'white', gap: '1rem',
          }}>
            <h2 style={{ color: '#ef4444' }}>Something went wrong</h2>
            <p style={{ color: 'rgba(255,255,255,0.6)', maxWidth: 400, textAlign: 'center' }}>
              {this.state.error?.message ?? 'An unexpected error occurred. Please refresh the page.'}
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              style={{
                padding: '0.5rem 1.5rem', background: '#f59e0b', border: 'none',
                borderRadius: 8, cursor: 'pointer', fontWeight: 600,
              }}
            >
              Try Again
            </button>
          </div>
        )
      );
    }
    return this.props.children;
  }
}

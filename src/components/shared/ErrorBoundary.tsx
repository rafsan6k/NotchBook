import React from 'react';
import { Link } from 'react-router-dom';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode; resetKey?: string },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode; resetKey?: string }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred in this workspace.',
    };
  }

  componentDidUpdate(prevProps: { resetKey?: string }) {
    if (prevProps.resetKey !== this.props.resetKey && this.state.hasError) {
      this.setState({ hasError: false, message: '' });
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        <div
          role="alert"
          className="rounded-lg border border-[var(--status-error-border)] bg-[var(--status-error-bg)] p-6 text-[var(--ink-primary)]"
        >
          <h2 className="text-lg font-semibold mb-2">Something went wrong in this tool</h2>
          <p className="text-sm text-[var(--ink-secondary)] mb-4">{this.state.message}</p>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => this.setState({ hasError: false, message: '' })}
              className="px-4 py-2 text-sm font-semibold rounded-md bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] hover:bg-[var(--accent-primary-hover)] transition-colors"
            >
              Try again
            </button>
            <Link
              to="/tools"
              className="px-4 py-2 text-sm font-medium rounded-md border border-[var(--border-hairline)] hover:bg-[var(--surface)] transition-colors"
            >
              Back to all tools
            </Link>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

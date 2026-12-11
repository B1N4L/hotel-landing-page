import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, ArrowLeft, RotateCcw } from 'lucide-react';

export interface ErrorBoundaryProps {
  children: ReactNode;
  scope?: 'route' | 'studio' | 'app';
  resetKey?: string | number;
  title?: string;
  description?: string;
  onReset?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Architectural Error Boundary protecting routes and interactive Floor Plan Studio
 * canvases from uncaught render/lifecycle exceptions without taking down global
 * navigation or the Inquiry Drawer.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error(`[ErrorBoundary:${this.props.scope ?? 'route'}]`, error, errorInfo);
    const preloader = document.getElementById('initial-preloader');
    if (preloader) {
      preloader.remove();
    }
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (
      this.state.hasError &&
      this.props.resetKey !== undefined &&
      prevProps.resetKey !== this.props.resetKey
    ) {
      this.setState({ hasError: false, error: null });
    }
  }

  private handleReset = () => {
    this.props.onReset?.();
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const scope = this.props.scope ?? 'route';
    const message = this.state.error?.message?.trim();

    if (scope === 'studio') {
      return (
        <div
          role="alert"
          className="flex min-h-[440px] flex-col items-center justify-center rounded-3xl border border-espresso/15 bg-linen/75 p-8 text-center sm:p-12"
        >
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-brass/35 bg-alabaster text-brass">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <p className="mt-5 text-[11px] font-medium uppercase tracking-[0.24em] text-brass">
            Blueprint Interrupted
          </p>
          <h3 className="mt-2 font-serif text-3xl text-espresso">
            {this.props.title ?? 'Floor plan canvas paused unexpectedly.'}
          </h3>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-stone">
            {this.props.description ??
              'Your guest count, pavilion selection, and inquiry details remain saved. Reset the blueprint view to resume positioning tables and zones.'}
          </p>
          {message && (
            <p className="mt-4 max-w-md rounded-xl border border-espresso/10 bg-alabaster/80 px-3.5 py-2 font-mono text-[11px] text-stone">
              {message}
            </p>
          )}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 rounded-full bg-espresso px-5 py-2.5 text-xs font-medium uppercase tracking-[0.16em] text-alabaster transition-opacity hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Blueprint View
            </button>
          </div>
        </div>
      );
    }

    const isAppScope = scope === 'app';

    return (
      <section
        role="alert"
        className="flex min-h-[70vh] flex-col items-center justify-center bg-alabaster px-6 pb-24 pt-36 text-center"
      >
        <div className="mx-auto max-w-2xl">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-brass/35 bg-linen text-brass">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <p className="mt-6 text-[11px] font-medium uppercase tracking-[0.26em] text-brass">
            Serendib Grand Pavilion · Recovery
          </p>
          <h1 className="mt-3 font-serif text-4xl text-espresso sm:text-5xl">
            {this.props.title ?? 'This section paused unexpectedly.'}
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-base leading-relaxed text-stone">
            {this.props.description ??
              'A temporary rendering issue interrupted this view. You can retry loading the section or return cleanly to the estate overview.'}
          </p>
          {message && (
            <p className="mx-auto mt-5 max-w-lg rounded-xl border border-espresso/10 bg-linen/70 px-4 py-2 font-mono text-[11px] text-stone">
              {message}
            </p>
          )}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={this.handleReset}
              className="inline-flex items-center gap-2 rounded-full bg-espresso px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-alabaster transition-opacity hover:opacity-90"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Try Again
            </button>

            {isAppScope ? (
              <a
                href="/"
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-alabaster px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-espresso transition-colors hover:border-brass hover:text-brass"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Reload Estate Home
              </a>
            ) : (
              <Link
                to="/"
                onClick={this.handleReset}
                className="inline-flex items-center gap-2 rounded-full border border-espresso/20 bg-alabaster px-6 py-3 text-xs font-medium uppercase tracking-[0.16em] text-espresso transition-colors hover:border-brass hover:text-brass"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Return to Estate Home
              </Link>
            )}
          </div>
        </div>
      </section>
    );
  }
}

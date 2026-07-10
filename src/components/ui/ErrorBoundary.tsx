import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unknown error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Abyssal Descent error:', error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center gap-4 bg-abyss-950 px-6 text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-cyan-glow/50">System Fault</p>
          <h1 className="font-display text-2xl text-cyan-soft">Expedition Interrupted</h1>
          <p className="max-w-md text-sm text-slate-400">{this.state.message}</p>
          <button
            type="button"
            className="rounded border border-cyan-glow/30 bg-abyss-800 px-4 py-2 font-mono text-xs uppercase tracking-wider text-cyan-glow hover:bg-abyss-700"
            onClick={() => window.location.reload()}
          >
            Restart Systems
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

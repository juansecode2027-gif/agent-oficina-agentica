import React, { Component, ErrorInfo, ReactNode } from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[400px] flex items-center justify-center p-6">
          <div className="max-w-lg w-full p-6 rounded-2xl border border-rose-500/30 bg-rose-950/20 text-rose-200 space-y-4">
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-rose-400" />
              <h2 className="text-base font-bold text-white">Error al renderizar la sección</h2>
            </div>
            <p className="text-xs text-rose-300 font-mono bg-black/40 p-3 rounded-lg overflow-x-auto">
              {this.state.error?.message || 'Error desconocido en el árbol de componentes'}
            </p>
            <button
              onClick={() => {
                this.setState({ hasError: false, error: null });
                window.location.reload();
              }}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Recargar vista</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}


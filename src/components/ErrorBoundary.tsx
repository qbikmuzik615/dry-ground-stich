import React from 'react';
import { RefreshCw, ShieldAlert } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
  friendlyMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = {
      hasError: false,
      friendlyMessage: 'Something unexpected interrupted your session.',
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let friendlyMessage = 'Something unexpected interrupted your session.';
    try {
      const parsed = JSON.parse(error.message);
      if (parsed && typeof parsed.operationType === 'string') {
        friendlyMessage =
          'Your account does not currently have permission for that protected record, or your session needs to sign in again.';
      }
    } catch {
      // Keep default friendly message
    }
    return { hasError: true, friendlyMessage };
  }

  componentDidCatch(error: Error) {
    console.error('Dry Ground UI ErrorBoundary caught:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh w-full bg-[#EFECE6] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white rounded-3xl border border-stone-200 shadow-lg p-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">Let&apos;s get you back on track</h2>
            <p className="text-xs text-stone-600 leading-relaxed">{this.state.friendlyMessage}</p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, friendlyMessage: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#102E24] hover:bg-[#1A4335] text-white text-xs font-bold transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Reload Dry Ground
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

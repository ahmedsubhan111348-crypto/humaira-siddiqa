import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred.',
    };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F6F2] text-[#171717] flex items-center justify-center px-6 py-16">
          <div className="max-w-lg w-full border border-[#D6CEC2] bg-white p-8 rounded-lg">
            <p className="text-xs font-mono uppercase tracking-wider text-[#292929]/70 mb-2">
              System Notice
            </p>
            <h1 className="font-display text-2xl font-bold text-[#171717] mb-3">
              Something interrupted this view
            </h1>
            <p className="text-sm text-[#292929] leading-relaxed mb-6">
              A data or rendering operation could not be completed. Please reload or return to the homepage.
            </p>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  this.setState({ hasError: false, message: '' });
                  window.location.href = '/';
                }}
                className="px-5 py-2.5 bg-[#171717] text-[#F8F6F2] text-sm font-medium rounded-md hover:bg-[#292929] transition-colors cursor-pointer"
              >
                Return Home
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

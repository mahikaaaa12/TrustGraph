import React from 'react';
import { AlertTriangle, RefreshCw, LayoutDashboard } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ errorInfo });
    console.error('[React ErrorBoundary caught error]:', error, errorInfo);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-8 max-w-2xl mx-auto my-12 tg-surface-card space-y-6 text-[#17151D]">
          <div className="flex items-center space-x-3 text-[#C53F52]">
            <div className="p-3 bg-[#FCEEEF] border border-[#F2BDC4] rounded-xl">
              <AlertTriangle className="w-6 h-6 stroke-[1.75]" />
            </div>
            <div>
              <h2 className="font-display text-lg font-semibold text-[#17151D]">Analysis Display Error</h2>
              <p className="text-xs text-[#77727E]">
                We received the analysis response, but encountered a UI rendering error displaying the results.
              </p>
            </div>
          </div>

          {this.state.error && (
            <div className="p-4 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
              <span className="text-[10px] font-mono text-[#77727E] uppercase tracking-wider">Telemetry Error Details:</span>
              <p className="text-xs font-mono text-[#C53F52] font-semibold">{this.state.error.toString()}</p>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              onClick={this.handleReset}
              className="px-4 py-2.5 tg-btn-gradient text-xs font-semibold rounded-xl flex items-center space-x-2"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Try Again</span>
            </button>
            <a
              href="/dashboard"
              className="px-4 py-2.5 bg-white hover:bg-[#F0EAF4] text-[#17151D] border border-[#DED9E3] text-xs font-semibold rounded-xl transition-colors flex items-center space-x-2"
            >
              <LayoutDashboard className="w-4 h-4 text-[#77727E]" />
              <span>Back to Dashboard</span>
            </a>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

import React from 'react';
import { Loader2, AlertTriangle, Inbox } from 'lucide-react';

export function LoadingState({ message = 'Loading telemetry...', subMessage, className = '' }) {
  return (
    <div className={`tg-surface-card p-12 text-center space-y-3 ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-[#F0EAF4] border border-[#DED9E3] flex items-center justify-center mx-auto">
        <Loader2 className="w-5 h-5 text-[#C77C9B] animate-spin" />
      </div>
      <p className="text-xs font-mono font-medium text-[#17151D]">{message}</p>
      {subMessage && <p className="text-xs text-[#77727E] max-w-sm mx-auto">{subMessage}</p>}
    </div>
  );
}

export function EmptyState({
  icon: Icon = Inbox,
  title = 'No records available',
  description,
  action,
  className = '',
}) {
  return (
    <div className={`tg-surface-card p-12 text-center space-y-3 ${className}`}>
      <div className="w-12 h-12 rounded-2xl bg-[#F0EAF4] border border-[#DED9E3] text-[#77727E] flex items-center justify-center mx-auto">
        <Icon className="w-5 h-5 stroke-[1.75]" />
      </div>
      <div className="space-y-1">
        <p className="font-display text-sm font-semibold text-[#17151D]">{title}</p>
        {description && <p className="text-xs text-[#77727E] max-w-md mx-auto leading-relaxed">{description}</p>}
      </div>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = 'Operation Failed',
  message,
  onRetry,
  onDismiss,
  className = '',
}) {
  return (
    <div
      className={`p-5 rounded-2xl bg-[#FCEEEF] border border-[#F2BDC4] space-y-3 text-xs ${className}`}
    >
      <div className="flex items-start gap-3">
        <div className="p-2 rounded-xl bg-white/80 border border-[#F2BDC4] text-[#C53F52] shrink-0">
          <AlertTriangle className="w-4 h-4 stroke-[1.75]" />
        </div>
        <div className="space-y-1 min-w-0">
          <h3 className="font-display text-sm font-semibold text-[#17151D]">{title}</h3>
          <p className="text-[#C53F52] leading-relaxed break-words">{message}</p>
        </div>
      </div>

      {(onRetry || onDismiss) && (
        <div className="flex flex-wrap items-center gap-2 pt-1">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="px-3.5 py-1.5 rounded-xl bg-[#17151D] hover:bg-[#2A2635] text-white font-semibold text-xs transition-colors"
            >
              Retry
            </button>
          )}
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] font-semibold text-xs transition-colors"
            >
              Dismiss
            </button>
          )}
        </div>
      )}
    </div>
  );
}

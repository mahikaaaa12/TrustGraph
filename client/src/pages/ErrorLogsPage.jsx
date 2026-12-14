import React, { useState } from 'react';
import { useErrorLogs } from '../context/ErrorLogContext';
import { Trash2, AlertTriangle } from 'lucide-react';
import { PageHeader, GlassCard, OutlineButton, EmptyState, StatusBadge } from '../components/ui';

export default function ErrorLogsPage() {
  const { errorLogs, clearErrorLogs } = useErrorLogs();
  const [filterType, setFilterType] = useState('ALL');

  const filteredLogs = errorLogs.filter((log) => {
    if (filterType === 'ALL') return true;
    if (filterType === 'NETWORK') return log.status === 'NETWORK_ERROR';
    if (filterType === 'API') return typeof log.status === 'number' && log.status >= 500;
    if (filterType === 'VALIDATION') return log.status === 400 || log.status === 422;
    return true;
  });

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Interceptor Diagnostics"
        icon={AlertTriangle}
        title="Error Telemetry & Log Console"
        description="Real-time interceptor capture for Network Errors, 4xx Validation Failures, and 5xx API Exceptions."
        actions={
          errorLogs.length > 0 && (
            <OutlineButton size="sm" onClick={clearErrorLogs}>
              <Trash2 className="w-4 h-4 text-[#C53F52]" />
              <span>Clear Log Console</span>
            </OutlineButton>
          )
        }
      />

      <div className="flex flex-wrap gap-2 text-xs font-semibold">
        {['ALL', 'NETWORK', 'API', 'VALIDATION'].map((type) => (
          <button
            type="button"
            key={type}
            onClick={() => setFilterType(type)}
            className={`px-4 py-2 rounded-xl border transition-colors cursor-pointer ${
              filterType === type
                ? 'bg-[#17151D] text-white border-[#17151D] shadow-xs'
                : 'bg-white text-[#5C5470] hover:text-[#17151D] border-[#DED9E3]'
            }`}
          >
            {type} ERRORS
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {filteredLogs.length > 0 ? (
          filteredLogs.map((log) => (
            <GlassCard key={log.id} className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DED9E3] pb-3">
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status="danger">{log.status}</StatusBadge>
                  <span className="font-mono text-xs text-[#17151D] font-bold">{log.method}</span>
                  <code className="text-xs text-[#77727E] font-mono break-all">{log.url}</code>
                </div>
                <span className="text-[11px] text-[#77727E] font-mono">{log.timestamp}</span>
              </div>

              <p className="text-xs text-[#C53F52] font-semibold">{log.message}</p>

              {log.data && (
                <pre className="p-3.5 bg-[#F8F5FB] rounded-xl text-[11px] font-mono text-[#17151D] border border-[#DED9E3] overflow-x-auto max-h-40">
                  {JSON.stringify(log.data, null, 2)}
                </pre>
              )}
            </GlassCard>
          ))
        ) : (
          <EmptyState
            icon={AlertTriangle}
            title="No error logs recorded"
            description="No client error logs match the current filter criteria."
          />
        )}
      </div>
    </div>
  );
}

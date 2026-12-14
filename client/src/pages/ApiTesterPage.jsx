import React, { useState } from 'react';
import api from '../services/api';
import AnalysisLoader from '../components/common/AnalysisLoader';
import { Play, Clock, Terminal } from 'lucide-react';
import { PageHeader, GlassCard, SectionHeader, GradientButton, StatusBadge } from '../components/ui';

const endpointsList = [
  {
    id: 'health',
    name: 'Health Check Telemetry',
    method: 'GET',
    url: '/health',
    headers: {},
    defaultBody: '',
  },
  {
    id: 'signup',
    name: 'User Signup',
    method: 'POST',
    url: '/auth/signup',
    headers: { 'Content-Type': 'application/json' },
    defaultBody: JSON.stringify({ name: 'Dev Tester', email: `test_${Date.now()}@trustgraph.ai`, password: 'Password123!', role: 'user' }, null, 2),
  },
  {
    id: 'login',
    name: 'User Login',
    method: 'POST',
    url: '/auth/login',
    headers: { 'Content-Type': 'application/json' },
    defaultBody: JSON.stringify({ email: 'sarah@cyberdyne.org', password: 'Password123!' }, null, 2),
  },
  {
    id: 'getMe',
    name: 'Get Session User (req.user)',
    method: 'GET',
    url: '/auth/me',
    headers: {},
    defaultBody: '',
  },
  {
    id: 'analyzeDoc',
    name: 'Analyze Document',
    method: 'POST',
    url: '/documents/analyze',
    headers: { 'Content-Type': 'application/json' },
    defaultBody: JSON.stringify({ fileId: '66b0ef21c8e2a149f8a31e12' }, null, 2),
  },
  {
    id: 'analyzeImg',
    name: 'Analyze Image Forensics',
    method: 'POST',
    url: '/images/analyze',
    headers: { 'Content-Type': 'application/json' },
    defaultBody: JSON.stringify({ fileId: '66b0f124c8e2a149f8a31e55' }, null, 2),
  },
  {
    id: 'analyzeWeb',
    name: 'Analyze Website Security',
    method: 'POST',
    url: '/websites/analyze',
    headers: { 'Content-Type': 'application/json' },
    defaultBody: JSON.stringify({ url: 'https://google.com' }, null, 2),
  },
];

export default function ApiTesterPage() {
  const [selectedEndpoint, setSelectedEndpoint] = useState(endpointsList[0]);
  const [requestBody, setRequestBody] = useState(selectedEndpoint.defaultBody);
  const [loading, setLoading] = useState(false);
  const [responseResult, setResponseResult] = useState(null);

  const handleSelectEndpoint = (ep) => {
    setSelectedEndpoint(ep);
    setRequestBody(ep.defaultBody);
    setResponseResult(null);
  };

  const handleExecuteRequest = async () => {
    setLoading(true);
    setResponseResult(null);
    const startTime = performance.now();

    try {
      let res;
      if (selectedEndpoint.method === 'GET') {
        res = await api.get(selectedEndpoint.url);
      } else {
        const parsedBody = requestBody ? JSON.parse(requestBody) : {};
        res = await api.post(selectedEndpoint.url, parsedBody);
      }

      const duration = Math.round(performance.now() - startTime);

      setResponseResult({
        status: res.status,
        statusText: res.statusText || 'OK',
        durationMs: duration,
        headers: res.headers,
        data: res.data,
      });
    } catch (err) {
      const duration = Math.round(performance.now() - startTime);
      setResponseResult({
        status: err.status || 500,
        statusText: 'Error',
        durationMs: duration,
        error: err.message || 'Request failed',
        data: err.data || { error: err.message },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Developer Endpoint Runner"
        icon={Terminal}
        title="Interactive API Endpoint Tester"
        description="Manually trigger backend REST endpoints, inspect request headers, status codes, and latency payload responses."
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="space-y-4">
          <SectionHeader icon={Terminal} title="Registered Endpoints" />
          <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
            {endpointsList.map((ep) => (
              <button
                type="button"
                key={ep.id}
                onClick={() => handleSelectEndpoint(ep)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all text-xs flex items-center justify-between gap-2 cursor-pointer ${
                  selectedEndpoint.id === ep.id
                    ? 'bg-[#17151D] border-[#17151D] text-white font-semibold shadow-xs'
                    : 'bg-[#F8F5FB] border-[#DED9E3] text-[#5C5470] hover:text-[#17151D] hover:bg-white'
                }`}
              >
                <div className="space-y-1 min-w-0">
                  <span className="font-semibold block truncate">{ep.name}</span>
                  <p className={`font-mono text-[10px] truncate ${selectedEndpoint.id === ep.id ? 'text-[#E5A2BA]' : 'text-[#77727E]'}`}>
                    {ep.url}
                  </p>
                </div>
                <StatusBadge status={ep.method === 'GET' ? 'success' : 'accent'}>
                  {ep.method}
                </StatusBadge>
              </button>
            ))}
          </div>
        </GlassCard>

        <div className="md:col-span-2 space-y-6">
          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DED9E3] pb-4">
              <div className="flex items-center space-x-3">
                <StatusBadge status={selectedEndpoint.method === 'GET' ? 'success' : 'accent'}>
                  {selectedEndpoint.method}
                </StatusBadge>
                <code className="text-xs font-mono font-bold text-[#17151D]">{selectedEndpoint.url}</code>
              </div>
              <GradientButton onClick={handleExecuteRequest} disabled={loading} size="sm">
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>{loading ? 'Sending...' : 'Send Request'}</span>
              </GradientButton>
            </div>

            {selectedEndpoint.method !== 'GET' && (
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5C5470]">Request Body (JSON)</label>
                <textarea
                  rows={6}
                  value={requestBody}
                  onChange={(e) => setRequestBody(e.target.value)}
                  className="w-full tg-input p-3.5 text-xs font-mono"
                />
              </div>
            )}
          </GlassCard>

          {loading && (
            <AnalysisLoader
              message={`Executing ${selectedEndpoint.method} ${selectedEndpoint.url}...`}
              subMessage="Waiting for API response payload and latency telemetry..."
            />
          )}

          {!loading && responseResult && (
            <GlassCard className="space-y-4">
              <div className="flex items-center justify-between border-b border-[#DED9E3] pb-3">
                <StatusBadge status={responseResult.status < 400 ? 'success' : 'danger'}>
                  Status: {responseResult.status} {responseResult.statusText}
                </StatusBadge>
                <div className="flex items-center space-x-1.5 text-xs text-[#77727E] font-mono">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{responseResult.durationMs} ms</span>
                </div>
              </div>

              <pre className="p-4 bg-[#F8F5FB] rounded-xl text-xs font-mono text-[#17151D] border border-[#DED9E3] overflow-x-auto max-h-96">
                {JSON.stringify(responseResult.data, null, 2)}
              </pre>
            </GlassCard>
          )}
        </div>
      </div>
    </div>
  );
}

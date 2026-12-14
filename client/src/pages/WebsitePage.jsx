import React, { useState } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  Globe,
  Search,
  Lock,
  Info,
  CheckCircle,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  StatCard,
  SectionHeader,
  GradientButton,
  RiskBadge,
  TrustScoreCard,
} from '../components/ui';

export default function WebsitePage() {
  const { showToast } = useErrorLogs();
  const [url, setUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showRawJson, setShowRawJson] = useState(false);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!url || !url.trim()) {
      showToast('Please enter a website URL (e.g. https://google.com).', 'error');
      return;
    }

    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await api.post('/websites/analyze', { url });
      const resultData = res.data?.data || res.data?.analysis || res.data;
      setAnalysisResult(resultData);
      showToast('Website security & SSL analysis completed!', 'success');
    } catch (err) {
      const errMsg = err?.message || err?.data?.message || 'Website analysis failed.';
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const ssl = analysisResult?.sslCertificate || {};
  const domainAss = analysisResult?.domainAssessment || {};
  const tlsAss = analysisResult?.tlsAssessment || {};
  const riskAssessment = analysisResult?.riskAssessment || {};
  const signalsList = Array.isArray(analysisResult?.signals) ? analysisResult.signals : [];

  const score = analysisResult?.overallTrustScore ?? analysisResult?.trustScore ?? 85;
  const riskLevel = (riskAssessment.riskLevel || analysisResult?.riskCategory || 'LOW').toUpperCase();

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Domain & TLS Inspector"
        icon={Globe}
        title="Website Integrity & Phishing Inspector"
        description="Inspect SSL/TLS socket certificates, WHOIS domain telemetry, DNS MX records, and multi-signal phishing threat heuristics."
      />

      <GlassCard className="space-y-6">
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#5C5470]">Target Website Domain URL</label>
            <div className="relative mt-1.5">
              <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full pl-11 pr-4 py-3.5 tg-input text-sm font-mono"
                required
              />
            </div>
          </div>

          <GradientButton type="submit" disabled={loading || !url.trim()} size="lg" className="w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 stroke-[1.75]" />}
            <span>{loading ? 'Inspecting SSL Socket & DNS Data...' : 'Run Website Security Scan'}</span>
          </GradientButton>
        </form>
      </GlassCard>

      {loading && (
        <AnalysisLoader
          message="Inspecting Website Security & TLS Socket..."
          subMessage="Evaluating SSL certificate validity, WHOIS domain telemetry, DNS records, and phishing threat signals..."
        />
      )}

      {!loading && analysisResult && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <TrustScoreCard
              className="lg:col-span-5"
              title="Website Trust Score"
              score={score}
              riskLevel={riskLevel}
              subtitle="Composite domain safety across TLS handshake, domain telemetry, and phishing checks."
            />
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="Domain Status"
                value={domainAss.status || 'HEALTHY'}
                subtitle="Reputation posture"
                tone="success"
              />
              <StatCard
                label="TLS Socket Score"
                value={`${tlsAss.score || 95} / 100`}
                subtitle="Certificate validity"
                icon={Lock}
                tone="pink"
              />
              <StatCard
                label="Risk Assessment"
                value={riskLevel}
                subtitle="Overall tier"
                tone={riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? 'danger' : riskLevel === 'MEDIUM' ? 'warning' : 'success'}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <GlassCard className="space-y-4">
              <SectionHeader icon={Lock} title="SSL / TLS Socket Certificate Details" />
              <div className="space-y-2.5 text-xs font-mono">
                <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex justify-between gap-3">
                  <span className="text-[#77727E]">Certificate Issuer</span>
                  <strong className="text-[#17151D] truncate">{ssl.issuer || 'N/A'}</strong>
                </div>
                <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex justify-between gap-3">
                  <span className="text-[#77727E]">Subject Common Name</span>
                  <strong className="text-[#17151D] truncate">{ssl.subject || 'N/A'}</strong>
                </div>
                <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex justify-between gap-3">
                  <span className="text-[#77727E]">Days Remaining</span>
                  <strong className="text-[#2E7D5B]">{ssl.daysRemaining ?? 'N/A'} Days</strong>
                </div>
              </div>
            </GlassCard>

            <GlassCard className="space-y-4">
              <SectionHeader icon={Globe} title="Phishing & Threat Signals" />
              <div className="space-y-2 text-xs">
                {signalsList.map((sig, idx) => (
                  <div key={idx} className="p-3.5 bg-[#FEF6E8] rounded-xl border border-[#F3D6A4] flex items-start space-x-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#B87514] shrink-0 mt-0.5" />
                    <span className="text-[#17151D]">{typeof sig === 'string' ? sig : sig.description}</span>
                  </div>
                ))}
                {signalsList.length === 0 && (
                  <p className="text-[#2E7D5B] p-3.5 bg-[#EBF7F1] border border-[#BBE5D0] rounded-xl font-semibold">
                    CLEAN: Zero phishing threat flags triggered.
                  </p>
                )}
              </div>
            </GlassCard>
          </div>

          <GlassCard className="space-y-6">
            <SectionHeader
              icon={ShieldAlert}
              title="Website Security Risk Assessment"
              subtitle="Independent security evaluation based on phishing multipliers & TLS socket health"
              action={<RiskBadge level={riskLevel} label={`${riskLevel} RISK`} />}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-2.5">
                <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                  Evaluation Reasons
                </h4>
                {riskAssessment.reasons?.map((reason, idx) => (
                  <div key={idx} className="p-3.5 bg-[#FEF6E8] rounded-xl border border-[#F3D6A4] flex items-start space-x-2.5">
                    <AlertTriangle className="w-4 h-4 text-[#B87514] shrink-0 mt-0.5" />
                    <span className="text-[#17151D]">{reason}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-2.5">
                <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                  Recommendations
                </h4>
                {riskAssessment.recommendations?.map((rec, idx) => (
                  <div key={idx} className="p-3.5 bg-[#EBF7F1] rounded-xl border border-[#BBE5D0] flex items-start space-x-2.5">
                    <CheckCircle className="w-4 h-4 text-[#2E7D5B] shrink-0 mt-0.5" />
                    <span className="text-[#17151D]">{rec}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 bg-[#F0EAF4]/70 rounded-2xl border border-[#DED9E3] flex items-start space-x-3 text-xs text-[#5C5470]">
              <Info className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#17151D]">DETECTION ≠ DANGER:</strong>
                <p className="mt-0.5 leading-relaxed">
                  A missing security header or newly registered domain does not automatically imply malicious intent. Verify identity independently before entering credentials.
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <button
              type="button"
              onClick={() => setShowRawJson(!showRawJson)}
              className="w-full flex items-center justify-between text-xs font-display font-semibold text-[#17151D] hover:text-[#C77C9B] transition-colors cursor-pointer"
            >
              <span>Technical Data / Raw JSON</span>
              {showRawJson ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showRawJson && (
              <pre className="p-4 bg-[#F8F5FB] rounded-xl text-xs font-mono text-[#17151D] border border-[#DED9E3] overflow-x-auto max-h-96">
                {JSON.stringify(analysisResult, null, 2)}
              </pre>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
}

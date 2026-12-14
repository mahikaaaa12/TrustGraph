import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, NavLink } from 'react-router-dom';
import api from '../services/api';
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  Download,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  Tag,
} from 'lucide-react';
import TrustGraphVisualizer from '../components/TrustGraphVisualizer';
import {
  GlassCard,
  StatCard,
  SectionHeader,
  GradientButton,
  LoadingState,
  ErrorState,
  TrustScoreCard,
} from '../components/ui';

export default function AnalysisDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [reportGenerating, setReportGenerating] = useState(false);

  useEffect(() => {
    const fetchAnalysisDetail = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/history/${id}`);
        if (res.data?.success) {
          setAnalysis(res.data.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load analysis details.');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalysisDetail();
  }, [id]);

  const handleGenerateReport = async () => {
    if (!analysis) return;
    setReportGenerating(true);
    try {
      await api.post('/reports', { analysisId: analysis._id });
      navigate('/dashboard/reports');
    } catch (err) {
      alert(err.message || 'Report generation failed');
    } finally {
      setReportGenerating(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto">
        <LoadingState message={`Fetching analysis record #${id}...`} />
      </div>
    );
  }

  if (error || !analysis) {
    return (
      <div className="max-w-4xl mx-auto space-y-4">
        <button
          type="button"
          onClick={() => navigate('/dashboard/history')}
          className="flex items-center space-x-2 text-xs text-[#C77C9B] font-semibold hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to History</span>
        </button>
        <ErrorState title="Record Unavailable" message={error || 'Analysis record not found.'} />
      </div>
    );
  }

  const score = analysis.trustScore || 0;
  const confidence =
    (analysis.confidenceScore !== undefined && analysis.confidenceScore !== null ? analysis.confidenceScore : 1.0) *
    100;
  const risk = analysis.riskCategory || 'low';

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DED9E3] pb-6">
        <div className="space-y-1">
          <button
            type="button"
            onClick={() => navigate('/dashboard/history')}
            className="flex items-center space-x-1.5 text-xs text-[#C77C9B] font-semibold hover:underline mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Audit History</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#17151D] tracking-tight">
            Analysis Telemetry Record
          </h1>
          <p className="text-xs font-mono text-[#77727E]">
            ID: <strong className="text-[#17151D]">#{analysis._id}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <GradientButton onClick={handleGenerateReport} disabled={reportGenerating} size="sm">
            <Download className="w-4 h-4" />
            <span>{reportGenerating ? 'Generating...' : 'Download Executive Report'}</span>
          </GradientButton>
          <NavLink
            to={`/dashboard/${analysis.entityType === 'domain' ? 'website' : 'document'}`}
            className="px-4 py-2 bg-white hover:bg-[#F0EAF4] text-[#17151D] border border-[#DED9E3] text-xs font-semibold rounded-xl transition-colors flex items-center space-x-2"
          >
            <RotateCcw className="w-3.5 h-3.5 text-[#C77C9B]" />
            <span>Run Scan Again</span>
          </NavLink>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <TrustScoreCard
          className="lg:col-span-5"
          title="Composite Trust Score"
          score={score}
          riskLevel={risk}
          confidence={Math.round(confidence)}
          subtitle="Weighted multi-channel evaluation"
        />
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <StatCard
            label="Risk Profile"
            value={risk.toUpperCase()}
            subtitle="Automated threat classification"
            tone={risk === 'critical' || risk === 'high' ? 'danger' : risk === 'medium' ? 'warning' : 'success'}
          />
          <StatCard
            label="Modality Channel"
            value={analysis.entityType}
            subtitle={`Target: ${analysis.targetEntity.substring(0, 24)}`}
            tone="pink"
          />
        </div>
      </div>

      <GlassCard className="space-y-4">
        <SectionHeader icon={Tag} title="Analysis Metadata & Execution Provenance" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
          <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
            <span className="text-[#77727E]">Target Entity Name</span>
            <p className="text-[#17151D] font-semibold truncate">{analysis.targetEntity}</p>
          </div>
          <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
            <span className="text-[#77727E]">Evaluation Status</span>
            <p className="text-[#2E7D5B] font-semibold capitalize">{analysis.status}</p>
          </div>
          <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
            <span className="text-[#77727E]">Execution Timestamp</span>
            <p className="text-[#5C5470]">{new Date(analysis.createdAt).toLocaleString()}</p>
          </div>
        </div>
      </GlassCard>

      <TrustGraphVisualizer analysis={analysis} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="space-y-4">
          <SectionHeader icon={CheckCircle} title="Positive Trust Indicators" />
          <ul className="space-y-2.5 text-xs text-[#5C5470]">
            {analysis.insights
              ?.filter((ins) => !ins.toUpperCase().includes('WARNING') && !ins.toUpperCase().includes('ALERT'))
              .map((ins, idx) => (
                <li key={idx} className="flex items-start space-x-2.5 p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3]">
                  <CheckCircle className="w-4 h-4 text-[#2E7D5B] shrink-0 mt-0.5" />
                  <span className="text-[#17151D]">{ins}</span>
                </li>
              ))}
            {(!analysis.insights || analysis.insights.length === 0) && (
              <p className="text-[#77727E] italic">No positive indicators logged.</p>
            )}
          </ul>
        </GlassCard>

        <GlassCard className="space-y-4">
          <SectionHeader icon={AlertTriangle} title="Threat Warnings & Anomalies" />
          <ul className="space-y-2.5 text-xs">
            {analysis.insights
              ?.filter((ins) => ins.toUpperCase().includes('WARNING') || ins.toUpperCase().includes('ALERT'))
              .map((ins, idx) => (
                <li key={idx} className="flex items-start space-x-2.5 p-3.5 bg-[#FCEEEF] rounded-xl border border-[#F2BDC4] text-[#C53F52]">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{ins}</span>
                </li>
              ))}
            {!analysis.insights?.some((ins) => ins.toUpperCase().includes('WARNING') || ins.toUpperCase().includes('ALERT')) && (
              <p className="text-[#2E7D5B] text-xs font-semibold p-3.5 bg-[#EBF7F1] rounded-xl border border-[#BBE5D0]">
                CLEAN: Zero threat warnings or high-risk anomalies detected.
              </p>
            )}
          </ul>
        </GlassCard>
      </div>

      <GlassCard className="space-y-4">
        <button
          type="button"
          onClick={() => setShowRawJson(!showRawJson)}
          className="w-full flex items-center justify-between text-xs font-display font-semibold text-[#17151D] hover:text-[#C77C9B] transition-colors cursor-pointer"
        >
          <span>Raw Technical Telemetry Data (JSON)</span>
          {showRawJson ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showRawJson && (
          <pre className="p-4 bg-[#F8F5FB] rounded-xl text-xs font-mono text-[#17151D] border border-[#DED9E3] overflow-x-auto max-h-96">
            {JSON.stringify(analysis, null, 2)}
          </pre>
        )}
      </GlassCard>
    </div>
  );
}

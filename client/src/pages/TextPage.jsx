import React, { useState } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  Type,
  Search,
  Cpu,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Info,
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

export default function TextPage() {
  const { showToast } = useErrorLogs();
  const [text, setText] = useState('');
  const [benchmarkText, setBenchmarkText] = useState('');
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showRawJson, setShowRawJson] = useState(false);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!text || text.trim().length === 0) {
      showToast('Please enter text content to analyze.', 'error');
      return;
    }

    setLoading(true);
    setAnalysisResult(null);

    try {
      const res = await api.post('/text/analyze', {
        text,
        ...(benchmarkText.trim() && { benchmarkText }),
      });

      const resultData = res.data?.data || res.data?.analysis || res.data;
      setAnalysisResult(resultData);
      showToast('Text authenticity & NLP analysis completed!', 'success');
    } catch (err) {
      const errMsg = err?.message || err?.data?.message || 'Text analysis failed.';
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const aiAssessment = analysisResult?.aiGenerationAssessment || {};
  const socialEngAss = analysisResult?.socialEngineeringAssessment || {};
  const sent = analysisResult?.sentiment || {};
  const riskAssessment = analysisResult?.riskAssessment || {};
  const signalsList = Array.isArray(analysisResult?.signals) ? analysisResult.signals : [];

  const score = analysisResult?.overallTrustScore ?? analysisResult?.trustScore ?? 85;
  const riskLevel = (riskAssessment.riskLevel || analysisResult?.riskCategory || 'LOW').toUpperCase();
  const aiLikelihood = Math.round((aiAssessment.likelihood || 0.05) * 100);

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-8">
      <PageHeader
        eyebrow="NLP Provenance Engine"
        icon={Type}
        title="Text Authenticity & Social Engineering Scanner"
        description="Evaluate text content for AI-generation likelihood (burstiness & entropy heuristics), social engineering threats, sentiment, and clickbait patterns."
      />

      <GlassCard className="space-y-4">
        <form onSubmit={handleAnalyze} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#5C5470]">Target Text Content</label>
            <textarea
              rows={5}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste article, email, or message text to analyze..."
              className="w-full mt-1.5 tg-input p-3.5 text-xs font-mono"
              required
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-[#5C5470]">
              Optional Benchmark Text (For Cosine Vector Similarity Comparison)
            </label>
            <textarea
              rows={2}
              value={benchmarkText}
              onChange={(e) => setBenchmarkText(e.target.value)}
              placeholder="Paste reference text passage to compare similarity against..."
              className="w-full mt-1.5 tg-input p-3 text-xs font-mono"
            />
          </div>

          <GradientButton type="submit" disabled={loading || !text.trim()} size="lg" className="w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 stroke-[1.75]" />}
            <span>{loading ? 'Analyzing Perplexity & Burstiness...' : 'Run Text Analysis Engine'}</span>
          </GradientButton>
        </form>
      </GlassCard>

      {loading && (
        <AnalysisLoader
          message="Analyzing Text Authenticity & Perplexity..."
          subMessage="Evaluating entropy heuristics, sentence burstiness, sentiment, and social engineering risk..."
        />
      )}

      {!loading && analysisResult && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <TrustScoreCard
              className="lg:col-span-5"
              title="Overall Trust Score"
              score={score}
              riskLevel={riskLevel}
              subtitle="Combined NLP authenticity, burstiness, and social engineering evaluation."
            />
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="AI Likelihood"
                value={`${aiLikelihood}%`}
                subtitle="Entropy & burstiness"
                icon={Cpu}
                tone={aiLikelihood >= 50 ? 'danger' : aiLikelihood >= 30 ? 'warning' : 'success'}
              />
              <StatCard
                label="Social Engineering"
                value={socialEngAss.classification || 'LOW'}
                subtitle="Manipulation tier"
                tone={socialEngAss.classification === 'HIGH' ? 'danger' : 'neutral'}
              />
              <StatCard
                label="Risk Assessment"
                value={riskLevel}
                subtitle="Overall tier"
                tone={riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? 'danger' : riskLevel === 'MEDIUM' ? 'warning' : 'success'}
              />
            </div>
          </div>

          <GlassCard className="space-y-6">
            <SectionHeader
              icon={Cpu}
              title="Text Authenticity Assessment"
              subtitle="Perplexity entropy, sentence burstiness variance, and explicit self-disclosures"
              action={<RiskBadge level={aiAssessment.classification || 'LOW'} label={`CLASSIFICATION: ${aiAssessment.classification || 'LOW'}`} />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">AI Likelihood</span>
                <p className="font-display text-2xl font-semibold text-[#C53F52]">{aiLikelihood}%</p>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Burstiness Variance</span>
                <p className="font-display text-2xl font-semibold text-[#17151D]">{aiAssessment.burstinessScore ?? 65.0}</p>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Sentiment</span>
                <p className="text-xs font-semibold text-[#17151D] capitalize pt-1">
                  {sent.sentiment || 'neutral'} ({sent.compoundScore ?? 0})
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                Detected Signals &amp; Evidence
              </h4>
              <div className="space-y-2 text-xs">
                {signalsList.map((sig, idx) => (
                  <div key={idx} className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-start space-x-2.5">
                    <CheckCircle className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
                    <span className="text-[#17151D]">{typeof sig === 'string' ? sig : sig.description}</span>
                  </div>
                ))}
                {signalsList.length === 0 && (
                  <p className="text-xs text-[#2E7D5B] p-3.5 bg-[#EBF7F1] border border-[#BBE5D0] rounded-xl">
                    Text exhibits natural human structural complexity.
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 bg-[#F0EAF4]/70 rounded-2xl border border-[#DED9E3] flex items-start space-x-3 text-xs text-[#5C5470]">
              <Info className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#17151D]">DETECTION ≠ DANGER:</strong>
                <p className="mt-0.5 leading-relaxed">
                  AI-generated text or formal business prose is not inherently malicious. Verify factual accuracy before relying on this text for high-impact decisions.
                </p>
              </div>
            </div>
          </GlassCard>

          <GlassCard className="space-y-6">
            <SectionHeader
              icon={ShieldAlert}
              title="Text Security Risk Assessment"
              subtitle="Independent security evaluation based on social engineering threats & credential harvesting"
              action={<RiskBadge level={riskLevel} label={`${riskLevel} RISK`} />}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-2.5">
                <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                  Risk Factors &amp; Reasons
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

import React, { useState } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import {
  UploadCloud,
  FileText,
  Search,
  AlertTriangle,
  CheckCircle,
  Key,
  ChevronDown,
  ChevronUp,
  Cpu,
  Info,
  ShieldAlert,
  FileCheck,
} from 'lucide-react';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  PageHeader,
  GlassCard,
  StatCard,
  SectionHeader,
  GradientButton,
  RiskBadge,
  StatusBadge,
  UploadPanel,
  TrustScoreCard,
} from '../components/ui';

export default function DocumentPage() {
  const { showToast } = useErrorLogs();
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [scanStep, setScanStep] = useState(0);
  const [fileChecksum, setFileChecksum] = useState(null);
  const [fileSizeBytes, setFileSizeBytes] = useState(0);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showRawJson, setShowRawJson] = useState(false);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setFileSizeBytes(e.target.files[0].size);
      setAnalysisResult(null);
      setFileChecksum(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFile(e.dataTransfer.files[0]);
      setFileSizeBytes(e.dataTransfer.files[0].size);
      setAnalysisResult(null);
      setFileChecksum(null);
    }
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Please select a PDF, DOCX, or TXT file to analyze.', 'error');
      return;
    }

    setLoading(true);
    setScanStep(1);
    setAnalysisResult(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      setScanStep(2);
      const uploadRes = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const fileObj = uploadRes.data?.data?.file;
      const fileId = fileObj?._id;
      if (!fileId) {
        throw new Error('File upload response missing fileId.');
      }

      if (fileObj?.checksum) {
        setFileChecksum(fileObj.checksum);
      }

      setScanStep(3);
      await new Promise((r) => setTimeout(r, 200));

      setScanStep(4);
      const analyzeRes = await api.post('/documents/analyze', { fileId });

      setScanStep(5);
      await new Promise((r) => setTimeout(r, 200));

      setScanStep(6);
      const resultData = analyzeRes.data?.data || analyzeRes.data?.analysis || analyzeRes.data;
      setAnalysisResult(resultData);
      showToast('Document security & AI generation analysis completed!', 'success');
    } catch (err) {
      const errMsg = err?.message || err?.data?.message || 'Document analysis failed.';
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const indicators = analysisResult?.trustIndicators || {};
  const sensitive = analysisResult?.sensitiveInfo || {};
  const aiAssessment = analysisResult?.aiGenerationAssessment || {};
  const riskAssessment = analysisResult?.riskAssessment || {};
  const findingsList = Array.isArray(analysisResult?.findings) ? analysisResult.findings : [];

  const score = indicators.trustScore ?? analysisResult?.overallTrustScore ?? analysisResult?.trustScore ?? 85;
  const riskLevel = (riskAssessment.riskLevel || indicators.riskCategory || 'LOW').toUpperCase();

  const aiLikelihood = Math.round((aiAssessment.likelihood ?? 0.05) * 100);
  const aiConfidence = Math.round((aiAssessment.confidence ?? 0.7) * 100);
  const aiClassification = aiAssessment.classification || 'LOW';
  const aiSignals = Array.isArray(aiAssessment.signals) ? aiAssessment.signals : [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Forensic Document Scanner"
        icon={FileText}
        title="Document Security & AI-Generation Analyzer"
        description="Detect explicit AI disclosures, synthetic content declarations, PII data leaks, API keys, and document risk profiles."
      />

      <GlassCard className="space-y-6">
        <form onSubmit={handleAnalyze} className="space-y-6">
          <UploadPanel
            id="documentFileInput"
            accept=".pdf,.docx,.txt"
            onChange={handleFileChange}
            onDrop={handleDrop}
            icon={UploadCloud}
            title="Drag & drop document here, or click to browse"
            subtitle="Supported Formats: PDF, DOCX, TXT (Max size 10MB)"
            selectedLabel={selectedFile ? selectedFile.name : ''}
          />

          {selectedFile && (
            <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] text-xs space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center space-x-3">
                  <FileText className="text-[#C77C9B] w-5 h-5 stroke-[1.75]" />
                  <div>
                    <p className="font-semibold text-[#17151D]">{selectedFile.name}</p>
                    <p className="text-[#77727E] font-mono">
                      {(fileSizeBytes / 1024).toFixed(1)} KB • {selectedFile.type || 'Document'}
                    </p>
                  </div>
                </div>
                <StatusBadge status="success">Ready for Scan</StatusBadge>
              </div>
              {fileChecksum && (
                <p className="text-[11px] font-mono text-[#77727E] break-all">
                  SHA-256 Checksum: <strong className="text-[#17151D]">{fileChecksum}</strong>
                </p>
              )}
            </div>
          )}

          {loading && (
            <AnalysisLoader
              message="Analyzing Document Security & AI Generation..."
              subMessage={`Pipeline stage ${scanStep}/6: Scanning text structures, PII secrets, and synthetic markers.`}
            />
          )}

          <GradientButton type="submit" disabled={loading || !selectedFile} size="lg" className="w-full">
            <Search className="w-4 h-4 stroke-[1.75]" />
            <span>{loading ? 'Analyzing Document Security & AI Generation...' : 'Run Document Security Scan'}</span>
          </GradientButton>
        </form>
      </GlassCard>

      {analysisResult && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <TrustScoreCard
              className="lg:col-span-5"
              title="Document Trust Score"
              score={score}
              riskLevel={riskLevel}
              subtitle="Combined evaluation across PII exposure, metadata integrity, and AI signals."
            />
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="AI Likelihood"
                value={`${aiLikelihood}%`}
                subtitle={`Confidence ${aiConfidence}%`}
                icon={Cpu}
                tone={aiLikelihood >= 50 ? 'danger' : aiLikelihood >= 25 ? 'warning' : 'success'}
              />
              <StatCard
                label="PII Leaks Found"
                value={sensitive.totalLeaks ?? 0}
                subtitle="Exposed secrets or PII"
                icon={Key}
                tone={(sensitive.totalLeaks ?? 0) > 0 ? 'danger' : 'success'}
              />
              <StatCard
                label="Risk Assessment"
                value={riskLevel}
                subtitle="Security tier"
                tone={riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? 'danger' : riskLevel === 'MEDIUM' ? 'warning' : 'success'}
              />
            </div>
          </div>

          {/* AI GENERATION ASSESSMENT */}
          <GlassCard className="space-y-6">
            <SectionHeader
              icon={Cpu}
              title="AI Generation Assessment"
              subtitle="Probabilistic evaluation of synthetic generation signals & self-disclosures"
              action={<RiskBadge level={aiClassification} label={`CLASSIFICATION: ${aiClassification}`} />}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">AI Likelihood</span>
                <p className="font-display text-2xl font-semibold text-[#C53F52]">{aiLikelihood}%</p>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Confidence Index</span>
                <p className="font-display text-2xl font-semibold text-[#17151D]">{aiConfidence}%</p>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Detection Method</span>
                <p className="text-xs font-semibold text-[#17151D] capitalize pt-1">
                  {aiAssessment.method || 'Hybrid heuristic assessment'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                Detected Signals &amp; Evidence
              </h4>
              <div className="space-y-2 text-xs">
                {aiSignals.map((sig, idx) => (
                  <div key={idx} className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-start space-x-3">
                    <CheckCircle className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
                    <div>
                      <strong className="text-[#17151D] capitalize">{sig.type.replace(/_/g, ' ')}:</strong>{' '}
                      <span className="text-[#77727E]">{sig.description}</span>
                      {sig.evidence && <p className="text-[11px] font-mono text-[#5C5470] mt-0.5">{sig.evidence}</p>}
                    </div>
                  </div>
                ))}
                {aiSignals.length === 0 && (
                  <p className="text-xs text-[#2E7D5B] p-3.5 bg-[#EBF7F1] rounded-xl border border-[#BBE5D0]">
                    Zero explicit AI disclosures or synthetic declarations found.
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 bg-[#F0EAF4]/70 rounded-2xl border border-[#DED9E3] flex items-start space-x-3 text-xs text-[#5C5470]">
              <Info className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#17151D]">IMPORTANT SECURITY PRINCIPLE:</strong>
                <p className="mt-0.5 leading-relaxed">
                  AI-generated content is not inherently malicious or dangerous. Verify the source and factual accuracy before relying on this document for operational, financial, or security decisions.
                </p>
              </div>
            </div>
          </GlassCard>

          {/* DOCUMENT RISK ASSESSMENT */}
          <GlassCard className="space-y-6">
            <SectionHeader
              icon={ShieldAlert}
              title="Document Risk Assessment"
              subtitle="Independent security evaluation based on malicious payloads, PII leaks & script risks"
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
                {(!riskAssessment.reasons || riskAssessment.reasons.length === 0) && (
                  <p className="text-[#2E7D5B] p-3.5 bg-[#EBF7F1] rounded-xl border border-[#BBE5D0]">
                    Clean: Zero unencrypted PII, API keys, or malicious script payloads detected.
                  </p>
                )}
              </div>

              <div className="space-y-2.5">
                <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                  Security Recommendations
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

          {/* Categorized Findings */}
          {findingsList.length > 0 && (
            <GlassCard className="space-y-4">
              <SectionHeader icon={FileCheck} title="Categorized Security & Authenticity Findings" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                {findingsList.map((f, idx) => (
                  <div key={idx} className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="font-mono text-[10px] font-semibold text-[#C77C9B] uppercase tracking-wider">
                        {f.category}
                      </span>
                      <RiskBadge level={f.severity} />
                    </div>
                    <h4 className="font-display font-semibold text-[#17151D]">{f.title}</h4>
                    <p className="text-[#77727E] leading-relaxed">{f.description}</p>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Masked Sensitive PII Breakdown */}
          <GlassCard className="space-y-4">
            <SectionHeader icon={Key} title="Masked Sensitive Information Breakdown" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">API Keys &amp; Tokens</span>
                <p className="font-display text-lg font-semibold text-[#C53F52]">{sensitive.details?.apiKeyCount || 0} Expose(s)</p>
                <span className="text-[11px] font-mono text-[#77727E]">Masked: sk_live_...****</span>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Social Security Numbers</span>
                <p className="font-display text-lg font-semibold text-[#C53F52]">{sensitive.details?.ssnCount || 0} Expose(s)</p>
                <span className="text-[11px] font-mono text-[#77727E]">Masked: ***-**-1234</span>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Credit Card Numbers</span>
                <p className="font-display text-lg font-semibold text-[#C53F52]">{sensitive.details?.creditCardCount || 0} Expose(s)</p>
                <span className="text-[11px] font-mono text-[#77727E]">Masked: 4111-****-1111</span>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Phishing URLs</span>
                <p className="font-display text-lg font-semibold text-[#B87514]">{sensitive.details?.suspiciousUrlCount || 0} Pattern(s)</p>
                <span className="text-[11px] font-mono text-[#77727E]">High-risk domain scan</span>
              </div>
            </div>
          </GlassCard>

          {/* Technical JSON Collapsible */}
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

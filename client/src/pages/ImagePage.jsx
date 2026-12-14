import React, { useState } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import {
  Search,
  Camera,
  Cpu,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Loader2,
  Info,
  ShieldAlert,
  ZoomIn,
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
  ErrorState,
  UploadPanel,
  TrustScoreCard,
  Modal,
} from '../components/ui';

function normalizeImageAnalysisResponse(response) {
  if (!response) return null;
  const body = response.data !== undefined ? response.data : response;
  if (!body) return null;

  if (body.data && typeof body.data === 'object' && !Array.isArray(body.data)) {
    return body.data;
  }
  if (body.analysis && typeof body.analysis === 'object' && !Array.isArray(body.analysis)) {
    return body.analysis;
  }
  if (body.result && typeof body.result === 'object' && !Array.isArray(body.result)) {
    return body.result;
  }
  if (
    body.overallTrustScore !== undefined ||
    body.trustScore !== undefined ||
    body.aiGenerationAssessment !== undefined ||
    body.exifData !== undefined
  ) {
    return body;
  }
  return null;
}

export default function ImagePage() {
  const { showToast } = useErrorLogs();
  const [selectedFile, setSelectedFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [analysisError, setAnalysisError] = useState(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [elaImageError, setElaImageError] = useState(false);
  const [activeZoomModal, setActiveZoomModal] = useState(null); // 'original' | 'ela' | null

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setAnalysisResult(null);
      setAnalysisError(null);
      setElaImageError(false);
    }
  };

  const handleAnalyze = async (e) => {
    if (e && e.preventDefault) e.preventDefault();
    if (!selectedFile) {
      showToast('Please select an image file (JPEG, PNG, WEBP).', 'error');
      return;
    }

    setLoading(true);
    setAnalysisError(null);
    setElaImageError(false);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      // Step 1: Upload image file to server
      const uploadRes = await api.post('/files/upload', formData);

      if (uploadRes.status < 200 || uploadRes.status >= 300) {
        throw new Error(uploadRes.data?.message || `Upload failed with status ${uploadRes.status}`);
      }

      const fileObj = uploadRes.data?.data?.file;
      const fileId = fileObj?._id || uploadRes.data?.data?._id;
      if (!fileId) {
        throw new Error(uploadRes.data?.message || 'Image upload did not return a valid file identifier.');
      }

      // Step 2: Trigger image forensics analysis
      const analyzeRes = await api.post('/images/analyze', { fileId });

      if (analyzeRes.status < 200 || analyzeRes.status >= 300) {
        throw new Error(analyzeRes.data?.message || `Analysis failed with status ${analyzeRes.status}`);
      }

      const normalizedResult = normalizeImageAnalysisResponse(analyzeRes);
      if (!normalizedResult) {
        throw new Error('Analysis completed but returned an invalid data payload.');
      }

      setAnalysisResult(normalizedResult);
      showToast('Image forensics & ELA analysis completed!', 'success');
    } catch (err) {
      console.error('[Image Analysis] error:', err);
      const errMsg = err?.message || err?.data?.message || 'Image analysis failed.';
      setAnalysisError(errMsg);
      showToast(errMsg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const exif = analysisResult?.exifData || {};
  const ela = analysisResult?.errorLevelAnalysis || {};
  const stats = ela.statistics || {};
  const viz = ela.visualization || {};
  const aiAssessment = analysisResult?.aiGenerationAssessment || {};
  const manipAssessment = analysisResult?.manipulationAssessment || {};
  const provenanceAssessment = analysisResult?.provenanceAssessment || {};
  const riskAssessment = analysisResult?.riskAssessment || {};
  const signalsList = Array.isArray(analysisResult?.signals) ? analysisResult.signals : [];

  const score = analysisResult?.overallTrustScore ?? analysisResult?.trustScore ?? 85;
  const riskLevel = (riskAssessment.riskLevel || analysisResult?.riskCategory || 'LOW').toUpperCase();

  const aiLikelihood = Math.round((aiAssessment.likelihood ?? 0.05) * 100);
  const manipLikelihood = Math.round((manipAssessment.likelihood ?? 0.1) * 100);

  const originalPreviewUrl = React.useMemo(() => {
    if (!selectedFile) return '';
    return URL.createObjectURL(selectedFile);
  }, [selectedFile]);

  React.useEffect(() => {
    return () => {
      if (originalPreviewUrl) {
        URL.revokeObjectURL(originalPreviewUrl);
      }
    };
  }, [originalPreviewUrl]);

  const getElaHeatmapUrl = () => {
    let apiHost = (import.meta.env.VITE_API_URL || 'http://localhost:5000')
      .trim()
      .replace(/\/api\/v1\/?$/, '')
      .replace(/\/api\/?$/, '')
      .replace(/\/+$/, '');
    if (analysisResult?.analysisId) {
      return `${apiHost}/api/v1/images/${analysisResult.analysisId}/ela`;
    }
    const rawUrl = ela.elaHeatmapUrl || (ela.elaHeatmapFileName ? `/uploads/${ela.elaHeatmapFileName}` : '');
    if (!rawUrl) return '';
    if (rawUrl.startsWith('http')) return rawUrl;
    return `${apiHost}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;
  };

  const classificationLabel = aiAssessment.detected
    ? 'AI GENERATED'
    : aiLikelihood >= 35 || manipAssessment.detected
    ? 'SUSPICIOUS'
    : provenanceAssessment.status === 'VERIFIED'
    ? 'AUTHENTIC'
    : 'INCONCLUSIVE';

  const classificationStatus = aiAssessment.detected
    ? 'danger'
    : aiLikelihood >= 35 || manipAssessment.detected
    ? 'warning'
    : provenanceAssessment.status === 'VERIFIED'
    ? 'success'
    : 'info';

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Forensic Media Analyzer"
        icon={Camera}
        title="Image Forensics & ELA Inspection"
        description="Detect AI image generation signatures, digital manipulation traces, EXIF provenance tags, and normalized Error Level Analysis heatmaps."
      />

      <GlassCard className="space-y-6">
        <form onSubmit={handleAnalyze} className="space-y-6">
          <UploadPanel
            id="imageFileInput"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            icon={Camera}
            title="Select image file (JPEG, PNG, WEBP)"
            subtitle="Drag & drop or browse local media up to 10MB for pixel ELA & EXIF inspection."
            selectedLabel={selectedFile ? selectedFile.name : ''}
          />

          {loading && (
            <AnalysisLoader
              message="Executing Image Forensics Pipeline..."
              subMessage="TrustGraph is extracting EXIF tags, scanning pixel ELA heatmaps, and computing AI manipulation signatures."
            />
          )}

          <GradientButton type="submit" disabled={loading || !selectedFile} size="lg" className="w-full">
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4 stroke-[1.75]" />}
            <span>{loading ? 'Computing ELA & Forensics...' : 'Run Image Forensics Scan'}</span>
          </GradientButton>
        </form>
      </GlassCard>

      {analysisError && !loading && (
        <ErrorState
          title="Image Analysis Failed"
          message={analysisError}
          onRetry={handleAnalyze}
          onDismiss={() => setAnalysisError(null)}
        />
      )}

      {analysisResult && (
        <div className="space-y-8">
          {/* Score & Metrics Overview */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <TrustScoreCard
              className="lg:col-span-5"
              title="Image Trust Score"
              score={score}
              riskLevel={riskLevel}
              subtitle="Composite score from EXIF provenance, ELA variance, and synthetic model detection."
            />
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <StatCard
                label="AI Likelihood"
                value={`${aiLikelihood}%`}
                subtitle="Synthetic model probability"
                icon={Cpu}
                tone={aiLikelihood >= 50 ? 'danger' : aiLikelihood >= 30 ? 'warning' : 'success'}
              />
              <StatCard
                label="Manipulation Index"
                value={`${manipLikelihood}%`}
                subtitle="Compression & splice signal"
                icon={ShieldAlert}
                tone={manipLikelihood >= 50 ? 'danger' : manipLikelihood >= 25 ? 'warning' : 'neutral'}
              />
              <StatCard
                label="Risk Assessment"
                value={riskLevel}
                subtitle="Security tier evaluation"
                tone={riskLevel === 'CRITICAL' || riskLevel === 'HIGH' ? 'danger' : riskLevel === 'MEDIUM' ? 'warning' : 'success'}
              />
            </div>
          </div>

          {/* AUTHENTICITY ASSESSMENT CARD */}
          <GlassCard className="space-y-6">
            <SectionHeader
              icon={Camera}
              title="Authenticity Assessment"
              subtitle="AI generation likelihood, editing software traces, and sensor provenance"
              action={
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={classificationStatus}>
                    {classificationLabel}
                  </StatusBadge>
                  <StatusBadge status="lavender">
                    PROVENANCE: {provenanceAssessment.status || 'LIMITED'}
                  </StatusBadge>
                </div>
              }
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">AI Likelihood</span>
                <p className="font-display text-2xl font-semibold text-[#C53F52]">{aiLikelihood}%</p>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">Manipulation Index</span>
                <p className="font-display text-2xl font-semibold text-[#17151D]">{manipLikelihood}%</p>
              </div>
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                <span className="text-[#77727E]">EXIF Hardware</span>
                <p className="text-xs font-semibold text-[#17151D] pt-1">
                  {exif.make ? `${exif.make} ${exif.model || ''}` : 'No Camera Hardware Tags'}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                Forensics Signals &amp; Evidence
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
                    No digital editing software traces or synthetic artifacts found.
                  </p>
                )}
              </div>
            </div>

            <div className="p-4 bg-[#F0EAF4]/70 rounded-2xl border border-[#DED9E3] flex items-start space-x-3 text-xs text-[#5C5470]">
              <Info className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
              <div>
                <strong className="text-[#17151D]">DETECTION ≠ DANGER:</strong>
                <p className="mt-0.5 leading-relaxed">
                  AI-generated or edited images are not inherently malicious. Verify context and provenance before relying on this image for high-impact decisions.
                </p>
              </div>
            </div>
          </GlassCard>

          {/* ELA SIDE-BY-SIDE VISUALIZATION */}
          {(ela.elaDataUrl || ela.elaHeatmapFileName) && (
            <GlassCard className="space-y-6">
              <SectionHeader
                icon={ZoomIn}
                title="Error Level Analysis (ELA) Side-by-Side Visualization"
                subtitle={`Method: ${viz.method || 'JPEG recompression analysis'} • Quality: ${viz.recompressionQuality || 95}%`}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-3 flex flex-col">
                  <div className="flex justify-between items-center text-xs font-semibold text-[#17151D]">
                    <span>Original Source Image</span>
                    {originalPreviewUrl && (
                      <button
                        type="button"
                        onClick={() => setActiveZoomModal('original')}
                        className="text-[#C77C9B] hover:text-[#A55879] flex items-center space-x-1 font-mono text-[11px] cursor-pointer"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Zoom</span>
                      </button>
                    )}
                  </div>

                  <div className="flex-1 flex items-center justify-center min-h-[220px]">
                    {originalPreviewUrl ? (
                      <img src={originalPreviewUrl} alt="Original Upload" className="max-h-72 rounded-xl object-contain border border-[#DED9E3]" />
                    ) : (
                      <span className="text-xs text-[#77727E]">Original image preview</span>
                    )}
                  </div>
                </div>

                <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-3 flex flex-col">
                  <div className="flex justify-between items-center text-xs font-semibold text-[#17151D]">
                    <span>Normalized ELA Heatmap</span>
                    <button
                      type="button"
                      onClick={() => setActiveZoomModal('ela')}
                      className="text-[#C77C9B] hover:text-[#A55879] flex items-center space-x-1 font-mono text-[11px] cursor-pointer"
                    >
                      <ZoomIn className="w-3.5 h-3.5" />
                      <span>Zoom</span>
                    </button>
                  </div>

                  <div className="flex-1 flex items-center justify-center min-h-[220px]">
                    {elaImageError ? (
                      <div className="text-center p-6 space-y-2">
                        <AlertTriangle className="w-7 h-7 text-[#B87514] mx-auto" />
                        <p className="text-xs font-semibold text-[#17151D]">ELA Heatmap loading failed.</p>
                        <button
                          type="button"
                          onClick={() => setElaImageError(false)}
                          className="px-3 py-1.5 tg-btn-dark text-xs rounded-xl"
                        >
                          Retry
                        </button>
                      </div>
                    ) : (
                      <img
                        src={ela.elaDataUrl || getElaHeatmapUrl()}
                        alt="ELA Heatmap"
                        onError={() => setElaImageError(true)}
                        className="max-h-72 rounded-xl object-contain border border-[#DED9E3]"
                      />
                    )}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-2">
                <div className="flex justify-between text-[10px] font-mono font-semibold uppercase tracking-wider text-[#77727E]">
                  <span>ELA Error Intensity (Low)</span>
                  <span>(High)</span>
                </div>
                <div className="h-3 w-full rounded-full bg-gradient-to-r from-[#000000] via-[#000080] via-[#800080] via-[#ff0000] to-[#ffff00]" />
                <p className="text-[11px] text-[#77727E] pt-1 leading-relaxed">
                  <strong className="text-[#17151D]">Visualization Explanation:</strong> Brighter regions indicate stronger compression error differences. These regions require further forensic review and are not by themselves proof of manipulation.
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3]">
                  <span className="text-[#77727E] text-[10px]">Average Error</span>
                  <p className="text-lg font-bold text-[#17151D]">{stats.meanError ?? ela.averageErrorLevel ?? 0.59}</p>
                </div>
                <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3]">
                  <span className="text-[#77727E] text-[10px]">P95 Error</span>
                  <p className="text-lg font-bold text-[#17151D]">{stats.p95 ?? 2.5}</p>
                </div>
                <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3]">
                  <span className="text-[#77727E] text-[10px]">P99 Error</span>
                  <p className="text-lg font-bold text-[#17151D]">{stats.p99 ?? 4.0}</p>
                </div>
                <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3]">
                  <span className="text-[#77727E] text-[10px]">Scale Factor</span>
                  <p className="text-lg font-bold text-[#C77C9B]">{viz.scaleFactor || ela.elaScaleFactor || 25.0}x</p>
                </div>
              </div>

              <div className="p-4 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-2 text-xs font-mono">
                <span className="font-display font-semibold text-[#17151D]">ELA Technical Analysis Method</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-[#77727E]">
                  <div>Method: <strong className="text-[#17151D]">{viz.method || 'JPEG recompression'}</strong></div>
                  <div>Quality: <strong className="text-[#17151D]">{viz.recompressionQuality || 95}%</strong></div>
                  <div>Normalization: <strong className="text-[#17151D]">{viz.normalization || 'P99 Percentile Scaling'}</strong></div>
                </div>
              </div>
            </GlassCard>
          )}

          {/* SECURITY RISK ASSESSMENT CARD */}
          <GlassCard className="space-y-6">
            <SectionHeader
              icon={ShieldAlert}
              title="Security Risk Assessment"
              subtitle="Evaluation of polyglot binary signatures & embedded script execution markers"
              action={<RiskBadge level={riskLevel} label={`${riskLevel} RISK`} />}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
              <div className="space-y-2.5">
                <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                  Risk Reasons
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

      {/* Zoom Modal */}
      <Modal
        isOpen={Boolean(activeZoomModal)}
        onClose={() => setActiveZoomModal(null)}
        title={activeZoomModal === 'original' ? 'Original Source Image' : 'Normalized ELA Heatmap'}
        maxWidth="max-w-4xl"
      >
        <div className="flex justify-center p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3]">
          <img
            src={activeZoomModal === 'original' ? originalPreviewUrl : ela.elaDataUrl || getElaHeatmapUrl()}
            alt="Zoom Inspection"
            className="max-h-[70vh] object-contain rounded-xl shadow-md"
          />
        </div>
      </Modal>
    </div>
  );
}

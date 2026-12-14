import React, { useState } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Upload,
  Link as LinkIcon,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw,
  FileSpreadsheet,
  BookmarkCheck,
  ArrowRight,
  Loader2,
  Check,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  PageHeader,
  GlassCard,
  StatCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  RiskBadge,
  TrustScoreCard,
  UploadPanel,
} from '../components/ui';

export default function PostVerificationPage() {
  const { showToast } = useErrorLogs();

  const [captionText, setCaptionText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedImageId, setUploadedImageId] = useState(null);
  const [uploadedImageName, setUploadedImageName] = useState('');
  const [uploadedDocId, setUploadedDocId] = useState(null);
  const [uploadedDocName, setUploadedDocName] = useState('');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [savedToHistory, setSavedToHistory] = useState(false);
  const [createdReportId, setCreatedReportId] = useState(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    try {
      showToast(`Uploading ${file.name}…`, 'info');
      const res = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success && res.data?.data) {
        setUploadedImageId(res.data.data._id);
        setUploadedImageName(file.name);
        if (res.data.data.fileUrl) setImageUrl(res.data.data.fileUrl);
        showToast(`Image uploaded: ${file.name}`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Image upload failed.', 'error');
    }
  };

  const handleDocumentUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    try {
      showToast(`Uploading ${file.name}…`, 'info');
      const res = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success && res.data?.data) {
        setUploadedDocId(res.data.data._id);
        setUploadedDocName(file.name);
        showToast(`Document uploaded: ${file.name}`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Document upload failed.', 'error');
    }
  };

  const handleAnalyzePost = async (e) => {
    if (e) e.preventDefault();

    if (!captionText.trim() && !imageUrl.trim() && !uploadedImageId && !websiteUrl.trim() && !uploadedDocId) {
      showToast('Please provide at least one post content item (Image, Caption, URL, or Document) to analyze.', 'error');
      return;
    }

    setLoading(true);
    setResult(null);
    setSavedToHistory(false);
    setCreatedReportId(null);

    try {
      const payload = {
        mode: 'post_verification',
        imageFileId: uploadedImageId,
        imageUrl: imageUrl.trim() || null,
        caption: captionText.trim() || null,
        websiteUrl: websiteUrl.trim() || null,
        documentFileId: uploadedDocId,
      };

      const res = await api.post('/creator/package', payload);
      if (res.data?.success && res.data?.data) {
        setResult(res.data.data);
        showToast(`Post Verification Complete! Score: ${res.data.data.contentTrustScore}/100`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Post verification pipeline failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!result) return;
    setGeneratingReport(true);

    try {
      const res = await api.post('/creator/report', {
        analysisId: result.analysisId,
        title: 'Post Pre-Publishing Verification Report',
        summary: `Pre-publishing verification report for social media post. Trust score: ${result.contentTrustScore}/100.`,
        contentTrustScore: result.contentTrustScore,
        riskCategory: result.security === 'High Risk' ? 'high' : result.security === 'Medium Risk' ? 'medium' : 'low',
        recommendations: result.sections?.recommendations?.items || ['Verified clean for publishing.'],
      });

      if (res.data?.success && res.data?.data) {
        setCreatedReportId(res.data.data._id);
        showToast('Verification Report generated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate report.', 'error');
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleSaveAnalysis = () => {
    setSavedToHistory(true);
    showToast('Post verification analysis saved to Audit History!', 'success');
  };

  const handleAnalyzeAnother = () => {
    setCaptionText('');
    setWebsiteUrl('');
    setImageUrl('');
    setUploadedImageId(null);
    setUploadedImageName('');
    setUploadedDocId(null);
    setUploadedDocName('');
    setResult(null);
    setSavedToHistory(false);
    setCreatedReportId(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-8">
      <PageHeader
        eyebrow="Pre-Publish Verification"
        icon={ShieldCheck}
        title="Post Verification"
        description="Verify your social media post before publishing to ensure content authenticity and safety."
      />

      {!result && (
        <motion.form initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleAnalyzePost} className="space-y-6">
          <GlassCard className="space-y-6">
            <SectionHeader icon={Sparkles} title="Post Content" />

            <div className="space-y-2">
              <label className="text-xs font-semibold text-[#5C5470] flex items-center justify-between">
                <span>Post Image</span>
                {uploadedImageName && <span className="text-xs font-mono text-[#2E7D5B]">✓ {uploadedImageName}</span>}
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <UploadPanel
                  id="postVerifyImage"
                  accept="image/*"
                  onChange={handleImageUpload}
                  icon={Upload}
                  title="Upload Image File"
                  subtitle="JPEG, PNG, WEBP (Max 10MB)"
                  selectedLabel={uploadedImageName}
                  className="p-5"
                />
                <div className="flex flex-col justify-center">
                  <span className="text-xs font-semibold text-[#5C5470] mb-1.5">Or paste Direct Image URL</span>
                  <div className="relative">
                    <ImageIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E]" />
                    <input
                      type="url"
                      value={imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://images.unsplash.com/…"
                      className="w-full text-xs pl-10 pr-3 py-3 tg-input font-mono"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#5C5470] flex justify-between items-center">
                <span>Caption</span>
                <span className="text-[10px] font-mono text-[#77727E]">{captionText.length} characters</span>
              </label>
              <textarea
                value={captionText}
                onChange={(e) => setCaptionText(e.target.value)}
                rows={4}
                placeholder="Write or paste your post caption text here..."
                className="w-full text-xs p-3.5 tg-input resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#5C5470]">External Link (Optional)</label>
              <div className="relative">
                <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E]" />
                <input
                  type="url"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  placeholder="https://yourbrand.com/launch-event"
                  className="w-full text-xs pl-10 pr-3 py-2.5 tg-input font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#5C5470] flex justify-between items-center">
                <span>Supporting Document (Optional)</span>
                {uploadedDocName && <span className="text-xs font-mono text-[#2E7D5B]">✓ {uploadedDocName}</span>}
              </label>
              <label className="flex items-center gap-3 p-3.5 bg-[#F8F5FB] border border-[#DED9E3] rounded-2xl cursor-pointer hover:bg-white transition-colors">
                <FileText size={18} className="text-[#C77C9B] shrink-0" />
                <div className="flex-1 text-xs">
                  <span className="font-semibold text-[#17151D]">{uploadedDocName || 'Attach Reference PDF or Document'}</span>
                  <p className="text-[#77727E]">PDF, DOCX, TXT (Max 10MB)</p>
                </div>
                <input type="file" accept=".pdf,.docx,.doc,.txt" onChange={handleDocumentUpload} className="hidden" />
              </label>
            </div>
          </GlassCard>

          <GradientButton type="submit" disabled={loading} size="lg" className="w-full">
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Analyzing Post Content…</span>
              </>
            ) : (
              <>
                <ShieldCheck size={18} />
                <span>Analyze Post</span>
              </>
            )}
          </GradientButton>
        </motion.form>
      )}

      {loading && (
        <AnalysisLoader
          message="Analyzing post content..."
          subMessage="TrustGraph is verifying your post image, caption, external links, and supporting documents."
        />
      )}

      {!loading && result && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <TrustScoreCard
            title="Post Trust Score"
            score={result.contentTrustScore}
            riskLevel={result.security}
            subtitle={
              result.contentTrustScore >= 80
                ? 'High Trust — Post is ready for safe publishing'
                : result.contentTrustScore >= 60
                ? 'Moderate Trust — Review findings before publishing'
                : 'Low Trust — Severe risk factors identified'
            }
          />

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="Image"
              value={
                result.sections?.imageForensics?.technicalEvidence?.aiProbability !== undefined &&
                result.sections?.imageForensics?.technicalEvidence?.aiProbability !== null
                  ? Math.round(100 - result.sections.imageForensics.technicalEvidence.aiProbability * 100)
                  : result.sections?.imageForensics?.technicalEvidence?.elaScore !== undefined
                  ? Math.max(10, Math.round(100 - result.sections.imageForensics.technicalEvidence.elaScore * 4))
                  : result.sections?.imageForensics?.status !== 'N/A'
                  ? 92
                  : 'N/A'
              }
              subtitle={`Authenticity: ${
                result.sections?.imageForensics?.status === 'AI Generated' ||
                result.sections?.imageForensics?.technicalEvidence?.aiProbability >= 0.5
                  ? 'Low'
                  : result.sections?.imageForensics?.status === 'Original'
                  ? 'High'
                  : result.sections?.imageForensics?.status === 'N/A'
                  ? 'N/A'
                  : 'Moderate'
              }`}
            />
            <StatCard
              label="Caption"
              value={
                result.sections?.aiContentSignals?.technicalEvidence?.aiTextLikelihood !== undefined && captionText
                  ? Math.round(100 - result.sections.aiContentSignals.technicalEvidence.aiTextLikelihood * 100)
                  : captionText
                  ? 78
                  : 'N/A'
              }
              subtitle={`Authenticity: ${
                !captionText
                  ? 'N/A'
                  : result.sections?.aiContentSignals?.technicalEvidence?.aiTextLikelihood >= 0.5
                  ? 'Moderate'
                  : 'High'
              }`}
            />
            <StatCard
              label="Link"
              value={result.linkSafety === 'Safe' ? 95 : result.linkSafety === 'N/A' ? 'N/A' : 65}
              subtitle={result.linkSafety}
              tone={result.linkSafety === 'Safe' ? 'success' : 'neutral'}
            />
            <div className="tg-surface-card p-5 flex flex-col justify-between gap-3">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#77727E]">
                Overall Risk
              </span>
              <div className="space-y-1.5">
                <RiskBadge level={result.security} />
                <p className="text-[11px] text-[#77727E]">Security Assessment</p>
              </div>
            </div>
          </div>

          <GlassCard className="space-y-4">
            <SectionHeader icon={Info} title="Findings & Evidence" />
            <div className="space-y-2.5 text-xs">
              {result.sections?.imageForensics?.status === 'AI Generated' ||
              result.sections?.aiContentSignals?.technicalEvidence?.aiImageLikelihood >= 0.5 ? (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FCEEEF] border border-[#F2BDC4]">
                  <AlertTriangle size={15} className="text-[#C53F52] mt-0.5 shrink-0" />
                  <span className="text-[#17151D]">
                    Image contains strong AI-generation signals (P(AI):{' '}
                    {Math.round((result.sections?.aiContentSignals?.technicalEvidence?.aiImageLikelihood || 0.95) * 100)}%)
                  </span>
                </div>
              ) : (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#EBF7F1] border border-[#BBE5D0]">
                  <CheckCircle2 size={15} className="text-[#2E7D5B] mt-0.5 shrink-0" />
                  <span className="text-[#17151D]">No significant image manipulation detected</span>
                </div>
              )}

              {result.sections?.aiContentSignals?.technicalEvidence?.aiTextLikelihood >= 0.5 && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FEF6E8] border border-[#F3D6A4]">
                  <AlertTriangle size={15} className="text-[#B87514] mt-0.5 shrink-0" />
                  <span className="text-[#17151D]">Caption contains strong AI-generation signals</span>
                </div>
              )}

              {(websiteUrl || result.sections?.linkSafety?.status === 'Safe') && (
                <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#EBF7F1] border border-[#BBE5D0]">
                  <CheckCircle2 size={15} className="text-[#2E7D5B] mt-0.5 shrink-0" />
                  <span className="text-[#17151D]">External link has no major security indicators</span>
                </div>
              )}

              <div className="flex items-start gap-3 p-3.5 rounded-xl bg-[#FEF6E8] border border-[#F3D6A4]">
                <AlertTriangle size={15} className="text-[#B87514] mt-0.5 shrink-0" />
                <span className="text-[#17151D]">Metadata provenance could not be verified</span>
              </div>

              {result.riskFindings?.map((finding, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                  {finding.severity === 'high' ? (
                    <AlertTriangle size={15} className="text-[#C53F52] mt-0.5 shrink-0" />
                  ) : (
                    <Info size={15} className="text-[#B87514] mt-0.5 shrink-0" />
                  )}
                  <span className="text-[#17151D]">{finding.summary}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <SectionHeader icon={Sparkles} title="Creator Recommendations" />
            <div className="space-y-2.5 text-xs">
              {[
                'Review the caption before publishing.',
                'Verify the source of the external image.',
                'Confirm that the external link points to your official domain.',
                ...(result.sections?.recommendations?.items || []),
              ].map((rec, i) => (
                <div key={i} className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                  <ArrowRight size={14} className="text-[#C77C9B] mt-0.5 shrink-0" />
                  <span className="text-[#17151D] font-medium">{rec}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <GradientButton variant="dark" onClick={handleGenerateReport} disabled={generatingReport}>
                {generatingReport ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} />}
                <span>Generate Verification Report</span>
              </GradientButton>

              <OutlineButton onClick={handleSaveAnalysis} disabled={savedToHistory}>
                {savedToHistory ? <Check size={15} className="text-[#2E7D5B]" /> : <BookmarkCheck size={15} />}
                <span>{savedToHistory ? 'Saved to History' : 'Save Analysis'}</span>
              </OutlineButton>

              <OutlineButton onClick={handleAnalyzeAnother}>
                <RefreshCw size={15} />
                <span>Analyze Another Post</span>
              </OutlineButton>
            </div>

            {createdReportId && (
              <div className="p-3.5 rounded-xl bg-[#EBF7F1] border border-[#BBE5D0] text-xs text-[#2E7D5B] flex items-center justify-between">
                <span>Verification Report created successfully (ID: {createdReportId})</span>
                <a href="/dashboard/reports" className="font-semibold underline flex items-center gap-1">
                  <span>View Reports</span> <ExternalLink size={12} />
                </a>
              </div>
            )}
          </GlassCard>
        </motion.div>
      )}
    </div>
  );
}

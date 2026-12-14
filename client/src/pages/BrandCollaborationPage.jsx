import React, { useState } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Globe,
  FileText,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  Info,
  RefreshCw,
  FileSpreadsheet,
  Loader2,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Link as LinkIcon,
} from 'lucide-react';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  PageHeader,
  GlassCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  TrustScoreCard,
} from '../components/ui';

export default function BrandCollaborationPage() {
  const { showToast } = useErrorLogs();

  const [brandWebsiteUrl, setBrandWebsiteUrl] = useState('');
  const [collaborationText, setCollaborationText] = useState('');
  const [contactUrl, setContactUrl] = useState('');
  const [contractFileId, setContractFileId] = useState(null);
  const [contractFileName, setContractFileName] = useState('');
  const [logoFileId, setLogoFileId] = useState(null);
  const [logoFileName, setLogoFileName] = useState('');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [generatingReport, setGeneratingReport] = useState(false);
  const [createdReportId, setCreatedReportId] = useState(null);

  const handleContractUpload = async (e) => {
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
        setContractFileId(res.data.data._id);
        setContractFileName(file.name);
        showToast(`Contract uploaded: ${file.name}`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Contract upload failed.', 'error');
    }
  };

  const handleLogoUpload = async (e) => {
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
        setLogoFileId(res.data.data._id);
        setLogoFileName(file.name);
        showToast(`Logo uploaded: ${file.name}`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Logo upload failed.', 'error');
    }
  };

  const handleAnalyzeCollaboration = async (e) => {
    if (e) e.preventDefault();

    if (!brandWebsiteUrl.trim() && !collaborationText.trim() && !contractFileId && !logoFileId && !contactUrl.trim()) {
      showToast('Please provide at least one sponsorship item (Website, Message, Contract, or Logo) to analyze.', 'error');
      return;
    }

    setLoading(true);
    setResult(null);
    setCreatedReportId(null);

    try {
      const payload = {
        brandWebsiteUrl: brandWebsiteUrl.trim(),
        collaborationText: collaborationText.trim(),
        contractFileId,
        logoImageFileId: logoFileId,
        contactUrl: contactUrl.trim(),
      };

      const res = await api.post('/creator/collaboration', payload);
      if (res.data?.success && res.data?.data) {
        setResult(res.data.data);
        showToast(`Collaboration Evaluation Complete! Score: ${res.data.data.collaborationTrustScore}/100`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Collaboration evaluation failed.', 'error');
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
        title: 'Brand Sponsorship Audit Report',
        summary: `Sponsorship evaluation result: ${result.verdict}. Collaboration Trust Score: ${result.collaborationTrustScore}/100.`,
        contentTrustScore: result.collaborationTrustScore,
        riskCategory: result.collaborationTrustScore < 50 ? 'high' : result.collaborationTrustScore < 80 ? 'medium' : 'low',
        recommendations: [result.recommendation, ...(result.redFlags || [])],
      });

      if (res.data?.success && res.data?.data) {
        setCreatedReportId(res.data.data._id);
        showToast('Report generated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Report generation failed.', 'error');
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleReset = () => {
    setBrandWebsiteUrl('');
    setCollaborationText('');
    setContactUrl('');
    setContractFileId(null);
    setContractFileName('');
    setLogoFileId(null);
    setLogoFileName('');
    setResult(null);
    setCreatedReportId(null);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-8">
      <PageHeader
        eyebrow="Sponsorship Forensics"
        icon={Briefcase}
        title="Brand Collaboration Check"
        description="Evaluate whether a sponsorship or collaboration request appears legitimate before interacting."
      />

      {!result && (
        <motion.form initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleAnalyzeCollaboration} className="space-y-6">
          <GlassCard className="space-y-5">
            <SectionHeader icon={Sparkles} title="Sponsorship & Collaboration Details" />

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#5C5470]">Brand Website URL</label>
              <div className="relative">
                <Globe size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E]" />
                <input
                  type="url"
                  value={brandWebsiteUrl}
                  onChange={(e) => setBrandWebsiteUrl(e.target.value)}
                  placeholder="https://brand-official.com"
                  className="w-full text-xs pl-10 pr-3 py-2.5 tg-input font-mono"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#5C5470] flex justify-between items-center">
                <span>Collaboration Email / Message Text</span>
                <span className="text-[10px] font-mono text-[#77727E]">{collaborationText.length} characters</span>
              </label>
              <textarea
                value={collaborationText}
                onChange={(e) => setCollaborationText(e.target.value)}
                rows={4}
                placeholder="Paste the pitch email, direct message, or offer proposal details here..."
                className="w-full text-xs p-3.5 tg-input resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#5C5470] flex justify-between items-center">
                <span>Attached Contract / Document</span>
                {contractFileName && <span className="text-xs font-mono text-[#2E7D5B]">✓ {contractFileName}</span>}
              </label>
              <label className="flex items-center gap-3 p-3.5 bg-[#F8F5FB] border border-[#DED9E3] rounded-2xl cursor-pointer hover:bg-white transition-colors">
                <FileText size={18} className="text-[#C77C9B] shrink-0" />
                <div className="flex-1 text-xs">
                  <span className="font-semibold text-[#17151D]">{contractFileName || 'Attach PDF Agreement or Contract (Optional)'}</span>
                  <p className="text-[#77727E]">PDF, DOCX, TXT (Max 10MB)</p>
                </div>
                <input type="file" accept=".pdf,.docx,.doc,.txt" onChange={handleContractUpload} className="hidden" />
              </label>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5C5470] flex justify-between items-center">
                  <span>Brand Logo / Image</span>
                  {logoFileName && <span className="text-xs font-mono text-[#2E7D5B]">✓ {logoFileName}</span>}
                </label>
                <label className="flex items-center gap-3 p-3.5 bg-[#F8F5FB] border border-[#DED9E3] rounded-2xl cursor-pointer hover:bg-white transition-colors">
                  <ImageIcon size={18} className="text-[#C77C9B] shrink-0" />
                  <div className="flex-1 text-xs">
                    <span className="font-semibold text-[#17151D]">{logoFileName || 'Upload Logo Image (Optional)'}</span>
                    <p className="text-[#77727E]">PNG, JPEG, WEBP</p>
                  </div>
                  <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
                </label>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-[#5C5470]">Optional Contact / Form URL</label>
                <div className="relative">
                  <LinkIcon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E]" />
                  <input
                    type="url"
                    value={contactUrl}
                    onChange={(e) => setContactUrl(e.target.value)}
                    placeholder="https://brand-official.com/contact"
                    className="w-full text-xs pl-10 pr-3 py-3 tg-input font-mono"
                  />
                </div>
              </div>
            </div>
          </GlassCard>

          <GradientButton type="submit" disabled={loading} size="lg" className="w-full">
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>Evaluating Collaboration Security…</span>
              </>
            ) : (
              <>
                <Briefcase size={18} />
                <span>Analyze Collaboration</span>
              </>
            )}
          </GradientButton>
        </motion.form>
      )}

      {loading && (
        <AnalysisLoader
          message="Evaluating Collaboration Security..."
          subMessage="TrustGraph is auditing the brand website, proposal text, contract, and sponsorship credentials."
        />
      )}

      {!loading && result && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <TrustScoreCard
            title="Collaboration Trust Score"
            score={result.collaborationTrustScore}
            riskLevel={
              result.collaborationTrustScore < 50 ? 'HIGH' : result.collaborationTrustScore < 80 ? 'MEDIUM' : 'LOW'
            }
            subtitle={`Verdict: ${result.verdict}`}
          />

          <GlassCard className="space-y-4">
            <SectionHeader icon={Info} title="Verification Checks" />
            <div className="space-y-2.5">
              {result.checks?.map((check, idx) => (
                <div
                  key={idx}
                  className="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-xs"
                >
                  <span className="font-semibold text-[#17151D]">{check.name}</span>
                  {check.status === 'pass' ? (
                    <span className="text-[#2E7D5B] font-semibold flex items-center gap-1.5">
                      <CheckCircle2 size={15} />
                      <span>{check.detail}</span>
                    </span>
                  ) : (
                    <span className="text-[#B87514] font-semibold flex items-center gap-1.5">
                      <AlertTriangle size={15} />
                      <span>{check.detail}</span>
                    </span>
                  )}
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <SectionHeader icon={AlertCircle} title="Potential Red Flags" />
            <div className="space-y-2">
              {result.redFlags?.map((flag, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3.5 rounded-xl bg-[#FCEEEF] border border-[#F2BDC4] text-xs text-[#C53F52] font-medium"
                >
                  <AlertTriangle size={14} className="shrink-0" />
                  <span className="capitalize">{flag}</span>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard className="space-y-3">
            <SectionHeader icon={Sparkles} title="Creator Recommendation" />
            <div className="p-4 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-xs text-[#17151D] font-medium leading-relaxed">
              "{result.recommendation}"
            </div>
            <p className="text-[11px] text-[#77727E] italic">
              Note: TrustGraph provides risk indicators based on multi-modal telemetry and does not make definitive legal claims.
            </p>
          </GlassCard>

          <GlassCard className="flex flex-wrap items-center justify-between gap-3">
            <GradientButton variant="dark" onClick={handleGenerateReport} disabled={generatingReport}>
              {generatingReport ? <Loader2 size={15} className="animate-spin" /> : <FileSpreadsheet size={15} />}
              <span>Generate Report</span>
            </GradientButton>

            <OutlineButton onClick={handleReset}>
              <RefreshCw size={15} />
              <span>Analyze Another Collaboration</span>
            </OutlineButton>
          </GlassCard>

          {createdReportId && (
            <div className="p-3.5 rounded-xl bg-[#EBF7F1] border border-[#BBE5D0] text-xs text-[#2E7D5B] flex items-center justify-between">
              <span>Sponsorship Audit Report created successfully (ID: {createdReportId})</span>
              <a href="/dashboard/reports" className="font-semibold underline flex items-center gap-1">
                <span>View Reports</span> <ExternalLink size={12} />
              </a>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Instagram,
  Image as ImageIcon,
  Type,
  Globe,
  FileText,
  Layers,
  Upload,
  Link as LinkIcon,
  CheckCircle,
  RotateCcw,
  FileSpreadsheet,
  Eye,
  ChevronDown,
  ChevronUp,
  Check,
  Loader2,
  Briefcase,
} from 'lucide-react';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  PageHeader,
  GlassCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  TrustScoreCard,
  StatusBadge,
  Modal,
  UploadPanel,
} from '../components/ui';

export default function CreatorWorkspacePage() {
  const { showToast } = useErrorLogs();
  const navigate = useNavigate();

  const [inputMode, setInputMode] = useState('package');

  const [instagramUrl, setInstagramUrl] = useState('');
  const [captionText, setCaptionText] = useState('');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [uploadedFileId, setUploadedFileId] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedDocumentId, setUploadedDocumentId] = useState(null);
  const [uploadedDocName, setUploadedDocName] = useState('');

  const [fetchingInstagram, setFetchingInstagram] = useState(false);
  const [instagramData, setInstagramData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [showTechnicalDetails, setShowTechnicalDetails] = useState(false);
  const [showFullAnalysisModal, setShowFullAnalysisModal] = useState(false);
  const [activeSectionTab, setActiveSectionTab] = useState('authenticity');
  const [generatingReport, setGeneratingReport] = useState(false);
  const [createdReport, setCreatedReport] = useState(null);

  const handleFetchInstagram = async () => {
    if (!instagramUrl || !instagramUrl.trim()) {
      showToast('Please enter a valid Instagram post URL.', 'error');
      return;
    }

    setFetchingInstagram(true);
    try {
      const res = await api.post('/creator/instagram-fetch', { url: instagramUrl.trim() });
      if (res.data?.success && res.data?.data) {
        const post = res.data.data;
        setInstagramData(post);

        if (post.caption && !captionText) setCaptionText(post.caption);
        if (post.imageUrl && !imageUrl) setImageUrl(post.imageUrl);
        if (post.externalLink && !websiteUrl) setWebsiteUrl(post.externalLink);

        showToast(`Instagram post imported (@${post.author?.username || 'creator'})`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to resolve Instagram post details.', 'error');
    } finally {
      setFetchingInstagram(false);
    }
  };

  const handleFileUpload = async (e, type = 'image') => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append(type === 'image' ? 'image' : 'file', file);

    try {
      showToast(`Uploading ${file.name}...`, 'info');
      const res = await api.post('/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success && res.data?.data) {
        const uploaded = res.data.data;
        if (type === 'image') {
          setUploadedFileId(uploaded._id);
          setUploadedFileName(file.name);
          if (uploaded.fileUrl) setImageUrl(uploaded.fileUrl);
        } else {
          setUploadedDocumentId(uploaded._id);
          setUploadedDocName(file.name);
        }
        showToast(`Uploaded ${file.name} successfully`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'File upload failed.', 'error');
    }
  };

  const handleAnalyzePackage = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    const payload = {
      mode: inputMode,
      imageFileId: uploadedFileId,
      imageUrl: imageUrl.trim() || null,
      caption: captionText.trim() || null,
      websiteUrl: websiteUrl.trim() || null,
      documentFileId: uploadedDocumentId,
      instagramUrl: instagramUrl.trim() || null,
    };

    try {
      const res = await api.post('/creator/package', payload);
      if (res.data?.success && res.data?.data) {
        setAnalysisResult(res.data.data);
        showToast(`Content Verification Complete! Score: ${res.data.data.contentTrustScore}/100`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Content verification pipeline failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateReport = async () => {
    if (!analysisResult) return;
    setGeneratingReport(true);
    try {
      const res = await api.post('/creator/report', {
        analysisId: analysisResult.analysisId,
        contentTrustScore: analysisResult.contentTrustScore,
        riskCategory: analysisResult.security === 'High Risk' ? 'high' : 'low',
        recommendations: analysisResult.sections?.recommendations?.items || [],
      });

      if (res.data?.success && res.data?.data) {
        setCreatedReport(res.data.data);
        showToast('Creator Verification Report generated successfully!', 'success');
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate verification report.', 'error');
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleResetForm = () => {
    setAnalysisResult(null);
    setInstagramData(null);
    setInstagramUrl('');
    setCaptionText('');
    setWebsiteUrl('');
    setImageUrl('');
    setUploadedFileId(null);
    setUploadedFileName('');
    setUploadedDocumentId(null);
    setUploadedDocName('');
    setCreatedReport(null);
    showToast('Creator Workspace reset.', 'info');
  };

  const modeOptions = [
    { id: 'package', title: 'FULL PACKAGE', icon: Layers, badge: 'CORE', desc: 'Verify Image + Caption + Link + Document together' },
    { id: 'social_post', title: 'Social Post', icon: Instagram, desc: 'Paste Instagram post or reel link' },
    { id: 'brand_collaboration', title: 'Collaboration', icon: Briefcase, badge: 'CHECK', desc: 'Evaluate sponsorship pitch & agreement', link: '/dashboard/brand-collaboration' },
    { id: 'image', title: 'Image Only', icon: ImageIcon, desc: 'EXIF metadata & Error Level Analysis' },
    { id: 'caption', title: 'Caption / Text', icon: Type, desc: 'AI writing signals & phishing checks' },
    { id: 'website', title: 'Website / Link', icon: Globe, desc: 'SSL certificate & link safety check' },
    { id: 'document', title: 'Document', icon: FileText, desc: 'Document integrity & metadata scan' },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      <PageHeader
        eyebrow="Creator Intelligence"
        icon={Sparkles}
        title="Creator Workspace"
        description="Unified multi-modal content verification workflow for creators, brands, and media teams."
        actions={
          analysisResult && (
            <OutlineButton size="sm" onClick={handleResetForm}>
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Analyze Another Post</span>
            </OutlineButton>
          )
        }
      />

      {/* Input Mode Selector */}
      <div className="space-y-3">
        <label className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.16em] block">
          Choose Verification Input Mode
        </label>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3">
          {modeOptions.map((opt) => {
            const Icon = opt.icon;
            const isSelected = inputMode === opt.id;
            return (
              <button
                type="button"
                key={opt.id}
                onClick={() => (opt.link ? navigate(opt.link) : setInputMode(opt.id))}
                className={`relative flex flex-col justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-[#C77C9B] bg-white shadow-sm ring-1 ring-[#C77C9B]'
                    : 'border-[#DED9E3] bg-white/75 hover:border-[#C77C9B]/50 hover:bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <Icon className={`w-4 h-4 ${isSelected ? 'text-[#C77C9B]' : 'text-[#77727E]'}`} />
                    {opt.badge && (
                      <span className="px-1.5 py-0.5 text-[9px] font-mono font-bold rounded-full bg-[#17151D] text-white">
                        {opt.badge}
                      </span>
                    )}
                  </div>
                  <h3 className="font-display text-xs font-semibold text-[#17151D]">{opt.title}</h3>
                  <p className="text-[10px] text-[#77727E] mt-1 line-clamp-2">{opt.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Content Input Form Section */}
      <GlassCard className="space-y-6">
        <SectionHeader icon={Layers} title="Configure Content Package Details" />

        {(inputMode === 'social_post' || inputMode === 'package') && (
          <div className="space-y-2.5">
            <label className="text-xs font-semibold text-[#5C5470] flex items-center space-x-1.5">
              <Instagram className="w-4 h-4 text-[#C77C9B]" />
              <span>Instagram Post or Reel URL (Optional Import)</span>
            </label>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
              <input
                type="url"
                placeholder="https://www.instagram.com/p/C9xL8mOP2kL/ or @creator_handle"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                className="flex-1 px-3.5 py-2.5 tg-input text-xs font-mono"
              />
              <OutlineButton
                onClick={handleFetchInstagram}
                disabled={fetchingInstagram}
                size="md"
              >
                {fetchingInstagram ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#C77C9B]" />
                ) : (
                  <Instagram className="w-4 h-4 text-[#C77C9B]" />
                )}
                <span>Fetch Post</span>
              </OutlineButton>
            </div>

            {instagramData && (
              <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3.5 rounded-2xl bg-[#F8F5FB] border border-[#DED9E3] flex items-center space-x-4 mt-2"
              >
                {instagramData.imageUrl && (
                  <img
                    src={instagramData.imageUrl}
                    alt="Post Preview"
                    className="w-14 h-14 rounded-xl object-cover border border-[#DED9E3]"
                  />
                )}
                <div className="flex-1 text-xs space-y-1 min-w-0">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-[#17151D]">@{instagramData.author?.username}</span>
                    {instagramData.author?.isVerified && (
                      <CheckCircle className="w-3.5 h-3.5 text-[#2E7D5B]" />
                    )}
                  </div>
                  <p className="text-[#77727E] line-clamp-2">{instagramData.caption}</p>
                </div>
              </motion.div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {(inputMode === 'package' || inputMode === 'image' || inputMode === 'social_post') && (
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-[#5C5470] flex items-center space-x-1.5">
                  <ImageIcon className="w-4 h-4 text-[#C77C9B]" />
                  <span>Upload Image File for Forensics</span>
                </label>
                <UploadPanel
                  id="image-upload-input"
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'image')}
                  icon={Upload}
                  title="Drop photo here or click to browse"
                  subtitle="Supports JPG, PNG, WEBP (EXIF & ELA metadata scan)"
                  selectedLabel={uploadedFileName}
                  className="p-5"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#5C5470] flex items-center space-x-1.5">
                  <LinkIcon className="w-4 h-4 text-[#C77C9B]" />
                  <span>Image Direct URL (Optional)</span>
                </label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/photo-..."
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 tg-input text-xs font-mono"
                />
              </div>
            </div>
          )}

          {(inputMode === 'package' || inputMode === 'caption' || inputMode === 'social_post' || inputMode === 'website') && (
            <div className="space-y-4">
              {(inputMode === 'package' || inputMode === 'caption' || inputMode === 'social_post') && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-[#5C5470] flex items-center space-x-1.5">
                      <Type className="w-4 h-4 text-[#C77C9B]" />
                      <span>Post Caption &amp; Text Content</span>
                    </label>
                    <span className="text-[10px] font-mono text-[#77727E]">{captionText.length} chars</span>
                  </div>
                  <textarea
                    rows={5}
                    placeholder="Enter your post caption, promotional details, or announcement text here..."
                    value={captionText}
                    onChange={(e) => setCaptionText(e.target.value)}
                    className="w-full px-3.5 py-2.5 tg-input text-xs"
                  />
                </div>
              )}

              {(inputMode === 'package' || inputMode === 'website' || inputMode === 'social_post') && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#5C5470] flex items-center space-x-1.5">
                    <Globe className="w-4 h-4 text-[#C77C9B]" />
                    <span>External Link / Bio URL</span>
                  </label>
                  <input
                    type="url"
                    placeholder="https://brand-promo-site.com/offer"
                    value={websiteUrl}
                    onChange={(e) => setWebsiteUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 tg-input text-xs font-mono"
                  />
                </div>
              )}
            </div>
          )}

          {(inputMode === 'package' || inputMode === 'document') && (
            <div className="md:col-span-2 space-y-2 border-t border-[#DED9E3] pt-4">
              <label className="text-xs font-semibold text-[#5C5470] flex items-center space-x-1.5">
                <FileText className="w-4 h-4 text-[#C77C9B]" />
                <span>Reference Document (Optional PDF / DOCX)</span>
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <input
                  type="file"
                  accept=".pdf,.docx,.doc,.txt"
                  onChange={(e) => handleFileUpload(e, 'document')}
                  className="hidden"
                  id="doc-upload-input"
                />
                <label
                  htmlFor="doc-upload-input"
                  className="px-4 py-2.5 bg-[#F8F5FB] hover:bg-white text-[#17151D] text-xs font-semibold rounded-xl border border-[#DED9E3] cursor-pointer flex items-center space-x-2 transition-colors"
                >
                  <Upload className="w-4 h-4 text-[#C77C9B]" />
                  <span>{uploadedDocName || 'Attach Document'}</span>
                </label>
                {uploadedDocName && (
                  <StatusBadge status="success">
                    <Check className="w-3 h-3" />
                    <span>Document Attached</span>
                  </StatusBadge>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="pt-4 border-t border-[#DED9E3] flex justify-end">
          <GradientButton onClick={handleAnalyzePackage} disabled={loading} size="lg">
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Verifying Content Package...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 stroke-[2]" />
                <span>Verify Entire Content Package</span>
              </>
            )}
          </GradientButton>
        </div>
      </GlassCard>

      {loading && (
        <AnalysisLoader
          message="Verifying Content Package..."
          subMessage="TrustGraph is executing multi-modal forensic, text, link, and document verification."
        />
      )}

      {!loading && analysisResult && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            <TrustScoreCard
              className="lg:col-span-6"
              title="Content Trust Score"
              score={analysisResult.contentTrustScore}
              riskLevel={
                analysisResult.contentTrustScore >= 80
                  ? 'LOW'
                  : analysisResult.contentTrustScore >= 60
                  ? 'MEDIUM'
                  : 'HIGH'
              }
              confidence={Math.round((analysisResult.confidenceScore || 0.85) * 100)}
              subtitle="Multi-modal creator verification complete."
            />

            <GlassCard className="lg:col-span-6 flex flex-col justify-between gap-4">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {[
                  { label: 'Authenticity', value: analysisResult.authenticity },
                  { label: 'Security', value: analysisResult.security },
                  { label: 'AI Signal', value: analysisResult.aiGenerationSignal },
                  { label: 'Link Safety', value: analysisResult.linkSafety },
                  { label: 'Content Risks', value: `${analysisResult.contentRisksCount} findings` },
                ].map((m) => (
                  <div key={m.label} className="p-3 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                    <span className="text-[9px] font-mono font-semibold text-[#77727E] uppercase block">
                      {m.label}
                    </span>
                    <span className="font-display text-xs font-semibold text-[#17151D]">{m.value}</span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#DED9E3]">
                <OutlineButton size="sm" onClick={() => setShowFullAnalysisModal(true)}>
                  <Eye className="w-3.5 h-3.5 text-[#C77C9B]" />
                  <span>Full Analysis</span>
                </OutlineButton>
                <GradientButton size="sm" onClick={handleGenerateReport} disabled={generatingReport}>
                  {generatingReport ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <FileSpreadsheet className="w-3.5 h-3.5" />}
                  <span>Generate Report</span>
                </GradientButton>
                <OutlineButton size="sm" onClick={() => showToast('Saved to Audit History', 'success')}>
                  <CheckCircle className="w-3.5 h-3.5 text-[#2E7D5B]" />
                  <span>Save</span>
                </OutlineButton>
              </div>
            </GlassCard>
          </div>

          {createdReport && (
            <div className="p-4 rounded-2xl bg-[#EBF7F1] border border-[#BBE5D0] text-xs text-[#2E7D5B] flex items-center justify-between">
              <span>Verification report created successfully.</span>
              <button
                type="button"
                onClick={() => navigate('/dashboard/reports')}
                className="font-semibold underline cursor-pointer"
              >
                Open Reports →
              </button>
            </div>
          )}

          {/* Evidence Tabs */}
          <GlassCard className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#DED9E3] pb-3">
              <div className="flex space-x-1 overflow-x-auto pb-1 sm:pb-0">
                {['authenticity', 'security', 'aiContentSignals', 'imageForensics', 'textAnalysis', 'linkSafety', 'recommendations'].map((tabKey) => {
                  const titleMap = {
                    authenticity: 'AUTHENTICITY',
                    security: 'SECURITY',
                    aiContentSignals: 'AI SIGNALS',
                    imageForensics: 'IMAGE FORENSICS',
                    textAnalysis: 'TEXT ANALYSIS',
                    linkSafety: 'LINK SAFETY',
                    recommendations: 'RECOMMENDATIONS',
                  };
                  const isActive = activeSectionTab === tabKey;
                  return (
                    <button
                      type="button"
                      key={tabKey}
                      onClick={() => setActiveSectionTab(tabKey)}
                      className={`px-3 py-2 text-[11px] font-mono font-semibold rounded-xl transition-all whitespace-nowrap cursor-pointer ${
                        isActive
                          ? 'bg-[#17151D] text-white shadow-xs'
                          : 'text-[#77727E] hover:text-[#17151D] hover:bg-[#F0EAF4]'
                      }`}
                    >
                      {titleMap[tabKey]}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setShowTechnicalDetails(!showTechnicalDetails)}
                className="text-xs font-semibold text-[#C77C9B] hover:underline flex items-center space-x-1 shrink-0 cursor-pointer"
              >
                <span>{showTechnicalDetails ? 'Hide Technical Evidence' : 'Show Technical Evidence'}</span>
                {showTechnicalDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>

            {activeSectionTab === 'recommendations' ? (
              <div className="space-y-3">
                <h3 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                  Creator Recommendations
                </h3>
                <ul className="space-y-2">
                  {(analysisResult.sections?.recommendations?.items || []).map((rec, i) => (
                    <li key={i} className="flex items-start space-x-2.5 p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-xs text-[#17151D]">
                      <Sparkles className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              analysisResult.sections?.[activeSectionTab] && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <h3 className="font-display text-sm font-semibold text-[#17151D]">
                      {analysisResult.sections[activeSectionTab].title}
                    </h3>
                    <StatusBadge status="lavender">{analysisResult.sections[activeSectionTab].status}</StatusBadge>
                  </div>

                  <p className="text-xs text-[#5C5470] bg-[#F8F5FB] p-4 rounded-xl border border-[#DED9E3] leading-relaxed">
                    {analysisResult.sections[activeSectionTab].summary}
                  </p>

                  <div className="space-y-2">
                    <h4 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.14em]">
                      Verified Evidence
                    </h4>
                    {(analysisResult.sections[activeSectionTab].evidence || []).map((ev, i) => (
                      <div key={i} className="flex items-center space-x-2.5 text-xs text-[#17151D] p-3 rounded-xl border border-[#DED9E3] bg-white">
                        <CheckCircle className="w-4 h-4 text-[#2E7D5B] shrink-0" />
                        <span>{ev}</span>
                      </div>
                    ))}
                  </div>

                  {showTechnicalDetails && analysisResult.sections[activeSectionTab].technicalEvidence && (
                    <div className="p-4 rounded-2xl bg-[#17151D] text-white space-y-2 font-mono text-[11px]">
                      <span className="text-[#E5A2BA] font-semibold uppercase tracking-wider block text-[10px]">
                        Technical Evidence Log
                      </span>
                      <pre className="overflow-x-auto text-[#E5E3EA]">
                        {JSON.stringify(analysisResult.sections[activeSectionTab].technicalEvidence, null, 2)}
                      </pre>
                    </div>
                  )}
                </div>
              )
            )}
          </GlassCard>
        </motion.div>
      )}

      <Modal
        isOpen={showFullAnalysisModal && Boolean(analysisResult)}
        onClose={() => setShowFullAnalysisModal(false)}
        title="Full Technical Forensic Analysis"
        maxWidth="max-w-2xl"
        footer={
          <div className="flex justify-end">
            <GradientButton size="sm" onClick={() => setShowFullAnalysisModal(false)}>
              Close
            </GradientButton>
          </div>
        }
      >
        <pre className="p-4 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-[11px] font-mono text-[#17151D] overflow-x-auto">
          {JSON.stringify(analysisResult, null, 2)}
        </pre>
      </Modal>
    </div>
  );
}

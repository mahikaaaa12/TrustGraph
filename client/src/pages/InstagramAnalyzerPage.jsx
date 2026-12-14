import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  Instagram,
  Link2,
  Shield,
  AlertTriangle,
  CheckCircle,
  Info,
  ExternalLink,
  Unlink,
  RefreshCw,
  Image,
  FileText,
  Activity,
  Upload,
  Loader2,
  Wifi,
  WifiOff,
  Eye,
  EyeOff,
} from 'lucide-react';
import api from '../services/api';
import {
  PageHeader,
  GlassCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  StatusBadge,
  TrustScoreCard,
  ErrorState,
} from '../components/ui';

const SCORE_LABEL = (score) => {
  if (score >= 80) return 'High';
  if (score >= 60) return 'Moderate';
  if (score >= 40) return 'Low';
  return 'Very Low';
};

function ConnectSection({ configStatus, connectionStatus, onConnect, onDisconnect, loading }) {
  const isLiveConfigured = configStatus?.configured;
  const isConnected = connectionStatus?.connected;

  return (
    <div className="space-y-4">
      <div
        className={`flex items-start gap-3 p-4 rounded-2xl border text-xs ${
          isLiveConfigured
            ? 'bg-[#EBF7F1] border-[#BBE5D0] text-[#2E7D5B]'
            : 'bg-[#FEF6E8] border-[#F3D6A4] text-[#B87514]'
        }`}
      >
        {isLiveConfigured ? (
          <Wifi size={16} className="mt-0.5 shrink-0" />
        ) : (
          <WifiOff size={16} className="mt-0.5 shrink-0" />
        )}
        <div>
          <p className="font-display font-semibold text-sm">
            {isLiveConfigured ? 'Instagram Graph API — Configured' : 'Instagram Graph API — Not Configured'}
          </p>
          <p className="text-[#5C5470] mt-1 leading-relaxed">
            {isLiveConfigured
              ? 'Live API access is enabled. Connect your Instagram Professional account below.'
              : 'INSTAGRAM_APP_ID / INSTAGRAM_APP_SECRET are not set. You can still use Manual Import mode to analyze Instagram content.'}
          </p>
        </div>
      </div>

      {isConnected ? (
        <div className="p-4 rounded-2xl border border-[#DED9E3] bg-[#F8F5FB]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white shadow-xs"
                style={{ background: 'linear-gradient(135deg, #C77C9B, #E5A2BA)' }}
              >
                <Instagram size={18} />
              </div>
              <div>
                <p className="font-display font-semibold text-[#17151D] text-sm">
                  @{connectionStatus.username || 'connected'}
                </p>
                <p className="text-xs font-mono text-[#77727E]">
                  {connectionStatus.daysUntilExpiry !== null
                    ? `Token expires in ${connectionStatus.daysUntilExpiry} days`
                    : 'Connected'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDisconnect}
              disabled={loading}
              className="flex items-center gap-1.5 text-xs text-[#C53F52] hover:bg-[#FCEEEF] font-semibold px-3.5 py-2 rounded-xl border border-[#F2BDC4] transition-colors cursor-pointer"
            >
              <Unlink size={13} />
              <span>Disconnect</span>
            </button>
          </div>
          {connectionStatus.tokenWarning && (
            <div className="mt-3 flex items-center gap-2 text-xs text-[#B87514] bg-[#FEF6E8] border border-[#F3D6A4] px-3 py-2 rounded-xl">
              <AlertTriangle size={13} />
              <span>Your Instagram token expires soon. Reconnect to avoid interruptions.</span>
            </div>
          )}
        </div>
      ) : isLiveConfigured ? (
        <GradientButton onClick={onConnect} disabled={loading} size="lg" className="w-full">
          {loading ? <Loader2 size={16} className="animate-spin" /> : <Instagram size={16} />}
          <span>Connect Instagram Professional Account</span>
        </GradientButton>
      ) : null}

      {!isLiveConfigured && (
        <div className="p-5 rounded-2xl border border-dashed border-[#D3C8DF] bg-[#F8F5FB] text-center space-y-1">
          <Upload size={20} className="mx-auto text-[#C77C9B] mb-1" />
          <p className="font-display text-sm font-semibold text-[#17151D]">Manual Content Import</p>
          <p className="text-xs text-[#77727E]">
            Provide your Instagram content below to analyze it through TrustGraph.
          </p>
        </div>
      )}
    </div>
  );
}

function MediaGrid({ media, onSelect, selectedId }) {
  if (!media?.length) return null;
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {media.map((item) => (
        <button
          type="button"
          key={item.id}
          onClick={() => onSelect(item)}
          className={`relative rounded-2xl overflow-hidden border-2 transition-all text-left bg-white cursor-pointer ${
            selectedId === item.id
              ? 'border-[#C77C9B] ring-2 ring-[#C77C9B]/25 shadow-sm'
              : 'border-[#DED9E3] hover:border-[#C77C9B]/50'
          }`}
        >
          {item.mediaUrl ? (
            <img
              src={item.mediaUrl}
              alt={item.caption?.substring(0, 30) || 'Instagram post'}
              className="w-full aspect-square object-cover"
            />
          ) : (
            <div className="w-full aspect-square bg-[#F0EAF4] flex items-center justify-center">
              <Image size={24} className="text-[#77727E]" />
            </div>
          )}
          <div className="p-2.5">
            <p className="text-xs text-[#17151D] line-clamp-2">{item.caption || 'No caption'}</p>
            <p className="text-[10px] font-mono text-[#77727E] mt-1 uppercase">{item.mediaType}</p>
          </div>
          {selectedId === item.id && (
            <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-[#C77C9B] flex items-center justify-center shadow">
              <CheckCircle size={13} className="text-white" />
            </div>
          )}
        </button>
      ))}
    </div>
  );
}

function AnalysisResult({ result, onReset }) {
  const [showTechnical, setShowTechnical] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');

  const score = result?.contentTrustScore ?? result?.overallTrustScore ?? 0;

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'image', label: 'Image' },
    { id: 'caption', label: 'Caption' },
    { id: 'link', label: 'Link Safety' },
    { id: 'recommendations', label: 'Actions' },
  ];

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
      <TrustScoreCard
        title="Instagram Content Trust Score"
        score={score}
        riskLevel={score >= 75 ? 'LOW' : score >= 50 ? 'MEDIUM' : 'HIGH'}
        subtitle="Multi-modal verification across image, caption, and external link signals."
      />

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="tg-surface-card p-4 text-center space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#77727E] block">Authenticity</span>
          <span className="font-display text-sm font-semibold text-[#17151D]">
            {SCORE_LABEL(result?.authenticity?.score ?? score)}
          </span>
        </div>
        <div className="tg-surface-card p-4 text-center space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#77727E] block">AI Signals</span>
          <span className="font-display text-sm font-semibold text-[#17151D]">
            {result?.aiSignals?.classification || 'Low'}
          </span>
        </div>
        <div className="tg-surface-card p-4 text-center space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#77727E] block">Link Safety</span>
          <span className={`font-display text-sm font-semibold ${result?.linkSafety?.safe ? 'text-[#2E7D5B]' : 'text-[#C53F52]'}`}>
            {result?.linkSafety?.label || 'Safe'}
          </span>
        </div>
        <div className="tg-surface-card p-4 text-center space-y-1">
          <span className="text-[10px] font-mono uppercase text-[#77727E] block">Security</span>
          <span className="font-display text-sm font-semibold text-[#17151D]">
            {result?.security?.riskLevel || 'Low Risk'}
          </span>
        </div>
      </div>

      {result?.instagramSource && (
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#77727E] px-1 font-mono">
          <Instagram size={13} className="text-[#C77C9B]" />
          <span>
            Source: {result.instagramSource.source === 'instagram_graph_api' ? 'Instagram Graph API (live)' : 'Manual Import'}
          </span>
          {result.instagramSource.permalink && (
            <a
              href={result.instagramSource.permalink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#C77C9B] hover:underline flex items-center gap-1"
            >
              <ExternalLink size={11} /> View post
            </a>
          )}
        </div>
      )}

      <GlassCard className="space-y-5">
        <div className="flex gap-1.5 overflow-x-auto border-b border-[#DED9E3] pb-3">
          {tabs.map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`px-3.5 py-2 text-xs font-semibold whitespace-nowrap rounded-xl transition-colors cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#17151D] text-white'
                  : 'text-[#77727E] hover:text-[#17151D] hover:bg-[#F0EAF4]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
          >
            {activeTab === 'overview' && (
              <div className="space-y-3">
                {result?.summary?.findings?.map((finding, i) => (
                  <div
                    key={i}
                    className={`flex items-start gap-3 p-3.5 rounded-xl text-xs border ${
                      finding.severity === 'high'
                        ? 'bg-[#FCEEEF] border-[#F2BDC4]'
                        : finding.severity === 'medium'
                        ? 'bg-[#FEF6E8] border-[#F3D6A4]'
                        : 'bg-[#F8F5FB] border-[#DED9E3]'
                    }`}
                  >
                    {finding.severity === 'high' ? (
                      <AlertTriangle size={14} className="text-[#C53F52] mt-0.5 shrink-0" />
                    ) : finding.severity === 'medium' ? (
                      <Info size={14} className="text-[#B87514] mt-0.5 shrink-0" />
                    ) : (
                      <CheckCircle size={14} className="text-[#2E7D5B] mt-0.5 shrink-0" />
                    )}
                    <p className="text-[#17151D]">{finding.message}</p>
                  </div>
                )) || <p className="text-xs text-[#77727E] text-center py-4">No specific findings to display.</p>}
              </div>
            )}

            {activeTab === 'image' && (
              <div className="space-y-3">
                {result?.imageAnalysis ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                        <p className="text-[10px] font-mono uppercase text-[#77727E]">Trust Score</p>
                        <p className="font-display text-xl font-bold text-[#17151D]">
                          {result.imageAnalysis.trustScore ?? 'N/A'}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                        <p className="text-[10px] font-mono uppercase text-[#77727E]">AI Detection</p>
                        <p className="text-xs font-semibold text-[#17151D] mt-1">
                          {result.imageAnalysis.aiGenerated ? 'AI-generated signals detected' : 'No strong AI signals'}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowTechnical(!showTechnical)}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#C77C9B] hover:underline cursor-pointer"
                    >
                      {showTechnical ? <EyeOff size={13} /> : <Eye size={13} />}
                      <span>{showTechnical ? 'Hide' : 'Show'} technical evidence</span>
                    </button>
                    {showTechnical && (
                      <pre className="text-xs font-mono bg-[#17151D] text-[#E5E3EA] p-4 rounded-2xl overflow-x-auto">
                        {JSON.stringify(result.imageAnalysis, null, 2)}
                      </pre>
                    )}
                  </>
                ) : (
                  <div className="p-6 text-center text-[#77727E] text-xs">
                    <Image size={24} className="mx-auto mb-2" />
                    No image was analyzed. Provide an image URL or upload an image.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'caption' && (
              <div className="space-y-3">
                {result?.textAnalysis ? (
                  <>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                        <p className="text-[10px] font-mono uppercase text-[#77727E]">AI Writing Signals</p>
                        <p className="text-xs font-semibold text-[#17151D] mt-1">
                          {result.textAnalysis.aiLikelihood > 0.6
                            ? 'Strong AI-generated writing signals detected'
                            : result.textAnalysis.aiLikelihood > 0.35
                            ? 'Moderate AI writing signals'
                            : 'Likely human-written'}
                        </p>
                      </div>
                      <div className="p-4 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                        <p className="text-[10px] font-mono uppercase text-[#77727E]">Social Engineering</p>
                        <p className="text-xs font-semibold text-[#17151D] mt-1">
                          {result.textAnalysis.socialEngineering?.likelihood > 0.5
                            ? 'Manipulation patterns detected'
                            : 'No manipulation patterns'}
                        </p>
                      </div>
                    </div>
                    {result.textAnalysis.signals?.length > 0 && (
                      <div>
                        <p className="text-xs text-[#77727E] mb-2">Detected signals:</p>
                        <div className="flex flex-wrap gap-2">
                          {result.textAnalysis.signals.map((s, i) => (
                            <StatusBadge key={i} status="warning">{s}</StatusBadge>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="p-6 text-center text-[#77727E] text-xs">
                    <FileText size={24} className="mx-auto mb-2" />
                    No caption was analyzed.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'link' && (
              <div className="space-y-3">
                {result?.websiteAnalysis ? (
                  <div
                    className={`p-4 rounded-2xl border flex items-start gap-3 ${
                      result.websiteAnalysis.safe
                        ? 'bg-[#EBF7F1] border-[#BBE5D0]'
                        : 'bg-[#FCEEEF] border-[#F2BDC4]'
                    }`}
                  >
                    {result.websiteAnalysis.safe ? (
                      <CheckCircle size={18} className="text-[#2E7D5B] mt-0.5 shrink-0" />
                    ) : (
                      <AlertTriangle size={18} className="text-[#C53F52] mt-0.5 shrink-0" />
                    )}
                    <div>
                      <p className="font-display font-semibold text-sm text-[#17151D]">
                        {result.websiteAnalysis.safe ? 'Link appears safe' : 'Potential link safety concern'}
                      </p>
                      <p className="text-xs text-[#5C5470] mt-1">{result.websiteAnalysis.summary}</p>
                    </div>
                  </div>
                ) : (
                  <div className="p-6 text-center text-[#77727E] text-xs">
                    <Link2 size={24} className="mx-auto mb-2" />
                    No external link was analyzed.
                  </div>
                )}
              </div>
            )}

            {activeTab === 'recommendations' && (
              <div className="space-y-2.5">
                {result?.recommendations?.length > 0 ? (
                  result.recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="flex items-start gap-3 p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-xs"
                    >
                      <Info size={14} className="text-[#C77C9B] mt-0.5 shrink-0" />
                      <p className="text-[#17151D]">{rec}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#77727E] text-center py-4">No additional recommendations.</p>
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-[#DED9E3]">
          <OutlineButton size="sm" onClick={onReset}>
            <RefreshCw size={14} />
            <span>Analyze Another</span>
          </OutlineButton>
        </div>
      </GlassCard>
    </motion.div>
  );
}

export default function InstagramAnalyzerPage() {
  const [configStatus, setConfigStatus] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState(null);
  const [media, setMedia] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mediaLoading, setMediaLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('connect');

  const [manualCaption, setManualCaption] = useState('');
  const [manualLink, setManualLink] = useState('');
  const [manualImageUrl, setManualImageUrl] = useState('');

  const loadStatus = useCallback(async () => {
    try {
      const [configRes, statusRes] = await Promise.all([
        api.get('/instagram/config').catch(() => ({ data: { data: {} } })),
        api.get('/instagram/status').catch(() => ({ data: { data: {} } })),
      ]);
      setConfigStatus(configRes.data.data);
      setConnectionStatus(statusRes.data.data);
    } catch {
      // Non-fatal
    }
  }, []);

  useEffect(() => {
    loadStatus();
    const params = new URLSearchParams(window.location.search);
    if (params.get('connected') === 'true') {
      loadStatus();
      window.history.replaceState({}, '', window.location.pathname);
    } else if (params.get('connected') === 'false') {
      setError(params.get('error') || 'Instagram connection failed.');
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [loadStatus]);

  const loadMedia = async () => {
    setMediaLoading(true);
    setError('');
    try {
      const res = await api.get('/instagram/media?limit=12');
      setMedia(res.data.data.media || []);
      setMode('select');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to load Instagram media.');
    } finally {
      setMediaLoading(false);
    }
  };

  const handleConnect = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/instagram/connect');
      const authUrl = res.data?.data?.authorizationUrl || res.data?.data?.url;
      if (authUrl) {
        window.location.href = authUrl;
      } else {
        setError('Failed to obtain Meta OAuth authorization URL.');
        setLoading(false);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to initiate Instagram OAuth connection.');
      setLoading(false);
    }
  };

  const handleDisconnect = async () => {
    if (!window.confirm('Disconnect your Instagram account from TrustGraph?')) return;
    setLoading(true);
    try {
      await api.delete('/instagram/disconnect');
      setConnectionStatus(null);
      setMedia([]);
      setSelectedMedia(null);
      setMode('connect');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to disconnect.');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setResult(null);
    setError('');
    try {
      const payload = selectedMedia
        ? { mediaId: selectedMedia.id, source: 'live' }
        : {
            caption: manualCaption,
            externalLink: manualLink,
            mediaUrl: manualImageUrl,
            source: 'manual',
          };

      const res = await api.post('/instagram/analyze', payload);
      setResult(res.data.data);
      setMode('result');
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Analysis failed. Please try again.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setSelectedMedia(null);
    setManualCaption('');
    setManualLink('');
    setManualImageUrl('');
    setMode(connectionStatus?.connected ? 'select' : 'connect');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-8">
      <PageHeader
        eyebrow="Creator Integration"
        icon={Instagram}
        title="Instagram Content Analyzer"
        description="Verify your Instagram posts, captions, and bio links before publishing."
      />

      {error && (
        <ErrorState title="Instagram Integration Error" message={error} onDismiss={() => setError('')} />
      )}

      {analyzing && (
        <AnalysisLoader
          message="Analyzing Instagram Content..."
          subMessage="Inspecting image forensics, caption writing signals, link safety, and content trust score..."
        />
      )}

      {!analyzing && mode === 'result' && result && (
        <AnalysisResult result={result} onReset={handleReset} />
      )}

      {!analyzing && mode !== 'result' && (
        <div className="space-y-6">
          <GlassCard className="space-y-4">
            <SectionHeader
              icon={Instagram}
              title="Instagram Connection"
              subtitle="Connect your Instagram Professional account or use Manual Import"
            />
            <ConnectSection
              configStatus={configStatus}
              connectionStatus={connectionStatus}
              onConnect={handleConnect}
              onDisconnect={handleDisconnect}
              loading={loading}
            />
          </GlassCard>

          {connectionStatus?.connected && (
            <GlassCard className="space-y-4">
              <SectionHeader
                icon={Image}
                title="Select a Post to Analyze"
                subtitle="Choose from your recent Instagram posts"
              />
              {media.length === 0 ? (
                <button
                  type="button"
                  onClick={loadMedia}
                  disabled={mediaLoading}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl border-2 border-dashed border-[#D3C8DF] text-[#5C5470] hover:border-[#C77C9B] hover:text-[#17151D] transition-colors text-xs font-semibold cursor-pointer"
                >
                  {mediaLoading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
                  <span>{mediaLoading ? 'Loading posts…' : 'Load Recent Posts'}</span>
                </button>
              ) : (
                <MediaGrid media={media} onSelect={setSelectedMedia} selectedId={selectedMedia?.id} />
              )}
            </GlassCard>
          )}

          <GlassCard className="space-y-4">
            <SectionHeader
              icon={Upload}
              title="Manual Content Import"
              subtitle={connectionStatus?.connected ? 'Or manually provide content to analyze' : 'Provide your Instagram content below'}
              action={!connectionStatus?.connected && <StatusBadge status="warning">Manual Mode</StatusBadge>}
            />

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Caption / Text</label>
                <textarea
                  value={manualCaption}
                  onChange={(e) => {
                    setManualCaption(e.target.value);
                    setSelectedMedia(null);
                  }}
                  rows={3}
                  placeholder="Paste your Instagram caption here…"
                  className="w-full text-xs px-3.5 py-2.5 tg-input resize-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">External Link</label>
                <input
                  type="url"
                  value={manualLink}
                  onChange={(e) => {
                    setManualLink(e.target.value);
                    setSelectedMedia(null);
                  }}
                  placeholder="https://example.com/your-link"
                  className="w-full text-xs px-3.5 py-2.5 tg-input font-mono"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#5C5470] mb-1">Image URL (optional)</label>
                <input
                  type="url"
                  value={manualImageUrl}
                  onChange={(e) => {
                    setManualImageUrl(e.target.value);
                    setSelectedMedia(null);
                  }}
                  placeholder="https://… (direct image URL)"
                  className="w-full text-xs px-3.5 py-2.5 tg-input font-mono"
                />
              </div>
            </div>
          </GlassCard>

          <GradientButton
            onClick={handleAnalyze}
            disabled={analyzing || (!selectedMedia && !manualCaption && !manualLink && !manualImageUrl)}
            size="lg"
            className="w-full"
          >
            {analyzing ? (
              <>
                <Loader2 size={16} className="animate-spin" />
                <span>Analyzing content…</span>
              </>
            ) : (
              <>
                <Activity size={16} />
                <span>{selectedMedia ? 'Analyze Selected Post' : 'Analyze Content'}</span>
              </>
            )}
          </GradientButton>

          <div className="flex items-start gap-2 text-xs text-[#77727E]">
            <Shield size={13} className="mt-0.5 shrink-0 text-[#C77C9B]" />
            <p>
              TrustGraph checks image authenticity, caption AI signals, link safety, and overall trust using the platform forensic engines.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

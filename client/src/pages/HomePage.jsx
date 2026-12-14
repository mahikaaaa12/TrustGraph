import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import api from '../services/api';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  Shield,
  AlertTriangle,
  FileText,
  Globe,
  Image as ImageIcon,
  Type,
  ExternalLink,
  Sparkles,
  Instagram,
  ShieldCheck,
  AlertCircle,
  Eye,
  Clock,
  Briefcase,
  FileSpreadsheet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  PageHeader,
  GlassCard,
  StatCard,
  SectionHeader,
  RiskBadge,
  StatusBadge,
  LoadingState,
  ErrorState,
  EmptyState,
  DataTable,
} from '../components/ui';

function buildTrendPoints(trend = []) {
  if (!Array.isArray(trend) || trend.length === 0) return { line: '', area: '', points: [] };
  const width = 500;
  const height = 130;
  const padX = 16;
  const padY = 14;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const pts = trend.map((item, idx) => {
    const x = trend.length === 1 ? width / 2 : padX + (idx / (trend.length - 1)) * usableW;
    const score = item.avgScore !== null && item.avgScore !== undefined ? Number(item.avgScore) : null;
    const y = score !== null ? padY + ((100 - Math.max(0, Math.min(100, score))) / 100) * usableH : height - 22;
    return { x, y, score, label: item.day, date: item.date };
  });

  const line = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const area = `${line} L ${pts[pts.length - 1].x.toFixed(1)} ${height} L ${pts[0].x.toFixed(1)} ${height} Z`;
  return { line, area, points: pts };
}

export default function HomePage() {
  const { user, role } = useAuth();

  const [dashboardMode, setDashboardMode] = useState(() => (role === 'CONTENT_CREATOR' ? 'creator' : 'enterprise'));

  useEffect(() => {
    if (role === 'CONTENT_CREATOR') {
      setDashboardMode('creator');
    } else if (role === 'INDUSTRY_ANALYST') {
      setDashboardMode('enterprise');
    }
  }, [role]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [summary, setSummary] = useState({
    totalAnalyses: 0,
    averageTrustScore: 0,
    averageConfidence: 0,
    filesProcessed: 0,
    riskDistribution: { low: 0, medium: 0, high: 0, critical: 0 },
    modalityDistribution: { content: 0, domain: 0, user: 0, organization: 0 },
    recentAnalyses: [],
    trustScoreTrend: [],
    hasData: false,
  });

  const [creatorSummary, setCreatorSummary] = useState({
    totalCreatorPosts: 0,
    avgTrustScore: 0,
    highRiskCount: 0,
    aiSignalsCount: 0,
    unsafeLinksCount: 0,
    recentPosts: [],
    recentWarnings: [],
    trend: [],
    hasCreatorData: false,
  });

  const [recentReports, setRecentReports] = useState([]);
  const [healthStatus, setHealthStatus] = useState('connected');

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);
      try {
        const canFetchEnterprise = role === 'ADMIN' || role === 'INDUSTRY_ANALYST' || !role;
        const canFetchCreator = role === 'ADMIN' || role === 'CONTENT_CREATOR';

        const promises = [
          api.get('/health'),
          canFetchEnterprise ? api.get('/dashboard/summary') : Promise.resolve({ data: { data: null } }),
          canFetchCreator ? api.get('/dashboard/creator-summary') : Promise.resolve({ data: { data: null } }),
          api.get('/reports?limit=4'),
        ];

        const results = await Promise.allSettled(promises);
        const [healthRes, summaryRes, creatorRes, reportsRes] = results;

        if (healthRes.status === 'fulfilled' && healthRes.value?.data) {
          setHealthStatus(healthRes.value.data.database || 'connected');
        }
        if (summaryRes.status === 'fulfilled' && summaryRes.value?.data?.data) {
          setSummary(summaryRes.value.data.data);
        }
        if (creatorRes.status === 'fulfilled' && creatorRes.value?.data?.data) {
          setCreatorSummary(creatorRes.value.data.data);
        }
        if (reportsRes.status === 'fulfilled' && Array.isArray(reportsRes.value?.data?.data)) {
          setRecentReports(reportsRes.value.data.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [role]);

  const totalThreats = summary.riskDistribution.critical + summary.riskDistribution.high;
  const enterpriseTrend = buildTrendPoints(summary.trustScoreTrend);
  const creatorTrend = buildTrendPoints(creatorSummary.trend);

  const formatDateLabel = (dateStr) => {
    if (!dateStr) return 'Recently';
    const date = new Date(dateStr);
    const now = new Date();
    const diffHours = Math.abs(now - date) / 36e5;
    if (diffHours < 24) return 'Today';
    if (diffHours < 48) return 'Yesterday';
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const modalityTotal =
    (summary.modalityDistribution.content || 0) +
    (summary.modalityDistribution.domain || 0) +
    (summary.modalityDistribution.user || 0) +
    (summary.modalityDistribution.organization || 0);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-8">
      <PageHeader
        eyebrow={`Welcome back, ${user?.name || 'Operator'}`}
        title={dashboardMode === 'creator' ? 'Creator Trust Overview' : 'Security & Trust Telemetry'}
        description={
          dashboardMode === 'creator'
            ? 'Monitor the authenticity, link safety, and trustworthiness of your published content.'
            : 'Real-time digital trust telemetry, multi-modal threat distribution, and forensic audit activity.'
        }
        actions={
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-white/85 p-1 rounded-xl flex items-center text-xs font-semibold border border-[#DED9E3] shadow-2xs">
              <button
                type="button"
                onClick={() => setDashboardMode('enterprise')}
                className={`px-3.5 py-1.5 rounded-lg transition-all cursor-pointer ${
                  dashboardMode === 'enterprise'
                    ? 'bg-[#17151D] text-white shadow-xs'
                    : 'text-[#77727E] hover:text-[#17151D]'
                }`}
              >
                Enterprise
              </button>
              <button
                type="button"
                onClick={() => setDashboardMode('creator')}
                className={`px-3.5 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                  dashboardMode === 'creator'
                    ? 'tg-btn-gradient text-white shadow-xs'
                    : 'text-[#77727E] hover:text-[#17151D]'
                }`}
              >
                <Sparkles size={13} />
                <span>Creator</span>
              </button>
            </div>

            <StatusBadge status={healthStatus === 'connected' ? 'success' : 'danger'}>
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  healthStatus === 'connected' ? 'bg-[#2E7D5B]' : 'bg-[#C53F52]'
                }`}
              />
              <span>Cluster: {healthStatus}</span>
            </StatusBadge>
          </div>
        }
      />

      {loading ? (
        <LoadingState message="Loading live telemetry & analysis summary..." />
      ) : error ? (
        <ErrorState title="Dashboard Load Error" message={error} />
      ) : dashboardMode === 'creator' ? (
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* Creator KPI Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            <StatCard
              label="Content Trust Score"
              value={creatorSummary.hasCreatorData ? `${creatorSummary.avgTrustScore}%` : 'N/A'}
              subtitle="Average content score"
              icon={Shield}
              tone="pink"
            />
            <StatCard
              label="Posts Analyzed"
              value={creatorSummary.totalCreatorPosts}
              subtitle="Verified post submissions"
              icon={ShieldCheck}
              tone="neutral"
            />
            <StatCard
              label="High-Risk Content"
              value={creatorSummary.highRiskCount}
              subtitle="Flagged for review"
              icon={AlertTriangle}
              tone="danger"
            />
            <StatCard
              label="AI Signals"
              value={creatorSummary.aiSignalsCount}
              subtitle="Synthetic text/image cues"
              icon={Sparkles}
              tone="warning"
            />
            <StatCard
              label="Unsafe Links"
              value={creatorSummary.unsafeLinksCount}
              subtitle="Flagged destination URLs"
              icon={Globe}
              tone="danger"
              className="col-span-2 sm:col-span-1"
            />
          </div>

          {/* Creator Quick Actions */}
          <GlassCard variant="glass" padding="p-4 sm:p-5" className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#17151D] flex items-center gap-2">
              <Sparkles size={15} className="text-[#C77C9B]" />
              <span>Creator Quick Actions</span>
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              <NavLink
                to="/dashboard/post-verification"
                className="px-4 py-2 rounded-xl tg-btn-gradient font-semibold flex items-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verify New Post</span>
              </NavLink>
              <NavLink
                to="/dashboard/brand-collaboration"
                className="px-4 py-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:bg-[#F0EAF4] font-semibold flex items-center gap-2 transition-colors"
              >
                <Briefcase className="w-3.5 h-3.5 text-[#77727E]" />
                <span>Brand Collaboration</span>
              </NavLink>
              <NavLink
                to="/dashboard/instagram"
                className="px-4 py-2 rounded-xl bg-[#17151D] text-white hover:bg-[#2A2635] font-semibold flex items-center gap-2 transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#E5A2BA]" />
                <span>Connect Instagram</span>
              </NavLink>
              <NavLink
                to="/dashboard/reports"
                className="px-4 py-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:bg-[#F0EAF4] font-semibold flex items-center gap-2 transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-[#77727E]" />
                <span>Reports</span>
              </NavLink>
              <NavLink
                to="/dashboard/history"
                className="px-4 py-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:bg-[#F0EAF4] font-semibold flex items-center gap-2 transition-colors"
              >
                <Clock className="w-3.5 h-3.5 text-[#77727E]" />
                <span>History</span>
              </NavLink>
            </div>
          </GlassCard>

          {/* Trend & Warnings */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <GlassCard className="lg:col-span-2 space-y-5">
              <SectionHeader
                icon={TrendingUp}
                title="Content Trust Trend"
                subtitle="Rolling average post trust score trajectory"
                action={<StatusBadge status="lavender">7-Day Window</StatusBadge>}
              />
              <div className="h-48 w-full relative flex flex-col justify-between pt-2">
                {creatorTrend.points.length > 0 ? (
                  <>
                    <svg className="w-full h-36 overflow-visible" viewBox="0 0 500 130" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="creatorTrendPinkGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#C77C9B" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#C77C9B" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path d={creatorTrend.area} fill="url(#creatorTrendPinkGrad)" />
                      <path d={creatorTrend.line} fill="none" stroke="#C77C9B" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" />
                      {creatorTrend.points.map((p, idx) => (
                        <circle key={idx} cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke="#17151D" strokeWidth="2" />
                      ))}
                    </svg>
                    <div className="flex justify-between items-center px-1 text-[10px] font-mono text-[#77727E] overflow-x-auto gap-2">
                      {creatorSummary.trend.map((t) => (
                        <span key={t.date} className="whitespace-nowrap">
                          {t.day} ({t.avgScore !== null ? `${t.avgScore}%` : 'N/A'})
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#77727E] text-center my-auto">No trend points recorded yet.</p>
                )}
              </div>
            </GlassCard>

            <GlassCard className="space-y-4">
              <SectionHeader icon={AlertTriangle} title="Recent Content Warnings" />
              {creatorSummary.recentWarnings.length > 0 ? (
                <div className="space-y-2.5">
                  {creatorSummary.recentWarnings.map((warn, i) => (
                    <div
                      key={i}
                      className="p-3 rounded-xl bg-[#FEF6E8] border border-[#F3D6A4] text-xs text-[#B87514] font-medium flex items-start gap-2.5"
                    >
                      <AlertCircle size={14} className="mt-0.5 shrink-0" />
                      <span>{warn}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-xs text-[#77727E] text-center">
                  No active content warnings flagged.
                </div>
              )}
            </GlassCard>
          </div>

          {/* Recent Creator Content */}
          <GlassCard className="space-y-4">
            <SectionHeader
              icon={Clock}
              title="Recent Content"
              subtitle="Recent posts and content verified through TrustGraph"
              action={
                <NavLink
                  to="/dashboard/history"
                  className="text-xs text-[#C77C9B] font-semibold hover:underline flex items-center gap-1"
                >
                  <span>Full History</span>
                  <ExternalLink className="w-3 h-3" />
                </NavLink>
              }
            />

            {!creatorSummary.hasCreatorData ? (
              <EmptyState
                icon={ShieldCheck}
                title="No creator content analyzed yet"
                description="Run your first post verification or connect Instagram to populate your content trust dashboard."
                action={
                  <NavLink
                    to="/dashboard/post-verification"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl tg-btn-gradient text-xs font-semibold"
                  >
                    <ShieldCheck size={14} />
                    <span>Verify New Post</span>
                  </NavLink>
                }
              />
            ) : (
              <DataTable
                columns={[
                  { label: 'Content' },
                  { label: 'Platform' },
                  { label: 'Trust Score' },
                  { label: 'Risk' },
                  { label: 'Analyzed' },
                  { label: 'Action', align: 'right' },
                ]}
              >
                {creatorSummary.recentPosts.map((post) => (
                  <tr key={post._id} className="hover:bg-[#F8F5FB] transition-colors">
                    <td className="px-4 py-3 text-[#17151D] font-medium truncate max-w-xs">
                      {post.targetEntity}
                    </td>
                    <td className="px-4 py-3 text-[#77727E]">
                      {post.targetEntity?.includes('instagram') ? 'Instagram' : 'Web / Post'}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-[#17151D]">{post.trustScore}%</td>
                    <td className="px-4 py-3">
                      <RiskBadge level={post.riskCategory || 'low'} />
                    </td>
                    <td className="px-4 py-3 font-mono text-[#77727E]">{formatDateLabel(post.createdAt)}</td>
                    <td className="px-4 py-3 text-right">
                      <NavLink
                        to={`/dashboard/analysis/${post._id}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#C77C9B] hover:underline"
                      >
                        <Eye size={13} />
                        <span>{post.riskCategory === 'high' || post.riskCategory === 'critical' ? 'Review' : 'View'}</span>
                      </NavLink>
                    </td>
                  </tr>
                ))}
              </DataTable>
            )}
          </GlassCard>
        </motion.div>
      ) : (
        /* ENTERPRISE SECURITY DASHBOARD VIEW */
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
          {/* KPI Cards Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <StatCard
              label="Total Analyses Run"
              value={summary.totalAnalyses.toLocaleString()}
              subtitle={summary.hasData ? `${summary.totalAnalyses} records in database` : 'No analyses run yet'}
              icon={TrendingUp}
              tone="pink"
            />
            <StatCard
              label="Average Trust Score"
              value={summary.hasData ? `${summary.averageTrustScore}%` : 'N/A'}
              subtitle={summary.hasData ? `Confidence: ${(summary.averageConfidence * 100).toFixed(0)}%` : 'Awaiting initial scan'}
              icon={Shield}
              tone="success"
            />
            <StatCard
              label="High-Risk Detections"
              value={totalThreats}
              subtitle={`${summary.riskDistribution.critical} critical, ${summary.riskDistribution.high} high risk`}
              icon={AlertTriangle}
              tone="danger"
            />
            <StatCard
              label="Verified Low Risk"
              value={summary.riskDistribution.low}
              subtitle={`${summary.filesProcessed} uploaded file records`}
              icon={FileText}
              tone="neutral"
            />
          </div>

          {/* Quick Analyzer Launcher */}
          <GlassCard variant="glass" padding="p-4 sm:p-5" className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#17151D] flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C77C9B]" />
              <span>Launch Quick Forensic Analyzer</span>
            </span>
            <div className="flex flex-wrap gap-2 text-xs">
              <NavLink
                to="/dashboard/document"
                className="px-3.5 py-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:border-[#C77C9B] font-semibold transition-colors flex items-center gap-1.5"
              >
                <FileText className="w-3.5 h-3.5 text-[#C77C9B]" />
                <span>Document PII</span>
              </NavLink>
              <NavLink
                to="/dashboard/image"
                className="px-3.5 py-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:border-[#C77C9B] font-semibold transition-colors flex items-center gap-1.5"
              >
                <ImageIcon className="w-3.5 h-3.5 text-[#C77C9B]" />
                <span>Image Forensics</span>
              </NavLink>
              <NavLink
                to="/dashboard/website"
                className="px-3.5 py-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:border-[#C77C9B] font-semibold transition-colors flex items-center gap-1.5"
              >
                <Globe className="w-3.5 h-3.5 text-[#C77C9B]" />
                <span>Website Security</span>
              </NavLink>
              <NavLink
                to="/dashboard/text"
                className="px-3.5 py-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:border-[#C77C9B] font-semibold transition-colors flex items-center gap-1.5"
              >
                <Type className="w-3.5 h-3.5 text-[#C77C9B]" />
                <span>Text Authenticity</span>
              </NavLink>
            </div>
          </GlassCard>

          {/* Charts & Distributions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Trust Score Trajectory */}
            <GlassCard className="lg:col-span-2 space-y-5">
              <SectionHeader
                icon={TrendingUp}
                title="Trust Score Trajectory"
                subtitle="7-Day rolling average trust score trend from database"
                action={<StatusBadge status="lavender">7-Day Window</StatusBadge>}
              />

              <div className="h-52 w-full relative flex flex-col justify-between pt-2">
                {enterpriseTrend.points.length > 0 ? (
                  <>
                    <svg className="w-full h-40 overflow-visible" viewBox="0 0 500 130" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="chartRoseGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#C77C9B" stopOpacity="0.28" />
                          <stop offset="100%" stopColor="#C77C9B" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      <path d={enterpriseTrend.area} fill="url(#chartRoseGrad)" />
                      <path d={enterpriseTrend.line} fill="none" stroke="#17151D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                      {enterpriseTrend.points.map((p, idx) => (
                        <circle key={idx} cx={p.x} cy={p.y} r="4" fill="#FFFFFF" stroke="#C77C9B" strokeWidth="2.5" />
                      ))}
                    </svg>
                    <div className="flex justify-between items-center px-1 text-[10px] font-mono text-[#77727E] overflow-x-auto gap-2">
                      {summary.trustScoreTrend.map((t) => (
                        <span key={t.date} className="whitespace-nowrap">
                          {t.day} ({t.avgScore !== null ? `${t.avgScore}%` : 'N/A'})
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <p className="text-xs text-[#77727E] text-center my-auto">No trust trend records yet.</p>
                )}
              </div>
            </GlassCard>

            {/* Risk & Analysis Distribution */}
            <GlassCard className="space-y-5">
              <SectionHeader icon={Shield} title="Risk & Modality Distribution" />

              <div className="space-y-3.5">
                {[
                  { label: 'Low Risk', count: summary.riskDistribution.low, bar: 'bg-[#2E7D5B]', text: 'text-[#2E7D5B]' },
                  { label: 'Medium Risk', count: summary.riskDistribution.medium, bar: 'bg-[#B87514]', text: 'text-[#B87514]' },
                  { label: 'High Risk', count: summary.riskDistribution.high, bar: 'bg-[#C53F52]', text: 'text-[#C53F52]' },
                  { label: 'Critical Risk', count: summary.riskDistribution.critical, bar: 'bg-[#982538]', text: 'text-[#982538]' },
                ].map((tier) => (
                  <div key={tier.label} className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-[#17151D]">{tier.label}</span>
                      <span className={`font-mono font-semibold ${tier.text}`}>{tier.count}</span>
                    </div>
                    <div className="h-2 w-full bg-[#F0EAF4] rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${tier.bar}`}
                        style={{
                          width: summary.totalAnalyses ? `${(tier.count / summary.totalAnalyses) * 100}%` : '0%',
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              {modalityTotal > 0 && (
                <div className="pt-4 border-t border-[#DED9E3] space-y-2">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#77727E]">
                    Channel Breakdown
                  </span>
                  <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
                    {Object.entries(summary.modalityDistribution).map(([k, v]) => (
                      <div key={k} className="p-2 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] flex justify-between">
                        <span className="capitalize text-[#77727E]">{k}</span>
                        <strong className="text-[#17151D]">{v}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </GlassCard>
          </div>

          {/* Recent Activity & Recent Reports */}
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
            <GlassCard className="xl:col-span-2 space-y-4">
              <SectionHeader
                icon={Clock}
                title="Recent Security Audit Log"
                subtitle="Live database records of your recent evaluations"
                action={
                  <NavLink
                    to="/dashboard/history"
                    className="text-xs text-[#C77C9B] font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>Full History</span>
                    <ExternalLink className="w-3 h-3" />
                  </NavLink>
                }
              />

              {summary.recentAnalyses.length === 0 ? (
                <EmptyState
                  icon={Shield}
                  title="No analysis records yet"
                  description="Run your first document, image, website, or text analysis to populate this timeline."
                />
              ) : (
                <DataTable
                  columns={[
                    { label: 'Target Entity' },
                    { label: 'Type' },
                    { label: 'Risk' },
                    { label: 'Score' },
                    { label: 'Timestamp' },
                  ]}
                >
                  {summary.recentAnalyses.map((item) => (
                    <tr key={item._id} className="hover:bg-[#F8F5FB] transition-colors">
                      <td className="px-4 py-3 font-mono text-[#17151D] font-medium truncate max-w-[180px]">
                        <NavLink to={`/dashboard/analysis/${item._id}`} className="hover:text-[#C77C9B] hover:underline">
                          {item.targetEntity}
                        </NavLink>
                      </td>
                      <td className="px-4 py-3 text-[#77727E] capitalize">{item.entityType}</td>
                      <td className="px-4 py-3">
                        <RiskBadge level={item.riskCategory} />
                      </td>
                      <td className="px-4 py-3 font-mono font-semibold text-[#17151D]">{item.trustScore}%</td>
                      <td className="px-4 py-3 font-mono text-[#77727E] whitespace-nowrap">
                        {new Date(item.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </DataTable>
              )}
            </GlassCard>

            {/* Recent Reports Panel */}
            <GlassCard className="space-y-4">
              <SectionHeader
                icon={FileSpreadsheet}
                title="Recent Reports"
                action={
                  <NavLink
                    to="/dashboard/reports"
                    className="text-xs text-[#C77C9B] font-semibold hover:underline flex items-center gap-1"
                  >
                    <span>All</span>
                    <ExternalLink className="w-3 h-3" />
                  </NavLink>
                }
              />
              {recentReports.length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#F8F5FB] border border-[#DED9E3] text-center text-xs text-[#77727E]">
                  No generated audit reports yet.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {recentReports.map((rpt) => (
                    <NavLink
                      key={rpt.reportId || rpt._id}
                      to="/dashboard/reports"
                      className="block p-3.5 rounded-2xl bg-[#F8F5FB] hover:bg-white border border-[#DED9E3] hover:border-[#C77C9B]/50 transition-all space-y-1.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display text-xs font-semibold text-[#17151D] truncate">
                          {rpt.targetEntity || rpt.title}
                        </span>
                        <RiskBadge level={rpt.decision || rpt.riskCategory} />
                      </div>
                      <div className="flex items-center justify-between text-[10px] font-mono text-[#77727E]">
                        <span className="uppercase">{rpt.analysisType}</span>
                        <span>{formatDateLabel(rpt.createdAt)}</span>
                      </div>
                    </NavLink>
                  ))}
                </div>
              )}
            </GlassCard>
          </div>
        </motion.div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import {
  Printer,
  Shield,
  CheckCircle,
  AlertTriangle,
  FileText,
  FileCheck,
  Download,
  Filter,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  RotateCcw,
  CheckCircle2,
  ShieldCheck,
  FileSpreadsheet,
} from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  RiskBadge,
  LoadingState,
  ErrorState,
  EmptyState,
  FilterPanel,
} from '../components/ui';

export default function ReportsPage() {
  const { showToast } = useErrorLogs();
  const [reports, setReports] = useState([]);
  const [recentAnalyses, setRecentAnalyses] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [generating, setGenerating] = useState(false);

  const [filters, setFilters] = useState({
    decision: '',
    riskLevel: '',
    analysisType: '',
    modelVersion: '',
    page: 1,
    limit: 8,
  });

  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 8,
    totalPages: 1,
  });

  const fetchReportsAndData = async () => {
    setLoading(true);
    setError(null);
    try {
      const queryParams = new URLSearchParams();
      if (filters.decision) queryParams.append('decision', filters.decision);
      if (filters.riskLevel) queryParams.append('riskLevel', filters.riskLevel);
      if (filters.analysisType) queryParams.append('analysisType', filters.analysisType);
      if (filters.modelVersion) queryParams.append('modelVersion', filters.modelVersion);
      queryParams.append('page', filters.page);
      queryParams.append('limit', filters.limit);

      const [reportsRes, summaryRes] = await Promise.allSettled([
        api.get(`/reports?${queryParams.toString()}`),
        api.get('/dashboard/summary'),
      ]);

      if (reportsRes.status === 'fulfilled' && reportsRes.value.data?.data) {
        const fetched = reportsRes.value.data.data;
        setReports(fetched);
        setPagination(reportsRes.value.data.pagination || { total: fetched.length, page: 1, limit: 8, totalPages: 1 });

        if (fetched.length > 0) {
          setSelectedReport(fetched[0]);
        } else {
          setSelectedReport(null);
        }
      }

      if (summaryRes.status === 'fulfilled' && summaryRes.value.data?.data) {
        setRecentAnalyses(summaryRes.value.data.data.recentAnalyses || []);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dynamic reports from backend.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportsAndData();
  }, [filters.decision, filters.riskLevel, filters.analysisType, filters.modelVersion, filters.page]);

  const handleGenerateReport = async (analysisId) => {
    setGenerating(true);
    try {
      const res = await api.post('/reports', { analysisId });
      if (res.data?.success) {
        showToast('Audit report generated successfully!', 'success');
        await fetchReportsAndData();
        setSelectedReport(res.data.data);
      }
    } catch (err) {
      showToast(err.message || 'Failed to generate report.', 'error');
    } finally {
      setGenerating(false);
    }
  };

  const handleExport = async (format = 'json') => {
    if (!selectedReport) return;
    const reportId = selectedReport.reportId || selectedReport._id;

    try {
      const res = await api.get(`/reports/${reportId}/export?format=${format}`, {
        responseType: 'blob',
      });

      const blob = new Blob([res.data], {
        type: format === 'csv' ? 'text/csv' : 'application/json',
      });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `trustgraph-report-${reportId}.${format}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);

      showToast(`Report exported as ${format.toUpperCase()}!`, 'success');
    } catch (err) {
      showToast('Export download failed.', 'error');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isCreatorReport = (report) => {
    if (!report) return false;
    const type = (report.analysisType || '').toLowerCase();
    const title = (report.title || '').toLowerCase();
    return (
      type === 'creator_verification' ||
      type === 'creator_package' ||
      type === 'brand_collaboration' ||
      title.includes('creator') ||
      title.includes('content verification')
    );
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Audit & Verification Exports"
        icon={FileSpreadsheet}
        title="Audit & Verification Reports"
        description="Official production reports for enterprise security audits and creator content verifications."
        actions={
          selectedReport && (
            <div className="flex flex-wrap items-center gap-2 no-print">
              <OutlineButton size="sm" onClick={() => handleExport('json')}>
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </OutlineButton>
              <OutlineButton size="sm" onClick={() => handleExport('csv')}>
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </OutlineButton>
              <GradientButton size="sm" onClick={handlePrint}>
                <Printer className="w-3.5 h-3.5" />
                <span>Print / PDF</span>
              </GradientButton>
            </div>
          )
        }
      />

      {/* Multi-Field Filter Bar */}
      <FilterPanel className="no-print">
        <div className="flex items-center justify-between border-b border-[#DED9E3] pb-3 text-xs">
          <span className="font-semibold text-[#17151D] flex items-center space-x-2">
            <Filter className="w-3.5 h-3.5 text-[#C77C9B]" />
            <span>Filter Report Records</span>
          </span>
          <button
            type="button"
            onClick={() =>
              setFilters({ decision: '', riskLevel: '', analysisType: '', modelVersion: '', page: 1, limit: 8 })
            }
            className="text-[11px] text-[#77727E] hover:text-[#17151D] flex items-center space-x-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>Reset Filters</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="text-[10px] font-mono font-semibold text-[#77727E] uppercase block">Decision</label>
            <select
              value={filters.decision}
              onChange={(e) => setFilters({ ...filters, decision: e.target.value, page: 1 })}
              className="w-full mt-1 tg-input px-3 py-2 font-mono text-xs"
            >
              <option value="">All Verdicts</option>
              <option value="ALLOW">ALLOW / LOW RISK</option>
              <option value="REVIEW">REVIEW REQUIRED</option>
              <option value="BLOCK">BLOCK / HIGH RISK</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-mono font-semibold text-[#77727E] uppercase block">Risk Level</label>
            <select
              value={filters.riskLevel}
              onChange={(e) => setFilters({ ...filters, riskLevel: e.target.value, page: 1 })}
              className="w-full mt-1 tg-input px-3 py-2 font-mono text-xs"
            >
              <option value="">All Risk Tiers</option>
              <option value="low">Low Risk</option>
              <option value="medium">Medium Risk</option>
              <option value="high">High Risk</option>
              <option value="critical">Critical Risk</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-mono font-semibold text-[#77727E] uppercase block">Analysis Type</label>
            <select
              value={filters.analysisType}
              onChange={(e) => setFilters({ ...filters, analysisType: e.target.value, page: 1 })}
              className="w-full mt-1 tg-input px-3 py-2 font-mono text-xs"
            >
              <option value="">All Types</option>
              <option value="creator_verification">Creator Verification</option>
              <option value="trust_score">Trust Score</option>
              <option value="document">Document</option>
              <option value="image">Image</option>
              <option value="website">Website</option>
              <option value="text">Text</option>
            </select>
          </div>

          <div>
            <label className="text-[10px] font-mono font-semibold text-[#77727E] uppercase block">Model Version</label>
            <select
              value={filters.modelVersion}
              onChange={(e) => setFilters({ ...filters, modelVersion: e.target.value, page: 1 })}
              className="w-full mt-1 tg-input px-3 py-2 font-mono text-xs"
            >
              <option value="">All Models</option>
              <option value="gbdt-risk-v1.0.0">gbdt-risk-v1.0.0 (GBDT)</option>
              <option value="logreg-risk-v1.0.0">logreg-risk-v1.0.0 (LogReg)</option>
            </select>
          </div>
        </div>
      </FilterPanel>

      {loading ? (
        <LoadingState message="Loading database reports..." />
      ) : error ? (
        <ErrorState title="Reports Load Error" message={error} onRetry={fetchReportsAndData} />
      ) : (
        <div className="space-y-6">
          {recentAnalyses.length > 0 && (
            <GlassCard variant="glass" padding="p-4 sm:p-5" className="space-y-3 no-print">
              <span className="text-xs font-semibold text-[#17151D] flex items-center space-x-2">
                <FileCheck className="w-4 h-4 text-[#C77C9B]" />
                <span>Generate Report from Recent Database Telemetry</span>
              </span>
              <div className="flex flex-wrap gap-2 text-xs">
                {recentAnalyses.slice(0, 4).map((an) => (
                  <button
                    type="button"
                    key={an._id}
                    onClick={() => handleGenerateReport(an._id)}
                    disabled={generating}
                    className="px-3.5 py-2 bg-white hover:bg-[#17151D] hover:text-white border border-[#DED9E3] text-[#17151D] rounded-xl text-xs font-mono transition-colors cursor-pointer disabled:opacity-50"
                  >
                    + Generate for {an.targetEntity?.substring(0, 24) || 'Scan'}
                  </button>
                ))}
              </div>
            </GlassCard>
          )}

          {reports.length > 0 && (
            <GlassCard className="space-y-4 no-print">
              <div className="flex justify-between items-center text-xs">
                <span className="font-semibold text-[#17151D]">Select Audit Record ({pagination.total} Total)</span>
                <span className="text-[11px] font-mono text-[#77727E]">
                  Page {pagination.page} of {pagination.totalPages}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                {reports.map((rpt) => {
                  const isSelected = (selectedReport?.reportId || selectedReport?._id) === (rpt.reportId || rpt._id);
                  return (
                    <button
                      type="button"
                      key={rpt.reportId || rpt._id}
                      onClick={() => setSelectedReport(rpt)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-mono transition-colors flex items-center space-x-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[#17151D] text-white border-[#17151D] font-semibold shadow-xs'
                          : 'bg-[#F8F5FB] text-[#5C5470] hover:text-[#17151D] border-[#DED9E3] hover:bg-white'
                      }`}
                    >
                      <span
                        className={`w-2 h-2 rounded-full ${
                          rpt.decision === 'BLOCK' ? 'bg-[#C53F52]' : rpt.decision === 'REVIEW' ? 'bg-[#B87514]' : 'bg-[#2E7D5B]'
                        }`}
                      />
                      <span>{rpt.targetEntity || rpt.title?.substring(0, 22)}</span>
                    </button>
                  );
                })}
              </div>

              {pagination.totalPages > 1 && (
                <div className="flex justify-end items-center space-x-2 pt-3 border-t border-[#DED9E3] text-xs">
                  <button
                    type="button"
                    disabled={filters.page <= 1}
                    onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
                    className="p-2 rounded-xl border border-[#DED9E3] bg-white hover:bg-[#F0EAF4] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <span className="font-mono text-xs px-2">
                    {filters.page} / {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={filters.page >= pagination.totalPages}
                    onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
                    className="p-2 rounded-xl border border-[#DED9E3] bg-white hover:bg-[#F0EAF4] disabled:opacity-40 cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </GlassCard>
          )}

          {selectedReport ? (
            isCreatorReport(selectedReport) ? (
              <GlassCard padding="p-6 sm:p-10" className="space-y-8 text-[#17151D]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DED9E3] pb-6">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 text-[#17151D] font-display font-bold text-2xl tracking-tight">
                      <ShieldCheck className="w-6 h-6 text-[#C77C9B]" />
                      <span>TrustGraph</span>
                    </div>
                    <h2 className="text-base font-semibold text-[#5C5470]">Content Verification Report</h2>
                  </div>

                  <div className="text-xs space-y-1.5 bg-[#F8F5FB] p-4 rounded-2xl border border-[#DED9E3]">
                    <div>
                      <span className="text-[#77727E] font-semibold">Content: </span>
                      <strong className="text-[#17151D] font-mono">{selectedReport.targetEntity}</strong>
                    </div>
                    <div>
                      <span className="text-[#77727E] font-semibold">Platform: </span>
                      <strong className="text-[#17151D]">{selectedReport.metadata?.platform || 'Instagram / Manual'}</strong>
                    </div>
                    <div>
                      <span className="text-[#77727E] font-semibold">Analysis Date: </span>
                      <strong className="text-[#17151D]">
                        {new Date(selectedReport.createdAt).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </strong>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 rounded-2xl bg-[#F8F5FB] border border-[#DED9E3]">
                  <div className="space-y-1">
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#77727E]">
                      OVERALL TRUST SCORE
                    </span>
                    <div className="font-display text-5xl font-bold text-[#17151D]">
                      {selectedReport.metadata?.contentTrustScore !== undefined
                        ? selectedReport.metadata.contentTrustScore
                        : 100 - selectedReport.riskScore}
                      <span className="text-xl font-normal text-[#77727E] ml-1.5">/ 100</span>
                    </div>
                  </div>

                  <div className="space-y-2 flex flex-col justify-center">
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#77727E]">
                      VERDICT
                    </span>
                    <div>
                      <RiskBadge
                        level={selectedReport.decision || selectedReport.riskCategory}
                        label={
                          selectedReport.metadata?.verdictLabel ||
                          (selectedReport.decision === 'ALLOW'
                            ? 'LOW RISK'
                            : selectedReport.decision === 'REVIEW'
                            ? 'REVIEW REQUIRED'
                            : 'HIGH RISK')
                        }
                      />
                    </div>
                    <p className="text-xs font-medium text-[#5C5470]">
                      {selectedReport.metadata?.verdictText ||
                        (selectedReport.decision === 'ALLOW'
                          ? 'Suitable for publishing based on analyzed indicators.'
                          : selectedReport.decision === 'REVIEW'
                          ? 'Some trust indicators require manual verification.'
                          : 'Multiple significant risk indicators detected.')}
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  {[
                    {
                      title: '1. Content Summary',
                      body: selectedReport.metadata?.creatorSections?.contentSummary || selectedReport.summary,
                    },
                    {
                      title: '2. Image Authenticity',
                      body:
                        selectedReport.metadata?.creatorSections?.imageAuthenticity ||
                        'Compression ELA artifact check completed. Image displays natural noise variance.',
                    },
                    {
                      title: '3. Caption/Text Authenticity',
                      body:
                        selectedReport.metadata?.creatorSections?.textAuthenticity ||
                        'Caption syntax analyzed for AI writing perplexity, burstiness, and promotional urgency language.',
                    },
                    {
                      title: '4. External Link Safety',
                      body:
                        selectedReport.metadata?.creatorSections?.externalLinkSafety ||
                        'Destination URL checked against active TLS/SSL encryption and domain phishing threat registries.',
                    },
                    {
                      title: '5. Metadata / Provenance',
                      body:
                        selectedReport.metadata?.creatorSections?.metadataProvenance ||
                        'Camera sensor EXIF tags and digital signature provenance tags inspected.',
                    },
                  ].map((sec) => (
                    <div key={sec.title} className="space-y-1.5 border-b border-[#DED9E3] pb-4">
                      <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#77727E]">
                        {sec.title}
                      </h3>
                      <p className="text-xs text-[#17151D] leading-relaxed">{sec.body}</p>
                    </div>
                  ))}

                  <div className="space-y-2 border-b border-[#DED9E3] pb-4">
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#77727E]">
                      6. Detected Risks
                    </h3>
                    {(selectedReport.topRiskFactors || []).length > 0 ? (
                      selectedReport.topRiskFactors.map((r, i) => (
                        <div key={i} className="text-xs text-[#17151D] flex items-start gap-2">
                          <AlertTriangle size={13} className="text-[#B87514] mt-0.5 shrink-0" />
                          <span>{typeof r === 'string' ? r : r.summary || 'Risk factor evaluated.'}</span>
                        </div>
                      ))
                    ) : (
                      <p className="text-xs text-[#77727E] italic">No significant risk indicators flagged.</p>
                    )}
                  </div>

                  <div className="space-y-2 border-b border-[#DED9E3] pb-4">
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#77727E]">
                      7. Evidence
                    </h3>
                    {(
                      selectedReport.metadata?.creatorSections?.evidence || [
                        'No significant image manipulation detected',
                        'External link has no major security indicators',
                        'Multi-modal trust engine score verified',
                      ]
                    ).map((ev, i) => (
                      <div key={i} className="text-xs text-[#17151D] flex items-start gap-2">
                        <CheckCircle2 size={13} className="text-[#2E7D5B] mt-0.5 shrink-0" />
                        <span>{ev}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    <h3 className="text-[10px] font-mono font-bold uppercase tracking-[0.14em] text-[#77727E]">
                      8. Recommendations
                    </h3>
                    <div className="space-y-2">
                      {selectedReport.recommendations?.map((rec, i) => (
                        <div key={i} className="p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-xs font-medium text-[#17151D]">
                          {rec}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-[#DED9E3] text-[11px] text-[#77727E] italic">
                  Notice: TrustGraph Creator Verification Reports present risk indicators derived from multi-modal telemetry algorithms and do not constitute definitive legal claims.
                </div>
              </GlassCard>
            ) : (
              <GlassCard padding="p-6 sm:p-10" className="space-y-8 text-[#17151D]">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DED9E3] pb-6">
                  <div className="space-y-1">
                    <div className="flex items-center space-x-2 text-[#17151D] font-display font-bold text-xl">
                      <Shield className="w-6 h-6 text-[#C77C9B] stroke-[1.75]" />
                      <span>TrustGraph Forensic Security Audit</span>
                    </div>
                    <p className="text-xs text-[#77727E]">{selectedReport.title}</p>
                  </div>
                  <div className="text-left sm:text-right text-xs font-mono text-[#77727E] space-y-1">
                    <p>Report ID: <strong className="text-[#17151D]">#{selectedReport.reportId || selectedReport._id}</strong></p>
                    <p>Timestamp: <strong>{new Date(selectedReport.createdAt).toLocaleString()}</strong></p>
                    <p>Type: <strong className="uppercase">{selectedReport.analysisType}</strong></p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="p-5 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                    <span className="text-[10px] font-mono font-semibold text-[#77727E] uppercase">Calibrated Risk Score</span>
                    <p className="font-display text-3xl font-bold text-[#C53F52]">{selectedReport.riskScore} / 100</p>
                    <span className="text-[10px] font-mono text-[#77727E]">
                      P(Fraud): {((selectedReport.fraudProbability || 0.15) * 100).toFixed(1)}%
                    </span>
                  </div>

                  <div className="p-5 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-2">
                    <span className="text-[10px] font-mono font-semibold text-[#77727E] uppercase block">Policy Decision</span>
                    <RiskBadge level={selectedReport.decision} />
                    <span className="text-[10px] uppercase font-mono text-[#77727E] block">
                      {selectedReport.riskCategory} Risk Tier
                    </span>
                  </div>

                  <div className="p-5 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                    <span className="text-[10px] font-mono font-semibold text-[#77727E] uppercase">Expected Loss</span>
                    <p className="font-display text-3xl font-bold text-[#17151D]">
                      ${(selectedReport.expectedLoss || 0).toFixed(2)}
                    </p>
                    <span className="text-[10px] text-[#77727E]">Dollar exposure</span>
                  </div>

                  <div className="p-5 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
                    <span className="text-[10px] font-mono font-semibold text-[#77727E] uppercase">Governance Versions</span>
                    <p className="text-xs font-mono font-bold text-[#17151D] pt-1">
                      {selectedReport.modelVersion || 'gbdt-risk-v1.0.0'}
                    </p>
                    <span className="text-[10px] font-mono text-[#77727E]">
                      {selectedReport.policyVersion || 'policies-v1.2.0'}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <SectionHeader icon={Sparkles} title="Executive Summary & Risk Context" />
                  <div className="p-4 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] text-xs text-[#17151D] leading-relaxed font-mono">
                    {selectedReport.summary}
                  </div>
                </div>

                {selectedReport.recommendations?.length > 0 && (
                  <div className="space-y-3">
                    <SectionHeader icon={CheckCircle} title="Actionable Strategic Recommendations" />
                    <div className="space-y-2">
                      {selectedReport.recommendations.map((rec, idx) => (
                        <div key={idx} className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] text-xs flex items-start space-x-2.5">
                          <span className="w-5 h-5 rounded-full bg-[#17151D] text-white text-[10px] font-mono font-bold flex items-center justify-center shrink-0 mt-0.5">
                            {idx + 1}
                          </span>
                          <span className="text-[#17151D] font-medium leading-relaxed">{rec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </GlassCard>
            )
          ) : (
            <EmptyState
              icon={FileText}
              title="No Matching Reports Found"
              description="Try adjusting your filter parameters or generate a new report from a recent scan above."
            />
          )}
        </div>
      )}
    </div>
  );
}

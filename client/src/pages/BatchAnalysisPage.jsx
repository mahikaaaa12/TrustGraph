import React, { useState } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import { motion } from 'framer-motion';
import {
  Layers,
  Upload,
  CheckCircle2,
  RefreshCw,
  Download,
  Loader2,
  Filter,
  AlertCircle,
  Eye,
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
  StatusBadge,
  DataTable,
  Modal,
  UploadPanel,
} from '../components/ui';

export default function BatchAnalysisPage() {
  const { showToast } = useErrorLogs();

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [batchData, setBatchData] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');
  const [selectedItemModal, setSelectedItemModal] = useState(null);

  const handleFileSelection = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    if (selectedFiles.length === 0) return;

    if (selectedFiles.length > 20) {
      showToast('Maximum 20 files allowed per batch.', 'error');
      setFiles(selectedFiles.slice(0, 20));
    } else {
      setFiles(selectedFiles);
    }
  };

  const handleStartBatchAnalysis = async () => {
    if (files.length === 0) {
      showToast('Please select at least one file or CSV manifest to start batch analysis.', 'error');
      return;
    }

    setLoading(true);
    setBatchData(null);

    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });

    try {
      showToast(`Analyzing batch of ${files.length} items…`, 'info');
      const res = await api.post('/creator/batch', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data?.success && res.data?.data) {
        setBatchData(res.data.data);
        showToast(`Batch Analysis Complete! ${res.data.data.summary.totalAnalyzed} items processed.`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Batch content analysis failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportResults = () => {
    if (!batchData || !batchData.results) return;

    const headers = ['Content', 'Type', 'Trust Score', 'Risk', 'AI Signal', 'Security', 'Status', 'Findings'];
    const rows = batchData.results.map((r) => [
      `"${r.identifier}"`,
      r.type,
      r.trustScore !== null ? r.trustScore : 'N/A',
      r.risk,
      r.aiSignal,
      r.security,
      r.status,
      `"${(r.findings || []).join('; ')}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TrustGraph_Batch_Analysis_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Batch analysis results exported as CSV!', 'success');
  };

  const handleReset = () => {
    setFiles([]);
    setBatchData(null);
    setSelectedItemModal(null);
  };

  const getFilteredResults = () => {
    if (!batchData?.results) return [];
    switch (activeFilter) {
      case 'High Risk':
        return batchData.results.filter((r) => r.risk === 'High');
      case 'Medium Risk':
        return batchData.results.filter((r) => r.risk === 'Medium');
      case 'Low Risk':
        return batchData.results.filter((r) => r.risk === 'Low');
      case 'AI Signals':
        return batchData.results.filter((r) => r.aiSignal === 'High' || r.aiSignal === 'Medium' || r.aiSignal === 'Moderate');
      case 'Security Issues':
        return batchData.results.filter((r) => r.security === 'Suspicious' || r.security === 'Critical');
      default:
        return batchData.results;
    }
  };

  const filteredResults = getFilteredResults();
  const summary = batchData?.summary || {
    totalAnalyzed: 0,
    lowRiskCount: 0,
    mediumRiskCount: 0,
    highRiskCount: 0,
    aiSignalsCount: 0,
    securityWarningsCount: 0,
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 pb-8">
      <PageHeader
        eyebrow="Multi-File Forensics"
        icon={Layers}
        title="Batch Content Analysis"
        description="Analyze multiple images, documents, text files, or a CSV manifest in one operation."
      />

      {!batchData && (
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <GlassCard className="space-y-6">
            <UploadPanel
              id="batchUploadInput"
              multiple
              accept="image/*,.pdf,.docx,.doc,.txt,.md,.csv"
              onChange={handleFileSelection}
              icon={Upload}
              title="Upload Content Files or CSV Manifest"
              subtitle="Select multiple Images (JPEG/PNG/WEBP), Documents (PDF/DOCX/TXT), or a CSV manifest (up to 20 items)."
            />

            {files.length > 0 && (
              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-2.5">
                <p className="text-xs font-semibold text-[#17151D]">Selected Files ({files.length}):</p>
                <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                  {files.map((f, i) => (
                    <span
                      key={i}
                      className="text-xs font-mono px-2.5 py-1 rounded-xl bg-white border border-[#DED9E3] text-[#17151D]"
                    >
                      {f.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <GradientButton
              onClick={handleStartBatchAnalysis}
              disabled={loading || files.length === 0}
              size="lg"
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  <span>Analyzing Batch Content ({files.length} items)…</span>
                </>
              ) : (
                <>
                  <Layers size={18} />
                  <span>Start Batch Analysis</span>
                </>
              )}
            </GradientButton>
          </GlassCard>
        </motion.div>
      )}

      {loading && (
        <AnalysisLoader
          batch={true}
          message={`Analyzing ${files.length || 'batch'} content items...`}
          subMessage="TrustGraph is processing your submitted batch files and content manifest."
        />
      )}

      {!loading && batchData && (
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <StatCard label="Total Analyzed" value={summary.totalAnalyzed} subtitle="Batch items" tone="neutral" />
            <StatCard label="Low Risk" value={summary.lowRiskCount} subtitle="Clean content" tone="success" />
            <StatCard label="Medium Risk" value={summary.mediumRiskCount} subtitle="Review suggested" tone="warning" />
            <StatCard label="High Risk" value={summary.highRiskCount} subtitle="Flagged content" tone="danger" />
            <StatCard label="AI Signals" value={summary.aiSignalsCount} subtitle="Synthetic cues" tone="pink" className="col-span-2 md:col-span-1" />
          </div>

          <GlassCard padding="p-4 sm:p-5" className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold text-[#77727E] mr-1 flex items-center gap-1">
                <Filter size={14} /> Filter:
              </span>
              {['All', 'High Risk', 'Medium Risk', 'Low Risk', 'AI Signals', 'Security Issues'].map((filterName) => (
                <button
                  type="button"
                  key={filterName}
                  onClick={() => setActiveFilter(filterName)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    activeFilter === filterName
                      ? 'bg-[#17151D] text-white shadow-xs'
                      : 'bg-[#F8F5FB] text-[#5C5470] border border-[#DED9E3] hover:text-[#17151D]'
                  }`}
                >
                  {filterName}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <GradientButton variant="dark" size="sm" onClick={handleExportResults}>
                <Download size={14} />
                <span>Export CSV</span>
              </GradientButton>
              <OutlineButton size="sm" onClick={handleReset}>
                <RefreshCw size={14} />
                <span>Analyze Another Batch</span>
              </OutlineButton>
            </div>
          </GlassCard>

          <GlassCard className="space-y-4">
            <SectionHeader
              icon={Layers}
              title="Batch Execution Results"
              action={
                <span className="text-xs text-[#77727E] font-mono">
                  Showing {filteredResults.length} of {summary.totalAnalyzed} items
                </span>
              }
            />

            <DataTable
              columns={[
                { label: 'Content' },
                { label: 'Type' },
                { label: 'Trust Score' },
                { label: 'Risk' },
                { label: 'AI Signal' },
                { label: 'Security' },
                { label: 'Status' },
                { label: 'Action', align: 'right' },
              ]}
            >
              {filteredResults.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#F8F5FB] transition-colors font-medium">
                  <td className="px-4 py-3 text-[#17151D] font-semibold truncate max-w-[180px]">{row.identifier}</td>
                  <td className="px-4 py-3 text-[#77727E]">{row.type}</td>
                  <td className="px-4 py-3 font-mono font-bold text-[#17151D]">
                    {row.trustScore !== null ? `${row.trustScore}` : 'N/A'}
                  </td>
                  <td className="px-4 py-3">
                    <RiskBadge level={row.risk} />
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.aiSignal === 'High' ? 'warning' : 'lavender'}>
                      {row.aiSignal}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={row.security === 'Safe' ? 'success' : 'danger'}>
                      {row.security}
                    </StatusBadge>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        row.status === 'Complete' ? 'text-[#2E7D5B]' : 'text-[#C53F52]'
                      }`}
                    >
                      {row.status === 'Complete' ? <CheckCircle2 size={13} /> : <AlertCircle size={13} />}
                      <span>{row.status}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => setSelectedItemModal(row)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#C77C9B] hover:underline cursor-pointer"
                    >
                      <Eye size={13} />
                      <span>View</span>
                    </button>
                  </td>
                </tr>
              ))}
            </DataTable>
          </GlassCard>
        </motion.div>
      )}

      <Modal
        isOpen={Boolean(selectedItemModal)}
        onClose={() => setSelectedItemModal(null)}
        title={selectedItemModal?.identifier}
        subtitle="Batch item telemetry & findings"
        icon={Layers}
        footer={
          <div className="flex justify-end">
            <GradientButton variant="dark" size="sm" onClick={() => setSelectedItemModal(null)}>
              Close
            </GradientButton>
          </div>
        }
      >
        {selectedItemModal && (
          <div className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                <span className="text-[#77727E] font-mono text-[10px] uppercase block">Type</span>
                <span className="font-semibold text-[#17151D]">{selectedItemModal.type}</span>
              </div>
              <div className="p-3.5 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                <span className="text-[#77727E] font-mono text-[10px] uppercase block">Trust Score</span>
                <span className="font-semibold text-[#17151D]">
                  {selectedItemModal.trustScore !== null ? selectedItemModal.trustScore : 'N/A'}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="font-semibold text-[#17151D] block">Findings &amp; Telemetry:</span>
              <div className="space-y-1.5">
                {selectedItemModal.findings?.map((f, i) => (
                  <div key={i} className="p-3 rounded-xl bg-[#F8F5FB] border border-[#DED9E3] text-[#17151D]">
                    • {f}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

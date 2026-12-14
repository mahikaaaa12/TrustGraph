import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  Calculator,
  Activity,
  TrendingUp,
  TrendingDown,
  Sparkles,
  RotateCcw,
  ShieldAlert,
  Award,
} from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  StatCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  StatusBadge,
  TrustScoreCard,
  Modal,
} from '../components/ui';

export default function TrustScorePage() {
  const { showToast } = useErrorLogs();
  const [activeTab, setActiveTab] = useState('DECISION'); // 'DECISION' | 'BENCHMARK'

  const [inputData, setInputData] = useState({
    transactionAmount: 350,
    transactionVelocity: 3,
    failedAttempts: 1,
    accountAge: 90,
    ipRisk: 0.15,
    countryMismatch: 0,
    sharedDeviceCount: 1,
    sharedIpCount: 1,
    piiLeaks: 0,
  });

  const [loading, setLoading] = useState(false);
  const [decisionResult, setDecisionResult] = useState(null);
  const [selectedFactorModal, setSelectedFactorModal] = useState(null);

  const [benchmarkData, setBenchmarkData] = useState(null);
  const [benchmarkLoading, setBenchmarkLoading] = useState(false);

  const fetchBenchmark = async () => {
    setBenchmarkLoading(true);
    try {
      const res = await api.get('/trust-score/model-comparison');
      if (res.data?.success) {
        setBenchmarkData(res.data.data);
      }
    } catch (err) {
      showToast('Failed to load empirical benchmark.', 'error');
    } finally {
      setBenchmarkLoading(false);
    }
  };

  const handleEvaluateDecision = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post('/trust-score/decision', {
        ...inputData,
        transactionAmount: parseFloat(inputData.transactionAmount) || 0,
        transactionVelocity: parseInt(inputData.transactionVelocity) || 1,
        failedAttempts: parseInt(inputData.failedAttempts) || 0,
        accountAge: parseInt(inputData.accountAge) || 1,
        ipRisk: parseFloat(inputData.ipRisk) || 0.1,
        countryMismatch: parseInt(inputData.countryMismatch) || 0,
        sharedDeviceCount: parseInt(inputData.sharedDeviceCount) || 1,
        sharedIpCount: parseInt(inputData.sharedIpCount) || 1,
        piiLeaks: parseInt(inputData.piiLeaks) || 0,
      });

      if (res.data?.success) {
        setDecisionResult(res.data.data);
        showToast(`Decision computed: ${res.data.data.decision}`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Decision pipeline evaluation failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleEvaluateDecision();
    fetchBenchmark();
  }, []);

  const decision = decisionResult?.decision || 'ALLOW';
  const riskScore = decisionResult?.riskScore ?? 15.0;
  const trustScoreValue = Math.max(0, Math.min(100, Math.round(100 - Number(riskScore))));
  const fraudProb = decisionResult?.fraudProbability ?? 0.15;
  const expLoss = decisionResult?.expectedLoss ?? 52.5;
  const topFactors = decisionResult?.topRiskFactors || [];
  const graphEv = decisionResult?.graphEvidence || {};

  const decisionConfidence = decisionResult?.confidence !== undefined && decisionResult?.confidence !== null
    ? Math.round(decisionResult.confidence * 100)
    : null;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Calibrated ML & Policy Engine"
        icon={Award}
        title="Explainable Risk & Trust Score Pipeline"
        description="Input → Feature Pipeline → ML Ensemble → Graph Signals → Expected Loss → Policy Engine → Deterministic Decision."
        actions={
          <div className="flex items-center space-x-1 bg-white/85 border border-[#DED9E3] p-1 rounded-xl shadow-2xs text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab('DECISION')}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                activeTab === 'DECISION' ? 'bg-[#17151D] text-white shadow-xs' : 'text-[#77727E] hover:text-[#17151D]'
              }`}
            >
              Live Risk Decision
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveTab('BENCHMARK');
                if (!benchmarkData) fetchBenchmark();
              }}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                activeTab === 'BENCHMARK' ? 'bg-[#17151D] text-white shadow-xs' : 'text-[#77727E] hover:text-[#17151D]'
              }`}
            >
              Model Comparison
            </button>
          </div>
        }
      />

      {activeTab === 'DECISION' ? (
        <>
          <GlassCard className="space-y-5">
            <SectionHeader
              icon={Calculator}
              title="Transaction & Entity Risk Inputs"
              action={
                <span className="text-[#77727E] font-mono text-[11px]">
                  Policy: {decisionResult?.policyVersion || 'policies-v1.2.0'}
                </span>
              }
            />

            <form onSubmit={handleEvaluateDecision} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
              <div>
                <label className="text-[11px] font-semibold text-[#5C5470]">Amount ($)</label>
                <input
                  type="number"
                  min="0"
                  value={inputData.transactionAmount}
                  onChange={(e) => setInputData({ ...inputData, transactionAmount: e.target.value })}
                  className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#5C5470]">Velocity (ev/hr)</label>
                <input
                  type="number"
                  min="1"
                  value={inputData.transactionVelocity}
                  onChange={(e) => setInputData({ ...inputData, transactionVelocity: e.target.value })}
                  className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#5C5470]">Failed Attempts</label>
                <input
                  type="number"
                  min="0"
                  value={inputData.failedAttempts}
                  onChange={(e) => setInputData({ ...inputData, failedAttempts: e.target.value })}
                  className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#5C5470]">Account Age (Days)</label>
                <input
                  type="number"
                  min="0"
                  value={inputData.accountAge}
                  onChange={(e) => setInputData({ ...inputData, accountAge: e.target.value })}
                  className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#5C5470]">IP Risk (0 - 1.0)</label>
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  max="1"
                  value={inputData.ipRisk}
                  onChange={(e) => setInputData({ ...inputData, ipRisk: e.target.value })}
                  className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                />
              </div>

              <div>
                <label className="text-[11px] font-semibold text-[#5C5470]">Shared Devices</label>
                <input
                  type="number"
                  min="1"
                  value={inputData.sharedDeviceCount}
                  onChange={(e) => setInputData({ ...inputData, sharedDeviceCount: e.target.value })}
                  className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                />
              </div>

              <div className="col-span-2 sm:col-span-3 lg:col-span-6 pt-2">
                <GradientButton type="submit" disabled={loading} size="lg" className="w-full">
                  <Calculator className="w-4 h-4" />
                  <span>{loading ? 'Evaluating Pipeline & Policy Engine...' : 'Run Explainable Decision Pipeline'}</span>
                </GradientButton>
              </div>
            </form>
          </GlassCard>

          {loading && (
            <AnalysisLoader
              message="Evaluating Risk Decision Pipeline..."
              subMessage="Processing transaction features through GBDT ensemble, graph signals, expected loss, and policy engine..."
            />
          )}

          {!loading && (
            <>
              {/* Trust Score Circular Indicator + Policy Decision */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <TrustScoreCard
                  className="lg:col-span-5"
                  title="Derived Trust Index"
                  score={trustScoreValue}
                  riskLevel={decision}
                  confidence={decisionConfidence}
                  subtitle={decisionResult?.decisionReason || 'Deterministic policy evaluation from calibrated risk score.'}
                />

                <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <StatCard
                    label="Calibrated Risk Score"
                    value={`${riskScore} / 100`}
                    subtitle={`Fraud Prob: ${(fraudProb * 100).toFixed(1)}%`}
                    icon={ShieldAlert}
                    tone={riskScore >= 70 ? 'danger' : riskScore >= 35 ? 'warning' : 'success'}
                  />
                  <StatCard
                    label="Expected Financial Loss"
                    value={`$${expLoss.toFixed(2)}`}
                    subtitle={`E[Loss] = P(Fraud) × $${inputData.transactionAmount}`}
                    tone="neutral"
                  />
                  <StatCard
                    label="Graph Risk Signal"
                    value={`${graphEv.graphRiskScore || 10} / 100`}
                    subtitle={`Cluster: ${graphEv.clusterSize || 1} connected node(s)`}
                    tone="pink"
                  />
                </div>
              </div>

              {/* Decision Metadata Banner */}
              <GlassCard variant="glass" padding="p-5" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#77727E]">
                    Decision Rationale
                  </span>
                  <p className="text-xs font-mono text-[#17151D] leading-relaxed">
                    {decisionResult?.decisionReason}
                  </p>
                </div>
                <div className="text-left sm:text-right font-mono text-[11px] text-[#77727E] shrink-0">
                  <div>Model: <strong className="text-[#17151D]">{decisionResult?.modelVersion || 'gbdt-risk-v1.0.0'}</strong></div>
                  <div>Evaluated: {new Date(decisionResult?.evaluatedAt || Date.now()).toLocaleTimeString()}</div>
                </div>
              </GlassCard>

              {/* Explainability & Directional Feature Contributions */}
              <GlassCard className="space-y-4">
                <SectionHeader
                  icon={Activity}
                  title="Directional Feature Attributions"
                  subtitle="Breakdown of features driving decision toward BLOCK vs ALLOW (click any card for evidence)"
                  action={<StatusBadge status="lavender">{topFactors.length} Factors</StatusBadge>}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  {topFactors.map((factor, idx) => {
                    const isRiskInc = factor.direction === 'increase_risk';
                    return (
                      <div
                        key={idx}
                        onClick={() => setSelectedFactorModal(factor)}
                        className={`p-4 rounded-2xl border transition-all cursor-pointer hover:-translate-y-0.5 space-y-2 ${
                          isRiskInc
                            ? 'bg-[#FCEEEF]/70 border-[#F2BDC4] hover:border-[#C53F52]'
                            : 'bg-[#EBF7F1]/70 border-[#BBE5D0] hover:border-[#2E7D5B]'
                        }`}
                      >
                        <div className="flex justify-between items-center gap-2">
                          <div className="flex items-center space-x-2 min-w-0">
                            {isRiskInc ? (
                              <TrendingUp className="w-4 h-4 text-[#C53F52] shrink-0" />
                            ) : (
                              <TrendingDown className="w-4 h-4 text-[#2E7D5B] shrink-0" />
                            )}
                            <strong className="text-xs text-[#17151D] font-mono truncate">{factor.feature}</strong>
                          </div>
                          <span
                            className={`text-[10px] font-bold uppercase font-mono px-2.5 py-0.5 rounded-full shrink-0 ${
                              isRiskInc ? 'bg-[#C53F52]/15 text-[#C53F52]' : 'bg-[#2E7D5B]/15 text-[#2E7D5B]'
                            }`}
                          >
                            {isRiskInc ? `+${factor.contribution} Risk` : `-${factor.contribution} Risk`}
                          </span>
                        </div>

                        <p className="text-xs text-[#5C5470] leading-snug">{factor.humanReadableExplanation}</p>
                        <span className="text-[10px] text-[#C77C9B] font-semibold block">
                          Click to view forensic evidence →
                        </span>
                      </div>
                    );
                  })}
                </div>
              </GlassCard>
            </>
          )}
        </>
      ) : (
        /* Benchmark Model Comparison Tab */
        <GlassCard className="space-y-6">
          <SectionHeader
            icon={Award}
            title="Empirical Model Comparison (Baseline vs Primary GBDT)"
            subtitle="Evaluation on held-out test split from backend benchmark report"
            action={
              <OutlineButton size="sm" onClick={fetchBenchmark}>
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Refresh Metrics</span>
              </OutlineButton>
            }
          />

          {benchmarkLoading || !benchmarkData ? (
            <div className="p-12 text-center text-xs font-mono text-[#77727E]">Loading evaluation results...</div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs font-mono">
              <div className="p-5 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-4">
                <span className="font-display font-semibold text-sm text-[#17151D] block">
                  Baseline: Logistic Regression ({benchmarkData.models.baseline_logistic_regression.modelVersion})
                </span>
                <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    Accuracy: <strong>{(benchmarkData.models.baseline_logistic_regression.testEvaluation.metrics.accuracy * 100).toFixed(2)}%</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    Precision: <strong>{(benchmarkData.models.baseline_logistic_regression.testEvaluation.metrics.precision * 100).toFixed(2)}%</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    Recall: <strong>{(benchmarkData.models.baseline_logistic_regression.testEvaluation.metrics.recall * 100).toFixed(2)}%</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    ROC-AUC: <strong>{benchmarkData.models.baseline_logistic_regression.testEvaluation.metrics.rocAuc}</strong>
                  </div>
                </div>
              </div>

              <div className="p-5 tg-bg-lavender-accent rounded-2xl border border-[#C77C9B]/40 space-y-4">
                <div className="flex justify-between items-center gap-2">
                  <strong className="font-display text-sm text-[#17151D]">
                    Primary: GBDT ({benchmarkData.models.primary_gradient_boosted_trees.modelVersion})
                  </strong>
                  <StatusBadge status="success">WINNER</StatusBadge>
                </div>
                <div className="grid grid-cols-2 gap-2.5 text-[11px]">
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    Accuracy: <strong>{(benchmarkData.models.primary_gradient_boosted_trees.testEvaluation.metrics.accuracy * 100).toFixed(2)}%</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    Precision: <strong>{(benchmarkData.models.primary_gradient_boosted_trees.testEvaluation.metrics.precision * 100).toFixed(2)}%</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    Recall: <strong>{(benchmarkData.models.primary_gradient_boosted_trees.testEvaluation.metrics.recall * 100).toFixed(2)}%</strong>
                  </div>
                  <div className="p-3 bg-white rounded-xl border border-[#DED9E3]">
                    ROC-AUC: <strong>{benchmarkData.models.primary_gradient_boosted_trees.testEvaluation.metrics.rocAuc}</strong>
                  </div>
                </div>
              </div>
            </div>
          )}
        </GlassCard>
      )}

      {/* Factor Evidence Detail Modal */}
      <Modal
        isOpen={Boolean(selectedFactorModal)}
        onClose={() => setSelectedFactorModal(null)}
        title={`Feature Forensic Evidence: ${selectedFactorModal?.feature || ''}`}
        icon={Sparkles}
        footer={
          <GradientButton className="w-full" onClick={() => setSelectedFactorModal(null)}>
            Close Evidence
          </GradientButton>
        }
      >
        {selectedFactorModal && (
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
              <span className="text-[#77727E] text-[10px] uppercase">Telemetry Value</span>
              <p className="font-display text-lg font-bold text-[#17151D]">{String(selectedFactorModal.value)}</p>
            </div>

            <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
              <span className="text-[#77727E] text-[10px] uppercase">Decision Direction</span>
              <p className={`text-sm font-bold uppercase ${selectedFactorModal.direction === 'increase_risk' ? 'text-[#C53F52]' : 'text-[#2E7D5B]'}`}>
                {selectedFactorModal.direction.replace('_', ' ')} (+{selectedFactorModal.contribution} Impact)
              </p>
            </div>

            <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1 font-sans">
              <span className="text-[#77727E] text-[10px] uppercase font-mono">Forensic Rationale</span>
              <p className="text-xs text-[#17151D] leading-relaxed">{selectedFactorModal.humanReadableExplanation}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

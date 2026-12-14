import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  Play,
  AlertTriangle,
  CheckCircle,
  Activity,
  Layers,
  Zap,
  ShieldAlert,
  Flame,
  Sparkles,
  Sliders,
} from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  SectionHeader,
  GradientButton,
  RiskBadge,
  StatusBadge,
  DataTable,
  Modal,
} from '../components/ui';

export default function SimulatorPage() {
  const { showToast } = useErrorLogs();
  const [activeMode, setActiveMode] = useState('SINGLE'); // 'SINGLE' | 'STREAM'

  const [form, setForm] = useState({
    amount: 120,
    currency: 'USD',
    customerAge: 34,
    accountAge: 180,
    merchantAge: 450,
    failedAttempts: 0,
    transactionVelocity: 2,
    deviceAge: 120,
    deviceChanged: 0,
    ipRisk: 0.05,
    countryMismatch: 0,
    emailAge: 365,
    previousChargebacks: 0,
    refundRatio: 0.0,
    sharedDeviceCount: 1,
    sharedIpCount: 1,
  });

  const [formErrors, setFormErrors] = useState({});
  const [analyzing, setAnalyzing] = useState(false);
  const [decisionResult, setDecisionResult] = useState(null);
  const [selectedFactorModal, setSelectedFactorModal] = useState(null);

  const [scenario, setScenario] = useState('CARD_TESTING_BURST');
  const [streamCount, setStreamCount] = useState(20);
  const [streamLoading, setStreamLoading] = useState(false);
  const [simulationData, setSimulationData] = useState(null);

  const syntheticPresets = {
    LEGITIMATE: {
      name: '1. Legitimate Transaction (Synthetic)',
      description: 'Established account with dedicated hardware, clean IP, and low velocity.',
      data: {
        amount: 85.0,
        currency: 'USD',
        customerAge: 38,
        accountAge: 365,
        merchantAge: 600,
        failedAttempts: 0,
        transactionVelocity: 1,
        deviceAge: 240,
        deviceChanged: 0,
        ipRisk: 0.02,
        countryMismatch: 0,
        emailAge: 500,
        previousChargebacks: 0,
        refundRatio: 0.01,
        sharedDeviceCount: 1,
        sharedIpCount: 1,
      },
    },
    SUSPICIOUS: {
      name: '2. Suspicious High-Velocity Burst (Synthetic)',
      description: 'Recent account with rapid transaction burst, proxy IP, and geo-mismatch.',
      data: {
        amount: 450.0,
        currency: 'USD',
        customerAge: 24,
        accountAge: 12,
        merchantAge: 90,
        failedAttempts: 2,
        transactionVelocity: 9,
        deviceAge: 5,
        deviceChanged: 2,
        ipRisk: 0.75,
        countryMismatch: 1,
        emailAge: 20,
        previousChargebacks: 1,
        refundRatio: 0.15,
        sharedDeviceCount: 2,
        sharedIpCount: 3,
      },
    },
    ABUSE_RING: {
      name: '3. Abuse-Ring Sybil Collusion (Synthetic)',
      description: 'Multiple accounts sharing device hardware and IP subnet with prior chargebacks.',
      data: {
        amount: 1450.0,
        currency: 'USD',
        customerAge: 29,
        accountAge: 3,
        merchantAge: 30,
        failedAttempts: 5,
        transactionVelocity: 16,
        deviceAge: 1,
        deviceChanged: 4,
        ipRisk: 0.95,
        countryMismatch: 1,
        emailAge: 2,
        previousChargebacks: 3,
        refundRatio: 0.4,
        sharedDeviceCount: 6,
        sharedIpCount: 8,
      },
    },
  };

  const validateForm = () => {
    const errs = {};
    if (isNaN(Number(form.amount)) || Number(form.amount) < 0) errs.amount = 'Amount must be a non-negative number';
    if (isNaN(Number(form.customerAge)) || Number(form.customerAge) < 18) errs.customerAge = 'Customer age must be ≥ 18';
    if (isNaN(Number(form.accountAge)) || Number(form.accountAge) < 0) errs.accountAge = 'Account age must be ≥ 0';
    if (isNaN(Number(form.merchantAge)) || Number(form.merchantAge) < 0) errs.merchantAge = 'Merchant age must be ≥ 0';
    if (isNaN(Number(form.failedAttempts)) || Number(form.failedAttempts) < 0) errs.failedAttempts = 'Failed attempts must be ≥ 0';
    if (isNaN(Number(form.transactionVelocity)) || Number(form.transactionVelocity) < 1) errs.transactionVelocity = 'Velocity must be ≥ 1';
    if (isNaN(Number(form.ipRisk)) || Number(form.ipRisk) < 0 || Number(form.ipRisk) > 1) errs.ipRisk = 'IP risk must be between 0.0 and 1.0';
    if (isNaN(Number(form.refundRatio)) || Number(form.refundRatio) < 0 || Number(form.refundRatio) > 1) errs.refundRatio = 'Refund ratio must be between 0.0 and 1.0';
    if (isNaN(Number(form.sharedDeviceCount)) || Number(form.sharedDeviceCount) < 1) errs.sharedDeviceCount = 'Shared device count must be ≥ 1';
    if (isNaN(Number(form.sharedIpCount)) || Number(form.sharedIpCount) < 1) errs.sharedIpCount = 'Shared IP count must be ≥ 1';

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAnalyzeTransaction = async (e) => {
    if (e) e.preventDefault();
    if (!validateForm()) {
      showToast('Please correct validation errors before analyzing.', 'error');
      return;
    }

    setAnalyzing(true);
    try {
      const payload = {
        transactionAmount: Number(form.amount),
        customerAge: Number(form.customerAge),
        accountAge: Number(form.accountAge),
        merchantAge: Number(form.merchantAge),
        failedAttempts: Number(form.failedAttempts),
        transactionVelocity: Number(form.transactionVelocity),
        deviceAge: Number(form.deviceAge),
        deviceChanges: Number(form.deviceChanged),
        ipRisk: Number(form.ipRisk),
        countryMismatch: Number(form.countryMismatch),
        emailAge: Number(form.emailAge),
        chargebackHistory: Number(form.previousChargebacks),
        refundRatio: Number(form.refundRatio),
        sharedDeviceCount: Number(form.sharedDeviceCount),
        sharedIpCount: Number(form.sharedIpCount),
      };

      const res = await api.post('/trust-score/decision', payload);
      if (res.data?.success) {
        setDecisionResult(res.data.data);
        showToast(`Transaction analyzed: ${res.data.data.decision}`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Transaction analysis failed.', 'error');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleLoadPreset = (presetKey) => {
    const preset = syntheticPresets[presetKey];
    if (preset) {
      setForm(preset.data);
      setFormErrors({});
      showToast(`Loaded ${preset.name}`, 'info');
    }
  };

  const handleRunStreamSimulation = async (e) => {
    if (e) e.preventDefault();
    setStreamLoading(true);

    try {
      const res = await api.post('/trust-score/simulate', {
        scenario,
        count: Number(streamCount),
      });

      if (res.data?.success) {
        setSimulationData(res.data.data);
        showToast(`Stream simulation completed: ${streamCount} transactions evaluated!`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Simulation failed.', 'error');
    } finally {
      setStreamLoading(false);
    }
  };

  useEffect(() => {
    handleAnalyzeTransaction();
  }, []);

  const decision = decisionResult?.decision || 'ALLOW';
  const riskScore = decisionResult?.riskScore ?? 12.0;
  const fraudProb = decisionResult?.fraudProbability ?? 0.12;
  const expLoss = decisionResult?.expectedLoss ?? fraudProb * Number(form.amount || 0);
  const topFactors = decisionResult?.topRiskFactors || [];
  const graphEv = decisionResult?.graphEvidence || {};

  const decisionTextColor =
    decision === 'BLOCK' ? 'text-[#C53F52]' : decision === 'REVIEW' ? 'text-[#B87514]' : 'text-[#2E7D5B]';

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-8">
      <PageHeader
        eyebrow="Simulation & Stress Testing"
        icon={Zap}
        title="Interactive Transaction Risk Simulator"
        description="Testing & demonstration interface wired directly to the production ML Risk and Policy Engine."
        actions={
          <div className="flex items-center space-x-1 bg-white/85 border border-[#DED9E3] p-1 rounded-xl shadow-2xs text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveMode('SINGLE')}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                activeMode === 'SINGLE' ? 'bg-[#17151D] text-white shadow-xs' : 'text-[#77727E] hover:text-[#17151D]'
              }`}
            >
              Single Transaction
            </button>
            <button
              type="button"
              onClick={() => {
                setActiveMode('STREAM');
                if (!simulationData) handleRunStreamSimulation();
              }}
              className={`px-4 py-2 rounded-lg transition-all cursor-pointer ${
                activeMode === 'STREAM' ? 'bg-[#17151D] text-white shadow-xs' : 'text-[#77727E] hover:text-[#17151D]'
              }`}
            >
              Attack Stream
            </button>
          </div>
        }
      />

      {activeMode === 'SINGLE' ? (
        <>
          <GlassCard padding="p-5" className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DED9E3] pb-2.5">
              <span className="text-xs font-semibold text-[#17151D] flex items-center space-x-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#C77C9B]" />
                <span>Load Synthetic Benchmark Example</span>
              </span>
              <span className="text-[11px] font-mono text-[#77727E]">
                *Synthetic test presets. Does not represent real customer data.
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {Object.entries(syntheticPresets).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleLoadPreset(key)}
                  className="p-3.5 bg-[#F8F5FB] hover:bg-white hover:border-[#C77C9B] border border-[#DED9E3] rounded-2xl text-left transition-all space-y-1 group cursor-pointer"
                >
                  <strong className="font-display text-xs text-[#17151D] group-hover:text-[#A55879] block">
                    {item.name}
                  </strong>
                  <p className="text-[11px] text-[#77727E] leading-snug">{item.description}</p>
                </button>
              ))}
            </div>
          </GlassCard>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <GlassCard className="lg:col-span-7 space-y-5">
              <SectionHeader icon={Activity} title="Telemetry Input Parameters" />

              <form onSubmit={handleAnalyzeTransaction} className="space-y-4">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Amount ($)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={form.amount}
                      onChange={(e) => setForm({ ...form, amount: e.target.value })}
                      className={`w-full mt-1 tg-input px-3 py-2 text-xs font-mono ${formErrors.amount ? 'border-[#C53F52]' : ''}`}
                    />
                    {formErrors.amount && <span className="text-[10px] text-[#C53F52]">{formErrors.amount}</span>}
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Currency</label>
                    <select
                      value={form.currency}
                      onChange={(e) => setForm({ ...form, currency: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    >
                      <option value="USD">USD ($)</option>
                      <option value="EUR">EUR (€)</option>
                      <option value="INR">INR (₹)</option>
                      <option value="GBP">GBP (£)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Customer Age (Yrs)</label>
                    <input
                      type="number"
                      value={form.customerAge}
                      onChange={(e) => setForm({ ...form, customerAge: e.target.value })}
                      className={`w-full mt-1 tg-input px-3 py-2 text-xs font-mono ${formErrors.customerAge ? 'border-[#C53F52]' : ''}`}
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Account Age (Days)</label>
                    <input
                      type="number"
                      value={form.accountAge}
                      onChange={(e) => setForm({ ...form, accountAge: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Merchant Age (Days)</label>
                    <input
                      type="number"
                      value={form.merchantAge}
                      onChange={(e) => setForm({ ...form, merchantAge: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Velocity (ev/hr)</label>
                    <input
                      type="number"
                      value={form.transactionVelocity}
                      onChange={(e) => setForm({ ...form, transactionVelocity: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Failed Attempts</label>
                    <input
                      type="number"
                      value={form.failedAttempts}
                      onChange={(e) => setForm({ ...form, failedAttempts: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Device Age (Days)</label>
                    <input
                      type="number"
                      value={form.deviceAge}
                      onChange={(e) => setForm({ ...form, deviceAge: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Device Changes</label>
                    <input
                      type="number"
                      value={form.deviceChanged}
                      onChange={(e) => setForm({ ...form, deviceChanged: e.target.value })}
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
                      value={form.ipRisk}
                      onChange={(e) => setForm({ ...form, ipRisk: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Geo Mismatch</label>
                    <select
                      value={form.countryMismatch}
                      onChange={(e) => setForm({ ...form, countryMismatch: Number(e.target.value) })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    >
                      <option value={0}>0 (Matched Country)</option>
                      <option value={1}>1 (Geo Mismatch)</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Email Age (Days)</label>
                    <input
                      type="number"
                      value={form.emailAge}
                      onChange={(e) => setForm({ ...form, emailAge: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Prior Chargebacks</label>
                    <input
                      type="number"
                      value={form.previousChargebacks}
                      onChange={(e) => setForm({ ...form, previousChargebacks: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Refund Ratio (0 - 1)</label>
                    <input
                      type="number"
                      step="0.05"
                      min="0"
                      max="1"
                      value={form.refundRatio}
                      onChange={(e) => setForm({ ...form, refundRatio: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Shared Devices</label>
                    <input
                      type="number"
                      min="1"
                      value={form.sharedDeviceCount}
                      onChange={(e) => setForm({ ...form, sharedDeviceCount: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold text-[#5C5470]">Shared IPs</label>
                    <input
                      type="number"
                      min="1"
                      value={form.sharedIpCount}
                      onChange={(e) => setForm({ ...form, sharedIpCount: e.target.value })}
                      className="w-full mt-1 tg-input px-3 py-2 text-xs font-mono"
                    />
                  </div>
                </div>

                <GradientButton type="submit" disabled={analyzing} size="lg" className="w-full">
                  <Sparkles className="w-4 h-4" />
                  <span>{analyzing ? 'Executing Backend Decision Pipeline...' : 'Analyze Transaction'}</span>
                </GradientButton>
              </form>
            </GlassCard>

            <div className="lg:col-span-5 space-y-5">
              {analyzing && (
                <AnalysisLoader
                  message="Evaluating Risk Decision Pipeline..."
                  subMessage="Processing transaction telemetry against ML ensemble models, graph risk signals, and policy engine..."
                />
              )}

              {!analyzing && (
                <>
                  {decisionResult?.isFallback && (
                    <div className="p-4 bg-[#FEF6E8] border border-[#F3D6A4] rounded-2xl flex items-start space-x-3 text-xs">
                      <AlertTriangle className="w-5 h-5 text-[#B87514] shrink-0 mt-0.5" />
                      <div>
                        <strong className="text-[#17151D] block">ML model unavailable — deterministic fallback active.</strong>
                        <span className="text-[#77727E]">System automatically enforces safety review rules.</span>
                      </div>
                    </div>
                  )}

                  <GlassCard className="space-y-4">
                    <div className="flex items-center justify-between border-b border-[#DED9E3] pb-3.5">
                      <div>
                        <span className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-wider">
                          Policy Verdict
                        </span>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={`font-display text-2xl font-bold ${decisionTextColor}`}>{decision}</span>
                          <RiskBadge level={decision} />
                        </div>
                      </div>

                      <div className="text-right font-mono text-xs text-[#77727E]">
                        <span>Score: <strong className="text-[#17151D]">{riskScore}%</strong></span>
                        <span className="block text-[11px]">Fraud P: {(fraudProb * 100).toFixed(1)}%</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 font-mono text-xs">
                      <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3]">
                        <span className="text-[10px] text-[#77727E] uppercase block">Expected Loss</span>
                        <strong className="font-display text-base text-[#17151D]">${expLoss.toFixed(2)}</strong>
                      </div>
                      <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3]">
                        <span className="text-[10px] text-[#77727E] uppercase block">Graph Risk Signal</span>
                        <strong className="font-display text-base text-[#C77C9B]">{graphEv.graphRiskScore || 10}%</strong>
                      </div>
                    </div>

                    <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] text-xs">
                      <span className="text-[#77727E] text-[10px] uppercase font-mono block">Policy Explanation</span>
                      <p className="text-[#17151D] font-mono leading-snug mt-1">{decisionResult?.decisionReason}</p>
                    </div>

                    <div className="flex justify-between items-center text-[10px] font-mono text-[#77727E]">
                      <span>Policy: {decisionResult?.policyVersion || 'policies-v1.2.0'}</span>
                      <span>Model: {decisionResult?.modelVersion || 'gbdt-risk-v1.0.0'}</span>
                    </div>
                  </GlassCard>

                  <GlassCard className="space-y-3">
                    <div className="flex items-center justify-between border-b border-[#DED9E3] pb-2.5">
                      <span className="font-display text-xs font-semibold text-[#17151D]">Top Risk Factors</span>
                      <span className="text-[10px] text-[#77727E] font-mono">Click for Evidence</span>
                    </div>

                    <div className="space-y-2">
                      {topFactors.map((factor, idx) => {
                        const isInc = factor.direction === 'increase_risk';
                        return (
                          <div
                            key={idx}
                            onClick={() => setSelectedFactorModal(factor)}
                            className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2 ${
                              isInc
                                ? 'bg-[#FCEEEF]/70 border-[#F2BDC4] hover:border-[#C53F52]'
                                : 'bg-[#EBF7F1]/70 border-[#BBE5D0] hover:border-[#2E7D5B]'
                            }`}
                          >
                            <div className="space-y-0.5 min-w-0">
                              <strong className="text-xs text-[#17151D] font-mono block truncate">{factor.feature}</strong>
                              <p className="text-[11px] text-[#5C5470] line-clamp-1">{factor.humanReadableExplanation}</p>
                            </div>
                            <span
                              className={`text-[10px] font-bold font-mono uppercase px-2 py-0.5 rounded-full shrink-0 ${
                                isInc ? 'text-[#C53F52] bg-[#C53F52]/15' : 'text-[#2E7D5B] bg-[#2E7D5B]/15'
                              }`}
                            >
                              {isInc ? `+${factor.contribution}` : `-${factor.contribution}`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </GlassCard>
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        /* Multi-Event Stream Simulator */
        <div className="space-y-6">
          <GlassCard className="space-y-5">
            <SectionHeader icon={Zap} title="Select High-Throughput Attack Scenario" />

            <form onSubmit={handleRunStreamSimulation} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  { id: 'NORMAL_COMMERCE', name: 'Normal Commerce', icon: CheckCircle },
                  { id: 'CARD_TESTING_BURST', name: 'Card Testing Burst', icon: Flame },
                  { id: 'ACCOUNT_TAKEOVER', name: 'Account Takeover', icon: ShieldAlert },
                  { id: 'ABUSE_RING_COLLUSION', name: 'Sybil Abuse Ring', icon: Layers },
                  { id: 'PHISHING_CREDENTIAL_DRAIN', name: 'Phishing Drain', icon: AlertTriangle },
                ].map((sc) => {
                  const Icon = sc.icon;
                  const isSelected = scenario === sc.id;
                  return (
                    <button
                      type="button"
                      key={sc.id}
                      onClick={() => setScenario(sc.id)}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex flex-col justify-between space-y-2 cursor-pointer ${
                        isSelected
                          ? 'bg-[#17151D] border-[#17151D] text-white shadow-sm font-semibold'
                          : 'bg-[#F8F5FB] border-[#DED9E3] text-[#5C5470] hover:text-[#17151D] hover:bg-white'
                      }`}
                    >
                      <div className="flex justify-between items-center">
                        <Icon className={`w-4 h-4 ${isSelected ? 'text-[#E5A2BA]' : 'text-[#77727E]'}`} />
                        {isSelected && <span className="w-2 h-2 rounded-full bg-[#E5A2BA]" />}
                      </div>
                      <span className="text-xs">{sc.name}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] text-xs text-[#5C5470]">
                <span className="font-semibold">Scenario Event Count:</span>
                <select
                  value={streamCount}
                  onChange={(e) => setStreamCount(Number(e.target.value))}
                  className="tg-input px-3 py-1.5 font-mono text-xs"
                >
                  <option value={10}>10 Events</option>
                  <option value={20}>20 Events</option>
                  <option value={35}>35 Events</option>
                  <option value={50}>50 Events</option>
                </select>
              </div>

              <GradientButton type="submit" disabled={streamLoading} size="lg" className="w-full">
                <Play className="w-4 h-4 fill-current" />
                <span>{streamLoading ? 'Running Stream Simulation...' : `Simulate ${scenario} Stream`}</span>
              </GradientButton>
            </form>
          </GlassCard>

          {streamLoading && (
            <AnalysisLoader
              message={`Simulating ${scenario} Event Stream...`}
              subMessage={`Evaluating ${streamCount} synthetic attack events through multi-model decision pipeline...`}
              batch={true}
            />
          )}

          {!streamLoading && simulationData && (
            <GlassCard className="space-y-4">
              <SectionHeader
                icon={Activity}
                title="Live Simulated Telemetry Event Stream"
                action={<StatusBadge status="success">STREAM COMPLETE</StatusBadge>}
              />

              <DataTable
                columns={[
                  { label: 'Event ID' },
                  { label: 'User' },
                  { label: 'Amount' },
                  { label: 'ML Fraud Prob' },
                  { label: 'Exp Loss' },
                  { label: 'Policy Rationale' },
                  { label: 'Action', align: 'right' },
                ]}
              >
                {simulationData.events?.map((item) => (
                  <tr key={item.event.id} className="hover:bg-[#F8F5FB] transition-colors font-mono">
                    <td className="px-4 py-3 text-[#17151D] font-bold truncate max-w-[120px]">
                      {item.event.id.substring(0, 14)}...
                    </td>
                    <td className="px-4 py-3 text-[#77727E]">{item.event.user}</td>
                    <td className="px-4 py-3 text-[#17151D] font-bold">${item.event.amount.toFixed(2)}</td>
                    <td className="px-4 py-3 text-[#C53F52] font-bold">
                      {(item.prediction.fraudProbability * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 py-3 text-[#77727E]">${item.loss.expectedLossUSD.toFixed(2)}</td>
                    <td className="px-4 py-3 text-[#5C5470] font-sans truncate max-w-xs">
                      {item.policy.triggeredPolicy ? item.policy.triggeredPolicy.name : 'Normal limits'}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <RiskBadge level={item.finalAction} />
                    </td>
                  </tr>
                ))}
              </DataTable>
            </GlassCard>
          )}
        </div>
      )}

      <Modal
        isOpen={Boolean(selectedFactorModal)}
        onClose={() => setSelectedFactorModal(null)}
        title={`Risk Factor Telemetry: ${selectedFactorModal?.feature || ''}`}
        icon={Sparkles}
        footer={
          <GradientButton className="w-full" onClick={() => setSelectedFactorModal(null)}>
            Close
          </GradientButton>
        }
      >
        {selectedFactorModal && (
          <div className="space-y-3 font-mono text-xs">
            <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
              <span className="text-[#77727E] text-[10px] uppercase">Observed Telemetry</span>
              <p className="font-display text-lg font-bold text-[#17151D]">{String(selectedFactorModal.value)}</p>
            </div>

            <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1">
              <span className="text-[#77727E] text-[10px] uppercase">Decision Direction</span>
              <p className={`text-sm font-bold uppercase ${selectedFactorModal.direction === 'increase_risk' ? 'text-[#C53F52]' : 'text-[#2E7D5B]'}`}>
                {selectedFactorModal.direction.replace('_', ' ')} (+{selectedFactorModal.contribution} Impact)
              </p>
            </div>

            <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] space-y-1 font-sans">
              <span className="text-[#77727E] text-[10px] uppercase font-mono">Forensic Reason</span>
              <p className="text-xs text-[#17151D] leading-relaxed">{selectedFactorModal.humanReadableExplanation}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

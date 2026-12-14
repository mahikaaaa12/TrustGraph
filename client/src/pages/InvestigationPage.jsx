import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { useErrorLogs } from '../context/ErrorLogContext';
import AnalysisLoader from '../components/common/AnalysisLoader';
import {
  PageHeader,
  GlassCard,
  StatCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  RiskBadge,
} from '../components/ui';
import {
  Share2,
  Search,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  ZoomIn,
  ZoomOut,
  Move,
} from 'lucide-react';

export default function InvestigationPage() {
  const { showToast } = useErrorLogs();
  const [searchEntity, setSearchEntity] = useState('cust_sybil_alice');
  const [loading, setLoading] = useState(false);
  const [investigationData, setInvestigationData] = useState(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragOrigin, setDragOrigin] = useState({ x: 0, y: 0 });

  const fetchInvestigation = async (entityId) => {
    const targetId = entityId || searchEntity;
    if (!targetId || !targetId.trim()) return;

    setLoading(true);
    try {
      const res = await api.get(`/graph/investigate/${encodeURIComponent(targetId.trim())}?depth=2`);
      if (res.data?.success) {
        setInvestigationData(res.data.data);
        setSelectedNode(null);
        showToast(`Graph investigation completed for ${targetId}!`, 'success');
      }
    } catch (err) {
      showToast(err.message || 'Investigation query failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleSeedDemo = async () => {
    setLoading(true);
    try {
      const res = await api.post('/graph/seed-demo');
      if (res.data?.success) {
        showToast('Synthetic abuse-ring demo graph seeded successfully!', 'success');
        fetchInvestigation('cust_sybil_alice');
      }
    } catch (err) {
      showToast('Failed to seed demo graph.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleSeedDemo();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchInvestigation(searchEntity);
  };

  const features = investigationData?.features || {};
  const explanations = investigationData?.explanations || [];
  const topology = investigationData?.topology || { nodes: [], edges: [] };
  const graphRisk = investigationData?.graphRiskScore || 0;
  const graphLevel = investigationData?.graphRiskLevel || 'LOW';

  const nodes = topology.nodes || [];
  const edges = topology.edges || [];

  const entityNodes = nodes.filter((n) => n.entityType === 'customer' || n.entityType === 'user');
  const deviceNodes = nodes.filter((n) => n.entityType === 'device');
  const ipNodes = nodes.filter((n) => n.entityType === 'ip');
  const txNodes = nodes.filter((n) => n.entityType === 'transaction');
  const merchantNodes = nodes.filter((n) => n.entityType === 'merchant');
  const otherNodes = nodes.filter(
    (n) => !['customer', 'user', 'device', 'ip', 'transaction', 'merchant'].includes(n.entityType)
  );

  const positionedNodes = [];
  const placeRow = (nodeList, yPos, startX, stepX) => {
    nodeList.forEach((n, idx) => {
      const x = startX + idx * stepX;
      positionedNodes.push({
        ...n,
        id: n.nodeId || n.id,
        x,
        y: yPos,
      });
    });
  };

  placeRow(entityNodes, 65, 110, 145);
  placeRow(deviceNodes, 150, 90, 160);
  placeRow(ipNodes, 150, 330, 160);
  placeRow(txNodes, 235, 110, 145);
  placeRow(merchantNodes, 235, 330, 145);
  placeRow(otherNodes, 150, 210, 120);

  const getNodeColor = (node) => {
    if (node.riskCategory === 'critical' || node.riskScore >= 75) return '#C53F52';
    if (node.riskCategory === 'high' || node.riskScore >= 50) return '#B87514';
    if (node.nodeId === investigationData?.entityId) return '#C77C9B';
    return '#2E7D5B';
  };

  const handleMouseDown = (e) => {
    setIsDragging(true);
    setDragOrigin({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e) => {
    if (!isDragging) return;
    setPan({ x: e.clientX - dragOrigin.x, y: e.clientY - dragOrigin.y });
  };

  const handleMouseUp = () => setIsDragging(false);

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-8">
      <PageHeader
        eyebrow="Forensic Topology Workstation"
        icon={Share2}
        title="Graph Abuse Ring & Collusion Inspector"
        description="Topological investigation of multi-account collusion, shared device hubs, IP farms, and circular transfer rings."
        actions={
          <OutlineButton onClick={handleSeedDemo}>
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Re-Seed Synthetic Abuse Ring</span>
          </OutlineButton>
        }
      />

      {/* Investigation Control Panel */}
      <GlassCard className="space-y-4">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
            <input
              type="text"
              value={searchEntity}
              onChange={(e) => setSearchEntity(e.target.value)}
              placeholder="Search Entity ID (e.g. cust_sybil_alice, dev_bot_hub_99)..."
              className="w-full pl-11 pr-4 py-3 tg-input text-xs font-mono"
            />
          </div>
          <GradientButton type="submit" disabled={loading}>
            <Share2 className="w-4 h-4" />
            <span>{loading ? 'Traversing Graph...' : 'Investigate Subgraph'}</span>
          </GradientButton>
        </form>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#DED9E3] text-xs">
          <span className="text-[10px] font-mono uppercase tracking-wider text-[#77727E] font-semibold pr-1">
            Quick Entities:
          </span>
          {[
            { id: 'cust_sybil_alice', label: 'Alice (Collusion Ring Lead)', type: 'alert' },
            { id: 'cust_sybil_bob', label: 'Bob (Sybil Node 2)', type: 'alert' },
            { id: 'dev_bot_hub_99', label: 'Shared Device Hub 99', type: 'hub' },
            { id: 'cust_legit_sarah', label: 'Sarah Jenkins (Clean Entity)', type: 'clean' },
          ].map((item) => (
            <button
              type="button"
              key={item.id}
              onClick={() => {
                setSearchEntity(item.id);
                fetchInvestigation(item.id);
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs transition-all flex items-center space-x-2 cursor-pointer ${
                searchEntity === item.id
                  ? 'bg-[#17151D] text-white border-[#17151D] font-semibold shadow-xs'
                  : 'bg-[#F8F5FB] border-[#DED9E3] text-[#5C5470] hover:text-[#17151D] hover:bg-white'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${
                  item.type === 'alert' ? 'bg-[#C53F52]' : item.type === 'hub' ? 'bg-[#B87514]' : 'bg-[#2E7D5B]'
                }`}
              />
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </GlassCard>

      {loading && (
        <AnalysisLoader
          message="Traversing Graph Abuse Ring & Subgraph..."
          subMessage="Analyzing multi-entity topological relationships, shared hardware hubs, and circular transfers..."
        />
      )}

      {!loading && (
        <>
          {/* KPI Stats Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard
              label="Graph Risk Score"
              value={`${graphRisk} / 100`}
              subtitle={`${graphLevel} TOPOLOGICAL RISK`}
              tone={graphLevel === 'CRITICAL' || graphLevel === 'HIGH' ? 'danger' : 'success'}
            />
            <StatCard
              label="Shared Device Accounts"
              value={features.sharedDeviceCount || 0}
              subtitle="Linked via hardware ID"
              tone="neutral"
            />
            <StatCard
              label="Shared IP Accounts"
              value={features.sharedIpCount || 0}
              subtitle="Linked via subnet IP"
              tone="neutral"
            />
            <StatCard
              label="Cluster Size"
              value={features.clusterSize || 1}
              subtitle="Connected component nodes"
              tone="pink"
            />
          </div>

          {/* Graph Canvas & Floating Investigation Panels */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Large Graph Visualization Canvas */}
            <GlassCard className="lg:col-span-8 space-y-4">
              <SectionHeader
                icon={Share2}
                title="Multi-Entity Topological Network"
                subtitle="Customer ↔ Device ↔ IP ↔ Transaction ↔ Merchant Relational Map"
                action={
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-[#77727E] hidden sm:inline">
                      {nodes.length} Nodes • {edges.length} Edges
                    </span>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.min(1.8, +(z + 0.15).toFixed(2)))}
                      className="p-2 rounded-xl bg-[#F8F5FB] hover:bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] cursor-pointer"
                      title="Zoom In"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setZoom((z) => Math.max(0.6, +(z - 0.15).toFixed(2)))}
                      className="p-2 rounded-xl bg-[#F8F5FB] hover:bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] cursor-pointer"
                      title="Zoom Out"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZoom(1);
                        setPan({ x: 0, y: 0 });
                        setSelectedNode(null);
                      }}
                      className="p-2 rounded-xl bg-[#F8F5FB] hover:bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] cursor-pointer"
                      title="Reset View"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                }
              />

              <div
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                className={`relative overflow-hidden rounded-2xl border border-[#DED9E3] h-[380px] sm:h-[430px] flex items-center justify-center select-none ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
                style={{
                  backgroundColor: '#F5EFFA',
                  backgroundImage: 'radial-gradient(#C77C9B40 1px, transparent 1px)',
                  backgroundSize: '20px 20px',
                }}
              >
                {/* Canvas Legend Overlay */}
                <div className="absolute top-3 left-3 z-10 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-md border border-[#DED9E3] text-[10px] font-mono text-[#5C5470] flex items-center gap-3 pointer-events-none">
                  <span className="flex items-center gap-1"><Move className="w-3 h-3" /> Drag to pan</span>
                  <span>•</span>
                  <span>Click node to inspect</span>
                </div>

                <svg
                  className="w-full h-full"
                  viewBox="0 0 600 300"
                  style={{
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center center',
                    transition: isDragging ? 'none' : 'transform 0.18s ease-out',
                  }}
                >
                  {/* Edges */}
                  {edges.map((e, idx) => {
                    const s = positionedNodes.find((n) => n.id === e.source) || { x: 150, y: 100 };
                    const t = positionedNodes.find((n) => n.id === e.target) || { x: 350, y: 150 };
                    const isCycle = e.relationship === 'TRANSFERS_TO' || e.relationship?.includes('TRANSFER');
                    const isSelectedEdge =
                      selectedNode &&
                      ((selectedNode.nodeId || selectedNode.id) === e.source ||
                        (selectedNode.nodeId || selectedNode.id) === e.target);

                    return (
                      <g key={idx}>
                        <line
                          x1={s.x}
                          y1={s.y}
                          x2={t.x}
                          y2={t.y}
                          stroke={isCycle || isSelectedEdge ? '#C77C9B' : '#17151D'}
                          strokeOpacity={isCycle || isSelectedEdge ? 0.95 : 0.25}
                          strokeWidth={isCycle || isSelectedEdge ? '2.5' : '1.5'}
                          strokeDasharray={isCycle ? 'none' : '4 3'}
                        />
                        <text
                          x={(s.x + t.x) / 2}
                          y={(s.y + t.y) / 2 - 4}
                          fill={isCycle || isSelectedEdge ? '#A55879' : '#77727E'}
                          fontSize="7"
                          fontWeight={isCycle || isSelectedEdge ? 'bold' : 'normal'}
                          fontFamily="JetBrains Mono, monospace"
                          textAnchor="middle"
                        >
                          {e.relationship}
                        </text>
                      </g>
                    );
                  })}

                  {/* Nodes */}
                  {positionedNodes.map((n) => {
                    const isTarget = n.id === investigationData?.entityId;
                    const isSelected = selectedNode?.nodeId === n.id || selectedNode?.id === n.id;
                    const color = getNodeColor(n);
                    return (
                      <g
                        key={n.id}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          setSelectedNode(n);
                        }}
                        className="cursor-pointer"
                      >
                        {(isSelected || isTarget) && (
                          <circle
                            cx={n.x}
                            cy={n.y}
                            r={isTarget ? '28' : '24'}
                            fill="#C77C9B"
                            fillOpacity="0.18"
                          />
                        )}
                        <circle
                          cx={n.x}
                          cy={n.y}
                          r={isTarget ? '20' : isSelected ? '18' : '15'}
                          fill="#FFFFFF"
                          stroke={isSelected ? '#C77C9B' : '#17151D'}
                          strokeWidth={isTarget || isSelected ? '3' : '2'}
                        />
                        <circle cx={n.x} cy={n.y} r="5.5" fill={color} />
                        <text
                          x={n.x}
                          y={n.y + 27}
                          fill="#17151D"
                          fontSize="8.5"
                          fontWeight="600"
                          fontFamily="Inter, sans-serif"
                          textAnchor="middle"
                        >
                          {n.label?.substring(0, 18) || n.id}
                        </text>
                      </g>
                    );
                  })}
                </svg>

                {/* Floating Selected Node Panel */}
                {selectedNode && (
                  <div className="absolute bottom-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-80 bg-white/95 backdrop-blur-xl rounded-2xl border border-[#DED9E3] p-3.5 shadow-lg text-xs font-mono flex justify-between items-center gap-3">
                    <div className="min-w-0">
                      <strong className="font-display text-[#17151D] block truncate">
                        {selectedNode.label || selectedNode.nodeId}
                      </strong>
                      <span className="text-[#77727E] block text-[10px] truncate">
                        Type: {selectedNode.entityType} | ID: {selectedNode.nodeId || selectedNode.id}
                      </span>
                    </div>
                    <RiskBadge level={selectedNode.riskCategory || (selectedNode.riskScore >= 50 ? 'high' : 'low')} label={`Risk ${selectedNode.riskScore || 15}%`} />
                  </div>
                )}
              </div>
            </GlassCard>

            {/* Right Investigation Intelligence Panel */}
            <GlassCard className="lg:col-span-4 space-y-5">
              <SectionHeader
                icon={Sparkles}
                title="Evidence & Attribution"
                subtitle="Topological signals & connected cluster"
              />

              <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
                {explanations.length > 0 ? (
                  explanations.map((exp, idx) => (
                    <div key={idx} className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] text-xs flex items-start space-x-2.5">
                      <AlertTriangle className="w-4 h-4 text-[#B87514] shrink-0 mt-0.5" />
                      <span className="text-[#17151D] leading-relaxed">{exp}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-[#77727E] p-3 rounded-xl bg-[#F8F5FB] border border-[#DED9E3]">
                    No anomalies flagged for this subgraph.
                  </p>
                )}
              </div>

              <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-2.5 text-xs font-mono">
                <span className="text-[10px] font-semibold text-[#77727E] uppercase tracking-wider block">
                  Related Farm Entities
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {investigationData?.relatedAccounts?.map((acc, idx) => (
                    <button
                      type="button"
                      key={idx}
                      onClick={() => {
                        setSearchEntity(acc);
                        fetchInvestigation(acc);
                      }}
                      className="px-2.5 py-1 bg-white border border-[#DED9E3] rounded-lg text-[10px] text-[#17151D] hover:border-[#C77C9B] transition-colors cursor-pointer"
                    >
                      {acc}
                    </button>
                  ))}
                  {(!investigationData?.relatedAccounts || investigationData.relatedAccounts.length === 0) && (
                    <span className="text-[#77727E] text-[11px]">Zero related accounts detected</span>
                  )}
                </div>
              </div>
            </GlassCard>
          </div>
        </>
      )}
    </div>
  );
}

import React, { useState } from 'react';
import { Shield, ZoomIn, ZoomOut, RotateCcw } from 'lucide-react';
import { GlassCard, SectionHeader, RiskBadge } from './ui';

export default function TrustGraphVisualizer({ analysis }) {
  const [zoom, setZoom] = useState(1);
  const [selectedNode, setSelectedNode] = useState(null);

  if (!analysis) return null;

  const score = analysis.trustScore || 85;
  const risk = analysis.riskCategory || 'low';
  const entity = analysis.targetEntity || 'Target Artifact';
  const abuseRing = analysis.abuseRingAnalysis || {};

  const hasRings = abuseRing.detected || abuseRing.cycleCount > 0;

  const nodes = hasRings
    ? [
        { id: 'root', label: `Ring Alert (${abuseRing.cycleCount} Cycles)`, type: 'ABUSE_RING', score: 25, risk: 'critical', x: 250, y: 42, details: 'Circular entity collusion ring detected.' },
        { id: 'acc_a', label: 'Entity A (Initiator)', type: 'USER', score: 30, risk: 'high', x: 115, y: 130, details: 'Account A - IP / Device Hub Initiator' },
        { id: 'acc_b', label: 'Entity B (Proxy)', type: 'USER', score: 35, risk: 'high', x: 385, y: 130, details: 'Account B - Rapid Velocity Pass-through' },
        { id: 'acc_c', label: 'Entity C (Drain)', type: 'USER', score: 20, risk: 'critical', x: 250, y: 222, details: 'Account C - Beneficiary destination' },
        { id: 'hub_ip', label: 'Shared Device Hub', type: 'DEVICE', score: 15, risk: 'critical', x: 250, y: 130, details: 'Shared Hardware Fingerprint linking all 3 accounts' },
      ]
    : [
        { id: 'root', label: `Root Evaluation: ${score}%`, type: 'Analysis', score, risk, x: 250, y: 42, details: `Overall Trust Index: ${score}/100 (${risk.toUpperCase()} risk profile).` },
        { id: 'entity', label: entity.substring(0, 20), type: analysis.entityType?.toUpperCase() || 'TARGET', score, risk, x: 250, y: 122, details: `Target Entity: ${entity} (Type: ${analysis.entityType}).` },
        { id: 'sec', label: 'Security & Encryption', type: 'Security', score: Math.min(100, score + 5), risk: score < 60 ? 'high' : 'low', x: 95, y: 215, details: 'Encryption parameters and PII leak detection check.' },
        { id: 'meta', label: 'Metadata Provenance', type: 'Metadata', score: Math.max(0, score - 5), risk: score < 50 ? 'medium' : 'low', x: 250, y: 215, details: 'EXIF camera tags, PDF producer, or DNS WHOIS age.' },
        { id: 'rep', label: 'Source Reputation', type: 'Reputation', score, risk, x: 405, y: 215, details: 'Threat blacklists and clickbait sensationalism index.' },
      ];

  const edges = hasRings
    ? [
        { from: 'root', to: 'hub_ip', label: 'collusion_root' },
        { from: 'acc_a', to: 'acc_b', label: 'transfer_loop' },
        { from: 'acc_b', to: 'acc_c', label: 'transfer_loop' },
        { from: 'acc_c', to: 'acc_a', label: 'circular_cycle' },
        { from: 'acc_a', to: 'hub_ip', label: 'shares_device' },
        { from: 'acc_b', to: 'hub_ip', label: 'shares_device' },
        { from: 'acc_c', to: 'hub_ip', label: 'shares_device' },
      ]
    : [
        { from: 'root', to: 'entity', label: 'evaluates' },
        { from: 'entity', to: 'sec', label: 'scans' },
        { from: 'entity', to: 'meta', label: 'parses' },
        { from: 'entity', to: 'rep', label: 'queries' },
      ];

  const getNodeColor = (nodeRisk) => {
    if (nodeRisk === 'critical' || nodeRisk === 'high') return '#C53F52';
    if (nodeRisk === 'medium') return '#B87514';
    return '#2E7D5B';
  };

  return (
    <GlassCard className="space-y-4">
      <SectionHeader
        icon={Shield}
        title="Interactive Trust & Abuse-Ring Graph Topology"
        subtitle={
          hasRings
            ? 'Circular collusion cycle detected in entity relational topology'
            : 'Visual network topology connecting analysis root, target entity, and threat evidence'
        }
        action={
          <div className="flex items-center space-x-1.5">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(1.5, z + 0.1))}
              className="p-2 rounded-xl bg-[#F8F5FB] hover:bg-[#F0EAF4] text-[#17151D] border border-[#DED9E3] transition-colors cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.7, z - 0.1))}
              className="p-2 rounded-xl bg-[#F8F5FB] hover:bg-[#F0EAF4] text-[#17151D] border border-[#DED9E3] transition-colors cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => { setZoom(1); setSelectedNode(null); }}
              className="p-2 rounded-xl bg-[#F8F5FB] hover:bg-[#F0EAF4] text-[#17151D] border border-[#DED9E3] transition-colors cursor-pointer"
              title="Reset Graph"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* SVG Visualizer Canvas */}
      <div
        className="relative overflow-hidden rounded-2xl border border-[#DED9E3] h-76 flex items-center justify-center"
        style={{
          background: 'linear-gradient(135deg, #F6F1FA 0%, #ECE6F3 100%)',
          backgroundImage: 'radial-gradient(#C77C9B33 1px, transparent 1px), linear-gradient(135deg, #F6F1FA 0%, #ECE6F3 100%)',
          backgroundSize: '20px 20px, 100% 100%',
        }}
      >
        <svg
          className="w-full h-full"
          viewBox="0 0 500 280"
          style={{ transform: `scale(${zoom})`, transformOrigin: 'center center', transition: 'transform 0.2s' }}
        >
          {/* Render Edges */}
          {edges.map((e, idx) => {
            const source = nodes.find((n) => n.id === e.from);
            const target = nodes.find((n) => n.id === e.to);
            if (!source || !target) return null;
            const isCycle = e.label.includes('cycle') || e.label.includes('loop');
            const isHighlighted = selectedNode && (selectedNode.id === source.id || selectedNode.id === target.id);
            return (
              <g key={idx}>
                <line
                  x1={source.x}
                  y1={source.y}
                  x2={target.x}
                  y2={target.y}
                  stroke={isCycle || isHighlighted ? '#C77C9B' : '#17151D'}
                  strokeOpacity={isCycle || isHighlighted ? 0.9 : 0.28}
                  strokeWidth={isCycle || isHighlighted ? '2.5' : '1.5'}
                  strokeDasharray={isCycle ? 'none' : '4 4'}
                />
                <text
                  x={(source.x + target.x) / 2}
                  y={(source.y + target.y) / 2 - 5}
                  fill={isCycle || isHighlighted ? '#A55879' : '#77727E'}
                  fontSize="8"
                  fontWeight={isCycle ? 'bold' : 'normal'}
                  fontFamily="JetBrains Mono, monospace"
                  textAnchor="middle"
                >
                  {e.label}
                </text>
              </g>
            );
          })}

          {/* Render Nodes */}
          {nodes.map((n) => {
            const isSelected = selectedNode?.id === n.id;
            const nodeColor = getNodeColor(n.risk);
            return (
              <g
                key={n.id}
                onClick={() => setSelectedNode(n)}
                className="cursor-pointer"
              >
                {isSelected && (
                  <circle cx={n.x} cy={n.y} r="27" fill="#C77C9B" fillOpacity="0.18" />
                )}
                <circle
                  cx={n.x}
                  cy={n.y}
                  r={isSelected ? '21' : '18'}
                  fill="#FFFFFF"
                  stroke={isSelected ? '#C77C9B' : '#17151D'}
                  strokeWidth={isSelected ? '3.5' : '2'}
                />
                <circle cx={n.x} cy={n.y} r="6" fill={nodeColor} />
                <text
                  x={n.x}
                  y={n.y + 30}
                  fill="#17151D"
                  fontSize="9"
                  fontWeight="600"
                  fontFamily="Inter, sans-serif"
                  textAnchor="middle"
                >
                  {n.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {selectedNode && (
        <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] text-xs space-y-1.5">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <span className="font-display font-semibold text-[#17151D]">
              {selectedNode.label} <span className="font-mono text-[#77727E]">({selectedNode.type})</span>
            </span>
            <div className="flex items-center gap-2">
              <RiskBadge level={selectedNode.risk} />
              <span className="font-mono font-semibold text-[#17151D]">Score: {selectedNode.score}%</span>
            </div>
          </div>
          <p className="text-[#77727E]">{selectedNode.details}</p>
        </div>
      )}
    </GlassCard>
  );
}

import React from 'react';
import { RiskBadge } from './Badges';

export default function TrustScoreCard({
  title = 'Trust Score',
  score = 0,
  maxScore = 100,
  riskLevel,
  confidence,
  subtitle,
  invertRisk = false,
  className = '',
}) {
  const numericScore = Math.max(0, Math.min(maxScore, Number(score) || 0));
  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const progress = (numericScore / maxScore) * circumference;

  const isGood = invertRisk ? numericScore <= 35 : numericScore >= 75;
  const isWarn = invertRisk ? numericScore > 35 && numericScore < 70 : numericScore >= 50 && numericScore < 75;

  const strokeColor = isGood ? '#2E7D5B' : isWarn ? '#B87514' : '#C53F52';
  const textColor = isGood ? 'text-[#2E7D5B]' : isWarn ? 'text-[#B87514]' : 'text-[#C53F52]';

  return (
    <div className={`tg-surface-card p-6 flex flex-col sm:flex-row items-center gap-6 ${className}`}>
      <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
        <svg className="w-28 h-28 -rotate-90" viewBox="0 0 100 100">
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke="#ECE7F1"
            strokeWidth="8"
          />
          <circle
            cx="50"
            cy="50"
            r={radius}
            fill="none"
            stroke={strokeColor}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference - progress}
            style={{ transition: 'stroke-dashoffset 0.6s cubic-bezier(0.16, 1, 0.3, 1)' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-display text-2xl font-bold leading-none ${textColor}`}>
            {Math.round(numericScore)}
          </span>
          <span className="text-[10px] font-mono text-[#77727E] mt-0.5">/ {maxScore}</span>
        </div>
      </div>

      <div className="flex-1 text-center sm:text-left space-y-2 min-w-0">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#77727E]">
            {title}
          </span>
          {riskLevel && <RiskBadge level={riskLevel} />}
        </div>

        {subtitle && (
          <p className="text-xs text-[#77727E] leading-relaxed">{subtitle}</p>
        )}

        {confidence !== undefined && confidence !== null && (
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F0EAF4] border border-[#DED9E3] text-[11px] font-mono text-[#17151D]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C77C9B]" />
            <span>Confidence: {confidence}%</span>
          </div>
        )}
      </div>
    </div>
  );
}

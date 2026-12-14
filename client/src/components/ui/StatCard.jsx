import React from 'react';

export default function StatCard({
  label,
  value,
  subtitle,
  icon: Icon,
  tone = 'neutral',
  className = '',
}) {
  const tones = {
    neutral: {
      iconWrap: 'bg-[#F0EAF4] text-[#17151D] border-[#DED9E3]',
      value: 'text-[#17151D]',
    },
    pink: {
      iconWrap: 'bg-[#C77C9B]/15 text-[#A55879] border-[#C77C9B]/30',
      value: 'text-[#17151D]',
    },
    success: {
      iconWrap: 'bg-[#EBF7F1] text-[#2E7D5B] border-[#BBE5D0]',
      value: 'text-[#2E7D5B]',
    },
    warning: {
      iconWrap: 'bg-[#FEF6E8] text-[#B87514] border-[#F3D6A4]',
      value: 'text-[#B87514]',
    },
    danger: {
      iconWrap: 'bg-[#FCEEEF] text-[#C53F52] border-[#F2BDC4]',
      value: 'text-[#C53F52]',
    },
  };

  const t = tones[tone] || tones.neutral;

  return (
    <div className={`tg-surface-card tg-card-hover p-5 sm:p-6 flex flex-col justify-between gap-4 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.14em] text-[#77727E] leading-snug">
          {label}
        </span>
        {Icon && (
          <div className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${t.iconWrap}`}>
            <Icon className="w-4 h-4 stroke-[1.75]" />
          </div>
        )}
      </div>

      <div className="space-y-1">
        <div className={`font-display text-2xl sm:text-3xl font-semibold tracking-tight ${t.value}`}>
          {value}
        </div>
        {subtitle && (
          <p className="text-[11px] text-[#77727E] leading-snug">{subtitle}</p>
        )}
      </div>
    </div>
  );
}

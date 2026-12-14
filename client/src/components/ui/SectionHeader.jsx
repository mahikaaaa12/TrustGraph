import React from 'react';

export default function SectionHeader({
  icon: Icon,
  title,
  subtitle,
  action,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#DED9E3] ${className}`}
    >
      <div className="flex items-start sm:items-center gap-3 min-w-0">
        {Icon && (
          <div className="w-9 h-9 rounded-xl bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] flex items-center justify-center shrink-0">
            <Icon className="w-4 h-4 stroke-[1.75]" />
          </div>
        )}
        <div className="min-w-0">
          <h3 className="font-display text-sm sm:text-base font-semibold text-[#17151D] tracking-tight truncate">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-[#77727E] mt-0.5 leading-relaxed">{subtitle}</p>
          )}
        </div>
      </div>

      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

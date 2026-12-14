import React from 'react';

export default function PageHeader({
  eyebrow,
  title,
  description,
  icon: Icon,
  actions,
  className = '',
}) {
  return (
    <div
      className={`flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#DED9E3] ${className}`}
    >
      <div className="space-y-1.5 min-w-0">
        {eyebrow && (
          <div className="inline-flex items-center gap-2 text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#C77C9B]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C77C9B]" />
            <span>{eyebrow}</span>
          </div>
        )}
        <div className="flex items-center gap-3">
          {Icon && (
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 border border-[#DED9E3] shadow-xs"
              style={{ background: 'linear-gradient(135deg, #FFFFFF 0%, #F0EAF4 100%)' }}
            >
              <Icon className="w-5 h-5 text-[#17151D] stroke-[1.75]" />
            </div>
          )}
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#17151D] tracking-tight leading-tight">
            {title}
          </h1>
        </div>
        {description && (
          <p className="text-xs sm:text-sm text-[#77727E] max-w-2xl leading-relaxed">
            {description}
          </p>
        )}
      </div>

      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

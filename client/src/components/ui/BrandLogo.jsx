import React from 'react';

export default function BrandLogo({ size = 'md', showTagline = false, subtitle = 'Digital Forensics' }) {
  const sizes = {
    sm: { box: 'w-8 h-8 rounded-xl', svg: 'w-4 h-4', title: 'text-base', sub: 'text-[9px]' },
    md: { box: 'w-9 h-9 rounded-xl', svg: 'w-5 h-5', title: 'text-lg', sub: 'text-[10px]' },
    lg: { box: 'w-11 h-11 rounded-2xl', svg: 'w-6 h-6', title: 'text-xl', sub: 'text-[10px]' },
  };

  const s = sizes[size] || sizes.md;

  return (
    <div className="flex items-center gap-3 select-none">
      <div
        className={`${s.box} flex items-center justify-center shrink-0 relative overflow-hidden border border-[#DED9E3] shadow-sm`}
        style={{ background: 'linear-gradient(135deg, #17151D 0%, #2B2638 100%)' }}
      >
        <div
          className="absolute -bottom-2 -right-2 w-6 h-6 rounded-full opacity-70 blur-[4px]"
          style={{ background: 'linear-gradient(135deg, #C77C9B, #E5A2BA)' }}
        />
        <svg viewBox="0 0 24 24" fill="none" className={`${s.svg} relative z-10`}>
          <path
            d="M12 2.5L4.5 5.8V11.4C4.5 16.3 7.7 20.6 12 22C16.3 20.6 19.5 16.3 19.5 11.4V5.8L12 2.5Z"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <circle cx="12" cy="10.2" r="2.1" fill="#E5A2BA" />
          <path
            d="M8.5 15.2L12 12.2L15.5 15.2"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <div className="flex flex-col leading-none">
        <span className={`${s.title} font-display font-bold tracking-tight text-[#17151D]`}>
          Trust<span className="text-[#C77C9B]">Graph</span>
        </span>
        {showTagline && (
          <span className={`${s.sub} font-mono text-[#77727E] uppercase tracking-[0.16em] mt-1`}>
            {subtitle}
          </span>
        )}
      </div>
    </div>
  );
}

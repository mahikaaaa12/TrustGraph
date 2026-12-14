import React from 'react';

export default function GlassCard({
  children,
  variant = 'surface',
  hover = false,
  padding = 'p-6',
  className = '',
  onClick,
  style,
}) {
  const baseClass =
    variant === 'glass'
      ? 'tg-glass-card'
      : variant === 'lavender'
      ? 'tg-bg-lavender-accent border border-[#DED9E3] rounded-[20px] shadow-xs'
      : 'tg-surface-card';

  return (
    <div
      onClick={onClick}
      style={style}
      className={`${baseClass} ${hover ? 'tg-card-hover' : ''} ${padding} ${className}`}
    >
      {children}
    </div>
  );
}

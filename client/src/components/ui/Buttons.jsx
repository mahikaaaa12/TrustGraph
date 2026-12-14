import React from 'react';

export function GradientButton({
  children,
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  size = 'md',
  variant = 'pink',
  ...props
}) {
  const sizes = {
    sm: 'px-3.5 py-2 text-xs rounded-xl',
    md: 'px-5 py-2.5 text-xs rounded-xl',
    lg: 'px-7 py-3.5 text-sm rounded-2xl',
  };

  const styleClass =
    variant === 'dark'
      ? 'tg-btn-dark'
      : 'tg-btn-gradient';

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none cursor-pointer ${styleClass} ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

export function OutlineButton({
  children,
  type = 'button',
  onClick,
  disabled = false,
  className = '',
  size = 'md',
  ...props
}) {
  const sizes = {
    sm: 'px-3.5 py-2 text-xs rounded-xl',
    md: 'px-5 py-2.5 text-xs rounded-xl',
    lg: 'px-7 py-3.5 text-sm rounded-2xl',
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex items-center justify-center gap-2 font-semibold bg-white/90 hover:bg-[#F0EAF4] text-[#17151D] border border-[#DED9E3] hover:border-[#C77C9B]/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-2xs ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

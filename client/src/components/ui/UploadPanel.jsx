import React from 'react';
import { UploadCloud } from 'lucide-react';

export default function UploadPanel({
  id,
  accept,
  multiple = false,
  onChange,
  onDrop,
  icon: Icon = UploadCloud,
  title,
  subtitle,
  selectedLabel,
  className = '',
  children,
}) {
  return (
    <div
      onDragOver={(e) => e.preventDefault()}
      onDrop={onDrop}
      className={`relative rounded-2xl border-2 border-dashed border-[#D3C8DF] hover:border-[#C77C9B] transition-all p-8 sm:p-10 text-center cursor-pointer group ${className}`}
      style={{ background: 'linear-gradient(135deg, rgba(220,211,232,0.28) 0%, rgba(240,234,244,0.55) 100%)' }}
    >
      <input
        type="file"
        id={id}
        accept={accept}
        multiple={multiple}
        onChange={onChange}
        className="hidden"
      />
      <label htmlFor={id} className="cursor-pointer flex flex-col items-center justify-center space-y-3">
        <div
          className="w-14 h-14 rounded-2xl border border-[#DED9E3] bg-white text-[#C77C9B] flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform"
        >
          <Icon className="w-6 h-6 stroke-[1.75]" />
        </div>
        <div className="space-y-1">
          <span className="block font-display text-sm font-semibold text-[#17151D] group-hover:text-[#A55879] transition-colors break-all">
            {selectedLabel || title}
          </span>
          {subtitle && (
            <p className="text-xs text-[#77727E] max-w-md mx-auto leading-relaxed">
              {subtitle}
            </p>
          )}
        </div>
        {children}
      </label>
    </div>
  );
}

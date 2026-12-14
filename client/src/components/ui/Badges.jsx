import React from 'react';

export function RiskBadge({ level, label, className = '' }) {
  const norm = String(level || 'LOW').trim().toUpperCase();

  const styles =
    norm === 'CRITICAL' || norm === 'HIGH' || norm === 'BLOCK' || norm === 'REJECT_BLOCK'
      ? 'bg-[#FCEEEF] text-[#C53F52] border-[#F2BDC4]'
      : norm === 'MEDIUM' || norm === 'MODERATE' || norm === 'REVIEW' || norm === 'SUSPICIOUS' || norm === 'MANUAL_REVIEW' || norm === 'STEP_UP_KYC'
      ? 'bg-[#FEF6E8] text-[#B87514] border-[#F3D6A4]'
      : norm === 'LOW' || norm === 'ALLOW' || norm === 'APPROVE' || norm === 'SAFE' || norm === 'VERIFIED' || norm === 'AUTHENTIC'
      ? 'bg-[#EBF7F1] text-[#2E7D5B] border-[#BBE5D0]'
      : 'bg-[#F3EFF8] text-[#5C5470] border-[#DCD3E8]';

  const dotColor =
    norm === 'CRITICAL' || norm === 'HIGH' || norm === 'BLOCK' || norm === 'REJECT_BLOCK'
      ? 'bg-[#C53F52]'
      : norm === 'MEDIUM' || norm === 'MODERATE' || norm === 'REVIEW' || norm === 'SUSPICIOUS' || norm === 'MANUAL_REVIEW' || norm === 'STEP_UP_KYC'
      ? 'bg-[#B87514]'
      : norm === 'LOW' || norm === 'ALLOW' || norm === 'APPROVE' || norm === 'SAFE' || norm === 'VERIFIED' || norm === 'AUTHENTIC'
      ? 'bg-[#2E7D5B]'
      : 'bg-[#5C5470]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono font-semibold uppercase tracking-wider ${styles} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span>{label || norm}</span>
    </span>
  );
}

export function StatusBadge({ status = 'info', children, className = '' }) {
  const map = {
    success: 'bg-[#EBF7F1] text-[#2E7D5B] border-[#BBE5D0]',
    warning: 'bg-[#FEF6E8] text-[#B87514] border-[#F3D6A4]',
    danger: 'bg-[#FCEEEF] text-[#C53F52] border-[#F2BDC4]',
    accent: 'bg-[#C77C9B]/15 text-[#9C4E6F] border-[#C77C9B]/35',
    lavender: 'bg-[#DCD3E8]/60 text-[#17151D] border-[#DED9E3]',
    info: 'bg-[#F3EFF8] text-[#5C5470] border-[#DCD3E8]',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono font-semibold uppercase tracking-wider ${map[status] || map.info} ${className}`}
    >
      {children}
    </span>
  );
}

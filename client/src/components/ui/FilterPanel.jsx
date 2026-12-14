import React from 'react';

export default function FilterPanel({ children, className = '' }) {
  return (
    <div className={`tg-surface-card p-5 space-y-4 ${className}`}>
      {children}
    </div>
  );
}

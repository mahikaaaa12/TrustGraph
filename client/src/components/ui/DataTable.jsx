import React from 'react';

export default function DataTable({
  columns = [],
  children,
  className = '',
}) {
  return (
    <div className={`w-full overflow-x-auto rounded-xl border border-[#DED9E3] bg-white ${className}`}>
      <table className="w-full text-left text-xs border-collapse">
        {columns.length > 0 && (
          <thead className="bg-[#F0EAF4]/70 text-[#77727E] font-mono text-[10px] font-semibold uppercase tracking-[0.12em] border-b border-[#DED9E3]">
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  className={`px-4 py-3 whitespace-nowrap ${col.align === 'right' ? 'text-right' : 'text-left'}`}
                >
                  {col.label || col}
                </th>
              ))}
            </tr>
          </thead>
        )}
        <tbody className="divide-y divide-[#ECE7F1]">{children}</tbody>
      </table>
    </div>
  );
}

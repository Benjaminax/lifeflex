import React from 'react';
import { cx } from '../../lib/utils';

export function CategoryBar({
  values = [],
  colors = ['bg-blue-700', 'bg-blue-500', 'bg-sky-500', 'bg-neutral-400'],
  labels = [],
  className,
}) {
  const total = values.reduce((acc, curr) => acc + curr, 0) || 1;

  return (
    <div className={cx('w-full font-sans', className)}>
      <div className="flex h-3 w-full overflow-hidden rounded-full bg-neutral-200 gap-0.5 p-0.5">
        {values.map((v, i) => {
          const pct = Math.round((v / total) * 100);
          if (pct <= 0) return null;
          return (
            <div
              key={i}
              style={{ width: `${pct}%` }}
              className={cx('h-full first:rounded-l-full last:rounded-r-full transition-all duration-300', colors[i % colors.length])}
              title={`${labels[i] || `Category ${i + 1}`}: ${pct}%`}
            />
          );
        })}
      </div>
      {labels.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 mt-3 text-xs">
          {labels.map((label, i) => (
            <div key={i} className="flex items-center gap-1.5">
              <span className={cx('h-2.5 w-2.5 rounded-full', colors[i % colors.length])} />
              <span className="text-neutral-600">{label}</span>
              <span className="font-bold text-[#191C1F]">{values[i]}%</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

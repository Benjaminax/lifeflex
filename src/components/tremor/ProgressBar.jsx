import React from 'react';
import { cx } from '../../lib/utils';

export function ProgressBar({ value = 0, max = 100, label, current, target, color = 'bg-blue-600', className }) {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  return (
    <div className={cx('w-full font-sans', className)}>
      {(label || current || target) && (
        <div className="flex items-center justify-between text-xs mb-1.5">
          <span className="font-medium text-neutral-600">{label}</span>
          <span className="font-bold text-[#191C1F]">{current || `${percentage}%`} <span className="font-normal text-neutral-500">/ {target || `${max}%`}</span></span>
        </div>
      )}
      <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutral-200">
        <div
          className={cx('h-full transition-all duration-500 rounded-full', color)}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

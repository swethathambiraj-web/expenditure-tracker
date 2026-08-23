import React from 'react';

export function ProgressBar({ value = 0, max = 100, variant = 'auto', className = '', showLabel = false }) {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100));

  let barColor = 'bg-accent-600';
  if (variant === 'auto') {
    if (percentage > 90) barColor = 'bg-financial-red';
    else if (percentage > 75) barColor = 'bg-financial-amber';
    else barColor = 'bg-financial-green';
  } else if (variant === 'success') {
    barColor = 'bg-financial-green';
  } else if (variant === 'warning') {
    barColor = 'bg-financial-amber';
  } else if (variant === 'danger') {
    barColor = 'bg-financial-red';
  } else if (variant === 'accent') {
    barColor = 'bg-accent-600';
  }

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (
        <div className="flex justify-between items-center text-xs text-muted mb-1.5 font-medium">
          <span>{percentage.toFixed(0)}% used</span>
          <span>{100 - percentage.toFixed(0)}% remaining</span>
        </div>
      )}
      <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/60">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

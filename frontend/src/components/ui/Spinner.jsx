import React from 'react';

export function Spinner({ size = 'md', className = '' }) {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-6 w-6',
    lg: 'h-10 w-10',
  };

  return (
    <div className={`flex justify-center items-center p-8 ${className}`}>
      <div
        className={`animate-spin rounded-full border-2 border-slate-200 border-t-accent-600 ${
          sizes[size] || sizes.md
        }`}
      />
    </div>
  );
}

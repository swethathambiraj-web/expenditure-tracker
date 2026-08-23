import React from 'react';
import { Button } from './Button';

export function EmptyState({
  icon: Icon,
  title = 'No data available',
  description = 'There are no items to display right now.',
  actionLabel,
  onAction,
  actionIcon,
  className = '',
}) {
  return (
    <div className={`flex flex-col items-center justify-center text-center p-8 sm:p-12 border border-dashed border-border rounded-2xl bg-slate-50/50 ${className}`}>
      {Icon && (
        <div className="w-12 h-12 rounded-xl bg-white border border-border shadow-subtle flex items-center justify-center text-slate-400 mb-4">
          <Icon className="w-6 h-6" />
        </div>
      )}
      <h4 className="text-base font-semibold text-charcoal mb-1">{title}</h4>
      <p className="text-sm text-muted max-w-sm mb-6">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} icon={actionIcon} variant="primary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

/**
 * Financial and Date formatting utilities.
 */

export function formatCurrency(amount, symbol = '₹') {
  if (amount === undefined || amount === null || isNaN(amount)) {
    return `${symbol}0`;
  }
  const numeric = typeof amount === 'string' ? parseFloat(amount) : amount;
  return `${symbol}${numeric.toLocaleString('en-IN', {
    maximumFractionDigits: 2,
    minimumFractionDigits: 0,
  })}`;
}

export function formatDate(dateString) {
  if (!dateString) return '';
  try {
    const d = new Date(dateString + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatShortDate(dateString) {
  if (!dateString) return '';
  try {
    const d = new Date(dateString + 'T00:00:00');
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export function formatPercentage(val) {
  if (val === undefined || val === null || isNaN(val)) return '0%';
  return `${Number(val).toFixed(1)}%`;
}

export const CATEGORY_COLORS = {
  FOOD: '#f97316',
  RENT: '#6366f1',
  TRANSPORTATION: '#0ea5e9',
  SHOPPING: '#ec4899',
  EDUCATION: '#8b5cf6',
  GYM: '#10b981',
  SUBSCRIPTION: '#06b6d4',
  LAUNDRY: '#14b8a6',
  TRAVEL: '#3b82f6',
  ENTERTAINMENT: '#a855f7',
  MISCELLANEOUS: '#64748b',
  OUTING: '#f43f5e',
  MEDICAL: '#ef4444',
  UTILITIES: '#eab308',
  OTHER: '#94a3b8',
};

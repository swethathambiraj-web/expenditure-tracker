import React, { useState, useEffect } from 'react';
import {
  CalendarRange,
  Target,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Minus,
  CheckCircle2,
  AlertCircle,
  Repeat,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Spinner } from '../components/ui/Spinner';
import { expenseService } from '../services/expenseService';
import { formatCurrency, formatShortDate, CATEGORY_COLORS } from '../utils/formatters';

export function MonthlyExpenses() {
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [monthlyData, setMonthlyData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMonthlyData = async (monthStr) => {
    try {
      setLoading(true);
      const res = await expenseService.getMonthlyExpenses(monthStr);
      if (res.success && res.data) {
        setMonthlyData(res.data);
      }
    } catch {
      // Clean handling
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMonthlyData(selectedMonth);
    const handleAdded = () => loadMonthlyData(selectedMonth);
    window.addEventListener('expense-added', handleAdded);
    return () => window.removeEventListener('expense-added', handleAdded);
  }, [selectedMonth]);

  const {
    month_name,
    year,
    total_spent = 0,
    monthly_budget = 25000,
    remaining_budget = 0,
    budget_used_percentage = 0,
    is_over_budget = false,
    previous_month_spent = 0,
    difference = 0,
    percentage_change = 0,
    trend = 'UNCHANGED',
    category_breakdown = [],
    recurring_total = 0,
    recurring_expenses = [],
  } = monthlyData || {};

  return (
    <div className="space-y-6">
      {/* Month Switcher Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-charcoal">Monthly Expenditure & Budget</h1>
          <p className="text-xs text-muted mt-0.5">
            Detailed breakdown for {month_name ? `${month_name} ${year}` : selectedMonth}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-muted uppercase tracking-wider">Select Month:</label>
          <input
            type="month"
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-charcoal focus:outline-none focus:ring-2 focus:ring-accent-100"
          />
        </div>
      </div>

      {loading ? (
        <Spinner className="py-24" />
      ) : (
        <>
          {/* Top 3 Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {/* Total Spend & Comparison */}
            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Total Monthly Spend</span>
              <div className="text-2xl font-bold text-charcoal mt-2">
                {formatCurrency(total_spent)}
              </div>
              <div className="flex items-center gap-1.5 text-xs mt-1.5">
                {trend === 'DECREASED' ? (
                  <span className="text-financial-green font-semibold flex items-center gap-0.5">
                    <TrendingDown className="w-3.5 h-3.5" /> {percentage_change}% vs last month
                  </span>
                ) : trend === 'INCREASED' ? (
                  <span className="text-financial-red font-semibold flex items-center gap-0.5">
                    <TrendingUp className="w-3.5 h-3.5" /> +{percentage_change}% vs last month
                  </span>
                ) : (
                  <span className="text-muted font-semibold flex items-center gap-0.5">
                    <Minus className="w-3.5 h-3.5" /> 0% vs last month
                  </span>
                )}
              </div>
            </Card>

            {/* Budget Utilization */}
            <Card>
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">Budget Status</span>
                <span className="text-xs font-bold text-charcoal">{budget_used_percentage}%</span>
              </div>
              <div className="text-2xl font-bold text-charcoal mt-2">
                {formatCurrency(monthly_budget)}
              </div>
              <div className="mt-3">
                <ProgressBar value={total_spent} max={monthly_budget} variant="auto" />
              </div>
              <p className="text-[11px] text-muted mt-2">
                {is_over_budget ? (
                  <span className="text-financial-red font-semibold flex items-center gap-1">
                    <AlertCircle className="w-3 h-3" /> Over budget by {formatCurrency(Math.abs(remaining_budget))}
                  </span>
                ) : (
                  <span className="text-financial-green font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> {formatCurrency(remaining_budget)} remaining in budget
                  </span>
                )}
              </p>
            </Card>

            {/* Recurring Total */}
            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Monthly Recurring</span>
              <div className="text-2xl font-bold text-charcoal mt-2">
                {formatCurrency(recurring_total)}
              </div>
              <p className="text-xs text-muted mt-1">
                {recurring_expenses.length} fixed recurring obligations (Rent, OTT, Bills)
              </p>
            </Card>
          </div>

          {/* Monthly Recurring Expenses Table (Section 17) */}
          <Card className="p-0 overflow-hidden">
            <div className="p-5 border-b border-border/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-accent-600 flex items-center justify-center">
                  <Repeat className="w-4 h-4" />
                </div>
                <div>
                  <CardTitle>Monthly Recurring Expenses</CardTitle>
                  <p className="text-xs text-muted mt-0.5">Fixed obligations such as Rent, Subscriptions, Utilities & Tuition</p>
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs text-muted font-medium">Recurring Total</span>
                <div className="text-base font-bold text-charcoal">{formatCurrency(recurring_total)}</div>
              </div>
            </div>

            {recurring_expenses.length === 0 ? (
              <div className="p-8 text-center text-xs text-muted">
                No recurring monthly expenses marked for this month.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-border text-muted uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Date</th>
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Payment Method</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {recurring_expenses.map((rec) => (
                      <tr key={rec.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{formatShortDate(rec.date)}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant="neutral">
                            <span
                              className="w-1.5 h-1.5 rounded-full mr-1.5 shrink-0"
                              style={{ backgroundColor: CATEGORY_COLORS[rec.category] || '#94a3b8' }}
                            />
                            {rec.category_display}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-charcoal">{rec.description}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{rec.payment_method_display}</td>
                        <td className="py-3.5 px-4 text-right font-bold text-charcoal text-sm whitespace-nowrap">
                          {formatCurrency(rec.amount)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          {/* Category-Wise Breakdown Grid */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Monthly Category-Wise Breakdown</CardTitle>
                <p className="text-xs text-muted mt-0.5">All category expenditures and percentage distribution</p>
              </div>
            </CardHeader>

            {category_breakdown.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">No expenditure recorded for this month.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                {category_breakdown.map((cat) => (
                  <div
                    key={cat.category}
                    className="p-4 rounded-xl bg-slate-50/80 border border-border/80 flex flex-col justify-between"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[cat.category] || '#94a3b8' }}
                        />
                        <span className="text-xs font-semibold text-charcoal truncate">{cat.category_display}</span>
                      </div>
                      <span className="text-xs font-bold text-charcoal">{formatCurrency(cat.amount)}</span>
                    </div>
                    <div>
                      <div className="flex justify-between text-[11px] text-muted mb-1">
                        <span>{cat.count} purchase(s)</span>
                        <span className="font-semibold text-slate-700">{cat.percentage}% of total</span>
                      </div>
                      <div className="w-full bg-slate-200/80 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${cat.percentage}%`,
                            backgroundColor: CATEGORY_COLORS[cat.category] || '#94a3b8',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}

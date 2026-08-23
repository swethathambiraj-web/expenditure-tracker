import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  TrendingDown,
  TrendingUp,
  Minus,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { expenseService } from '../services/expenseService';
import { formatCurrency, formatDate, CATEGORY_COLORS } from '../utils/formatters';

export function WeeklyExpenses() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [weeklyData, setWeeklyData] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadWeeklyData = async (dateStr) => {
    try {
      setLoading(true);
      const res = await expenseService.getWeeklyExpenses(dateStr);
      if (res.success && res.data) {
        setWeeklyData(res.data);
      }
    } catch {
      // Handled cleanly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeeklyData(selectedDate);
    const handleAdded = () => loadWeeklyData(selectedDate);
    window.addEventListener('expense-added', handleAdded);
    return () => window.removeEventListener('expense-added', handleAdded);
  }, [selectedDate]);

  const handlePrevWeek = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 7);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextWeek = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 7);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const {
    start_date,
    end_date,
    total_spent = 0,
    previous_week_spent = 0,
    difference = 0,
    percentage_change = 0,
    trend = 'UNCHANGED',
    daily_breakdown = [],
    category_breakdown = [],
  } = weeklyData || {};

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-charcoal">Weekly Expenditure</h1>
          <p className="text-xs text-muted mt-0.5">
            {start_date && end_date
              ? `Week of ${formatDate(start_date)} – ${formatDate(end_date)}`
              : 'Weekly spending patterns & trends'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrevWeek}>
            <ChevronLeft className="w-4 h-4 mr-1" /> Previous Week
          </Button>

          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto py-1 text-xs font-semibold"
          />

          <Button variant="outline" size="sm" onClick={handleNextWeek}>
            Next Week <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </div>

      {loading ? (
        <Spinner className="py-24" />
      ) : (
        <>
          {/* 1. Comparison & Summary Metrics (Section 15) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">This Week's Total</span>
              <div className="text-2xl font-bold text-charcoal mt-2">
                {formatCurrency(total_spent)}
              </div>
              <p className="text-xs text-muted mt-1">
                {start_date && end_date && `${formatDate(start_date)} to ${formatDate(end_date)}`}
              </p>
            </Card>

            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Last Week's Total</span>
              <div className="text-2xl font-bold text-slate-700 mt-2">
                {formatCurrency(previous_week_spent)}
              </div>
              <p className="text-xs text-muted mt-1">Previous 7-day comparative baseline</p>
            </Card>

            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Week-over-Week Trend</span>
              <div className="flex items-center gap-2 mt-2">
                {trend === 'DECREASED' ? (
                  <div className="flex items-center gap-1.5 text-financial-green font-bold text-2xl">
                    <TrendingDown className="w-6 h-6" />
                    <span>↓ {percentage_change}%</span>
                  </div>
                ) : trend === 'INCREASED' ? (
                  <div className="flex items-center gap-1.5 text-financial-red font-bold text-2xl">
                    <TrendingUp className="w-6 h-6" />
                    <span>↑ {percentage_change}%</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 text-muted font-bold text-2xl">
                    <Minus className="w-6 h-6" />
                    <span>0%</span>
                  </div>
                )}
              </div>
              <p className="text-xs text-muted mt-1">
                {trend === 'DECREASED'
                  ? `Spent ${formatCurrency(Math.abs(difference))} less than previous week`
                  : trend === 'INCREASED'
                  ? `Spent ${formatCurrency(difference)} more than previous week`
                  : 'Spending is identical to previous week'}
              </p>
            </Card>
          </div>

          {/* 2. Visual Daily Breakdown Bar Chart (Mon-Sun) */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Daily Breakdown (Monday – Sunday)</CardTitle>
                <p className="text-xs text-muted mt-0.5">Day-by-day distribution of weekly expenses</p>
              </div>
            </CardHeader>

            <div className="h-64 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={daily_breakdown} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    cursor={{ fill: '#f1f5f9' }}
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        return (
                          <div className="bg-charcoal text-white text-xs px-3 py-2 rounded-xl shadow-lg">
                            <p className="font-semibold">{payload[0].payload.day} ({payload[0].payload.date})</p>
                            <p className="text-emerald-400 font-bold mt-0.5">{formatCurrency(payload[0].value)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          {/* 3. Category Breakdown for the Week */}
          <Card>
            <CardHeader>
              <div>
                <CardTitle>Weekly Category Breakdown</CardTitle>
                <p className="text-xs text-muted mt-0.5">Category allocations for this 7-day period</p>
              </div>
            </CardHeader>

            {category_breakdown.length === 0 ? (
              <p className="text-xs text-muted py-6 text-center">No expenses recorded for this week.</p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-2">
                {category_breakdown.map((cat) => (
                  <div
                    key={cat.category}
                    className="p-4 rounded-xl bg-slate-50/70 border border-border/80 flex items-center justify-between"
                  >
                    <div className="flex items-center gap-2.5">
                      <div
                        className="w-3 h-3 rounded-full shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[cat.category] || '#94a3b8' }}
                      />
                      <div>
                        <span className="text-xs font-semibold text-charcoal block">{cat.category_display}</span>
                        <span className="text-[11px] text-muted">{cat.count} transaction(s)</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-charcoal">{formatCurrency(cat.amount)}</div>
                      <div className="text-[11px] text-muted font-medium">{cat.percentage}%</div>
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

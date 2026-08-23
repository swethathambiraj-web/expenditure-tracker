import React, { useState, useEffect } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Calendar,
  CalendarDays,
  CalendarRange,
  Target,
  Plus,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { expenseService } from '../services/expenseService';
import { formatCurrency, formatShortDate, CATEGORY_COLORS } from '../utils/formatters';

export function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { openAddExpense } = useOutletContext() || {};

  const loadDashboard = async () => {
    try {
      setLoading(true);
      const res = await expenseService.getDashboard();
      if (res.success && res.data) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    const handleExpenseAdded = () => loadDashboard();
    window.addEventListener('expense-added', handleExpenseAdded);
    return () => window.removeEventListener('expense-added', handleExpenseAdded);
  }, []);

  if (loading) {
    return <Spinner size="lg" className="py-24" />;
  }

  if (error) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded-2xl text-center">
        <AlertTriangle className="w-8 h-8 text-financial-red mx-auto mb-2" />
        <h3 className="text-sm font-bold text-charcoal mb-1">Unable to load dashboard</h3>
        <p className="text-xs text-muted mb-4">{error}</p>
        <Button onClick={loadDashboard} size="sm" variant="outline">
          Try Again
        </Button>
      </div>
    );
  }

  const {
    today_spending = 0,
    weekly_spending = 0,
    monthly_spending = 0,
    monthly_budget = 25000,
    remaining_budget = 0,
    budget_used_percentage = 0,
    is_over_budget = false,
    weekly_chart = [],
    monthly_category_distribution = [],
    recent_expenses = [],
  } = data || {};

  return (
    <div className="space-y-6">
      {/* 1. Top Summary KPI Cards (Section 9) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {/* Today */}
        <Card className="hover:shadow-card hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Today's Spending</span>
            <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center text-slate-600">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-charcoal">{formatCurrency(today_spending)}</div>
            <p className="text-xs text-muted mt-1">Today's total outlays</p>
          </div>
        </Card>

        {/* This Week */}
        <Card className="hover:shadow-card hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">This Week</span>
            <div className="w-8 h-8 rounded-lg bg-accent-50 flex items-center justify-center text-accent-600">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-charcoal">{formatCurrency(weekly_spending)}</div>
            <p className="text-xs text-muted mt-1">Current week total</p>
          </div>
        </Card>

        {/* This Month */}
        <Card className="hover:shadow-card hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">This Month</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600">
              <CalendarRange className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-bold text-charcoal">{formatCurrency(monthly_spending)}</div>
            <p className="text-xs text-muted mt-1">Cumulative monthly spend</p>
          </div>
        </Card>

        {/* Monthly Budget */}
        <Card className="hover:shadow-card hover:border-slate-300">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted uppercase tracking-wider">Monthly Budget</span>
            <div
              className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                is_over_budget ? 'bg-rose-50 text-financial-red' : 'bg-emerald-50 text-financial-green'
              }`}
            >
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline justify-between">
              <span className="text-2xl font-bold text-charcoal">{formatCurrency(monthly_budget)}</span>
              <span
                className={`text-xs font-semibold ${
                  is_over_budget ? 'text-financial-red' : 'text-slate-600'
                }`}
              >
                {budget_used_percentage}% used
              </span>
            </div>
            <div className="mt-2.5">
              <ProgressBar value={monthly_spending} max={monthly_budget} variant="auto" />
            </div>
          </div>
        </Card>
      </div>

      {/* 2. Charts Row (Section 10) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Weekly Spending Bar Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div>
              <CardTitle>Weekly Spending Overview</CardTitle>
              <p className="text-xs text-muted mt-0.5">Daily expenditure from Monday to Sunday</p>
            </div>
            <Link
              to="/expenses/weekly"
              className="text-xs text-accent-600 hover:text-accent-700 font-semibold flex items-center gap-1"
            >
              Details <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>

          <div className="h-64 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weekly_chart} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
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
                <Bar dataKey="amount" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={28} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Monthly Category Distribution */}
        <Card>
          <CardHeader>
            <div>
              <CardTitle>Category Distribution</CardTitle>
              <p className="text-xs text-muted mt-0.5">Monthly allocation by category</p>
            </div>
            <Link
              to="/expenses/monthly"
              className="text-xs text-accent-600 hover:text-accent-700 font-semibold flex items-center gap-1"
            >
              View <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </CardHeader>

          {monthly_category_distribution.length === 0 ? (
            <div className="h-64 flex items-center justify-center text-xs text-muted">
              No expenses recorded this month.
            </div>
          ) : (
            <div className="h-64 mt-4 flex flex-col justify-between">
              <div className="h-40">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={monthly_category_distribution}
                      dataKey="amount"
                      nameKey="category_display"
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={65}
                      paddingAngle={3}
                    >
                      {monthly_category_distribution.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                          fill={CATEGORY_COLORS[entry.category] || '#94a3b8'}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const item = payload[0].payload;
                          return (
                            <div className="bg-charcoal text-white text-xs px-3 py-2 rounded-xl shadow-lg">
                              <p className="font-semibold">{item.category_display}</p>
                              <p className="text-emerald-400 font-bold">{formatCurrency(item.amount)} ({item.percentage}%)</p>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              {/* Mini Legend List */}
              <div className="space-y-1.5 max-h-20 overflow-y-auto pr-1">
                {monthly_category_distribution.slice(0, 4).map((item) => (
                  <div key={item.category} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: CATEGORY_COLORS[item.category] || '#94a3b8' }}
                      />
                      <span className="text-slate-700 font-medium truncate max-w-[110px]">{item.category_display}</span>
                    </div>
                    <span className="font-semibold text-charcoal">{formatCurrency(item.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* 3. Recent Expenses Table (Section 11) */}
      <Card>
        <CardHeader>
          <div>
            <CardTitle>Recent Expenses</CardTitle>
            <p className="text-xs text-muted mt-0.5">Latest financial transactions</p>
          </div>
          <Link to="/expenses">
            <Button variant="outline" size="sm">
              View All Expenses <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Button>
          </Link>
        </CardHeader>

        {recent_expenses.length === 0 ? (
          <EmptyState
            title="No expenses yet"
            description="Start tracking your spending to understand where your money goes."
            actionLabel="Add Expense"
            onAction={openAddExpense}
            actionIcon={Plus}
          />
        ) : (
          <div className="overflow-x-auto mt-2">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-border/80 text-muted uppercase tracking-wider font-semibold">
                  <th className="py-3 px-3">Date</th>
                  <th className="py-3 px-3">Category</th>
                  <th className="py-3 px-3">Description</th>
                  <th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {recent_expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-3 text-muted font-medium whitespace-nowrap">
                      {formatShortDate(exp.date)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <Badge variant="neutral">
                        <span
                          className="w-1.5 h-1.5 rounded-full mr-1.5 shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#94a3b8' }}
                        />
                        {exp.category_display}
                      </Badge>
                    </td>
                    <td className="py-3 px-3 font-medium text-charcoal max-w-xs truncate">
                      {exp.description}
                      {exp.is_recurring && (
                        <span className="ml-2 text-[10px] text-accent-600 bg-accent-50 px-1.5 py-0.5 rounded font-semibold">
                          Recurring
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-muted whitespace-nowrap">
                      {exp.expense_type_display}
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-charcoal whitespace-nowrap">
                      {formatCurrency(exp.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

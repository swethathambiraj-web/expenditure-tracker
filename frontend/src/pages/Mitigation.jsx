import React, { useState, useEffect } from 'react';
import {
  TrendingDown,
  Sparkles,
  Lightbulb,
  ShieldCheck,
  ArrowRight,
  PieChart as PieIcon,
  AlertTriangle,
  Info,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { mitigationService } from '../services/mitigationService';
import { formatCurrency, CATEGORY_COLORS } from '../utils/formatters';

export function Mitigation() {
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadMitigation = async (monthStr) => {
    try {
      setLoading(true);
      const res = await mitigationService.getMitigationAnalysis(monthStr);
      if (res.success && res.data) {
        setAnalysis(res.data);
      }
    } catch {
      // Clean handling
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMitigation(selectedMonth);
    const handleAdded = () => loadMitigation(selectedMonth);
    window.addEventListener('expense-added', handleAdded);
    return () => window.removeEventListener('expense-added', handleAdded);
  }, [selectedMonth]);

  const {
    total_expenditure = 0,
    essential_total = 0,
    essential_percentage = 0,
    discretionary_total = 0,
    discretionary_percentage = 0,
    total_potential_savings = 0,
    recommendations = [],
    has_sufficient_data = false,
    disclaimer = 'Illustrative guidance — actual savings depend on personal lifestyle decisions.',
  } = analysis || {};

  const ratioData = [
    { name: 'Essential (Rent, Utilities, Bills)', value: essential_total, color: '#6366f1' },
    { name: 'Discretionary (Food, Shopping, OTT)', value: discretionary_total, color: '#f43f5e' },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-charcoal">Expense Mitigation & Insights</h1>
          <p className="text-xs text-muted mt-0.5">
            Rule-based spending analysis and tailored recommendations based on your actual data
          </p>
        </div>

        <div className="flex items-center gap-3">
          <label className="text-xs font-semibold text-muted uppercase tracking-wider">Analysis Month:</label>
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
          {/* Top Banner: Total Potential Monthly Savings */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 text-white rounded-2xl p-6 sm:p-8 shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-3">
                <Sparkles className="w-3.5 h-3.5" /> Potential Optimization
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Save up to {formatCurrency(total_potential_savings)}/month
              </h2>
              <p className="text-xs text-emerald-100 mt-1 max-w-lg">
                Identified opportunities in your discretionary spending that can be trimmed without impacting essential living costs.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-md rounded-xl p-4 border border-white/20 text-center shrink-0 min-w-[170px]">
              <span className="text-[11px] uppercase tracking-wider text-emerald-200 block font-semibold">
                Discretionary Spend
              </span>
              <span className="text-xl font-bold block mt-0.5">{formatCurrency(discretionary_total)}</span>
              <span className="text-[11px] text-emerald-200">{discretionary_percentage}% of monthly budget</span>
            </div>
          </div>

          {/* Essential vs Discretionary Breakdown Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <div>
                  <CardTitle>Spending Structure Ratio</CardTitle>
                  <p className="text-xs text-muted mt-0.5">Essential vs. Discretionary Split</p>
                </div>
              </CardHeader>

              {total_expenditure === 0 ? (
                <div className="py-12 text-center text-xs text-muted">
                  No expenditure logged for this month.
                </div>
              ) : (
                <div className="mt-4 flex flex-col items-center">
                  <div className="h-44 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={ratioData}
                          dataKey="value"
                          cx="50%"
                          cy="50%"
                          innerRadius={45}
                          outerRadius={65}
                          paddingAngle={4}
                        >
                          {ratioData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip
                          content={({ active, payload }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-charcoal text-white text-xs px-3 py-2 rounded-xl shadow-lg">
                                  <p className="font-semibold">{payload[0].name}</p>
                                  <p className="text-emerald-400 font-bold mt-0.5">{formatCurrency(payload[0].value)}</p>
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="w-full space-y-2 mt-3 pt-3 border-t border-border/70">
                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 shrink-0" />
                        <span className="text-slate-700 font-medium">Essential Needs</span>
                      </div>
                      <span className="font-bold text-charcoal">
                        {formatCurrency(essential_total)} ({essential_percentage}%)
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <div className="flex items-center gap-2">
                        <div className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                        <span className="text-slate-700 font-medium">Discretionary / Wants</span>
                      </div>
                      <span className="font-bold text-charcoal">
                        {formatCurrency(discretionary_total)} ({discretionary_percentage}%)
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </Card>

            {/* Actionable Recommendations List (Sections 20, 21) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-charcoal">Actionable Recommendations</h3>
                  <p className="text-xs text-muted">Specific steps to reduce unnecessary outlays</p>
                </div>
                <span className="text-xs font-semibold text-accent-600 bg-accent-50 px-2.5 py-1 rounded-full">
                  {recommendations.length} Suggestions
                </span>
              </div>

              {recommendations.length === 0 ? (
                <Card className="text-center py-12">
                  <ShieldCheck className="w-10 h-10 text-financial-green mx-auto mb-2" />
                  <h4 className="text-sm font-bold text-charcoal">Healthy Spending Distribution!</h4>
                  <p className="text-xs text-muted max-w-sm mx-auto mt-1">
                    Your spending across high-discretionary categories is within healthy benchmark thresholds for this month.
                  </p>
                </Card>
              ) : (
                <div className="space-y-4">
                  {recommendations.map((rec) => (
                    <Card key={rec.category} className="border-l-4 border-l-accent-600">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-xs shadow-subtle mt-0.5"
                            style={{ backgroundColor: CATEGORY_COLORS[rec.category] || '#6366f1' }}
                          >
                            <Lightbulb className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-charcoal">{rec.category_display}</h4>
                              <Badge
                                variant={
                                  rec.priority === 'HIGH'
                                    ? 'danger'
                                    : rec.priority === 'MEDIUM'
                                    ? 'warning'
                                    : 'neutral'
                                }
                              >
                                {rec.priority} PRIORITY
                              </Badge>
                            </div>
                            <p className="text-xs text-slate-600 mt-1 font-medium">{rec.explanation}</p>
                          </div>
                        </div>

                        <div className="text-right sm:text-right shrink-0 pl-12 sm:pl-0">
                          <span className="text-[11px] text-muted uppercase font-semibold">Potential Saving</span>
                          <div className="text-base font-bold text-financial-green">
                            +{formatCurrency(rec.potential_monthly_saving)}
                            <span className="text-xs text-muted font-normal">/mo</span>
                          </div>
                        </div>
                      </div>

                      {/* Comparison Metrics */}
                      <div className="grid grid-cols-2 gap-3 mt-4 pt-3 border-t border-border/60 bg-slate-50/70 p-3 rounded-xl">
                        <div>
                          <span className="text-[11px] text-muted block font-medium">Current Spend</span>
                          <span className="text-xs font-bold text-charcoal">{formatCurrency(rec.current_spending)}</span>
                        </div>
                        <div>
                          <span className="text-[11px] text-muted block font-medium">Suggested Target</span>
                          <span className="text-xs font-bold text-emerald-600">{formatCurrency(rec.suggested_target)}</span>
                        </div>
                      </div>

                      {/* Action Plan */}
                      <div className="mt-3 flex items-start gap-2 text-xs text-charcoal bg-accent-50/60 p-3 rounded-xl border border-accent-100/70">
                        <ArrowRight className="w-4 h-4 text-accent-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-accent-700">Action Step: </span>
                          <span className="text-slate-700 font-medium">{rec.action}</span>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Statutory Educational Disclaimer (Section 48) */}
          <div className="flex items-start gap-2.5 p-4 rounded-xl bg-slate-100/80 border border-border text-slate-600 text-xs">
            <Info className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
            <p>
              <span className="font-semibold text-charcoal">Educational Guidance: </span>
              {disclaimer} Estimates are rule-based suggestions generated from your actual logs to assist your personal budgeting goals.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

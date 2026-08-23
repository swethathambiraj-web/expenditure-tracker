import React, { useState, useEffect } from 'react';
import {
  LineChart as ChartIcon,
  Calculator,
  BookOpen,
  Info,
  TrendingUp,
  ShieldAlert,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
} from 'recharts';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { savingsService } from '../services/savingsService';
import { formatCurrency } from '../utils/formatters';

export function InvestmentPage() {
  const [initialInvestment, setInitialInvestment] = useState('25000');
  const [monthlyContribution, setMonthlyContribution] = useState('2500');
  const [annualReturnRate, setAnnualReturnRate] = useState('12');
  const [durationYears, setDurationYears] = useState('5');

  const [calculation, setCalculation] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleCalculate = async (e) => {
    if (e) e.preventDefault();
    setLoading(true);
    try {
      const res = await savingsService.calculateInvestment({
        initial_investment: parseFloat(initialInvestment || 0),
        monthly_contribution: parseFloat(monthlyContribution || 0),
        annual_return_rate: parseFloat(annualReturnRate || 0),
        duration_years: parseInt(durationYears || 1),
      });
      if (res.success && res.data) {
        setCalculation(res.data);
      }
    } catch {
      // Clean handling
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    handleCalculate();
  }, []);

  const {
    total_principal_invested = 0,
    estimated_returns = 0,
    estimated_future_value = 0,
    rule_of_72_doubling_years,
    rule_of_72_explanation,
    yearly_progression = [],
    disclaimer = 'Illustrative estimate — actual returns may vary.',
  } = calculation || {};

  const educationalVehicles = [
    {
      title: 'Index Funds & ETFs',
      risk: 'Moderate – High',
      expected: '10 – 14% p.a.',
      desc: 'Tracks broad market indices (e.g. Nifty 50, S&P 500) offering diversified, low-cost long-term compounding.',
    },
    {
      title: 'Mutual Funds (SIP)',
      risk: 'Moderate',
      expected: '10 – 13% p.a.',
      desc: 'Professionally managed funds enabling disciplined dollar-cost averaging through monthly systematic investments.',
    },
    {
      title: 'Fixed & Recurring Deposits',
      risk: 'Low / Capital Protected',
      expected: '6.5 – 7.5% p.a.',
      desc: 'Guaranteed returns backed by deposit insurance. Ideal for short-term goals and emergency funds.',
    },
    {
      title: 'Government Securities (PPF/Bonds)',
      risk: 'Very Low',
      expected: '7.1 – 7.8% p.a.',
      desc: 'Sovereign backed long-term instruments with attractive tax exemption benefits under Section 80C.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-charcoal">Investment Guidance & Calculator</h1>
        <p className="text-xs text-muted mt-0.5">
          Educational guidance on compound growth, the Rule of 72, and long-term asset allocation
        </p>
      </div>

      {/* 1. Interactive Compound Growth Calculator (Section 26) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Parameters Card */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-50 text-accent-600 flex items-center justify-center">
                <Calculator className="w-4 h-4" />
              </div>
              <CardTitle>Growth Calculator</CardTitle>
            </div>
          </CardHeader>

          <form onSubmit={handleCalculate} className="space-y-4 mt-4">
            <Input
              label="Initial Lump Sum (₹)"
              type="number"
              step="1000"
              value={initialInvestment}
              onChange={(e) => setInitialInvestment(e.target.value)}
              required
            />

            <Input
              label="Monthly SIP Contribution (₹)"
              type="number"
              step="500"
              value={monthlyContribution}
              onChange={(e) => setMonthlyContribution(e.target.value)}
              required
            />

            <Input
              label="Expected Annual Return (%)"
              type="number"
              step="0.5"
              value={annualReturnRate}
              onChange={(e) => setAnnualReturnRate(e.target.value)}
              required
            />

            <Input
              label="Investment Duration (Years)"
              type="number"
              min="1"
              max="40"
              value={durationYears}
              onChange={(e) => setDurationYears(e.target.value)}
              required
            />

            <Button type="submit" loading={loading} variant="primary" className="w-full">
              Recalculate Projections
            </Button>
          </form>
        </Card>

        {/* Results & Visual Chart */}
        <Card className="lg:col-span-2 flex flex-col justify-between">
          <div>
            <CardHeader>
              <div>
                <CardTitle>Estimated Projection</CardTitle>
                <p className="text-xs text-muted mt-0.5">Compound interest growth trajectory</p>
              </div>
              <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full">
                {durationYears} Year Horizon
              </span>
            </CardHeader>

            {/* KPI Summary Banner */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4 p-4 rounded-xl bg-slate-50 border border-border/70">
              <div>
                <span className="text-[11px] text-muted uppercase font-semibold block">Total Invested</span>
                <span className="text-lg font-bold text-charcoal">{formatCurrency(total_principal_invested)}</span>
              </div>
              <div>
                <span className="text-[11px] text-muted uppercase font-semibold block">Estimated Returns</span>
                <span className="text-lg font-bold text-emerald-600">+{formatCurrency(estimated_returns)}</span>
              </div>
              <div>
                <span className="text-[11px] text-muted uppercase font-semibold block">Total Future Value</span>
                <span className="text-xl font-extrabold text-accent-700">{formatCurrency(estimated_future_value)}</span>
              </div>
            </div>

            {/* Growth Area Chart */}
            <div className="h-56 mt-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={yearly_progression} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="growthColor" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="year" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} tickFormatter={(yr) => `Yr ${yr}`} />
                  <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: '#64748b' }} />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const item = payload[0].payload;
                        return (
                          <div className="bg-charcoal text-white text-xs px-3 py-2 rounded-xl shadow-lg">
                            <p className="font-semibold">Year {item.year}</p>
                            <p className="text-slate-300">Invested: {formatCurrency(item.total_invested)}</p>
                            <p className="text-emerald-400 font-bold">Future Value: {formatCurrency(item.future_value)}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="future_value"
                    stroke="#4f46e5"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#growthColor)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Rule of 72 Explanation Card (Section 25) */}
          <div className="mt-4 p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-100 flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-accent-600 shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-accent-900">Rule of 72 Estimate: </span>
              <span className="text-slate-700 font-medium">{rule_of_72_explanation}</span>
            </div>
          </div>
        </Card>
      </div>

      {/* 2. Educational Asset Classes Overview (Section 25) */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <BookOpen className="w-5 h-5 text-accent-600" />
          <div>
            <h3 className="text-base font-bold text-charcoal">Asset Classes & Compounding Basics</h3>
            <p className="text-xs text-muted">Core fundamentals of disciplined long-term investing</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {educationalVehicles.map((item) => (
            <Card key={item.title} className="p-5 flex flex-col justify-between">
              <div>
                <h4 className="text-sm font-bold text-charcoal">{item.title}</h4>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-[11px] font-semibold text-muted">Risk: {item.risk}</span>
                </div>
                <div className="text-xs font-bold text-emerald-600 mt-1">
                  Illustrative Returns: {item.expected}
                </div>
                <p className="text-xs text-slate-600 mt-2 font-medium leading-relaxed">{item.desc}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* 3. Statutory Financial Safety Disclaimer (Section 25, 48) */}
      <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50/80 border border-amber-200 text-amber-900 text-xs">
        <ShieldAlert className="w-5 h-5 text-financial-amber shrink-0 mt-0.5" />
        <div>
          <h5 className="font-bold text-amber-950">Statutory Notice & Educational Guidance</h5>
          <p className="mt-0.5 text-amber-800">
            {disclaimer} This module provides illustrative educational simulations and is not registered financial advice. Mutual funds and equity investments are subject to market risks; past performance does not guarantee future results.
          </p>
        </div>
      </div>
    </div>
  );
}

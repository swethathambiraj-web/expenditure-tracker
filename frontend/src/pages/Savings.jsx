import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  PiggyBank,
  TrendingUp,
  Target,
  Plus,
  Edit2,
  Trash2,
  CheckCircle2,
  ArrowRight,
  DollarSign,
  Sparkles,
  Calendar,
  Layers,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { ProgressBar } from '../components/ui/ProgressBar';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { GoalModal } from '../components/savings/GoalModal';
import { savingsService } from '../services/savingsService';
import { formatCurrency, formatDate } from '../utils/formatters';

export function Savings() {
  const currentMonthStr = new Date().toISOString().slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(currentMonthStr);
  const [savingsData, setSavingsData] = useState(null);
  const [goals, setGoals] = useState([]);
  const [loading, setLoading] = useState(true);

  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);

  // Income / Budget Edit Modal State
  const [financeModalOpen, setFinanceModalOpen] = useState(false);
  const [incomeInput, setIncomeInput] = useState('');
  const [budgetInput, setBudgetInput] = useState('');
  const [financeLoading, setFinanceLoading] = useState(false);

  // Add contribution to goal modal
  const [contribModalOpen, setContribModalOpen] = useState(false);
  const [activeGoalForContrib, setActiveGoalForContrib] = useState(null);
  const [contribAmount, setContribAmount] = useState('');

  const loadData = async () => {
    try {
      setLoading(true);
      const [savingsRes, goalsRes] = await Promise.all([
        savingsService.getSavingsSummary(selectedMonth),
        savingsService.getGoals(),
      ]);

      if (savingsRes.success && savingsRes.data) {
        setSavingsData(savingsRes.data);
        setIncomeInput(savingsRes.data.monthly_income || '');
        setBudgetInput(savingsRes.data.monthly_budget || '');
      }
      if (goalsRes.success && goalsRes.data) {
        setGoals(goalsRes.data);
      }
    } catch {
      // Clean handling
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const handleAdded = () => loadData();
    window.addEventListener('expense-added', handleAdded);
    return () => window.removeEventListener('expense-added', handleAdded);
  }, [selectedMonth]);

  const handleUpdateFinance = async (e) => {
    e.preventDefault();
    setFinanceLoading(true);
    try {
      await savingsService.updateMonthlyFinance({
        month: selectedMonth,
        income: parseFloat(incomeInput),
        budget: parseFloat(budgetInput),
      });
      setFinanceModalOpen(false);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to update monthly income and budget.');
    } finally {
      setFinanceLoading(false);
    }
  };

  const handleAddContribution = async (e) => {
    e.preventDefault();
    if (!activeGoalForContrib || !contribAmount || parseFloat(contribAmount) <= 0) return;

    try {
      const newCurrent = parseFloat(activeGoalForContrib.current_amount || 0) + parseFloat(contribAmount);
      await savingsService.updateGoal(activeGoalForContrib.id, {
        current_amount: newCurrent,
      });
      setContribModalOpen(false);
      setContribAmount('');
      setActiveGoalForContrib(null);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to add funds.');
    }
  };

  const handleDeleteGoal = async (id) => {
    if (!window.confirm('Are you sure you want to delete this savings goal?')) return;
    try {
      await savingsService.deleteGoal(id);
      loadData();
    } catch (err) {
      alert(err.message || 'Failed to delete goal.');
    }
  };

  const {
    monthly_income = 30000,
    monthly_expenses = 0,
    current_savings = 0,
    savings_rate_percentage = 0,
    potential_additional_savings = 0,
    projected_monthly_savings = 0,
    projected_savings_rate = 0,
    potential_boost_recommendations = [],
    total_goals_target = 0,
    total_goals_saved = 0,
    overall_goals_progress_percentage = 0,
  } = savingsData || {};

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-charcoal">Savings Tracker & Goals</h1>
          <p className="text-xs text-muted mt-0.5">
            Track monthly savings rates, fund your goals, and project future wealth
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => setFinanceModalOpen(true)}
            variant="outline"
            size="sm"
            icon={Edit2}
          >
            Edit Income & Budget
          </Button>

          <Button
            onClick={() => {
              setEditingGoal(null);
              setGoalModalOpen(true);
            }}
            variant="primary"
            size="sm"
            icon={Plus}
          >
            New Goal
          </Button>
        </div>
      </div>

      {loading ? (
        <Spinner className="py-24" />
      ) : (
        <>
          {/* 1. Primary Savings KPIs (Section 22) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
            {/* Monthly Income */}
            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Monthly Income</span>
              <div className="text-2xl font-bold text-charcoal mt-2">
                {formatCurrency(monthly_income)}
              </div>
              <p className="text-xs text-muted mt-1">Total revenue / salary logged</p>
            </Card>

            {/* Monthly Expenses */}
            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Monthly Expenses</span>
              <div className="text-2xl font-bold text-slate-700 mt-2">
                {formatCurrency(monthly_expenses)}
              </div>
              <p className="text-xs text-muted mt-1">Total outlays for {selectedMonth}</p>
            </Card>

            {/* Current Net Savings */}
            <Card className="border-l-4 border-l-financial-green">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">Net Monthly Savings</span>
              <div className="text-2xl font-bold text-financial-green mt-2">
                {formatCurrency(current_savings)}
              </div>
              <p className="text-xs text-muted mt-1">Formula: Income – Expenses</p>
            </Card>

            {/* Savings Rate Gauge */}
            <Card className="border-l-4 border-l-accent-600">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted uppercase tracking-wider">Savings Rate</span>
                <Badge variant={savings_rate_percentage >= 30 ? 'success' : savings_rate_percentage >= 15 ? 'warning' : 'danger'}>
                  {savings_rate_percentage >= 30 ? 'Excellent' : savings_rate_percentage >= 15 ? 'Moderate' : 'Needs Boost'}
                </Badge>
              </div>
              <div className="text-2xl font-bold text-charcoal mt-2">
                {savings_rate_percentage}%
              </div>
              <div className="mt-2">
                <ProgressBar value={savings_rate_percentage} max={100} variant="success" />
              </div>
            </Card>
          </div>

          {/* 2. Increase Savings Recommendations (Section 24) */}
          <Card className="bg-gradient-to-r from-slate-900 to-indigo-950 text-white p-6 sm:p-7 border-0 shadow-card">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-1.5 bg-white/10 px-3 py-1 rounded-full text-xs font-semibold text-indigo-200 mb-2">
                  <Sparkles className="w-3.5 h-3.5" /> Savings Boost Projection
                </div>
                <h3 className="text-xl font-bold">
                  Potential to Save an Extra {formatCurrency(potential_additional_savings)}/month
                </h3>
                <p className="text-xs text-indigo-200 mt-1 max-w-xl">
                  By applying recommended discretionary reductions, your monthly savings could grow to{' '}
                  <span className="font-bold text-emerald-400">{formatCurrency(projected_monthly_savings)}</span> (
                  <span className="font-bold text-emerald-400">{projected_savings_rate}% savings rate</span>).
                </p>
              </div>

              {potential_boost_recommendations.length > 0 && (
                <div className="flex flex-wrap gap-2 lg:max-w-md">
                  {potential_boost_recommendations.map((item) => (
                    <div
                      key={item.category}
                      className="bg-white/10 backdrop-blur-sm border border-white/10 px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-3 shrink-0"
                    >
                      <span className="text-slate-300 font-medium">{item.category} trim:</span>
                      <span className="font-bold text-emerald-400">+{formatCurrency(item.potential_savings)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </Card>

          {/* 3. Savings Goals Cards Grid (Section 23) */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-charcoal">Active Savings Goals</h3>
                <p className="text-xs text-muted">
                  Overall progress: {overall_goals_progress_percentage}% ({formatCurrency(total_goals_saved)} / {formatCurrency(total_goals_target)})
                </p>
              </div>
              <Button
                onClick={() => {
                  setEditingGoal(null);
                  setGoalModalOpen(true);
                }}
                variant="outline"
                size="sm"
                icon={Plus}
              >
                Create Goal
              </Button>
            </div>

            {goals.length === 0 ? (
              <EmptyState
                icon={Target}
                title="No savings goals yet"
                description="Set target milestones for an Emergency Fund, Laptop, Vacation, or Vehicle."
                actionLabel="Create Your First Goal"
                onAction={() => {
                  setEditingGoal(null);
                  setGoalModalOpen(true);
                }}
                actionIcon={Plus}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {goals.map((goal) => {
                  const isCompleted = goal.is_completed || goal.progress_percentage >= 100;
                  return (
                    <Card key={goal.id} className="flex flex-col justify-between relative overflow-hidden">
                      {isCompleted && (
                        <div className="absolute top-0 right-0 bg-financial-green text-white text-[10px] font-bold px-3 py-0.5 rounded-bl-xl uppercase tracking-wider flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </div>
                      )}

                      <div>
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="w-9 h-9 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center font-bold">
                            <Target className="w-5 h-5" />
                          </div>
                          <div className="flex items-center gap-1">
                            <button
                              onClick={() => {
                                setEditingGoal(goal);
                                setGoalModalOpen(true);
                              }}
                              className="p-1 text-slate-400 hover:text-accent-600 rounded"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteGoal(goal.id)}
                              className="p-1 text-slate-400 hover:text-financial-red rounded"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        <h4 className="text-sm font-bold text-charcoal">{goal.name}</h4>

                        <div className="mt-3 flex items-baseline justify-between">
                          <span className="text-lg font-bold text-charcoal">
                            {formatCurrency(goal.current_amount)}
                          </span>
                          <span className="text-xs text-muted font-medium">
                            / {formatCurrency(goal.target_amount)}
                          </span>
                        </div>

                        <div className="mt-2">
                          <ProgressBar
                            value={parseFloat(goal.current_amount)}
                            max={parseFloat(goal.target_amount)}
                            variant={isCompleted ? 'success' : 'accent'}
                          />
                        </div>

                        <div className="flex justify-between items-center text-[11px] text-muted mt-2">
                          <span>{goal.progress_percentage}% completed</span>
                          {goal.target_date && <span>Target: {formatDate(goal.target_date)}</span>}
                        </div>
                      </div>

                      <div className="mt-4 pt-3 border-t border-border/70 flex items-center justify-between">
                        <span className="text-xs text-muted font-medium">
                          {goal.remaining_amount > 0
                            ? `${formatCurrency(goal.remaining_amount)} remaining`
                            : 'Goal Achieved!'}
                        </span>
                        {!isCompleted && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => {
                              setActiveGoalForContrib(goal);
                              setContribModalOpen(true);
                            }}
                          >
                            + Add Funds
                          </Button>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </>
      )}

      {/* Goal Create/Edit Modal */}
      <GoalModal
        isOpen={goalModalOpen}
        onClose={() => {
          setGoalModalOpen(false);
          setEditingGoal(null);
        }}
        initialData={editingGoal}
        onSuccess={loadData}
      />

      {/* Edit Monthly Income & Budget Modal */}
      <Modal
        isOpen={financeModalOpen}
        onClose={() => setFinanceModalOpen(false)}
        title={`Set Income & Budget for ${selectedMonth}`}
      >
        <form onSubmit={handleUpdateFinance} className="space-y-4">
          <Input
            label="Monthly Income (₹)"
            type="number"
            step="0.01"
            value={incomeInput}
            onChange={(e) => setIncomeInput(e.target.value)}
            required
            autoFocus
          />

          <Input
            label="Monthly Target Budget (₹)"
            type="number"
            step="0.01"
            value={budgetInput}
            onChange={(e) => setBudgetInput(e.target.value)}
            required
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-border/70">
            <Button type="button" variant="outline" onClick={() => setFinanceModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={financeLoading} variant="primary">
              Save Settings
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quick Add Contribution Modal */}
      <Modal
        isOpen={contribModalOpen}
        onClose={() => {
          setContribModalOpen(false);
          setActiveGoalForContrib(null);
        }}
        title={`Add Funds to ${activeGoalForContrib?.name || 'Goal'}`}
      >
        <form onSubmit={handleAddContribution} className="space-y-4">
          <Input
            label="Contribution Amount (₹)"
            type="number"
            step="0.01"
            placeholder="5000"
            value={contribAmount}
            onChange={(e) => setContribAmount(e.target.value)}
            required
            autoFocus
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-border/70">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setContribModalOpen(false);
                setActiveGoalForContrib(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Add to Goal
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

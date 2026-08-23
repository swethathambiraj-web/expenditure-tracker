import React, { useState, useEffect } from 'react';
import { Calendar, Plus, Edit2, Trash2, ChevronLeft, ChevronRight } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ExpenseModal } from '../components/expenses/ExpenseModal';
import { expenseService } from '../services/expenseService';
import { formatCurrency, formatDate, CATEGORY_COLORS } from '../utils/formatters';

export function DailyExpenses() {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [dailyData, setDailyData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);

  const loadDailyExpenses = async (targetDate) => {
    try {
      setLoading(true);
      const res = await expenseService.getDailyExpenses(targetDate);
      if (res.success && res.data) {
        setDailyData(res.data);
      }
    } catch {
      // Clean handling
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDailyExpenses(selectedDate);
    const handleAdded = () => loadDailyExpenses(selectedDate);
    window.addEventListener('expense-added', handleAdded);
    return () => window.removeEventListener('expense-added', handleAdded);
  }, [selectedDate]);

  const handlePrevDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() - 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNextDay = () => {
    const d = new Date(selectedDate + 'T00:00:00');
    d.setDate(d.getDate() + 1);
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this expense?')) return;
    try {
      setDeleteLoading(id);
      await expenseService.deleteExpense(id);
      loadDailyExpenses(selectedDate);
    } catch (err) {
      alert(err.message || 'Failed to delete expense.');
    } finally {
      setDeleteLoading(null);
    }
  };

  const {
    total_spent = 0,
    expense_count = 0,
    category_breakdown = [],
    expenses = [],
  } = dailyData || {};

  const isToday = selectedDate === new Date().toISOString().split('T')[0];

  return (
    <div className="space-y-6">
      {/* Date Header & Quick Navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-charcoal">Daily Expenditure</h1>
          <p className="text-xs text-muted mt-0.5">Track and analyze expenses for specific dates</p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handlePrevDay}>
            <ChevronLeft className="w-4 h-4" />
          </Button>

          <Input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-auto py-1 text-xs font-semibold"
          />

          <Button variant="outline" size="sm" onClick={handleNextDay}>
            <ChevronRight className="w-4 h-4" />
          </Button>

          {!isToday && (
            <Button variant="secondary" size="sm" onClick={handleToday}>
              Today
            </Button>
          )}

          <Button
            onClick={() => {
              setEditingExpense({ date: selectedDate });
              setModalOpen(true);
            }}
            icon={Plus}
            variant="primary"
            size="sm"
          >
            Add Expense
          </Button>
        </div>
      </div>

      {loading ? (
        <Spinner className="py-24" />
      ) : (
        <>
          {/* Top Metric Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Card>
              <span className="text-xs font-semibold text-muted uppercase tracking-wider">
                {isToday ? "Today's Total Outlays" : `Spending on ${formatDate(selectedDate)}`}
              </span>
              <div className="text-2xl font-bold text-charcoal mt-2">
                {formatCurrency(total_spent)}
              </div>
              <p className="text-xs text-muted mt-1">{expense_count} total transaction(s)</p>
            </Card>

            <Card className="sm:col-span-2">
              <span className="text-xs font-semibold text-muted uppercase tracking-wider block mb-3">
                Daily Category Breakdown
              </span>
              {category_breakdown.length === 0 ? (
                <p className="text-xs text-muted py-2">No category data recorded for this day.</p>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {category_breakdown.map((cat) => (
                    <div key={cat.category} className="p-2.5 rounded-xl bg-slate-50 border border-border/70">
                      <div className="flex items-center gap-1.5 mb-1">
                        <div
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: CATEGORY_COLORS[cat.category] || '#94a3b8' }}
                        />
                        <span className="text-xs font-medium text-slate-700 truncate">
                          {cat.category_display}
                        </span>
                      </div>
                      <div className="text-sm font-bold text-charcoal">{formatCurrency(cat.amount)}</div>
                      <div className="text-[10px] text-muted">{cat.percentage}% of daily spend</div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Transactions List */}
          <Card className="p-0 overflow-hidden">
            <div className="p-5 border-b border-border/70 flex items-center justify-between">
              <div>
                <CardTitle>Transactions on {formatDate(selectedDate)}</CardTitle>
                <p className="text-xs text-muted mt-0.5">Itemized list of recorded purchases</p>
              </div>
            </div>

            {expenses.length === 0 ? (
              <EmptyState
                title="No expenses logged for this date"
                description={`You have not logged any expenses for ${formatDate(selectedDate)}.`}
                actionLabel="Log Expense for this day"
                onAction={() => {
                  setEditingExpense({ date: selectedDate });
                  setModalOpen(true);
                }}
                actionIcon={Plus}
              />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-slate-50/80 border-b border-border text-muted uppercase tracking-wider font-semibold">
                      <th className="py-3 px-4">Category</th>
                      <th className="py-3 px-4">Description</th>
                      <th className="py-3 px-4">Type</th>
                      <th className="py-3 px-4">Payment Method</th>
                      <th className="py-3 px-4 text-right">Amount</th>
                      <th className="py-3 px-4 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {expenses.map((exp) => (
                      <tr key={exp.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant="neutral">
                            <span
                              className="w-1.5 h-1.5 rounded-full mr-1.5 shrink-0"
                              style={{ backgroundColor: CATEGORY_COLORS[exp.category] || '#94a3b8' }}
                            />
                            {exp.category_display}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-charcoal">{exp.description}</div>
                          {exp.notes && <div className="text-[11px] text-muted truncate">{exp.notes}</div>}
                        </td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{exp.expense_type_display}</td>
                        <td className="py-3.5 px-4 text-muted whitespace-nowrap">{exp.payment_method_display}</td>
                        <td className="py-3.5 px-4 text-right font-bold text-charcoal text-sm whitespace-nowrap">
                          {formatCurrency(exp.amount)}
                        </td>
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => {
                                setEditingExpense(exp);
                                setModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-accent-600 hover:bg-slate-100 rounded-lg transition-colors"
                              title="Edit expense"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDelete(exp.id)}
                              disabled={deleteLoading === exp.id}
                              className="p-1.5 text-slate-400 hover:text-financial-red hover:bg-rose-50 rounded-lg transition-colors disabled:opacity-50"
                              title="Delete expense"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>
        </>
      )}

      {/* Add / Edit Modal */}
      <ExpenseModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingExpense(null);
        }}
        initialData={editingExpense}
        onSuccess={() => loadDailyExpenses(selectedDate)}
      />
    </div>
  );
}

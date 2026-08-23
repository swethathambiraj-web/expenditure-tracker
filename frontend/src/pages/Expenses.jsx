import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Filter,
  Edit2,
  Trash2,
  Calendar,
  ArrowUpDown,
  X,
} from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { Badge } from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { EmptyState } from '../components/ui/EmptyState';
import { ExpenseModal } from '../components/expenses/ExpenseModal';
import { expenseService } from '../services/expenseService';
import { formatCurrency, formatDate, CATEGORY_COLORS } from '../utils/formatters';

export function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [expenseType, setExpenseType] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [ordering, setOrdering] = useState('-date');

  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(null);

  const loadExpenses = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (category) params.category = category;
      if (expenseType) params.expense_type = expenseType;
      if (startDate) params.start_date = startDate;
      if (endDate) params.end_date = endDate;
      if (ordering) params.ordering = ordering;

      const res = await expenseService.getExpenses(params);
      if (res.success && res.data) {
        setExpenses(res.data);
      }
    } catch {
      // Handled cleanly
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    async function loadMeta() {
      try {
        const res = await expenseService.getCategories();
        if (res.success && res.data?.categories) {
          setCategories([{ value: '', label: 'All Categories' }, ...res.data.categories]);
        }
      } catch {
        // Fallback
      }
    }
    loadMeta();
  }, []);

  useEffect(() => {
    loadExpenses();
    const handleExpenseAdded = () => loadExpenses();
    window.addEventListener('expense-added', handleExpenseAdded);
    return () => window.removeEventListener('expense-added', handleExpenseAdded);
  }, [category, expenseType, startDate, endDate, ordering]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadExpenses();
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategory('');
    setExpenseType('');
    setStartDate('');
    setEndDate('');
    setOrdering('-date');
    expenseService.getExpenses({ ordering: '-date' }).then((res) => {
      if (res.success && res.data) setExpenses(res.data);
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this expense?')) return;
    try {
      setDeleteLoading(id);
      await expenseService.deleteExpense(id);
      loadExpenses();
    } catch (err) {
      alert(err.message || 'Failed to delete expense.');
    } finally {
      setDeleteLoading(null);
    }
  };

  const totalFilteredAmount = expenses.reduce(
    (acc, cur) => acc + parseFloat(cur.amount || 0),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-charcoal">Expense History</h1>
          <p className="text-xs text-muted mt-0.5">
            Search, filter, and manage all your logged expenditures
          </p>
        </div>
        <Button
          onClick={() => {
            setEditingExpense(null);
            setModalOpen(true);
          }}
          icon={Plus}
          variant="primary"
        >
          Add Expense
        </Button>
      </div>

      {/* Filter Bar */}
      <Card className="p-4 sm:p-5">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="relative">
              <Input
                placeholder="Search description, notes..."
                icon={Search}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <Select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={categories}
            />

            <Input
              type="date"
              label="From Date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
            />

            <Input
              type="date"
              label="To Date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-border/60">
            <div className="flex items-center gap-2 text-xs text-muted">
              <span className="font-semibold text-charcoal">{expenses.length}</span> records found &bull; Total:{' '}
              <span className="font-bold text-charcoal text-sm">{formatCurrency(totalFilteredAmount)}</span>
            </div>

            <div className="flex items-center gap-2">
              <Select
                value={ordering}
                onChange={(e) => setOrdering(e.target.value)}
                options={[
                  { value: '-date', label: 'Date: Newest First' },
                  { value: 'date', label: 'Date: Oldest First' },
                  { value: '-amount', label: 'Amount: Highest First' },
                  { value: 'amount', label: 'Amount: Lowest First' },
                ]}
                className="text-xs py-1.5"
              />

              <Button type="button" onClick={handleClearFilters} variant="ghost" size="sm">
                <X className="w-3.5 h-3.5 mr-1" /> Reset
              </Button>

              <Button type="submit" variant="secondary" size="sm">
                Apply Search
              </Button>
            </div>
          </div>
        </form>
      </Card>

      {/* Expense History Table */}
      <Card className="p-0 overflow-hidden">
        {loading ? (
          <Spinner className="py-20" />
        ) : expenses.length === 0 ? (
          <EmptyState
            title="No expenses found"
            description="Try changing your search terms or filter criteria, or add a new expense."
            actionLabel="Add Expense"
            onAction={() => {
              setEditingExpense(null);
              setModalOpen(true);
            }}
            actionIcon={Plus}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-border text-muted uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4">Date</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Description</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Payment</th>
                  <th className="py-3.5 px-4 text-right">Amount</th>
                  <th className="py-3.5 px-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {expenses.map((exp) => (
                  <tr key={exp.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4 text-muted font-medium whitespace-nowrap">
                      {formatDate(exp.date)}
                    </td>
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
                      {exp.notes && <div className="text-[11px] text-muted truncate max-w-xs">{exp.notes}</div>}
                      {exp.is_recurring && (
                        <span className="inline-block mt-0.5 text-[10px] text-accent-600 bg-accent-50 px-1.5 py-0.5 rounded font-semibold">
                          Monthly Recurring
                        </span>
                      )}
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

      {/* Add / Edit Expense Modal */}
      <ExpenseModal
        isOpen={modalOpen}
        onClose={() => {
          setModalOpen(false);
          setEditingExpense(null);
        }}
        initialData={editingExpense}
        onSuccess={loadExpenses}
      />
    </div>
  );
}

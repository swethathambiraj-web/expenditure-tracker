import React, { useState, useEffect } from 'react';
import { Modal } from '../ui/Modal';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { Button } from '../ui/Button';
import { expenseService } from '../../services/expenseService';

export function ExpenseModal({ isOpen, onClose, onSuccess, initialData = null }) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('FOOD');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [expenseType, setExpenseType] = useState('DAILY');
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [notes, setNotes] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await expenseService.getCategories();
        if (res.success && res.data?.categories) {
          setCategories(res.data.categories);
        }
      } catch {
        // Fallback default categories
        setCategories([
          { value: 'RENT', label: 'Rent' },
          { value: 'SUBSCRIPTION', label: 'Subscription' },
          { value: 'EDUCATION', label: 'School / Tuition Fees' },
          { value: 'FOOD', label: 'Food' },
          { value: 'LAUNDRY', label: 'Laundry' },
          { value: 'GYM', label: 'Gym' },
          { value: 'MISCELLANEOUS', label: 'Miscellaneous' },
          { value: 'OUTING', label: 'Outing' },
          { value: 'TRAVEL', label: 'Travel' },
          { value: 'SHOPPING', label: 'Shopping' },
          { value: 'TRANSPORTATION', label: 'Transportation' },
          { value: 'ENTERTAINMENT', label: 'Entertainment' },
          { value: 'MEDICAL', label: 'Medical' },
          { value: 'UTILITIES', label: 'Utilities' },
          { value: 'OTHER', label: 'Other' },
        ]);
      }
    }
    loadCategories();
  }, []);

  useEffect(() => {
    if (initialData) {
      setAmount(initialData.amount || '');
      setCategory(initialData.category || 'FOOD');
      setDescription(initialData.description || '');
      setDate(initialData.date || new Date().toISOString().split('T')[0]);
      setExpenseType(initialData.expense_type || 'DAILY');
      setPaymentMethod(initialData.payment_method || 'UPI');
      setNotes(initialData.notes || '');
      setIsRecurring(!!initialData.is_recurring);
    } else {
      setAmount('');
      setCategory('FOOD');
      setDescription('');
      setDate(new Date().toISOString().split('T')[0]);
      setExpenseType('DAILY');
      setPaymentMethod('UPI');
      setNotes('');
      setIsRecurring(false);
    }
    setError('');
  }, [initialData, isOpen]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!amount || parseFloat(amount) <= 0) {
      setError('Please enter a valid amount greater than 0.');
      return;
    }
    if (!description.trim()) {
      setError('Please enter a description for the expense.');
      return;
    }

    setLoading(true);
    const payload = {
      amount: parseFloat(amount),
      category,
      description: description.trim(),
      date,
      expense_type: expenseType,
      payment_method: paymentMethod,
      notes: notes.trim(),
      is_recurring: isRecurring,
    };

    try {
      if (initialData?.id) {
        await expenseService.updateExpense(initialData.id, payload);
      } else {
        await expenseService.createExpense(payload);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save expense. Please verify fields.');
    } finally {
      setLoading(false);
    }
  };

  const paymentMethodOptions = [
    { value: 'UPI', label: 'UPI' },
    { value: 'CASH', label: 'Cash' },
    { value: 'CREDIT_CARD', label: 'Credit Card' },
    { value: 'DEBIT_CARD', label: 'Debit Card' },
    { value: 'NET_BANKING', label: 'Net Banking' },
    { value: 'OTHER', label: 'Other' },
  ];

  const expenseTypeOptions = [
    { value: 'DAILY', label: 'Daily (Variable)' },
    { value: 'MONTHLY', label: 'Monthly' },
  ];

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Edit Expense' : 'Add New Expense'}
      maxWidth="max-w-lg"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-financial-red font-medium">
            {error}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Amount (₹)"
            type="number"
            step="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            autoFocus
          />

          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            options={categories}
          />
        </div>

        <Input
          label="Description"
          type="text"
          placeholder="e.g. Office Lunch, Groceries, Netflix"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Input
            label="Date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />

          <Select
            label="Type"
            value={expenseType}
            onChange={(e) => setExpenseType(e.target.value)}
            options={expenseTypeOptions}
          />

          <Select
            label="Payment Method"
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            options={paymentMethodOptions}
          />
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            id="recurring-checkbox"
            type="checkbox"
            checked={isRecurring}
            onChange={(e) => setIsRecurring(e.target.checked)}
            className="w-4 h-4 rounded text-accent-600 focus:ring-accent-500 border-border cursor-pointer"
          />
          <label htmlFor="recurring-checkbox" className="text-xs text-slate-700 font-medium cursor-pointer">
            This is a recurring monthly expense (e.g. Rent, Subscription, Tuition)
          </label>
        </div>

        <Input
          label="Notes (Optional)"
          type="text"
          placeholder="Optional notes or details"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-border/70">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={loading} variant="primary">
            {initialData ? 'Update Expense' : 'Add Expense'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

import React, { useState, useEffect } from 'react';
import { User, Mail, DollarSign, Target, Save, CheckCircle2, Shield } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { useAuth } from '../context/AuthContext';

export function Profile() {
  const { user, profile, updateProfile, refreshProfile } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [budget, setBudget] = useState('25000');
  const [income, setIncome] = useState('35000');
  const [currency, setCurrency] = useState('₹');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (user) {
      setName(user.first_name || user.username || '');
      setEmail(user.email || '');
    }
    if (profile) {
      setBudget(profile.default_monthly_budget || '25000');
      setIncome(profile.default_monthly_income || '35000');
      setCurrency(profile.currency_symbol || '₹');
    }
  }, [user, profile]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setLoading(true);

    try {
      await updateProfile({
        first_name: name.trim(),
        email: email.trim(),
        default_monthly_budget: parseFloat(budget),
        default_monthly_income: parseFloat(income),
        currency_symbol: currency,
      });
      setSuccessMsg('Profile and financial defaults updated successfully!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch (err) {
      setErrorMsg(err.message || 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-xl font-bold text-charcoal">Profile & Financial Preferences</h1>
        <p className="text-xs text-muted mt-0.5">
          Manage your personal details, default monthly targets, and display currency
        </p>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 font-medium animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-financial-green shrink-0" />
          {successMsg}
        </div>
      )}

      {errorMsg && (
        <div className="p-3.5 bg-rose-50 border border-rose-200 text-financial-red rounded-xl text-xs font-medium">
          {errorMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Personal Information Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-accent-600" />
              <CardTitle>Personal Information</CardTitle>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
            <Input
              label="Full Name"
              type="text"
              icon={User}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />

            <Input
              label="Email Address"
              type="email"
              icon={Mail}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </Card>

        {/* 2. Monthly Financial Defaults */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Target className="w-4 h-4 text-accent-600" />
              <CardTitle>Default Monthly Targets</CardTitle>
            </div>
          </CardHeader>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <Input
              label="Default Monthly Budget"
              type="number"
              step="500"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              helperText="Baseline spending target"
              required
            />

            <Input
              label="Default Monthly Income"
              type="number"
              step="500"
              value={income}
              onChange={(e) => setIncome(e.target.value)}
              helperText="Baseline monthly revenue"
              required
            />

            <Select
              label="Currency Symbol"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              options={[
                { value: '₹', label: '₹ (INR - Indian Rupee)' },
                { value: '$', label: '$ (USD - US Dollar)' },
                { value: '€', label: '€ (EUR - Euro)' },
                { value: '£', label: '£ (GBP - British Pound)' },
                { value: '¥', label: '¥ (JPY - Japanese Yen)' },
                { value: 'AED', label: 'AED (UAE Dirham)' },
              ]}
            />
          </div>
        </Card>

        <div className="flex justify-end">
          <Button type="submit" loading={loading} icon={Save} variant="primary" size="md">
            Save Preferences
          </Button>
        </div>
      </form>
    </div>
  );
}

import React from 'react';
import { Menu, Plus, Wallet } from 'lucide-react';
import { Button } from '../ui/Button';
import { useAuth } from '../../context/AuthContext';

export function Navbar({ onOpenMobile, onOpenAddExpense, title = 'Dashboard' }) {
  const { user } = useAuth();

  return (
    <header className="h-16 bg-white border-b border-border px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="lg:hidden p-2 rounded-lg text-slate-500 hover:bg-slate-100 hover:text-charcoal transition-colors"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="hidden sm:block">
          <h2 className="text-base font-bold text-charcoal">{title}</h2>
          <p className="text-xs text-muted">Welcome back, {user?.first_name || user?.username || 'Alex'}</p>
        </div>

        <div className="sm:hidden flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-accent-600 flex items-center justify-center text-white">
            <Wallet className="w-4 h-4" />
          </div>
          <span className="font-bold text-sm text-charcoal">Expenditure</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={onOpenAddExpense}
          icon={Plus}
          size="sm"
          variant="primary"
          className="shadow-sm"
        >
          Add Expense
        </Button>
      </div>
    </header>
  );
}

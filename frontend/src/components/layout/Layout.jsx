import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { ExpenseModal } from '../expenses/ExpenseModal';

export function Layout() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const location = useLocation();

  const getPageTitle = (pathname) => {
    if (pathname.startsWith('/expenses/daily')) return 'Daily Expenses';
    if (pathname.startsWith('/expenses/weekly')) return 'Weekly Breakdown';
    if (pathname.startsWith('/expenses/monthly')) return 'Monthly Budget & Expenses';
    if (pathname.startsWith('/expenses')) return 'Expense History';
    if (pathname.startsWith('/mitigation')) return 'Expense Mitigation & Insights';
    if (pathname.startsWith('/savings/investments')) return 'Investment Guidance & Calculator';
    if (pathname.startsWith('/savings')) return 'Savings Tracker & Goals';
    if (pathname.startsWith('/profile')) return 'Profile & Budget Preferences';
    return 'Dashboard';
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {/* Desktop Sidebar */}
      <div className="hidden lg:block shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            <Sidebar onCloseMobile={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar
          title={getPageTitle(location.pathname)}
          onOpenMobile={() => setMobileOpen(true)}
          onOpenAddExpense={() => setIsExpenseModalOpen(true)}
        />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <Outlet context={{ openAddExpense: () => setIsExpenseModalOpen(true) }} />
          </div>
        </main>
      </div>

      {/* Global Add Expense Modal */}
      <ExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        onSuccess={() => {
          // Trigger custom event so active pages refresh seamlessly
          window.dispatchEvent(new CustomEvent('expense-added'));
        }}
      />
    </div>
  );
}

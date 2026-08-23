import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import { Layout } from './components/layout/Layout';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { Expenses } from './pages/Expenses';
import { DailyExpenses } from './pages/DailyExpenses';
import { WeeklyExpenses } from './pages/WeeklyExpenses';
import { MonthlyExpenses } from './pages/MonthlyExpenses';
import { Mitigation } from './pages/Mitigation';
import { Savings } from './pages/Savings';
import { InvestmentPage } from './pages/InvestmentPage';
import { Profile } from './pages/Profile';

export function App() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/expenses" element={<Expenses />} />
          <Route path="/expenses/daily" element={<DailyExpenses />} />
          <Route path="/expenses/weekly" element={<WeeklyExpenses />} />
          <Route path="/expenses/monthly" element={<MonthlyExpenses />} />
          <Route path="/mitigation" element={<Mitigation />} />
          <Route path="/savings" element={<Savings />} />
          <Route path="/savings/investments" element={<InvestmentPage />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

export default App;

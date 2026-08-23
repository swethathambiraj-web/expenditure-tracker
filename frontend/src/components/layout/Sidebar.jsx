import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Receipt,
  Calendar,
  CalendarDays,
  CalendarRange,
  History,
  TrendingDown,
  PiggyBank,
  LineChart,
  User,
  LogOut,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export function Sidebar({ onCloseMobile }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    {
      label: 'Expenses',
      icon: Receipt,
      subItems: [
        { label: 'Daily', path: '/expenses/daily', icon: Calendar },
        { label: 'Weekly', path: '/expenses/weekly', icon: CalendarDays },
        { label: 'Monthly', path: '/expenses/monthly', icon: CalendarRange },
        { label: 'History', path: '/expenses', icon: History, end: true },
      ],
    },
    { label: 'Mitigation', path: '/mitigation', icon: TrendingDown },
    { label: 'Savings & Goals', path: '/savings', icon: PiggyBank },
    { label: 'Investments', path: '/savings/investments', icon: LineChart },
    { label: 'Profile Settings', path: '/profile', icon: User },
  ];

  return (
    <aside className="w-64 bg-white border-r border-border h-full flex flex-col justify-between select-none">
      {/* Brand Header */}
      <div>
        <div className="h-16 flex items-center px-6 border-b border-border/70 gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent-600 flex items-center justify-center text-white shadow-sm">
            <Wallet className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-charcoal tracking-tight">Expenditure</h1>
            <p className="text-[11px] text-muted font-medium">Smart Finance Tracker</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            if (item.subItems) {
              return (
                <div key={item.label} className="pt-2">
                  <div className="px-3 py-1 text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <item.icon className="w-3.5 h-3.5" />
                    {item.label}
                  </div>
                  <div className="mt-1 space-y-1 pl-2 border-l border-slate-100 ml-3">
                    {item.subItems.map((sub) => (
                      <NavLink
                        key={sub.path}
                        to={sub.path}
                        end={sub.end}
                        onClick={onCloseMobile}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            isActive
                              ? 'bg-accent-50 text-accent-600 font-semibold'
                              : 'text-slate-600 hover:bg-slate-50 hover:text-charcoal'
                          }`
                        }
                      >
                        <sub.icon className="w-3.5 h-3.5 shrink-0" />
                        {sub.label}
                      </NavLink>
                    ))}
                  </div>
                </div>
              );
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onCloseMobile}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-accent-50 text-accent-600 font-semibold shadow-subtle'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-charcoal'
                  }`
                }
              >
                <item.icon className="w-4 h-4 shrink-0" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* User Footer & Logout */}
      <div className="p-4 border-t border-border/70 bg-slate-50/50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="w-8 h-8 rounded-full bg-accent-100 text-accent-700 flex items-center justify-center font-bold text-xs uppercase shrink-0">
              {user?.first_name ? user.first_name[0] : user?.username?.[0] || 'U'}
            </div>
            <div className="truncate">
              <p className="text-xs font-semibold text-charcoal truncate">
                {user?.first_name || user?.username || 'User'}
              </p>
              <p className="text-[11px] text-muted truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Sign out"
            className="p-1.5 rounded-lg text-slate-400 hover:text-financial-red hover:bg-rose-50 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}

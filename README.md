# Expenditure Tracker — Full-Stack Application

A sleek, minimalistic, and modern personal expenditure tracker built according to the specification in [GEMINI.md](file:///c:/Users/thamb/OneDrive/Documents/anti%20gravity/GEMINI.md).

---

## 🌟 Application Features

1. **Authentication & Profile**:
   - Secure registration, login, token-based session persistence, and custom monthly income/budget preferences.
2. **Dashboard**:
   - Today's, Weekly, and Monthly spending KPI summaries.
   - Monthly budget utilization progress bar with positive/warning indicators.
   - Weekly spending bar chart (Monday to Sunday) and monthly category distribution doughnut chart.
   - Recent transaction feed with itemized details.
3. **Expense Tracking & Aggregations**:
   - **Daily Tracker** (`/expenses/daily`): Single-day outlays, interactive date picker, and daily category breakdown.
   - **Weekly Breakdown** (`/expenses/weekly`): 7-day spending overview, week-over-week difference and percentage changes (`↓ 10.5%`).
   - **Monthly Budget** (`/expenses/monthly`): Month selector, budget utilization %, and dedicated **Monthly Recurring Expenses** tracking (Rent, Subscriptions, Utilities, Gym).
   - **Expense History** (`/expenses`): Full history with live search, category/type/date filtering, sorting, edit, and deletion.
4. **Expense Mitigation & Reduction Engine** (`/mitigation`):
   - Rule-based analysis engine classifying Essential vs. Discretionary expenses.
   - Tailored, actionable category cards (Food, Subscriptions, Shopping, Entertainment, Travel) with potential monthly savings and educational guidance.
5. **Savings & Goals** (`/savings`):
   - Real-time savings calculation: $\text{Savings} = \text{Income} - \text{Expenses}$ and $\text{Savings Rate} = \frac{\text{Savings}}{\text{Income}} \times 100$.
   - Interactive Savings Goals cards with progress bars and quick contribution updater.
   - Actionable savings boost recommendations.
6. **Investment Guidance & Calculator** (`/savings/investments`):
   - Asset classes overview (Index Funds, SIPs, FDs, PPF).
   - Compound interest growth calculator with year-by-year projections chart.
   - Rule of 72 doubling period calculation ($\approx \frac{72}{\text{Annual Return}}$).

---

## 🚀 How to Run the Application

### 1. Start Django Backend Server
```powershell
cd "c:\Users\thamb\OneDrive\Documents\anti gravity\backend"
python manage.py runserver 8000
```
Backend API will run at `http://127.0.0.1:8000/api/`.

### 2. Start React Frontend Server
```powershell
cd "c:\Users\thamb\OneDrive\Documents\anti gravity\frontend"
npm run dev
```
Frontend Web UI will run at `http://127.0.0.1:5173/`.

---

## 👤 Pre-Seeded Demo Credentials

You can click **"Click here to fill Demo Account Credentials"** on the Login page or enter:
- **Email / Username**: `demo@example.com` or `demouser`
- **Password**: `password123`

To re-seed fresh demo data at any time:
```powershell
cd backend
python manage.py seed_demo_data
```

---

## 🧪 Running Automated Tests

```powershell
cd backend
python manage.py test
```
All 12 unit tests pass across `users`, `expenses`, `mitigation`, and `savings` apps.

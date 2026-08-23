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


## 🏗️ Architecture & Technologies

The application uses a **Headless Full-Stack Architecture** where the backend and frontend are completely decoupled and communicate exclusively via JSON over REST APIs.

### Backend (Django + DRF)
* **Framework:** Python / Django 5.1 / Django REST Framework (DRF)
* **Database:** SQLite (for development)
* **Design Pattern:** Function-Based Views (FBVs) exclusively, avoiding Class-Based Views to keep logic explicit and straightforward.
* **Authentication:** Token-based authentication (`rest_framework.authtoken`).
* **Apps Structure:** Divided into modular domains (`users`, `expenses`, `mitigation`, `savings`).

### Frontend (React + Vite)
* **Framework:** React 18, bundled with Vite.
* **Styling:** Tailwind CSS + custom UI components (inspired by shadcn/ui).
* **State Management:** React Context (`AuthContext`) and local component state.
* **Routing:** `react-router-dom` for client-side routing.
* **Data Visualization:** `recharts` for responsive charts.
* **Network:** `axios` with global interceptors to attach Auth tokens automatically.

---

## 📂 Project Structure

```text
anti gravity/
├── backend/                         # Django REST API
│   ├── manage.py
│   ├── config/                      # Core Settings, Root URLs, WSGI, ASGI
│   ├── core/                        # Global Utils, Enums (Categories), Custom Management Commands
│   ├── users/                       # User Auth, Profiles, Registration API
│   ├── expenses/                    # Expense Models, CRUD APIs, Dashboard Aggregations
│   ├── mitigation/                  # Rule-based Expenditure Analysis & Saving Suggestions
│   └── savings/                     # Savings Goals, Income targets, Investment Calculators
│
├── frontend/                        # React Single Page Application (SPA)
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   ├── index.html                   # Entry HTML file
│   └── src/
│       ├── main.jsx                 # React Entrypoint
│       ├── App.jsx                  # React Router Definitions
│       ├── components/
│       │   ├── layout/              # Navbars, Sidebars, App Shell
│       │   ├── ui/                  # Reusable components (Buttons, Cards, Modals)
│       ├── context/                 # AuthContext
│       ├── pages/                   # All 10 Application Pages (Dashboard, Savings, etc.)
│       ├── services/                # Axios API services (authService, expenseService)
│       └── utils/                   # Formatters for Currency & Dates
│
└── README.md
```

---

## 🌟 Core Features

1. **Dashboard (`/dashboard`)**: KPI summaries, budget utilization progress, category doughnut charts, and weekly spending bar charts.
2. **Expense Tracking (`/expenses`)**: Full history with search, category filtering, and daily/weekly/monthly aggregation views.
3. **Mitigation Engine (`/mitigation`)**: Analyzes Essential vs. Discretionary spending ratios to provide automated, actionable cost-cutting recommendations.
4. **Savings & Goals (`/savings`)**: Real-time savings rate gauge (`Savings / Income`), interactive goal tracking, and potential savings boosts.
5. **Investment Simulator (`/savings/investments`)**: Educational views on asset classes, combined with a compound interest growth chart and Rule of 72 doubling estimations.

---

## 🚀 Getting Started

### 1. Start the Backend API
The backend runs on port 8000 and serves the REST APIs.
```powershell
cd backend
python manage.py runserver 8000
```
*API Base URL:* `http://127.0.0.1:8000/api/`

### 2. Start the Frontend UI
The frontend runs on port 5173 using Vite.
```powershell
cd frontend
npm install
npm run dev
```
*Web App URL:* `http://localhost:5173/`

---

## 🧪 Testing & Seeding Data

### Seed Demo Data
To instantly populate the database with a test user (`demo@example.com` / `password123`) and realistic financial data:
```powershell
cd backend
python manage.py seed_demo_data
```

### Run Unit Tests
The backend contains a test suite covering views and models.
```powershell
cd backend
python manage.py test
```


---

## 🧪 Running Automated Tests

```powershell
cd backend
python manage.py test
```
All 12 unit tests pass across `users`, `expenses`, `mitigation`, and `savings` apps.

# HabitLens: Intelligent Habit Failure Analysis and Recommendation System

> **CSE Pre-Final Year Project**  
> *"Don't just track your habits. Understand why they fail."*

---

## 1. Project Introduction

**HabitLens** is an intelligent, full-stack habit management and behavioral analysis platform designed to help users diagnose why their routines repeatedly breakdown. Traditional habit trackers treat adherence as a simple binary outcome (completed or missed), ignoring situational hurdles and cognitive friction. 

HabitLens captures environmental and cognitive telemetry (such as sleep duration, energy level, workload pressure, attempt timing, screen time, and primary failure reasons) whenever a habit is disrupted. Using transparent statistical engines and cross-validated machine learning classification (scikit-learn), HabitLens pinpoints recurrent friction patterns and generates evidence-based, actionable recommendations.

---

## 2. Problem Statement

1. **Information Blindness:** Conventional habit trackers record *that* a user broke a streak, but fail to capture *why*.
2. **False Generalization:** Users assume general lack of willpower, while disruptions are often caused by contextual friction (e.g., attempting high-cognitive tasks late at night or during sleep deprivation).
3. **Black-Box Confusion:** Many modern apps present fabricated "AI scores" without transparent explanations. HabitLens separates transparent heuristics, empirical statistical baselines, and cross-validated machine learning predictions.

---

## 3. Core Architecture & Workflow

```
Habit Creation ──> Daily Tracking ──> Failure Logging (Telemetry)
                                               │
                                               ▼
Personalized Actions <── Risk Simulator <── Statistical Analysis & ML Engine
```

### The Closed-Loop Diagnostic Flow
1. **Habit Specification:** Configure habits with target duration, category, frequency, and preferred time slots.
2. **Daily Tracking:** Record daily execution: `Completed`, `Partially Completed`, `Failed`, or `Skipped`.
3. **10-Point Failure Diagnostic:** When marked failed, prompt user with standard failure taxonomy (Distraction, Lack of Time, Fatigue, Motivation, Planning, etc.) and optional telemetry (Sleep, Mood, Workload, Energy, Screen Time).
4. **Pattern Detection Engine:** Computes empirical completion rates across time-of-day slots, weekdays vs weekends, session duration friction, and sleep debt correlations.
5. **Heuristic & ML Failure Risk Engine:** Computes upcoming breakdown risk using empirical baselines and holdout-validated Logistic Regression classification.
6. **Action Countermeasures:** Generates deterministic behavioral adaptations (e.g., 2-Minute scale-downs, distraction shielding, timing shifts).

---

## 4. Technology Stack

### Frontend
- **Framework:** React 18 with Vite
- **Styling:** Tailwind CSS (Modern Notion/Linear aesthetic, light theme default)
- **Routing:** React Router DOM (v6)
- **Data Visualization:** Chart.js & react-chartjs-2
- **Icons:** Lucide React
- **HTTP Client:** Axios (interceptor-based JWT handling)

### Backend
- **Language & Framework:** Python 3.11+ / 3.13, Flask 3.1
- **API Architecture:** RESTful modular Blueprints
- **Database ORM:** SQLAlchemy with SQLite (designed for PostgreSQL/MySQL migration)
- **Security:** Werkzeug password hashing (PBKDF2/SHA256), PyJWT stateless authentication, CORS

### Data Science & Machine Learning
- **Libraries:** Pandas, NumPy, Scikit-Learn, SciPy
- **Algorithms:** Regularized Logistic Regression (`L2`), Standard Scaling, Stratified Holdout Cross-Validation
- **Evaluation:** Precision, Recall, F1-Score, Confusion Matrix, and Logistic Feature Importance Coefficients

---

## 5. Project Folder Structure

```
habitlens/
├── backend/
│   ├── app/
│   │   ├── __init__.py           # Application Factory & Blueprint Registration
│   │   ├── config.py             # Environment Configuration & JWT Settings
│   │   ├── extensions.py         # SQLAlchemy & Flask-CORS Instances
│   │   ├── models/               # Relational Database Models
│   │   │   ├── user.py           # User Model with Password Hashing
│   │   │   ├── habit.py          # Habit Model & Target Days
│   │   │   ├── habit_log.py      # Daily Log with Duplicate Prevention
│   │   │   ├── failure_log.py    # 10-Point Failure Taxonomy & Context
│   │   │   ├── recommendation.py # Feedback & Strategy Model
│   │   │   └── user_settings.py  # User Preferences & Profile
│   │   ├── routes/               # Documented REST Blueprints
│   │   │   ├── auth_routes.py    # Register, Login, Me, Logout
│   │   │   ├── habit_routes.py   # Habit CRUD, Search & Filters
│   │   │   ├── tracking_routes.py# Daily Outcome Logging
│   │   │   ├── failure_routes.py # Failure Diagnostics
│   │   │   ├── dashboard_routes.py# Real Aggregated Metrics
│   │   │   ├── analytics_routes.py# Chart.js Metric Endpoints
│   │   │   ├── insights_routes.py# Plain Language Pattern Feed
│   │   │   ├── recommendation_routes.py # Action Recommendations
│   │   │   ├── risk_routes.py    # Risk Assessment & ML Model Status
│   │   │   ├── settings_routes.py# Preferences & Security
│   │   │   └── demo_routes.py    # 28-Day Realistic Demo Seeder
│   │   ├── analysis/
│   │   │   ├── pattern_detector.py # Statistical Correlation Engine
│   │   │   └── risk_scorer.py    # Heuristic & Statistical Risk
│   │   ├── ml/
│   │   │   └── failure_predictor.py# Scikit-Learn Classifier & Validation
│   │   ├── services/
│   │   │   ├── recommendation_service.py # Deterministic Action Engine
│   │   │   └── demo_service.py   # Realistic Presentation Seeder
│   │   └── utils/
│   │       ├── auth.py           # JWT Decorator & Session Decoder
│   │       ├── responses.py      # Standardized JSON Wrappers
│   │       └── validators.py     # Email, Password, & Range Validation
│   ├── tests/                    # Pytest Automated Test Suite
│   │   ├── conftest.py           # Test Fixtures & In-Memory SQLite DB
│   │   ├── test_auth.py          # Auth & Security Tests
│   │   ├── test_habits_and_tracking.py # CRUD & Duplicate Prevention
│   │   └── test_analysis_and_ml.py # Pattern & Scikit-Learn Tests
│   ├── requirements.txt          # Python Dependencies
│   ├── run.py                    # Backend Server Entrypoint
│   └── .env.example              # Environment Template
├── frontend/
│   ├── src/
│   │   ├── components/           # Reusable UI Components
│   │   │   ├── AppLayout.jsx     # Navigation Shell
│   │   │   ├── Sidebar.jsx       # Responsive Drawer
│   │   │   ├── Navbar.jsx        # Topbar & Quick Actions
│   │   │   ├── StatCard.jsx      # Metrics Display Card
│   │   │   ├── HabitCard.jsx     # Habit Status & Actions
│   │   │   ├── HabitFormModal.jsx# Create & Edit Habit Modal
│   │   │   ├── HabitLogModal.jsx # Quick Outcome Selector
│   │   │   ├── FailureLogModal.jsx # Dedicated Failure Diagnostic Modal
│   │   │   ├── RiskAssessmentModal.jsx # Interactive Session Simulator
│   │   │   ├── InsightCard.jsx   # Pattern Card with Confidence
│   │   │   ├── RecommendationCard.jsx # Strategy Card with Actions
│   │   │   ├── EmptyState.jsx    # User Onboarding State
│   │   │   ├── LoadingSpinner.jsx# Animated Loader
│   │   │   └── ConfirmModal.jsx  # Safety Dialog
│   │   ├── context/
│   │   │   └── AuthContext.jsx   # JWT Session Provider
│   │   ├── pages/
│   │   │   ├── LandingPage.jsx   # Marketing & Feature Tour
│   │   │   ├── LoginPage.jsx     # Auth with Demo Autofill
│   │   │   ├── RegisterPage.jsx  # User Signup
│   │   │   ├── DashboardPage.jsx # Central Operational Dashboard
│   │   │   ├── HabitsPage.jsx    # Habit Management & Filter
│   │   │   ├── HabitDetailPage.jsx # Individual Telemetry History
│   │   │   ├── TrackingPage.jsx  # Date-based Habit Tracker
│   │   │   ├── AnalyticsPage.jsx # Chart.js Trends & Heatmaps
│   │   │   ├── InsightsPage.jsx  # Plain Language Behavioral Engine
│   │   │   ├── RecommendationsPage.jsx # Actionable Countermeasures
│   │   │   ├── RiskPredictionPage.jsx # ML Model Performance Dashboard
│   │   │   └── SettingsPage.jsx  # Preferences & Demo Manager
│   │   ├── services/
│   │   │   └── api.js            # Centralized Axios Client
│   │   ├── App.jsx               # Protected Route Tree
│   │   ├── main.jsx              # Application Bootstrap
│   │   └── index.css             # Tailwind Directives
│   ├── package.json              # Node Dependencies
│   ├── vite.config.js            # Vite Bundler Settings
│   └── tailwind.config.js        # Design System & Colors
├── run_backend.bat               # Windows Quick Backend Launcher
├── run_frontend.bat              # Windows Quick Frontend Launcher
├── .gitignore                    # Version Control Exclusions
└── README.md                     # Comprehensive Project Guide
```

---

## 6. Prerequisites

- **Python:** 3.11 or higher
- **Node.js:** v18 or higher (v20 LTS recommended)
- **npm:** v9 or higher

---

## 7. Setup & Installation Instructions

### Backend Setup
1. Open a terminal in `habitlens/backend`:
   ```bash
   cd habitlens/backend
   ```
2. Create and activate a Python virtual environment:
   ```bash
   python -m venv venv
   # Windows:
   venv\Scripts\activate
   # macOS/Linux:
   source venv/bin/activate
   ```
3. Install required dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
5. Initialize the SQLite database and start the API server:
   ```bash
   python run.py
   ```
   *The Flask REST API will start on `http://127.0.0.1:5000`.*

### Frontend Setup
1. Open a separate terminal in `habitlens/frontend`:
   ```bash
   cd habitlens/frontend
   ```
2. Install frontend dependencies:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *The React application will be available at `http://localhost:5173`.*

---

## 8. One-Click Demonstration & Evaluator Credentials

To make college CSE evaluations effortless without requiring 4 weeks of manual tracking:

1. Navigate to `http://localhost:5173/login`.
2. Click **"Use Demo / Presentation Credentials"** (or use `demo@habitlens.edu` / `DemoUser2026!`).
3. You will immediately access a pre-seeded account containing **4 realistic student habits** and **28 days of authentic telemetry**:
   - `DSA & LeetCode Practice [Demo]` (Evening habit, showing high distraction and fatigue)
   - `Morning Gym & Cardio [Demo]` (Morning habit, showing high consistency)
   - `Deep Work Reading [Demo]` (Night habit, showing screen-time friction)
   - `Mindfulness & Meditation [Demo]` (Consistent morning routine)
4. Go to **ML Risk Engine** (`/ml-risk`) to inspect live holdout metrics, the Confusion Matrix, and feature weights!
5. To reset or clear demo records at any time, visit **Settings** (`/settings`) and click **"Purge All Demo Records"**.

---

## 9. API Endpoint Reference

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `GET` | `/api/health` | Service health status | No |
| `POST` | `/api/auth/register` | Register new user | No |
| `POST` | `/api/auth/login` | Login and acquire JWT | No |
| `GET` | `/api/auth/me` | Fetch authenticated profile | Yes |
| `POST` | `/api/auth/change-password` | Update account password | Yes |
| `GET` | `/api/habits` | Get all habits (search & category filters) | Yes |
| `POST` | `/api/habits` | Create new habit | Yes |
| `GET` | `/api/habits/:id` | Habit detail and metrics | Yes |
| `PUT` | `/api/habits/:id` | Update habit configuration | Yes |
| `PATCH`| `/api/habits/:id/toggle` | Pause or reactivate habit | Yes |
| `DELETE`| `/api/habits/:id` | Delete habit and cascade logs | Yes |
| `GET` | `/api/today` | Today's scheduled habits | Yes |
| `GET` | `/api/habits/:id/logs` | Fetch habit log history | Yes |
| `POST` | `/api/habits/:id/logs` | Record daily outcome (idempotent) | Yes |
| `PUT` | `/api/logs/:id` | Correct daily entry | Yes |
| `DELETE`| `/api/logs/:id` | Remove daily entry | Yes |
| `GET` | `/api/failures` | List failure diagnostic records | Yes |
| `POST` | `/api/failures` | Record rich failure context | Yes |
| `GET` | `/api/dashboard` | Aggregated dashboard summary | Yes |
| `GET` | `/api/analytics/overview` | Timeframe metrics | Yes |
| `GET` | `/api/analytics/trends` | Daily success trendline | Yes |
| `GET` | `/api/analytics/failure-reasons` | Failure taxonomy frequency | Yes |
| `GET` | `/api/analytics/time-patterns` | Weekday & time slot heatmaps | Yes |
| `GET` | `/api/analytics/correlations` | Sleep/mood/energy telemetry | Yes |
| `GET` | `/api/insights` | Plain-language detected patterns | Yes |
| `GET` | `/api/recommendations` | Behavioral countermeasures | Yes |
| `PUT` | `/api/recommendations/:id` | Update recommendation status | Yes |
| `POST` | `/api/risk/assess/:habit_id` | Live risk simulator | Yes |
| `GET` | `/api/risk/ml-model` | ML model status, metrics, confusion matrix | Yes |
| `GET` | `/api/settings` | Get user settings | Yes |
| `PUT` | `/api/settings` | Update user settings | Yes |
| `DELETE`| `/api/settings/account` | Permanent account deletion | Yes |
| `POST` | `/api/demo/seed` | Seed 28 days of student demo telemetry | Yes |
| `POST` | `/api/demo/clear` | Purge all demo records | Yes |

---

## 10. Automated Testing

HabitLens includes a full suite of automated unit and integration tests using `pytest` covering authentication, password hashing, CRUD isolation, duplicate daily entry handling, failure diagnostics, pattern detection, and Scikit-Learn training.

To run the automated tests:
```bash
cd habitlens/backend
# Activate virtual environment
venv\Scripts\activate
# Run pytest
pytest -v
```

**Results:**
```text
tests/test_analysis_and_ml.py::test_demo_seeding_and_pattern_detection PASSED
tests/test_analysis_and_ml.py::test_risk_scoring_empty_data PASSED
tests/test_auth.py::test_register_success PASSED
tests/test_auth.py::test_register_invalid_email PASSED
tests/test_auth.py::test_register_short_password PASSED
tests/test_auth.py::test_login_success PASSED
tests/test_auth.py::test_login_wrong_password PASSED
tests/test_auth.py::test_protected_endpoint_without_token PASSED
tests/test_auth.py::test_protected_endpoint_with_token PASSED
tests/test_habits_and_tracking.py::test_habit_crud_and_isolation PASSED
tests/test_habits_and_tracking.py::test_daily_tracking_and_duplicate_prevention PASSED
tests/test_habits_and_tracking.py::test_failure_logging_with_context PASSED
============================== 12 passed in 5.67s ==============================
```

---

## 11. Machine Learning Capabilities & Limitations

### Capabilities
- **Trained on Genuine Data:** The model does not use static dummy numbers; it fits directly on the user's recorded attempts.
- **Leakage Prevention:** Target duration and planned time slots are separated from outcome labels.
- **Holdout Validation:** Evaluated on a 25% holdout test set to report authentic precision, recall, and F1 metrics.
- **Feature Importance:** Logistic regression weights are extracted to reveal which contextual variables create the highest friction.

### Academic CSE Limitations
- **Cold-Start Constraint:** Machine learning models require at least 20 labeled samples with positive and negative classes. Until this threshold is reached, HabitLens transparently falls back to heuristic scoring.
- **Correlation vs. Causation:** Statistical correlation between low sleep (<6.5h) and missed habits does not establish biological causality. HabitLens presents these as operational friction observations.

---

## 12. Future Scope

1. **Wearable Telemetry Sync:** Integrating Apple HealthKit / Google Health Connect to automatically pull sleep and heart rate variability data.
2. **Multi-Class Classification:** Upgrading the binary failure predictor to predict the *specific failure reason* (e.g., predicting whether distraction or fatigue is more likely).
3. **Calendar Integration:** Bi-directional sync with Google Calendar to automatically shift scheduled habit times when sudden meetings or heavy workloads are detected.
4. **Offline PWA Support:** Converting the frontend to a Progressive Web App (PWA) with background sync for offline daily tracking.

---

## 13. License & Authors

Created as an Academic CSE Full-Stack Web Application & Machine Learning Project.  
Built with clean software engineering practices, responsive UI/UX, and strict data isolation.

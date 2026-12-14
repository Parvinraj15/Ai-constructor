# SB Builders AI — AI-Based Construction Cost Estimation and Project Management System with Delay Risk Prediction

A full-stack construction intelligence SaaS platform designed to predict construction project costs, classify schedule delay risks, monitor material prices and field progress, and surface SHAP explainable AI insights alongside rule-based recommendations.

## Current Build Status

- **Project Structure:** Initialized (`frontend/`, `backend/`, `database/`, `docs/`)
- **Stage 1 (Public Landing Page):** Implemented & verified with:
  - **SB Builders Branding & Theme:** Custom geometric **SB** monogram logo, Builders Charcoal (`#1E1B18`), Warm Limestone (`#F5F2EC`), and Builders Amber-Gold (`#E59A1A`) palette paired with `Barlow`, `Work Sans`, and `IBM Plex Mono` typography.
  - **Sticky Adaptive Navbar & Scrollspy:** Transparent-to-solid transition, `Features` dropdown, `Portfolio` anchor, mobile drawer, `Login`, and `Get Started`.
  - **Cinematic Hero & About Sections:** Full-screen construction site video with accessible Pause/Play toggle, animated scope counters, and project overview with construction photography.
  - **6 Lazy-Loaded Feature Video Cards:** Unique construction videos, poster fallbacks, and native `<dialog>` specification modals.
  - **Builders Portfolio & Enquiry Playbook:** Reference construction portfolio cards with "Use as Enquiry Template" prefill + 4-step "How to Create an Enquiry" guide.
  - **Unified Contact & WhatsApp Desk:** Merged Email (SMTP) + WhatsApp enquiry dispatch with format presets and inline `"Type correctly"` validation.
  - **Guided Create Account & Login Preview:** Inline format placeholders and `"Type correctly"` validation hints for every registration/login field.
- **Stage 2 (Authentication & Protected Dashboard Layouts):** Implemented & verified with:
  - **Authentication Flows (`/login`, `/register`, `/forgot-password`):** JWT client architecture (`AuthContext`, `authService`, `apiClient`), password visibility toggles, inline `"Type correctly"` format validation, forgot-password workflow, never storing plain-text passwords, and a Stage 2 Layout Preview option until Stage 3 Flask + MySQL is running.
  - **Protected Dashboard Shell (`/dashboard/*`):** Guarded by `ProtectedRoute`, responsive Builders-themed sidebar (`Dashboard`, `My Projects`, `Create Project`, `Cost Estimation`, `Delay Prediction`, `Material Prices`, `Progress Tracking`, `Reports`, `Profile`, `Logout`), 6 unfabricated KPI cards, Recharts analytics placeholders (`Cost Comparison`, `Project Progress`, `Delay Risk`), Recent Projects table, High-Risk Alerts, Recent Notifications, and validated 12-field Create Project form.
- **Stage 3 (Flask Backend & MySQL Connectivity):** Active and verified against local MySQL `construction_ai_db` (14 tables + 6 seeded materials).
- **Stage 4 (Project Management, Materials & Progress Tracking):** Active and verified:
  - **Projects CRUD (`/api/projects`):** Full Create, Read, Update, Delete with cross-user isolation, budget variance notifications, search, and status filtering.
  - **Progress, Tasks & Expenses (`/api/progress`, `/api/projects/{id}/tasks`, `/api/projects/{id}/expenses`):** Interactive task creation/status cards, Recharts progress S-curve & task pie charts, and automatic rule-based budget/schedule warnings.
  - **Materials & Historical vs. Forecast Prices (`/api/materials`, `/api/material-prices`):** Live supplier price tracking for Cement, Steel, Sand, Bricks, Gravel, and Paint, separating verified observed prices from linear trend forecasts.
- **Stage 5 (Cost Estimation ML Pipeline):** Trained & evaluated `LinearRegression`, `RandomForestRegressor`, and `XGBoostRegressor` on `backend/datasets/construction_cost_dataset.csv` (`1,600` rows, 80/20 split), persisting pipelines + measured `MAE`, `RMSE`, `MAPE`, `R²` in `backend/trained_models/`.
- **Stage 6 (Delay Risk Classification & Duration Regression):** Trained & evaluated `LogisticRegression`, `RandomForestClassifier`, and `XGBoostClassifier` plus a separate `XGBRegressor` delay-duration model on `backend/datasets/construction_delay_dataset.csv`, persisting measured `Accuracy`, `Precision`, `Recall`, `F1_Score`, and `ROC_AUC`.
- **Stage 7 (SHAP Explainability & Rule-Based Advisory Engine):** Integrated `shap.TreeExplainer` feature attributions alongside deterministic rule-based cost and schedule recommendations (`backend/app/ml/predictor.py`, `backend/app/services/recommendations.py`).
- **Stage 8 (Full React + Flask Integration):** Connected `CostEstimationPage`, `DelayPredictionPage`, and `ResearchSection` evaluation tables to `/api/cost/predict`, `/api/delay/predict`, and `/api/ml/metrics`.
- **Stage 9 (Email Integration & ReportLab PDF Reports):** Added `POST /api/contact` (Flask-Mail SMTP + honeypot spam protection) and `GET /api/reports/<project_id>` (ReportLab PDF download in `ReportsPage.jsx`).
- **Stage 10 (Testing & Documentation):** Verified full backend `pytest` suite (`10` tests covering auth, CRUD, materials, ML/SHAP, contact, and PDF generation), production `vite build`, and live MySQL integration.

## Project Structure

```text
├── frontend/
│   ├── public/media/
│   │   ├── videos/          # 7 royalty-free construction MP4 videos (Hero + 6 Features)
│   │   ├── posters/         # 7 JPG poster fallbacks
│   │   └── images/          # Construction site & engineering photography
│   ├── src/
│   │   ├── components/
│   │   │   ├── common/      # Navbar, AnimatedCounter
│   │   │   └── landing/     # Hero, About, Features, HowItWorks, Research, Contact, Footer
│   │   ├── data/            # Structured landing & research copy
│   │   ├── hooks/           # Scrollspy & lazy-video IntersectionObserver hooks
│   │   ├── layouts/         # Dashboard layouts (Stage 2)
│   │   ├── pages/           # LandingPage, AuthPreviewPage
│   │   ├── services/        # API service clients (Stage 8)
│   │   ├── styles/          # Tailwind CSS v4 theme & accessibility rules
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── backend/                 # Flask REST API, ML training & SHAP engine (Stages 3–9)
│   ├── app/
│   │   ├── routes/
│   │   ├── models/
│   │   ├── services/
│   │   ├── ml/
│   │   ├── utils/
│   │   └── config/
│   ├── datasets/
│   ├── trained_models/
│   └── tests/
├── database/                # MySQL schema.sql & seed.sql (Stage 3)
├── docs/                    # API documentation
├── .env.example
└── .gitignore
```

## Commands to Run (Stage 1 Frontend)

1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies (if not already installed):
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Preview production build:
   ```bash
   npm run preview
   ```

## Media Attribution

All construction video clips and poster stills in `frontend/public/media/` are sourced under the **Mixkit Stock Video Free License** (Mixkit IDs: `4010`, `1439`, `36919`, `23511`, `14729`, `25480`, `23406`, `46753`, `49192`, `1459`).

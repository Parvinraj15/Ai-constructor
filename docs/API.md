# SB Builders AI — REST API Documentation (Stage 3)

Base URL: `http://127.0.0.1:5000/api` (proxied automatically via Vite at `/api`)

## Health

### `GET /api/health`
Returns server status and MySQL database connectivity.

- **200 OK:** `{"status": "ok", "database_connected": true, "database_error": null}`
- **503 Service Unavailable:** `{"status": "degraded", "database_connected": false, "database_error": "..."}`

## Authentication

### `POST /api/register`
Creates a new user with Werkzeug password hashing (`scrypt` / `pbkdf2`) and returns a JWT access token.

- **Request Body:**
  ```json
  {
    "full_name": "Arjun Sharma",
    "email": "arjun@builders.com",
    "phone": "+91 98765 43210",
    "password": "Builder@2026"
  }
  ```
- **201 Created:** `{"message": "Account created successfully.", "access_token": "<jwt>", "user": {...}}`
- **400 Bad Request:** Field-level validation errors (`{"error": "...", "errors": {...}}`)
- **409 Conflict:** Email already registered

### `POST /api/login`
Verifies email and hashed password and returns a JWT access token.

- **Request Body:** `{"email": "...", "password": "..."}`
- **200 OK:** `{"message": "Signed in successfully.", "access_token": "<jwt>", "user": {...}}`
- **401 Unauthorized:** Invalid email or password

### `POST /api/logout` *(Protected)*
Requires `Authorization: Bearer <jwt>`. Revokes the token's `jti` in `token_blocklist`.

### `GET /api/me` *(Protected)*
Requires `Authorization: Bearer <jwt>`. Returns the authenticated user's profile.

### `POST /api/forgot-password`
Validates email and sends a reset link via Flask-Mail when SMTP credentials are configured in `.env`. Returns `503` if SMTP credentials are not configured.

## Projects *(Protected)*

- `POST /api/projects` — Create a validated construction project in MySQL
- `GET /api/projects?search=&status=` — List projects owned by the authenticated user with aggregated expenditure & progress
- `GET /api/projects/{id}` — Retrieve full project details, tasks, expenses, progress updates, recommendations, and risk factors
- `PUT /api/projects/{id}` — Update project dimensions, budget, timelines, or status
- `DELETE /api/projects/{id}` — Delete an owned project and cascade child records

## Progress, Tasks & Expenses *(Protected)*

- `POST /api/projects/{id}/tasks` — Create a task assigned to a team member with planned/actual percentages
- `PUT /api/projects/{id}/tasks/{task_id}` — Update task status or completion
- `DELETE /api/projects/{id}/tasks/{task_id}` — Remove a task
- `POST /api/projects/{id}/expenses` — Log project expenditure and trigger rule-based budget variance alerts when exceeding `planned_budget`
- `POST /api/progress` — Log dated planned vs. actual progress updates and trigger rule-based schedule slippage notices
- `GET /api/projects/{id}/progress` — Fetch project progress history, task status breakdown, expenses, and recommendations

## Materials & Material Prices *(Protected)*

- `GET /api/materials` — List materials with latest observed price, supplier, last updated date, and percentage price change
- `POST /api/materials` — Add a new construction material
- `GET /api/material-prices?material_id=` — List observed historical supplier prices separately from derived trend forecasts
- `POST /api/material-prices` — Record an authorized observed supplier unit price


## AI Cost & Delay Predictions + SHAP

- `GET /api/ml/metrics` — Returns measured regression (`MAE`, `RMSE`, `MAPE`, `R2`) and classification (`Accuracy`, `Precision`, `Recall`, `F1_Score`, `ROC_AUC`) evaluation metrics plus duration regressor MAE/RMSE.
- `POST /api/cost/predict` *(Protected)* — Predicts total construction cost across Linear Regression, Random Forest, and XGBoost, computes SHAP feature attributions, generates rule-based cost advisories, and persists to MySQL when `project_id` is supplied.
- `POST /api/delay/predict` *(Protected)* — Classifies delay risk (`Low` / `Medium` / `High`), computes delay probability across Logistic Regression, Random Forest, and XGBoost, predicts additional delay days via a separate XGBoost regressor, computes SHAP contributions, and generates rule-based corrective actions.

## Reports & Contact

- `GET /api/reports/{project_id}` *(Protected)* — Generates and downloads a ReportLab PDF report containing project summary, budget variance, predicted cost, delay risk, SHAP risk factors, and recommendations.
- `POST /api/contact` — Validates enquiries with honeypot anti-spam protection and sends SMTP email via Flask-Mail when credentials are configured in `.env` (returns `503` when SMTP credentials are not configured).

## Dashboard

### `GET /api/dashboard` *(Protected)*
Requires `Authorization: Bearer <jwt>`. Aggregates live database rows from `projects`, `cost_predictions`, `delay_predictions`, `project_expenses`, `progress_updates`, and `notifications` for the authenticated user.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Calculator,
  CheckCircle2,
  Download,
  FolderKanban,
  FolderPlus,
  Info,
  LogOut,
  Package,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function StageNoticeBanner({ stageLabel, detail }) {
  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-2xl border border-orange/40 bg-amber-50 p-4 text-xs leading-relaxed text-navy"
    >
      <Info className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
      <div>
        <span className="font-bold">{stageLabel}: </span>
        <span className="text-ink-muted">{detail}</span>
      </div>
    </div>
  );
}

export function MyProjectsPage() {
  const [search, setSearch] = useState('');

  return (
    <div className="space-y-6">
      <StageNoticeBanner
        stageLabel="Stage 2 Protected Layout"
        detail="Full MySQL project CRUD (GET/POST/PUT/DELETE /api/projects) connects in Stage 3 & Stage 4."
      />

      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center">
        <search className="flex-1 max-w-md">
          <label htmlFor="project-search" className="visually-hidden">
            Search projects
          </label>
          <input
            id="project-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter projects by name, city, or status..."
            className="min-h-[44px] w-full rounded-xl border border-stone-300 bg-surface px-4 text-sm text-ink"
          />
        </search>

        <Link
          to="/dashboard/projects/new"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-orange px-5 py-2.5 text-sm font-bold text-navy shadow-sm transition-colors hover:bg-orange-hover"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>Create Project</span>
        </Link>
      </div>

      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <FolderKanban className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
        <h2 className="mt-3 font-display text-xl font-bold text-navy">No Stored Projects Yet</h2>
        <p className="mx-auto mt-1.5 max-w-lg text-sm text-ink-muted">
          Projects saved to MySQL will appear here with cost forecasts, delay risk tiers, progress
          summaries, and edit/delete actions.
        </p>
      </div>
    </div>
  );
}

export function CreateProjectPage() {
  const [values, setValues] = useState({
    project_name: '',
    project_type: '',
    construction_location: '',
    land_area: '',
    built_up_area: '',
    num_floors: '',
    start_date: '',
    expected_completion_date: '',
    construction_quality: 'Standard',
    material_requirements: '',
    estimated_labour_count: '',
    planned_budget: '',
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState('');

  const handleChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const requiredFields = [
      ['project_name', 'Enter a project name (at least 3 characters).'],
      ['project_type', 'Select or enter a construction project type.'],
      ['construction_location', 'Enter the construction city or site location.'],
      ['land_area', 'Enter land area in sq.ft (> 0).'],
      ['built_up_area', 'Enter built-up area in sq.ft (> 0).'],
      ['num_floors', 'Enter total floor count (>= 1).'],
      ['start_date', 'Choose a project start date.'],
      ['expected_completion_date', 'Choose an expected completion date.'],
      ['estimated_labour_count', 'Enter estimated workforce count (>= 1).'],
      ['planned_budget', 'Enter planned construction budget (> 0).'],
    ];

    const nextErrs = {};
    for (const [key, msg] of requiredFields) {
      if (!String(values[key]).trim()) {
        nextErrs[key] = `Type correctly: ${msg}`;
      }
    }

    if (values.land_area && Number(values.land_area) <= 0) {
      nextErrs.land_area = 'Type correctly: Land area must be greater than 0.';
    }
    if (values.built_up_area && Number(values.built_up_area) <= 0) {
      nextErrs.built_up_area = 'Type correctly: Built-up area must be greater than 0.';
    }
    if (values.num_floors && Number(values.num_floors) < 1) {
      nextErrs.num_floors = 'Type correctly: Number of floors must be at least 1.';
    }
    if (values.estimated_labour_count && Number(values.estimated_labour_count) < 1) {
      nextErrs.estimated_labour_count = 'Type correctly: Estimated labour count must be at least 1.';
    }
    if (values.planned_budget && Number(values.planned_budget) <= 0) {
      nextErrs.planned_budget = 'Type correctly: Planned budget must be greater than 0.';
    }
    if (
      values.start_date &&
      values.expected_completion_date &&
      values.expected_completion_date <= values.start_date
    ) {
      nextErrs.expected_completion_date =
        'Type correctly: Expected completion date must be after the start date.';
    }
    setErrors(nextErrs);

    if (Object.keys(nextErrs).length > 0) {
      setStatus('');
      return;
    }

    setStatus(
      'All 12 project fields passed client validation. Saving to MySQL (POST /api/projects) activates in Stage 3 & Stage 4.'
    );
  };

  return (
    <div className="space-y-6">
      <StageNoticeBanner
        stageLabel="Section 11 Project Registration Layout"
        detail="Validates all required project attributes before connecting POST /api/projects in Stage 4."
      />

      <form
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2 className="font-display text-xl font-bold text-navy">Register New Construction Project</h2>
        <p className="mt-1 text-xs text-ink-muted">
          Complete structural dimensions, quality tier, material notes, and baseline budget.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="proj-name" className="block text-sm font-semibold text-navy">
              Project Name *
            </label>
            <input
              id="proj-name"
              type="text"
              value={values.project_name}
              onChange={(e) => handleChange('project_name', e.target.value)}
              placeholder="e.g., Sunrise Commercial Tower"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.project_name && (
              <p className="mt-1 text-xs font-semibold text-red-700">{errors.project_name}</p>
            )}
          </div>

          <div>
            <label htmlFor="proj-type" className="block text-sm font-semibold text-navy">
              Project Type *
            </label>
            <select
              id="proj-type"
              value={values.project_type}
              onChange={(e) => handleChange('project_type', e.target.value)}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm"
            >
              <option value="">Select type...</option>
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Industrial">Industrial</option>
              <option value="Mixed-Use">Mixed-Use</option>
              <option value="Infrastructure">Infrastructure</option>
            </select>
            {errors.project_type && (
              <p className="mt-1 text-xs font-semibold text-red-700">{errors.project_type}</p>
            )}
          </div>

          <div>
            <label htmlFor="proj-loc" className="block text-sm font-semibold text-navy">
              Construction Location *
            </label>
            <input
              id="proj-loc"
              type="text"
              value={values.construction_location}
              onChange={(e) => handleChange('construction_location', e.target.value)}
              placeholder="e.g., Bengaluru / Tier-1 Metro"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.construction_location && (
              <p className="mt-1 text-xs font-semibold text-red-700">
                {errors.construction_location}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="proj-land" className="block text-sm font-semibold text-navy">
              Land Area (sq.ft) *
            </label>
            <input
              id="proj-land"
              type="number"
              min="1"
              value={values.land_area}
              onChange={(e) => handleChange('land_area', e.target.value)}
              placeholder="e.g., 10000"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.land_area && (
              <p className="mt-1 text-xs font-semibold text-red-700">{errors.land_area}</p>
            )}
          </div>

          <div>
            <label htmlFor="proj-built" className="block text-sm font-semibold text-navy">
              Built-up Area (sq.ft) *
            </label>
            <input
              id="proj-built"
              type="number"
              min="1"
              value={values.built_up_area}
              onChange={(e) => handleChange('built_up_area', e.target.value)}
              placeholder="e.g., 24000"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.built_up_area && (
              <p className="mt-1 text-xs font-semibold text-red-700">{errors.built_up_area}</p>
            )}
          </div>

          <div>
            <label htmlFor="proj-floors" className="block text-sm font-semibold text-navy">
              Number of Floors *
            </label>
            <input
              id="proj-floors"
              type="number"
              min="1"
              value={values.num_floors}
              onChange={(e) => handleChange('num_floors', e.target.value)}
              placeholder="e.g., 5"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.num_floors && (
              <p className="mt-1 text-xs font-semibold text-red-700">{errors.num_floors}</p>
            )}
          </div>

          <div>
            <label htmlFor="proj-start" className="block text-sm font-semibold text-navy">
              Project Start Date *
            </label>
            <input
              id="proj-start"
              type="date"
              value={values.start_date}
              onChange={(e) => handleChange('start_date', e.target.value)}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.start_date && (
              <p className="mt-1 text-xs font-semibold text-red-700">{errors.start_date}</p>
            )}
          </div>

          <div>
            <label htmlFor="proj-end" className="block text-sm font-semibold text-navy">
              Expected Completion Date *
            </label>
            <input
              id="proj-end"
              type="date"
              value={values.expected_completion_date}
              onChange={(e) => handleChange('expected_completion_date', e.target.value)}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.expected_completion_date && (
              <p className="mt-1 text-xs font-semibold text-red-700">
                {errors.expected_completion_date}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="proj-quality" className="block text-sm font-semibold text-navy">
              Construction Quality *
            </label>
            <select
              id="proj-quality"
              value={values.construction_quality}
              onChange={(e) => handleChange('construction_quality', e.target.value)}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm"
            >
              <option value="Economy">Economy</option>
              <option value="Standard">Standard</option>
              <option value="Premium">Premium</option>
              <option value="Grade-A Industrial">Grade-A Industrial</option>
            </select>
          </div>

          <div>
            <label htmlFor="proj-labour" className="block text-sm font-semibold text-navy">
              Estimated Labour Count *
            </label>
            <input
              id="proj-labour"
              type="number"
              min="1"
              value={values.estimated_labour_count}
              onChange={(e) => handleChange('estimated_labour_count', e.target.value)}
              placeholder="e.g., 45"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.estimated_labour_count && (
              <p className="mt-1 text-xs font-semibold text-red-700">
                {errors.estimated_labour_count}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="proj-budget" className="block text-sm font-semibold text-navy">
              Planned Budget *
            </label>
            <input
              id="proj-budget"
              type="number"
              min="1"
              value={values.planned_budget}
              onChange={(e) => handleChange('planned_budget', e.target.value)}
              placeholder="e.g., 4500000"
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 px-3.5 text-sm"
            />
            {errors.planned_budget && (
              <p className="mt-1 text-xs font-semibold text-red-700">{errors.planned_budget}</p>
            )}
          </div>

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="proj-materials" className="block text-sm font-semibold text-navy">
              Material Requirements
            </label>
            <textarea
              id="proj-materials"
              rows={3}
              value={values.material_requirements}
              onChange={(e) => handleChange('material_requirements', e.target.value)}
              placeholder="e.g., OPC 53 Cement, TMT Fe-550 Steel, River Sand, Red Clay Bricks..."
              className="mt-1.5 w-full rounded-xl border border-stone-300 p-3.5 text-sm"
            />
          </div>
        </div>

        {status && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-950"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            <span>{status}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-orange px-6 py-2.5 text-sm font-bold text-navy shadow-sm transition-colors hover:bg-orange-hover"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>Validate Project Form</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export function CostEstimationPage() {
  const [checked, setChecked] = useState(false);

  return (
    <div className="space-y-6">
      <StageNoticeBanner
        stageLabel="Section 12 AI Cost Estimation"
        detail="Trained Random Forest & XGBoost regression pipelines + SHAP feature importance connect in Stage 5 & Stage 7. No random or mock predictions are generated."
      />

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-orange">
            <Calculator className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-navy">
              Construction Cost Prediction Inputs
            </h2>
            <p className="text-xs text-ink-muted">
              13 structured feature inputs prepared for `/api/cost/predict`.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {[
            'Project Type',
            'Location',
            'Built-up Area',
            'Number of Floors',
            'Cement Quantity',
            'Steel Quantity',
            'Sand Quantity',
            'Brick Quantity',
            'Labour Count',
            'Labour Cost',
            'Material Cost',
            'Equipment Cost',
            'Other Expenses',
          ].map((field) => (
            <div key={field} className="rounded-xl border border-stone-200 bg-surface p-3.5">
              <div className="font-semibold text-navy">{field}</div>
              <div className="mt-1 text-ink-muted">Feature slot ready for Stage 5 pipeline</div>
            </div>
          ))}
        </div>

        {checked && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
            <span>
              Model training and dataset configuration are required (Stage 5) before running cost
              inference. Random numbers are never returned.
            </span>
          </div>
        )}

        <div className="mt-6">
          <button
            type="button"
            onClick={() => setChecked(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange hover:text-navy"
          >
            <Calculator className="h-4 w-4" aria-hidden="true" />
            <span>Check Cost Model Readiness</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function DelayPredictionPage() {
  const [checked, setChecked] = useState(false);

  return (
    <div className="space-y-6">
      <StageNoticeBanner
        stageLabel="Section 13 Delay Risk Prediction"
        detail="Logistic Regression, Random Forest & XGBoost classifiers + SHAP attributions connect in Stage 6 & Stage 7."
      />

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-orange">
            <AlertTriangle className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-navy">
              Schedule Delay Risk Inputs
            </h2>
            <p className="text-xs text-ink-muted">
              11 classification &amp; site condition inputs prepared for `/api/delay/predict`.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-4 text-xs sm:grid-cols-2 lg:grid-cols-3">
          {[
            'Project Type',
            'Project Size',
            'Project Duration',
            'Number of Workers',
            'Weather Conditions',
            'Material Availability',
            'Labour Availability',
            'Completed Work %',
            'Planned Progress %',
            'Current Project Status',
            'Previous Delay Information',
          ].map((field) => (
            <div key={field} className="rounded-xl border border-stone-200 bg-surface p-3.5">
              <div className="font-semibold text-navy">{field}</div>
              <div className="mt-1 text-ink-muted">Classifier input ready for Stage 6</div>
            </div>
          ))}
        </div>

        {checked && (
          <div
            role="status"
            className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-950"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
            <span>
              Delay risk classification models are scheduled for training in Stage 6. No synthetic
              risk probability is generated prior to model evaluation.
            </span>
          </div>
        )}

        <div className="mt-6">
          <button
            type="button"
            onClick={() => setChecked(true)}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-orange hover:text-navy"
          >
            <AlertTriangle className="h-4 w-4" aria-hidden="true" />
            <span>Check Delay Model Readiness</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function MaterialPricesPage() {
  return (
    <div className="space-y-6">
      <StageNoticeBanner
        stageLabel="Section 14 Material Price Tracking"
        detail="Actual historical material prices (GET/POST /api/material-prices) and separated trend forecasts connect in Stage 4 & Stage 8. No fabricated market rates are displayed."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {['Cement', 'Steel', 'Sand', 'Bricks', 'Gravel', 'Paint'].map((mat) => (
          <article key={mat} className="rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-navy">{mat}</h2>
              <Package className="h-5 w-5 text-orange-hover" aria-hidden="true" />
            </div>
            <p className="mt-2 font-mono text-sm font-semibold text-ink-muted">
              Awaiting MySQL Price Feed
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Observed supplier rates vs. time-series forecast series will display separately here.
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

export function ProgressTrackingPage() {
  return (
    <div className="space-y-6">
      <StageNoticeBanner
        stageLabel="Section 15 Project Progress Monitoring"
        detail="Task management, planned vs. actual progress bars, pie/line charts, and delay notifications connect via /api/progress in Stage 4 & Stage 8."
      />

      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <BarChart3 className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
        <h2 className="mt-3 font-display text-xl font-bold text-navy">
          Task &amp; Progress Analytics Workspace
        </h2>
        <p className="mx-auto mt-1.5 max-w-lg text-sm text-ink-muted">
          Once Stage 3 MySQL tables and Stage 4 project tasks are wired, create tasks, assign field
          engineers, and track planned vs. actual completion curves here.
        </p>
      </div>
    </div>
  );
}

export function ReportsPage() {
  return (
    <div className="space-y-6">
      <StageNoticeBanner
        stageLabel="Section 17 ReportLab PDF Export"
        detail="Downloadable PDF project reports (GET /api/reports/{project_id}) activate in Stage 9."
      />

      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <h2 className="font-display text-xl font-bold text-navy">PDF Report Generator</h2>
        <p className="mt-2 text-sm text-ink-muted">
          Each generated ReportLab PDF includes Project Information, Planned Budget, Predicted
          Cost, Cost Variance, Delay Risk, Progress Summary, Main Risk Factors, and Rule-Based
          Recommendations.
        </p>

        <button
          type="button"
          disabled
          className="mt-6 inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-xl bg-stone-200 px-5 py-2.5 text-sm font-bold text-stone-500"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          <span>Download PDF (Available in Stage 9)</span>
        </button>
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, authMode, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-navy text-orange">
            <UserCircle className="h-8 w-8" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-2xl font-extrabold text-navy">{user?.full_name}</h2>
            <p className="text-sm text-ink-muted">{user?.email}</p>
          </div>
        </div>

        <dl className="mt-6 grid gap-4 border-t border-stone-100 pt-6 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-surface p-4">
            <dt className="text-xs font-semibold text-ink-muted uppercase">Session Type</dt>
            <dd className="mt-1 flex items-center gap-1.5 font-mono font-bold text-navy">
              <ShieldCheck className="h-4 w-4 text-orange-hover" aria-hidden="true" />
              <span>{authMode === 'jwt' ? 'Flask JWT Authenticated' : 'Stage 2 UI Preview'}</span>
            </dd>
          </div>

          <div className="rounded-xl bg-surface p-4">
            <dt className="text-xs font-semibold text-ink-muted uppercase">Phone Number</dt>
            <dd className="mt-1 font-mono font-semibold text-navy">
              {user?.phone || 'Not provided'}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3 border-t border-stone-100 pt-6">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white transition-colors hover:bg-red-700"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>

          <Link
            to="/"
            className="inline-flex min-h-[44px] items-center rounded-xl border border-stone-300 px-5 py-2.5 text-sm font-semibold text-navy hover:bg-surface"
          >
            Return to Public Website
          </Link>
        </div>
      </div>
    </div>
  );
}

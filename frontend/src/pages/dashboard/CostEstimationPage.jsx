import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Cpu,
  ShieldAlert,
  Sparkles,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { predictConstructionCost } from '../../services/mlService';
import { fetchProjects } from '../../services/projectService';

const RISK_BADGES = {
  Low: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-900 border-amber-300',
  High: 'bg-red-50 text-red-800 border-red-200',
};

export default function CostEstimationPage() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [values, setValues] = useState({
    project_type: 'Commercial',
    location: 'Metro Tier-1',
    built_up_area: '18000',
    num_floors: '5',
    cement_qty: '7500',
    steel_qty: '85',
    sand_qty: '1050',
    brick_qty: '190000',
    labour_count: '42',
    labour_cost: '9500000',
    material_cost: '19500000',
    equipment_cost: '3800000',
    other_expenses: '2600000',
    planned_budget: '35000000',
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  useEffect(() => {
    fetchProjects()
      .then((res) => setProjects(res?.projects || []))
      .catch(() => {});
  }, []);

  const handleProjectPick = (projId) => {
    setSelectedProjectId(projId);
    const found = projects.find((p) => String(p.id) === String(projId));
    if (!found) return;

    const area = Number(found.built_up_area) || 10000;
    const floors = Number(found.num_floors) || 1;
    setValues((prev) => ({
      ...prev,
      project_type: found.project_type || prev.project_type,
      built_up_area: String(area),
      num_floors: String(floors),
      labour_count: String(found.estimated_labour_count || prev.labour_count),
      planned_budget: String(found.planned_budget || prev.planned_budget),
    }));
  };

  const handleChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = {
        ...(selectedProjectId ? { project_id: Number(selectedProjectId) } : {}),
        project_type: values.project_type,
        location: values.location,
        built_up_area: Number(values.built_up_area),
        num_floors: Number(values.num_floors),
        cement_qty: Number(values.cement_qty),
        steel_qty: Number(values.steel_qty),
        sand_qty: Number(values.sand_qty),
        brick_qty: Number(values.brick_qty),
        labour_count: Number(values.labour_count),
        labour_cost: Number(values.labour_cost),
        material_cost: Number(values.material_cost),
        equipment_cost: Number(values.equipment_cost),
        other_expenses: Number(values.other_expenses),
        planned_budget: values.planned_budget ? Number(values.planned_budget) : undefined,
      };
      const res = await predictConstructionCost(payload);
      setResult(res);
    } catch (err) {
      setError(err?.message || 'Unable to generate cost prediction.');
    } finally {
      setSubmitting(false);
    }
  };

  const modelComparisonData = result
    ? Object.entries(result.model_predictions || {}).map(([name, val]) => ({
        model: name.replace(' Regressor', ''),
        cost: val,
      }))
    : [];

  const shapChartData = result
    ? (result.shap_contributions || []).slice(0, 8).map((item) => ({
        feature: item.feature_label,
        shap: item.shap_value,
        direction: item.impact_direction,
      }))
    : [];

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-stone-100 pb-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-orange">
              <Calculator className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-navy">
                AI Construction Cost Estimation
              </h2>
              <p className="text-xs text-ink-muted">
                Powered by Linear, Random Forest &amp; XGBoost regression + SHAP attribution.
              </p>
            </div>
          </div>

          {projects.length > 0 && (
            <div>
              <label htmlFor="cost-project-link" className="block text-[0.7rem] font-bold text-ink-muted uppercase">
                Save Prediction to Project (Optional)
              </label>
              <select
                id="cost-project-link"
                value={selectedProjectId}
                onChange={(e) => handleProjectPick(e.target.value)}
                className="mt-1 min-h-[40px] rounded-xl border border-stone-300 bg-surface px-3 text-xs font-semibold text-navy"
              >
                <option value="">Standalone Estimate (Don&apos;t save)</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.project_name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="c-type" className="block text-xs font-semibold text-navy">
              Project Type
            </label>
            <select
              id="c-type"
              value={values.project_type}
              onChange={(e) => handleChange('project_type', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="Residential">Residential</option>
              <option value="Commercial">Commercial</option>
              <option value="Industrial">Industrial</option>
              <option value="Mixed-Use">Mixed-Use</option>
              <option value="Infrastructure">Infrastructure</option>
            </select>
          </div>

          <div>
            <label htmlFor="c-loc" className="block text-xs font-semibold text-navy">
              Location Tier
            </label>
            <select
              id="c-loc"
              value={values.location}
              onChange={(e) => handleChange('location', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="Metro Tier-1">Metro Tier-1</option>
              <option value="Urban Tier-2">Urban Tier-2</option>
              <option value="Semi-Urban Tier-3">Semi-Urban Tier-3</option>
            </select>
          </div>

          {[
            ['built_up_area', 'Built-up Area (sq.ft)', 1],
            ['num_floors', 'Number of Floors', 1],
            ['cement_qty', 'Cement Quantity (Bags)', 0],
            ['steel_qty', 'Steel Quantity (Tons)', 0],
            ['sand_qty', 'Sand Quantity (m³)', 0],
            ['brick_qty', 'Brick Quantity (Units)', 0],
            ['labour_count', 'Labour Count', 1],
            ['labour_cost', 'Labour Cost', 0],
            ['material_cost', 'Material Cost', 0],
            ['equipment_cost', 'Equipment Cost', 0],
            ['other_expenses', 'Other Expenses', 0],
            ['planned_budget', 'Planned Budget (Optional)', 1],
          ].map(([key, label, minVal]) => (
            <div key={key}>
              <label htmlFor={`c-${key}`} className="block text-xs font-semibold text-navy">
                {label}
              </label>
              <input
                id={`c-${key}`}
                type="number"
                min={minVal}
                step="any"
                required={key !== 'planned_budget'}
                value={values[key]}
                onChange={(e) => handleChange(key, e.target.value)}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
              />
            </div>
          ))}
        </div>

        {error && (
          <div role="alert" className="mt-5 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-orange px-6 py-2.5 text-sm font-bold text-navy shadow-sm transition-colors hover:bg-orange-hover disabled:opacity-60"
          >
            <Cpu className="h-4 w-4" aria-hidden="true" />
            <span>{submitting ? 'Running ML Models...' : 'Predict Construction Cost'}</span>
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6">
          {/* Prediction Summary KPIs */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-semibold text-ink-muted uppercase">
                Predicted Total Cost ({result.primary_model})
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-navy">
                {Number(result.predicted_total_cost).toLocaleString()}
              </div>
            </article>

            <article className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-semibold text-ink-muted uppercase">Planned Budget</div>
              <div className="mt-2 font-mono text-2xl font-bold text-navy">
                {result.planned_budget ? Number(result.planned_budget).toLocaleString() : '—'}
              </div>
            </article>

            <article className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-semibold text-ink-muted uppercase">
                Estimated Budget Difference
              </div>
              <div
                className={`mt-2 font-mono text-2xl font-bold ${
                  (result.budget_difference || 0) > 0 ? 'text-red-700' : 'text-emerald-700'
                }`}
              >
                {result.budget_difference !== null
                  ? `${result.budget_difference > 0 ? '+' : ''}${Number(
                      result.budget_difference
                    ).toLocaleString()}`
                  : '—'}
              </div>
            </article>

            <article className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-semibold text-ink-muted uppercase">
                Cost Overrun Risk
              </div>
              <span
                className={`mt-2 inline-block rounded-full border px-3.5 py-1 text-sm font-bold ${
                  RISK_BADGES[result.cost_overrun_risk] || RISK_BADGES.Low
                }`}
              >
                {result.cost_overrun_risk} Risk
              </span>
            </article>
          </div>

          {/* Model Comparison & SHAP Charts */}
          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-stone-200 bg-white p-6">
              <h3 className="font-display text-lg font-bold text-navy">
                Regression Model Comparison
              </h3>
              <p className="text-xs text-ink-muted">
                Comparing Linear Regression, Random Forest, and XGBoost predictions
              </p>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelComparisonData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="model" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="cost" fill="#E59A1A" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-navy">
                    SHAP Feature Contributions
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Explainer: {result.shap_explainer_model} (positive increases cost)
                  </p>
                </div>
                <Sparkles className="h-5 w-5 text-orange-hover" aria-hidden="true" />
              </div>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shapChartData} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="feature" type="category" width={115} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="shap" radius={[0, 4, 4, 0]}>
                      {shapChartData.map((entry) => (
                        <Cell
                          key={entry.feature}
                          fill={entry.direction === 'positive' ? '#E59A1A' : '#0F766E'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </div>

          {/* Rule-Based Advisory Engine (Separated from AI Prediction) */}
          <article className="rounded-2xl border border-stone-200 bg-white p-6">
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-orange-hover" aria-hidden="true" />
              <h3 className="font-display text-lg font-bold text-navy">
                Rule-Based Cost Recommendations
              </h3>
            </div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(result.recommendations || []).map((rec, idx) => (
                <div key={idx} className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-orange-hover uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {rec.category} (Rule-Based)
                    </span>
                  </div>
                  <p className="mt-1.5 text-navy leading-relaxed">{rec.text}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

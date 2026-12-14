import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Cpu,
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
import { predictDelayRisk } from '../../services/mlService';
import { fetchProjects } from '../../services/projectService';

const RISK_STYLES = {
  Low: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Medium: 'bg-amber-50 text-amber-900 border-amber-300',
  High: 'bg-red-50 text-red-800 border-red-200',
};

export default function DelayPredictionPage() {
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState('');
  const [values, setValues] = useState({
    project_type: 'Commercial',
    project_size: '28000',
    project_duration: '360',
    num_workers: '40',
    weather_conditions: 'Moderate',
    material_availability: 'Moderate',
    labour_availability: 'High',
    completed_work_pct: '35',
    planned_progress_pct: '48',
    current_status: 'In Progress',
    previous_delay_info: 'None',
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

    setValues((prev) => ({
      ...prev,
      project_type: found.project_type || prev.project_type,
      project_size: String(found.built_up_area || prev.project_size),
      num_workers: String(found.estimated_labour_count || prev.num_workers),
      completed_work_pct: String(found.actual_progress ?? prev.completed_work_pct),
      planned_progress_pct: String(found.planned_progress ?? prev.planned_progress_pct),
      current_status: found.status === 'Completed' ? 'In Progress' : found.status || prev.current_status,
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
        project_size: Number(values.project_size),
        project_duration: Number(values.project_duration),
        num_workers: Number(values.num_workers),
        weather_conditions: values.weather_conditions,
        material_availability: values.material_availability,
        labour_availability: values.labour_availability,
        completed_work_pct: Number(values.completed_work_pct),
        planned_progress_pct: Number(values.planned_progress_pct),
        current_status: values.current_status,
        previous_delay_info: values.previous_delay_info,
      };
      const res = await predictDelayRisk(payload);
      setResult(res);
    } catch (err) {
      setError(err?.message || 'Unable to run delay risk prediction.');
    } finally {
      setSubmitting(false);
    }
  };

  const classifierData = result
    ? Object.entries(result.classifier_comparison || {}).map(([name, info]) => ({
        model: name.replace(' Classifier', ''),
        probabilityPct: Math.round((info.delay_probability || 0) * 100),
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
              <AlertTriangle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="font-display text-xl font-bold text-navy">
                AI Delay Risk &amp; Duration Prediction
              </h2>
              <p className="text-xs text-ink-muted">
                Logistic, Random Forest &amp; XGBoost classification + separate duration regressor + SHAP.
              </p>
            </div>
          </div>

          {projects.length > 0 && (
            <div>
              <label htmlFor="delay-project-link" className="block text-[0.7rem] font-bold text-ink-muted uppercase">
                Save Prediction to Project (Optional)
              </label>
              <select
                id="delay-project-link"
                value={selectedProjectId}
                onChange={(e) => handleProjectPick(e.target.value)}
                className="mt-1 min-h-[40px] rounded-xl border border-stone-300 bg-surface px-3 text-xs font-semibold text-navy"
              >
                <option value="">Standalone Assessment (Don&apos;t save)</option>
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
            <label htmlFor="d-type" className="block text-xs font-semibold text-navy">
              Project Type
            </label>
            <select
              id="d-type"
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
            <label htmlFor="d-size" className="block text-xs font-semibold text-navy">
              Project Size (sq.ft)
            </label>
            <input
              id="d-size"
              type="number"
              min="1"
              required
              value={values.project_size}
              onChange={(e) => handleChange('project_size', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="d-dur" className="block text-xs font-semibold text-navy">
              Planned Duration (Days)
            </label>
            <input
              id="d-dur"
              type="number"
              min="1"
              required
              value={values.project_duration}
              onChange={(e) => handleChange('project_duration', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="d-workers" className="block text-xs font-semibold text-navy">
              Number of Workers
            </label>
            <input
              id="d-workers"
              type="number"
              min="1"
              required
              value={values.num_workers}
              onChange={(e) => handleChange('num_workers', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="d-weather" className="block text-xs font-semibold text-navy">
              Weather Conditions
            </label>
            <select
              id="d-weather"
              value={values.weather_conditions}
              onChange={(e) => handleChange('weather_conditions', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="Favorable">Favorable</option>
              <option value="Moderate">Moderate</option>
              <option value="Adverse">Adverse</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-mat" className="block text-xs font-semibold text-navy">
              Material Availability
            </label>
            <select
              id="d-mat"
              value={values.material_availability}
              onChange={(e) => handleChange('material_availability', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="High">High</option>
              <option value="Moderate">Moderate</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-lab" className="block text-xs font-semibold text-navy">
              Labour Availability
            </label>
            <select
              id="d-lab"
              value={values.labour_availability}
              onChange={(e) => handleChange('labour_availability', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="High">High</option>
              <option value="Moderate">Moderate</option>
              <option value="Low">Low</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-comp" className="block text-xs font-semibold text-navy">
              Completed Work %
            </label>
            <input
              id="d-comp"
              type="number"
              min="0"
              max="100"
              step="0.1"
              required
              value={values.completed_work_pct}
              onChange={(e) => handleChange('completed_work_pct', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="d-plan" className="block text-xs font-semibold text-navy">
              Planned Progress %
            </label>
            <input
              id="d-plan"
              type="number"
              min="0"
              max="100"
              step="0.1"
              required
              value={values.planned_progress_pct}
              onChange={(e) => handleChange('planned_progress_pct', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>

          <div>
            <label htmlFor="d-stat" className="block text-xs font-semibold text-navy">
              Current Project Status
            </label>
            <select
              id="d-stat"
              value={values.current_status}
              onChange={(e) => handleChange('current_status', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="Planned">Planned</option>
              <option value="In Progress">In Progress</option>
              <option value="Delayed">Delayed</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>

          <div>
            <label htmlFor="d-prev" className="block text-xs font-semibold text-navy">
              Previous Delay Info
            </label>
            <select
              id="d-prev"
              value={values.previous_delay_info}
              onChange={(e) => handleChange('previous_delay_info', e.target.value)}
              className="mt-1 min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="None">None</option>
              <option value="Minor (<15 days)">Minor (&lt;15 days)</option>
              <option value="Major (15+ days)">Major (15+ days)</option>
            </select>
          </div>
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
            <span>{submitting ? 'Analyzing Risk...' : 'Predict Delay Risk'}</span>
          </button>
        </div>
      </form>

      {result && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <article className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-semibold text-ink-muted uppercase">
                Predicted Delay Risk ({result.primary_model})
              </div>
              <span
                className={`mt-2 inline-block rounded-full border px-4 py-1 text-base font-bold ${
                  RISK_STYLES[result.delay_risk_level] || RISK_STYLES.Medium
                }`}
              >
                {result.delay_risk_level} Risk
              </span>
            </article>

            <article className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="text-xs font-semibold text-ink-muted uppercase">
                Delay Probability (Medium + High)
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-navy">
                {(result.delay_probability * 100).toFixed(1)}%
              </div>
            </article>

            <article className="rounded-2xl border border-stone-200 bg-white p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink-muted uppercase">
                <Clock className="h-3.5 w-3.5 text-orange-hover" aria-hidden="true" />
                <span>Est. Additional Delay Days</span>
              </div>
              <div className="mt-2 font-mono text-2xl font-bold text-orange-hover">
                {result.estimated_additional_delay_days !== null
                  ? `${result.estimated_additional_delay_days} Days`
                  : 'N/A'}
              </div>
              <div className="mt-0.5 text-[0.7rem] text-ink-muted">
                Separate XGBoost duration regression task
              </div>
            </article>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <article className="rounded-2xl border border-stone-200 bg-white p-6">
              <h3 className="font-display text-lg font-bold text-navy">
                Classifier Delay Probability Comparison (%)
              </h3>
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={classifierData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis dataKey="model" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="probabilityPct" name="Delay Prob %" fill="#1E1B18" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <article className="rounded-2xl border border-stone-200 bg-white p-6">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h3 className="font-display text-lg font-bold text-navy">
                    SHAP Delay Risk Factors
                  </h3>
                  <p className="text-xs text-ink-muted">
                    Explainer: {result.shap_explainer_model}
                  </p>
                </div>
                <Sparkles className="h-5 w-5 text-orange-hover" aria-hidden="true" />
              </div>

              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={shapChartData} layout="vertical" margin={{ left: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis dataKey="feature" type="category" width={120} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Bar dataKey="shap" radius={[0, 4, 4, 0]}>
                      {shapChartData.map((entry) => (
                        <Cell
                          key={entry.feature}
                          fill={entry.direction === 'positive' ? '#DC2626' : '#0F766E'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>
          </div>

          <article className="rounded-2xl border border-stone-200 bg-white p-6">
            <h3 className="font-display text-lg font-bold text-navy">
              Recommended Corrective Actions (Rule-Based)
            </h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {(result.recommendations || []).map((rec, idx) => (
                <div key={idx} className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs">
                  <div className="flex items-center gap-1.5 font-bold text-orange-hover uppercase">
                    <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{rec.category}</span>
                  </div>
                  <p className="mt-1.5 leading-relaxed text-navy">{rec.text}</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

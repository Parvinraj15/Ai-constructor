import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AlertCircle, ArrowLeft, CheckCircle2, FolderPlus, Save } from 'lucide-react';
import {
  createProject,
  fetchProjectById,
  updateProject,
} from '../../services/projectService';

const INITIAL_VALUES = {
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
  status: 'Planned',
};

export default function ProjectFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const formRef = useRef(null);

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: 'idle', text: '' });

  useEffect(() => {
    if (!isEditing) {
      setValues(INITIAL_VALUES);
      setLoading(false);
      return;
    }

    let active = true;
    async function load() {
      setLoading(true);
      try {
        const res = await fetchProjectById(id);
        if (!active) return;
        const p = res.project;
        setValues({
          project_name: p.project_name || '',
          project_type: p.project_type || '',
          construction_location: p.construction_location || '',
          land_area: String(p.land_area ?? ''),
          built_up_area: String(p.built_up_area ?? ''),
          num_floors: String(p.num_floors ?? ''),
          start_date: p.start_date || '',
          expected_completion_date: p.expected_completion_date || '',
          construction_quality: p.construction_quality || 'Standard',
          material_requirements: p.material_requirements || '',
          estimated_labour_count: String(p.estimated_labour_count ?? ''),
          planned_budget: String(p.planned_budget ?? ''),
          status: p.status || 'Planned',
        });
      } catch (err) {
        if (active) {
          setFeedback({ type: 'error', text: err?.message || 'Unable to load project details.' });
        }
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, [id, isEditing]);

  const handleChange = (field, val) => {
    setValues((prev) => ({ ...prev, [field]: val }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: '' }));
  };

  const validateAll = () => {
    const nextErrs = {};
    if (values.project_name.trim().length < 3) {
      nextErrs.project_name = 'Type correctly: Enter a project name (at least 3 characters).';
    }
    if (!values.project_type.trim()) {
      nextErrs.project_type = 'Type correctly: Choose a project type.';
    }
    if (values.construction_location.trim().length < 2) {
      nextErrs.construction_location = 'Type correctly: Enter a city or site location.';
    }
    if (!values.land_area || Number(values.land_area) <= 0) {
      nextErrs.land_area = 'Type correctly: Land area must be greater than 0.';
    }
    if (!values.built_up_area || Number(values.built_up_area) <= 0) {
      nextErrs.built_up_area = 'Type correctly: Built-up area must be greater than 0.';
    }
    if (!values.num_floors || Number(values.num_floors) < 1) {
      nextErrs.num_floors = 'Type correctly: Number of floors must be at least 1.';
    }
    if (!values.start_date) {
      nextErrs.start_date = 'Type correctly: Select a project start date.';
    }
    if (!values.expected_completion_date) {
      nextErrs.expected_completion_date = 'Type correctly: Select an expected completion date.';
    } else if (values.start_date && values.expected_completion_date <= values.start_date) {
      nextErrs.expected_completion_date =
        'Type correctly: Expected completion date must be after the start date.';
    }
    if (!values.estimated_labour_count || Number(values.estimated_labour_count) < 1) {
      nextErrs.estimated_labour_count =
        'Type correctly: Estimated labour count must be at least 1.';
    }
    if (!values.planned_budget || Number(values.planned_budget) <= 0) {
      nextErrs.planned_budget = 'Type correctly: Planned budget must be greater than 0.';
    }

    setErrors(nextErrs);
    const firstKey = Object.keys(nextErrs)[0];
    if (firstKey) {
      formRef.current?.querySelector(`[name="${firstKey}"]`)?.focus();
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFeedback({ type: 'idle', text: '' });
    if (!validateAll()) return;

    const payload = {
      project_name: values.project_name.trim(),
      project_type: values.project_type,
      construction_location: values.construction_location.trim(),
      land_area: Number(values.land_area),
      built_up_area: Number(values.built_up_area),
      num_floors: Number(values.num_floors),
      start_date: values.start_date,
      expected_completion_date: values.expected_completion_date,
      construction_quality: values.construction_quality,
      material_requirements: values.material_requirements.trim(),
      estimated_labour_count: Number(values.estimated_labour_count),
      planned_budget: Number(values.planned_budget),
      ...(isEditing ? { status: values.status } : {}),
    };

    setSubmitting(true);
    try {
      if (isEditing) {
        await updateProject(id, payload);
        setFeedback({ type: 'success', text: 'Project updated in MySQL successfully.' });
      } else {
        await createProject(payload);
        setFeedback({ type: 'success', text: 'Project saved to MySQL successfully.' });
      }
      setTimeout(() => navigate('/dashboard/projects'), 500);
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err?.message || 'Unable to save project. Verify you are logged in with MySQL active.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-ink-muted">
        Loading project record...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <Link
          to="/dashboard/projects"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-orange-hover"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to My Projects</span>
        </Link>
      </div>

      <form
        ref={formRef}
        onSubmit={handleSubmit}
        noValidate
        className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8"
      >
        <h2 className="font-display text-xl font-bold text-navy">
          {isEditing ? 'Edit Construction Project' : 'Register New Construction Project'}
        </h2>
        <p className="mt-1 text-xs text-ink-muted">
          Enter complete site dimensions, construction grade, labour count, and planned budget.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label htmlFor="proj-name" className="block text-sm font-semibold text-navy">
              Project Name *
            </label>
            <input
              id="proj-name"
              name="project_name"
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
              name="project_type"
              value={values.project_type}
              onChange={(e) => handleChange('project_type', e.target.value)}
              className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm"
            >
              <option value="">Select project type...</option>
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
              name="construction_location"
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
              name="land_area"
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
              name="built_up_area"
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
              name="num_floors"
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
              name="start_date"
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
              name="expected_completion_date"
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
              name="construction_quality"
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
              name="estimated_labour_count"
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
              name="planned_budget"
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

          {isEditing && (
            <div>
              <label htmlFor="proj-status" className="block text-sm font-semibold text-navy">
                Project Status
              </label>
              <select
                id="proj-status"
                name="status"
                value={values.status}
                onChange={(e) => handleChange('status', e.target.value)}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm"
              >
                <option value="Planned">Planned</option>
                <option value="In Progress">In Progress</option>
                <option value="Delayed">Delayed</option>
                <option value="Completed">Completed</option>
                <option value="On Hold">On Hold</option>
              </select>
            </div>
          )}

          <div className="sm:col-span-2 lg:col-span-3">
            <label htmlFor="proj-materials" className="block text-sm font-semibold text-navy">
              Material Requirements
            </label>
            <textarea
              id="proj-materials"
              name="material_requirements"
              rows={3}
              value={values.material_requirements}
              onChange={(e) => handleChange('material_requirements', e.target.value)}
              placeholder="e.g., OPC 53 Cement, TMT Fe-550 Steel, River Sand, Clay Bricks..."
              className="mt-1.5 w-full rounded-xl border border-stone-300 p-3.5 text-sm"
            />
          </div>
        </div>

        {feedback.type !== 'idle' && (
          <div
            role="status"
            className={`mt-5 flex items-start gap-2 rounded-xl border p-3.5 text-xs ${
              feedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                : 'border-red-200 bg-red-50 text-red-950'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
            ) : (
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end gap-3">
          <Link
            to="/dashboard/projects"
            className="inline-flex min-h-[46px] items-center rounded-xl border border-stone-300 px-5 text-sm font-semibold text-ink hover:bg-surface"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-orange px-6 py-2.5 text-sm font-bold text-navy shadow-sm transition-colors hover:bg-orange-hover disabled:opacity-60"
          >
            {isEditing ? (
              <Save className="h-4 w-4" aria-hidden="true" />
            ) : (
              <FolderPlus className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {submitting ? 'Saving...' : isEditing ? 'Update Project' : 'Save Project'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}

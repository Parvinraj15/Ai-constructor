import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  CheckCircle2,
  FolderPlus,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  addProjectExpense,
  createTask,
  deleteTask,
  fetchProjectProgress,
  fetchProjects,
  logProgressUpdate,
  updateTask,
} from '../../services/projectService';

const STATUS_COLORS = {
  Pending: '#78716C',
  'In Progress': '#E59A1A',
  Completed: '#0F766E',
  Delayed: '#DC2626',
};

export default function ProgressPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [projects, setProjects] = useState([]);
  const [selectedId, setSelectedId] = useState(searchParams.get('projectId') || '');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusMsg, setStatusMsg] = useState('');

  const [taskForm, setTaskForm] = useState({
    title: '',
    assigned_to: '',
    start_date: new Date().toISOString().slice(0, 10),
    due_date: '',
    status: 'Pending',
    planned_progress: '0',
    actual_progress: '0',
    is_critical: false,
  });

  const [progressForm, setProgressForm] = useState({
    update_date: new Date().toISOString().slice(0, 10),
    planned_progress: '',
    actual_progress: '',
    notes: '',
  });

  const [expenseForm, setExpenseForm] = useState({
    category: 'Materials',
    amount: '',
    expense_date: new Date().toISOString().slice(0, 10),
    description: '',
  });

  const loadProjects = useCallback(async () => {
    try {
      const res = await fetchProjects();
      const list = res?.projects || [];
      setProjects(list);
      if (!selectedId && list.length > 0) {
        const firstId = String(list[0].id);
        setSelectedId(firstId);
        setSearchParams({ projectId: firstId });
      }
    } catch (err) {
      setError(err?.message || 'Unable to load projects.');
    } finally {
      setLoading(false);
    }
  }, [selectedId, setSearchParams]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const loadProgress = useCallback(async (projId) => {
    if (!projId) return;
    setError('');
    try {
      const res = await fetchProjectProgress(projId);
      setData(res);
    } catch (err) {
      setError(err?.message || 'Unable to load project progress.');
    }
  }, []);

  useEffect(() => {
    if (selectedId) {
      loadProgress(selectedId);
    }
  }, [selectedId, loadProgress]);

  const handleTaskSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      const res = await createTask(selectedId, {
        ...taskForm,
        planned_progress: Number(taskForm.planned_progress || 0),
        actual_progress: Number(taskForm.actual_progress || 0),
      });
      setStatusMsg(res?.message || 'Task added.');
      setTaskForm((p) => ({ ...p, title: '', assigned_to: '', due_date: '' }));
      await loadProgress(selectedId);
    } catch (err) {
      setError(err?.message || 'Unable to create task.');
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setError('');
    try {
      await updateTask(selectedId, taskId, { status: nextStatus });
      await loadProgress(selectedId);
    } catch (err) {
      setError(err?.message || 'Unable to update task.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError('');
    try {
      await deleteTask(selectedId, taskId);
      await loadProgress(selectedId);
    } catch (err) {
      setError(err?.message || 'Unable to delete task.');
    }
  };

  const handleProgressSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      const res = await logProgressUpdate({
        project_id: Number(selectedId),
        update_date: progressForm.update_date,
        planned_progress: Number(progressForm.planned_progress),
        actual_progress: Number(progressForm.actual_progress),
        notes: progressForm.notes,
      });
      setStatusMsg(res?.message || 'Progress update logged.');
      setProgressForm((p) => ({ ...p, planned_progress: '', actual_progress: '', notes: '' }));
      await loadProgress(selectedId);
    } catch (err) {
      setError(err?.message || 'Unable to log progress update.');
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatusMsg('');
    try {
      const res = await addProjectExpense(selectedId, {
        ...expenseForm,
        amount: Number(expenseForm.amount),
      });
      setStatusMsg(res?.message || 'Expense recorded.');
      setExpenseForm((p) => ({ ...p, amount: '', description: '' }));
      await loadProgress(selectedId);
    } catch (err) {
      setError(err?.message || 'Unable to log expense.');
    }
  };

  if (loading) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-ink-muted">
        Loading progress tracker...
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
        <BarChart3 className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
        <h2 className="mt-3 font-display text-xl font-bold text-navy">No Projects Available</h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
          Register a construction project first to create tasks, track completion curves, and log
          expenses.
        </p>
        <Link
          to="/dashboard/projects/new"
          className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-orange px-5 py-2 text-xs font-bold text-navy"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>Create Project</span>
        </Link>
      </div>
    );
  }

  const plannedPct = data?.summary?.planned_progress ?? 0;
  const actualPct = data?.summary?.actual_progress ?? 0;

  return (
    <div className="space-y-6">
      {/* Project Selector */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center">
        <div>
          <label htmlFor="progress-project-select" className="block text-xs font-bold text-navy uppercase">
            Active Project
          </label>
          <select
            id="progress-project-select"
            value={selectedId}
            onChange={(e) => {
              setSelectedId(e.target.value);
              setSearchParams({ projectId: e.target.value });
            }}
            className="mt-1 min-h-[44px] min-w-[260px] rounded-xl border border-stone-300 bg-surface px-3.5 text-sm font-semibold text-navy"
          >
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.project_name} ({p.construction_location})
              </option>
            ))}
          </select>
        </div>

        {data?.project && (
          <div className="flex flex-wrap gap-6 text-xs">
            <div>
              <div className="text-ink-muted">Planned Budget</div>
              <div className="mt-0.5 font-mono text-base font-bold text-navy">
                {Number(data.project.planned_budget).toLocaleString()}
              </div>
            </div>
            <div>
              <div className="text-ink-muted">Actual Expenditure</div>
              <div className="mt-0.5 font-mono text-base font-bold text-orange-hover">
                {Number(data.summary?.total_expenditure || 0).toLocaleString()}
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3.5 text-xs text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {statusMsg && (
        <div role="status" className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs text-emerald-900">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
          <span>{statusMsg}</span>
        </div>
      )}

      {/* Progress Bars & Charts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <article className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-navy">
            Planned vs. Actual Completion
          </h2>
          <div className="mt-5 space-y-5">
            <div>
              <div className="flex justify-between text-xs font-semibold text-navy">
                <span>Planned Progress</span>
                <span className="font-mono">{plannedPct}%</span>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-navy transition-all"
                  style={{ width: `${Math.min(100, plannedPct)}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-navy">
                <span>Actual Progress</span>
                <span className="font-mono text-orange-hover">{actualPct}%</span>
              </div>
              <div className="mt-2 h-3 w-full overflow-hidden rounded-full bg-surface">
                <div
                  className="h-full rounded-full bg-orange transition-all"
                  style={{ width: `${Math.min(100, actualPct)}%` }}
                />
              </div>
            </div>
          </div>

          {/* Task Status Pie Chart */}
          <h3 className="mt-7 font-display text-sm font-bold text-navy uppercase">
            Task Status Breakdown
          </h3>
          <div className="mt-2 h-52 w-full">
            {data?.summary?.task_breakdown?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.summary.task_breakdown}
                    dataKey="count"
                    nameKey="status"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={4}
                  >
                    {data.summary.task_breakdown.map((entry) => (
                      <Cell key={entry.status} fill={STATUS_COLORS[entry.status] || '#57534E'} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-stone-300 bg-surface text-xs text-ink-muted">
                Add tasks below to visualize task breakdown.
              </div>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-7">
          <h2 className="font-display text-lg font-bold text-navy">
            Progress Trajectory Over Time
          </h2>
          <div className="mt-4 h-80 w-full">
            {data?.progress_updates?.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data.progress_updates}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="update_date" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="planned_progress"
                    name="Planned %"
                    stroke="#1E1B18"
                    strokeWidth={2}
                  />
                  <Line
                    type="monotone"
                    dataKey="actual_progress"
                    name="Actual %"
                    stroke="#E59A1A"
                    strokeWidth={2.5}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center rounded-xl border border-dashed border-stone-300 bg-surface text-xs text-ink-muted">
                Log field progress updates below to plot Planned vs. Actual S-curve trends.
              </div>
            )}
          </div>
        </article>
      </div>

      {/* Log Progress & Expense Forms */}
      <div className="grid gap-6 lg:grid-cols-2">
        <form onSubmit={handleProgressSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-navy">Log Progress Update</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <input
              type="date"
              required
              value={progressForm.update_date}
              onChange={(e) => setProgressForm((p) => ({ ...p, update_date: e.target.value }))}
              className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
            />
            <input
              type="number"
              min="0"
              max="100"
              required
              placeholder="Planned %"
              value={progressForm.planned_progress}
              onChange={(e) => setProgressForm((p) => ({ ...p, planned_progress: e.target.value }))}
              className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
            />
            <input
              type="number"
              min="0"
              max="100"
              required
              placeholder="Actual %"
              value={progressForm.actual_progress}
              onChange={(e) => setProgressForm((p) => ({ ...p, actual_progress: e.target.value }))}
              className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Site notes (e.g., Slab curing completed for Floor 2)"
            value={progressForm.notes}
            onChange={(e) => setProgressForm((p) => ({ ...p, notes: e.target.value }))}
            className="min-h-[42px] w-full rounded-xl border border-stone-300 px-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-orange px-5 text-xs font-bold text-navy hover:bg-orange-hover"
          >
            Save Progress Update
          </button>
        </form>

        <form onSubmit={handleExpenseSubmit} className="space-y-4 rounded-2xl border border-stone-200 bg-white p-6">
          <h2 className="font-display text-lg font-bold text-navy">Log Project Expenditure</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            <select
              value={expenseForm.category}
              onChange={(e) => setExpenseForm((p) => ({ ...p, category: e.target.value }))}
              className="min-h-[42px] rounded-xl border border-stone-300 bg-white px-3 text-sm"
            >
              <option value="Materials">Materials</option>
              <option value="Labour">Labour</option>
              <option value="Equipment">Equipment</option>
              <option value="Permits">Permits</option>
              <option value="Other">Other</option>
            </select>
            <input
              type="number"
              min="1"
              step="0.01"
              required
              placeholder="Amount"
              value={expenseForm.amount}
              onChange={(e) => setExpenseForm((p) => ({ ...p, amount: e.target.value }))}
              className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
            />
            <input
              type="date"
              required
              value={expenseForm.expense_date}
              onChange={(e) => setExpenseForm((p) => ({ ...p, expense_date: e.target.value }))}
              className="min-h-[42px] rounded-xl border border-stone-300 px-3 text-sm"
            />
          </div>
          <input
            type="text"
            placeholder="Description (e.g., 200 Bags OPC 53 Cement invoice)"
            value={expenseForm.description}
            onChange={(e) => setExpenseForm((p) => ({ ...p, description: e.target.value }))}
            className="min-h-[42px] w-full rounded-xl border border-stone-300 px-3 text-sm"
          />
          <button
            type="submit"
            className="min-h-[42px] rounded-xl bg-navy px-5 text-xs font-bold text-white hover:bg-orange hover:text-navy"
          >
            Record Expense
          </button>
        </form>
      </div>

      {/* Tasks & Delay/Budget Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <article className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-8">
          <h2 className="font-display text-lg font-bold text-navy">Project Tasks &amp; Assignments</h2>

          <form onSubmit={handleTaskSubmit} className="mt-4 grid gap-3 rounded-xl bg-surface p-4 sm:grid-cols-4">
            <input
              type="text"
              required
              placeholder="Task title *"
              value={taskForm.title}
              onChange={(e) => setTaskForm((p) => ({ ...p, title: e.target.value }))}
              className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-xs sm:col-span-2"
            />
            <input
              type="text"
              placeholder="Assigned to"
              value={taskForm.assigned_to}
              onChange={(e) => setTaskForm((p) => ({ ...p, assigned_to: e.target.value }))}
              className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-xs"
            />
            <input
              type="date"
              value={taskForm.due_date}
              onChange={(e) => setTaskForm((p) => ({ ...p, due_date: e.target.value }))}
              className="min-h-[40px] rounded-lg border border-stone-300 bg-white px-3 text-xs"
            />
            <label className="flex items-center gap-2 text-xs font-medium text-navy sm:col-span-2">
              <input
                type="checkbox"
                checked={taskForm.is_critical}
                onChange={(e) => setTaskForm((p) => ({ ...p, is_critical: e.target.checked }))}
              />
              Critical Path Task
            </label>
            <button
              type="submit"
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg bg-orange px-4 text-xs font-bold text-navy hover:bg-orange-hover sm:col-span-2"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Task</span>
            </button>
          </form>

          <div className="mt-4 space-y-3">
            {data?.tasks?.length > 0 ? (
              data.tasks.map((t) => (
                <div
                  key={t.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 p-4 text-xs"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-bold text-navy">{t.title}</span>
                      {t.is_critical && (
                        <span className="rounded bg-red-100 px-2 py-0.5 text-[0.65rem] font-bold text-red-800 uppercase">
                          Critical
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-ink-muted">
                      {t.assigned_to ? `Assignee: ${t.assigned_to}` : 'Unassigned'}
                      {t.due_date ? ` • Due: ${t.due_date}` : ''}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status for ${t.title}`}
                      value={t.status}
                      onChange={(e) => handleStatusChange(t.id, e.target.value)}
                      className="min-h-[36px] rounded-lg border border-stone-300 bg-white px-2.5 text-xs font-semibold text-navy"
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="Delayed">Delayed</option>
                    </select>

                    <button
                      type="button"
                      aria-label={`Delete ${t.title}`}
                      onClick={() => handleDeleteTask(t.id)}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-red-700 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-surface p-4 text-center text-xs text-ink-muted">
                No tasks added to this project yet.
              </p>
            )}
          </div>
        </article>

        <article className="rounded-2xl border border-stone-200 bg-white p-6 lg:col-span-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-orange-hover" aria-hidden="true" />
            <h2 className="font-display text-lg font-bold text-navy">
              Rule-Based Alerts &amp; Notices
            </h2>
          </div>
          <div className="mt-4 space-y-3">
            {data?.recommendations?.length > 0 ? (
              data.recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-950"
                >
                  <div className="font-bold uppercase text-orange-hover">
                    {rec.category} ({rec.source_type === 'rule_based' ? 'Rule-Based' : 'AI'})
                  </div>
                  <p className="mt-1 leading-relaxed">{rec.recommendation_text}</p>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-surface p-4 text-xs text-ink-muted">
                Automatic schedule slippage and budget variance recommendations will appear here if
                actual progress lags or spending exceeds budget.
              </p>
            )}
          </div>
        </article>
      </div>
    </div>
  );
}

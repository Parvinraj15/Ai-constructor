import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  BarChart3,
  Edit3,
  Eye,
  FolderKanban,
  FolderPlus,
  MapPin,
  Trash2,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { deleteProject, fetchProjectById, fetchProjects } from '../../services/projectService';

const STATUS_STYLES = {
  Planned: 'bg-stone-100 text-stone-700 border-stone-300',
  'In Progress': 'bg-amber-50 text-amber-900 border-amber-300',
  Delayed: 'bg-red-50 text-red-800 border-red-200',
  Completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  'On Hold': 'bg-stone-200 text-stone-800 border-stone-300',
};

export default function ProjectsPage() {
  const { authMode } = useAuth();
  const [projects, setProjects] = useState([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [detailProject, setDetailProject] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const detailDialogRef = useRef(null);

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchProjects({ search, status: statusFilter });
      setProjects(data?.projects || []);
    } catch (err) {
      setError(err?.message || 'Unable to load projects from the database.');
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter]);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  useEffect(() => {
    const dialog = detailDialogRef.current;
    if (!dialog) return;
    if (detailProject && !dialog.open) dialog.showModal();
    if (!detailProject && dialog.open) dialog.close();
  }, [detailProject]);

  const handleViewDetail = async (projectId) => {
    try {
      const res = await fetchProjectById(projectId);
      setDetailProject(res.project);
    } catch (err) {
      setError(err?.message || 'Unable to load project details.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await deleteProject(deleteTarget.id);
      setDeleteTarget(null);
      await loadProjects();
    } catch (err) {
      setError(err?.message || 'Unable to delete project.');
    }
  };

  return (
    <div className="space-y-6">
      {authMode !== 'jwt' && (
        <div
          role="status"
          className="flex items-start gap-2.5 rounded-2xl border border-orange/40 bg-amber-50 p-4 text-xs text-navy"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-orange-hover" aria-hidden="true" />
          <span>
            You are in UI Preview mode. Sign in with a real account on{' '}
            <Link to="/login" className="font-bold underline">
              /login
            </Link>{' '}
            to persist and manage projects in MySQL.
          </span>
        </div>
      )}

      {/* Search, Filter & Create Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-stone-200 bg-white p-5 sm:flex-row sm:items-center">
        <div className="flex flex-1 flex-wrap items-center gap-3">
          <search className="min-w-[220px] flex-1">
            <label htmlFor="projects-search-input" className="visually-hidden">
              Search projects
            </label>
            <input
              id="projects-search-input"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, city, or type..."
              className="min-h-[44px] w-full rounded-xl border border-stone-300 bg-surface px-4 text-sm text-ink"
            />
          </search>

          <div>
            <label htmlFor="projects-status-filter" className="visually-hidden">
              Filter by status
            </label>
            <select
              id="projects-status-filter"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="min-h-[44px] rounded-xl border border-stone-300 bg-white px-3.5 text-sm font-medium text-ink"
            >
              <option value="">All Statuses</option>
              <option value="Planned">Planned</option>
              <option value="In Progress">In Progress</option>
              <option value="Delayed">Delayed</option>
              <option value="Completed">Completed</option>
              <option value="On Hold">On Hold</option>
            </select>
          </div>
        </div>

        <Link
          to="/dashboard/projects/new"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-xl bg-orange px-5 py-2.5 text-sm font-bold text-navy shadow-sm transition-colors hover:bg-orange-hover"
        >
          <FolderPlus className="h-4 w-4" aria-hidden="true" />
          <span>Create Project</span>
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-2xl border border-red-200 bg-red-50 p-4 text-xs text-red-900"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {/* Projects Grid */}
      {loading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-ink-muted">
          Loading construction projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <FolderKanban className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-xl font-bold text-navy">
            No Construction Projects Found
          </h2>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
            Create your first construction project to track planned budgets, expenses, field
            progress, and AI estimates.
          </p>
          <Link
            to="/dashboard/projects/new"
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-navy px-5 py-2 text-xs font-bold text-white hover:bg-orange hover:text-navy"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>Register First Project</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {projects.map((proj) => (
            <article
              key={proj.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-md"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono text-[0.7rem] font-semibold text-orange-hover uppercase">
                      {proj.project_type} &bull; {proj.construction_quality}
                    </span>
                    <h2 className="mt-1 font-display text-xl font-extrabold text-navy">
                      {proj.project_name}
                    </h2>
                    <p className="mt-1 flex items-center gap-1.5 text-xs text-ink-muted">
                      <MapPin className="h-3.5 w-3.5 text-orange-hover" aria-hidden="true" />
                      <span>{proj.construction_location}</span>
                    </p>
                  </div>

                  <span
                    className={`shrink-0 rounded-full border px-3 py-1 text-xs font-bold ${
                      STATUS_STYLES[proj.status] || STATUS_STYLES.Planned
                    }`}
                  >
                    {proj.status}
                  </span>
                </div>

                <dl className="mt-5 grid grid-cols-2 gap-3 rounded-xl bg-surface p-4 text-xs sm:grid-cols-4">
                  <div>
                    <dt className="text-ink-muted">Built-up</dt>
                    <dd className="mt-0.5 font-mono font-bold text-navy">
                      {Number(proj.built_up_area).toLocaleString()} sq.ft
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Planned Budget</dt>
                    <dd className="mt-0.5 font-mono font-bold text-navy">
                      {Number(proj.planned_budget).toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Actual Spend</dt>
                    <dd className="mt-0.5 font-mono font-bold text-navy">
                      {Number(proj.actual_expenditure || 0).toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Progress</dt>
                    <dd className="mt-0.5 font-mono font-bold text-orange-hover">
                      {proj.actual_progress ?? 0}%
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-stone-100 pt-4">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleViewDetail(proj.id)}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-surface"
                  >
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>View</span>
                  </button>

                  <Link
                    to={`/dashboard/projects/${proj.id}/edit`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy hover:bg-surface"
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Edit</span>
                  </Link>

                  <Link
                    to={`/dashboard/progress?projectId=${proj.id}`}
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-navy px-3 py-1.5 text-xs font-bold text-white hover:bg-orange hover:text-navy"
                  >
                    <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Progress &amp; Tasks</span>
                  </Link>
                </div>

                <button
                  type="button"
                  onClick={() => setDeleteTarget(proj)}
                  aria-label={`Delete ${proj.project_name}`}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Delete</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Delete Confirmation Inline Banner */}
      {deleteTarget && (
        <div
          role="alertdialog"
          aria-labelledby="delete-confirm-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-dark/70 p-4 backdrop-blur-xs"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <h2 id="delete-confirm-title" className="font-display text-xl font-bold text-navy">
              Delete Construction Project?
            </h2>
            <p className="mt-2 text-sm text-ink-muted">
              Are you sure you want to delete <strong>{deleteTarget.project_name}</strong>? This
              removes its associated tasks, expenses, and progress logs from MySQL.
            </p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-[42px] rounded-xl border border-stone-300 px-4 text-sm font-semibold text-ink hover:bg-surface"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="min-h-[42px] rounded-xl bg-red-600 px-4 text-sm font-bold text-white hover:bg-red-700"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Native Project Detail Modal */}
      <dialog
        ref={detailDialogRef}
        aria-labelledby="project-detail-title"
        onClose={() => setDetailProject(null)}
        onClick={(e) => {
          if (e.target === detailDialogRef.current) setDetailProject(null);
        }}
        className="feature-dialog w-full"
      >
        {detailProject && (
          <div className="p-6 sm:p-8">
            <div className="flex items-start justify-between gap-4 border-b border-stone-100 pb-4">
              <div>
                <span className="font-mono text-xs font-semibold text-orange-hover uppercase">
                  {detailProject.project_type} &bull; {detailProject.status}
                </span>
                <h2 id="project-detail-title" className="mt-1 font-display text-2xl font-extrabold text-navy">
                  {detailProject.project_name}
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close project details"
                onClick={() => setDetailProject(null)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-ink hover:bg-surface"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <dl className="mt-5 grid gap-3 text-xs sm:grid-cols-2">
              <div className="rounded-xl bg-surface p-3.5">
                <dt className="text-ink-muted">Location</dt>
                <dd className="mt-1 font-semibold text-navy">{detailProject.construction_location}</dd>
              </div>
              <div className="rounded-xl bg-surface p-3.5">
                <dt className="text-ink-muted">Dimensions &amp; Floors</dt>
                <dd className="mt-1 font-mono font-semibold text-navy">
                  Land: {detailProject.land_area} sq.ft | Built: {detailProject.built_up_area} sq.ft (
                  {detailProject.num_floors} Floors)
                </dd>
              </div>
              <div className="rounded-xl bg-surface p-3.5">
                <dt className="text-ink-muted">Schedule Window</dt>
                <dd className="mt-1 font-mono font-semibold text-navy">
                  {detailProject.start_date} &rarr; {detailProject.expected_completion_date}
                </dd>
              </div>
              <div className="rounded-xl bg-surface p-3.5">
                <dt className="text-ink-muted">Workforce &amp; Quality</dt>
                <dd className="mt-1 font-semibold text-navy">
                  {detailProject.estimated_labour_count} workers &bull;{' '}
                  {detailProject.construction_quality}
                </dd>
              </div>
            </dl>

            {detailProject.material_requirements && (
              <div className="mt-4 rounded-xl border border-stone-200 p-4 text-xs">
                <div className="font-bold text-navy uppercase">Material Requirements</div>
                <p className="mt-1 text-ink-muted">{detailProject.material_requirements}</p>
              </div>
            )}

            <div className="mt-6 flex justify-end gap-3 border-t border-stone-100 pt-4">
              <Link
                to={`/dashboard/progress?projectId=${detailProject.id}`}
                onClick={() => setDetailProject(null)}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-orange px-5 text-xs font-bold text-navy hover:bg-orange-hover"
              >
                <BarChart3 className="h-4 w-4" aria-hidden="true" />
                <span>Manage Tasks &amp; Progress</span>
              </Link>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, Download, FileText, FolderPlus } from 'lucide-react';
import { API_BASE_URL, getStoredToken } from '../../services/apiClient';
import { fetchProjects } from '../../services/projectService';

export default function ReportsPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [downloadingId, setDownloadingId] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchProjects()
      .then((res) => setProjects(res?.projects || []))
      .catch((err) => setError(err?.message || 'Unable to load projects for reporting.'))
      .finally(() => setLoading(false));
  }, []);

  const handleDownloadPdf = async (project) => {
    setError('');
    setDownloadingId(project.id);
    try {
      const token = getStoredToken();
      const response = await fetch(`${API_BASE_URL}/reports/${project.id}`, {
        method: 'GET',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) {
        const contentType = response.headers.get('content-type') || '';
        const errBody = contentType.includes('application/json') ? await response.json() : null;
        throw new Error(errBody?.error || `Failed to generate PDF (HTTP ${response.status}).`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `sb_builders_project_${project.id}_report.pdf`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err?.message || 'Unable to download PDF report.');
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-stone-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy text-orange">
            <FileText className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-display text-xl font-bold text-navy">
              ReportLab PDF Project Reports
            </h2>
            <p className="text-xs text-ink-muted">
              Exports project scope, planned vs. predicted cost, variance, delay risk, SHAP risk
              factors, progress summary, and recommendations.
            </p>
          </div>
        </div>
      </div>

      {error && (
        <div role="alert" className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-900">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-ink-muted">
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
          <FileText className="mx-auto h-10 w-10 text-stone-400" aria-hidden="true" />
          <h3 className="mt-3 font-display text-xl font-bold text-navy">No Projects Found</h3>
          <p className="mx-auto mt-1.5 max-w-md text-sm text-ink-muted">
            Register a construction project in MySQL first to generate and download ReportLab PDF
            reports.
          </p>
          <Link
            to="/dashboard/projects/new"
            className="mt-5 inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-orange px-5 py-2 text-xs font-bold text-navy"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>Create Project</span>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projects.map((proj) => (
            <article
              key={proj.id}
              className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-6 shadow-xs"
            >
              <div>
                <span className="font-mono text-[0.7rem] font-semibold text-orange-hover uppercase">
                  {proj.project_type} &bull; {proj.status}
                </span>
                <h3 className="mt-1 font-display text-lg font-bold text-navy">
                  {proj.project_name}
                </h3>

                <dl className="mt-4 grid grid-cols-2 gap-3 rounded-xl bg-surface p-3.5 text-xs">
                  <div>
                    <dt className="text-ink-muted">Planned Budget</dt>
                    <dd className="mt-0.5 font-mono font-bold text-navy">
                      {Number(proj.planned_budget).toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Predicted Cost</dt>
                    <dd className="mt-0.5 font-mono font-bold text-navy">
                      {proj.predicted_cost !== null
                        ? Number(proj.predicted_cost).toLocaleString()
                        : 'Not run'}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-muted">Delay Risk</dt>
                    <dd className="mt-0.5 font-semibold text-navy">
                      {proj.delay_risk_level || 'Not assessed'}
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

              <button
                type="button"
                disabled={downloadingId === proj.id}
                onClick={() => handleDownloadPdf(proj)}
                className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-xs font-bold text-white transition-colors hover:bg-orange hover:text-navy disabled:opacity-60"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>
                  {downloadingId === proj.id ? 'Generating PDF...' : 'Download PDF Report'}
                </span>
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

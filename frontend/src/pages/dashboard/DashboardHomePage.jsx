import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Bell,
  Calculator,
  DollarSign,
  FolderKanban,
  FolderPlus,
  Info,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { fetchDashboardSummary } from '../../services/authService';

const KPI_CONFIG = [
  { key: 'total_projects', label: 'Total Projects', icon: FolderKanban, format: (v) => v },
  { key: 'planned_budget', label: 'Planned Budget', icon: Wallet, format: (v) => v },
  {
    key: 'predicted_cost',
    label: 'Predicted Construction Cost',
    icon: Calculator,
    format: (v) => v,
  },
  { key: 'actual_expenditure', label: 'Actual Expenditure', icon: DollarSign, format: (v) => v },
  {
    key: 'average_progress',
    label: 'Average Project Progress',
    icon: TrendingUp,
    format: (v) => v,
  },
  {
    key: 'high_risk_projects',
    label: 'High-Risk Projects',
    icon: AlertTriangle,
    format: (v) => v,
  },
];

const RISK_COLORS = {
  Low: '#0F766E',
  Medium: '#E59A1A',
  High: '#DC2626',
};

export default function DashboardHomePage() {
  const [loading, setLoading] = useState(true);
  const [apiNotice, setApiNotice] = useState('');
  const [dashboard, setDashboard] = useState({
    stats: null,
    costComparison: [],
    progressSeries: [],
    delayDistribution: [],
    recentProjects: [],
    highRiskAlerts: [],
    notifications: [],
  });

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      try {
        const res = await fetchDashboardSummary();
        if (!active) return;
        setDashboard({
          stats: res?.stats || null,
          costComparison: res?.cost_comparison || [],
          progressSeries: res?.progress_series || [],
          delayDistribution: res?.delay_distribution || [],
          recentProjects: res?.recent_projects || [],
          highRiskAlerts: res?.high_risk_alerts || [],
          notifications: res?.notifications || [],
        });
        setApiNotice('');
      } catch (err) {
        if (!active) return;
        setApiNotice(
          err?.message ||
            'MySQL / Flask dashboard API is not connected yet (Stage 3 & Stage 8). Showing empty unfabricated state.'
        );
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-7">
      {/* Honest API Connection Status Banner */}
      {apiNotice && (
        <div
          role="status"
          className="flex flex-col justify-between gap-4 rounded-2xl border border-orange/45 bg-amber-50 p-4 text-sm text-navy sm:flex-row sm:items-center"
        >
          <div className="flex items-start gap-3">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-orange-hover" aria-hidden="true" />
            <div>
              <p className="font-bold">Live Database API Not Yet Connected (Stage 2 Layout View)</p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {apiNotice} No fake or hardcoded numbers are displayed.
              </p>
            </div>
          </div>
          <Link
            to="/dashboard/projects/new"
            className="inline-flex min-h-[40px] shrink-0 items-center gap-2 rounded-xl bg-navy px-4 py-2 text-xs font-bold text-white transition-colors hover:bg-orange hover:text-navy"
          >
            <FolderPlus className="h-4 w-4" aria-hidden="true" />
            <span>Preview Create Project</span>
          </Link>
        </div>
      )}

      {/* 6 Required KPI Cards */}
      <section aria-label="Portfolio Statistics">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {KPI_CONFIG.map((item) => {
            const Icon = item.icon;
            const rawVal = dashboard.stats?.[item.key];
            const displayVal = loading
              ? 'Loading...'
              : rawVal !== undefined && rawVal !== null
                ? item.format(rawVal)
                : '0 (Awaiting API)';

            return (
              <article
                key={item.key}
                className="flex items-start justify-between rounded-2xl border border-stone-200 bg-white p-5 shadow-xs"
              >
                <div>
                  <p className="text-xs font-semibold tracking-wide text-ink-muted uppercase">
                    {item.label}
                  </p>
                  <p className="mt-2 font-mono text-2xl font-bold text-navy">{displayVal}</p>
                </div>
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-surface text-orange-hover">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3 Required Analytics Charts */}
      <section aria-label="Analytics Charts" className="grid gap-6 lg:grid-cols-12">
        {/* Cost Comparison Chart */}
        <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-5">
          <h2 className="font-display text-lg font-bold text-navy">Cost Comparison Chart</h2>
          <p className="text-xs text-ink-muted">
            Planned Budget vs. AI Predicted Cost vs. Actual Expenditure
          </p>
          <div className="mt-4 h-64 w-full">
            {dashboard.costComparison.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={dashboard.costComparison}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="planned" fill="#1E1B18" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="predicted" fill="#E59A1A" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="actual" fill="#57534E" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-surface/60 p-6 text-center">
                <Calculator className="h-7 w-7 text-stone-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-navy">
                  No Cost Comparison Data Yet
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Populates from MySQL projects &amp; trained ML cost models (Stages 3–5).
                </p>
              </div>
            )}
          </div>
        </article>

        {/* Project Progress Chart */}
        <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-4">
          <h2 className="font-display text-lg font-bold text-navy">Project Progress Chart</h2>
          <p className="text-xs text-ink-muted">Planned vs. Actual Completion Trajectory</p>
          <div className="mt-4 h-64 w-full">
            {dashboard.progressSeries.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={dashboard.progressSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E7E5E4" />
                  <XAxis dataKey="period" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="planned" stroke="#1E1B18" strokeWidth={2} />
                  <Line type="monotone" dataKey="actual" stroke="#E59A1A" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-surface/60 p-6 text-center">
                <TrendingUp className="h-7 w-7 text-stone-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-navy">
                  No Progress History Yet
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Populates as task updates &amp; site logs are saved to MySQL.
                </p>
              </div>
            )}
          </div>
        </article>

        {/* Delay Risk Distribution Chart */}
        <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-3">
          <h2 className="font-display text-lg font-bold text-navy">Delay Risk Chart</h2>
          <p className="text-xs text-ink-muted">Portfolio Risk Tier Breakdown</p>
          <div className="mt-4 h-64 w-full">
            {dashboard.delayDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={dashboard.delayDistribution}
                    dataKey="count"
                    nameKey="tier"
                    innerRadius={45}
                    outerRadius={75}
                    paddingAngle={4}
                  >
                    {dashboard.delayDistribution.map((entry) => (
                      <Cell key={entry.tier} fill={RISK_COLORS[entry.tier] || '#57534E'} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-stone-300 bg-surface/60 p-6 text-center">
                <AlertTriangle className="h-7 w-7 text-stone-400" aria-hidden="true" />
                <p className="mt-2 text-sm font-semibold text-navy">
                  No Risk Predictions Yet
                </p>
                <p className="mt-1 text-xs text-ink-muted">
                  Populates once delay classifiers run in Stage 6.
                </p>
              </div>
            )}
          </div>
        </article>
      </section>

      {/* Recent Projects Table + Alerts & Notifications */}
      <section className="grid gap-6 lg:grid-cols-12">
        <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs lg:col-span-7">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-lg font-bold text-navy">Recent Projects</h2>
            <Link
              to="/dashboard/projects"
              className="text-xs font-semibold text-orange-hover hover:underline"
            >
              View All Projects
            </Link>
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="recent-projects-caption"
            className="mt-4 overflow-x-auto"
          >
            <table className="w-full text-left text-sm">
              <caption id="recent-projects-caption" className="visually-hidden">
                Recent construction projects from database
              </caption>
              <thead>
                <tr className="border-b border-stone-200 text-xs font-semibold text-ink-muted uppercase">
                  <th scope="col" className="py-2.5 pr-4">
                    Project Name
                  </th>
                  <th scope="col" className="py-2.5 pr-4">
                    Planned Budget
                  </th>
                  <th scope="col" className="py-2.5 pr-4">
                    Progress
                  </th>
                  <th scope="col" className="py-2.5">
                    Delay Risk
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {dashboard.recentProjects.length > 0 ? (
                  dashboard.recentProjects.map((proj) => (
                    <tr key={proj.id}>
                      <th scope="row" className="py-3 pr-4 font-semibold text-navy">
                        {proj.name}
                      </th>
                      <td className="py-3 pr-4 font-mono text-xs">{proj.planned_budget}</td>
                      <td className="py-3 pr-4 font-mono text-xs">{proj.progress}%</td>
                      <td className="py-3 text-xs font-semibold">{proj.delay_risk}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-xs text-ink-muted">
                      No project records returned from database yet. Connect Stage 3 Flask + MySQL
                      to create and inspect live projects.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </article>

        <div className="space-y-6 lg:col-span-5">
          <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-navy">
                High-Risk Project Alerts
              </h2>
            </div>
            {dashboard.highRiskAlerts.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs">
                {dashboard.highRiskAlerts.map((alert, idx) => (
                  <li key={idx} className="rounded-lg bg-red-50 p-3 text-red-900">
                    {alert.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl bg-surface p-4 text-xs text-ink-muted">
                No active high-risk alerts from the database. Alerts trigger automatically when
                delay risk is classified as High or expenditure exceeds planned budget.
              </p>
            )}
          </article>

          <article className="rounded-2xl border border-stone-200 bg-white p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-orange-hover" aria-hidden="true" />
              <h2 className="font-display text-lg font-bold text-navy">Recent Notifications</h2>
            </div>
            {dashboard.notifications.length > 0 ? (
              <ul className="mt-3 space-y-2 text-xs">
                {dashboard.notifications.map((note, idx) => (
                  <li key={idx} className="rounded-lg bg-surface p-3 text-ink">
                    {note.message}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 rounded-xl bg-surface p-4 text-xs text-ink-muted">
                No notifications recorded yet. Task deadlines, material price changes, and ML
                evaluations will appear here once Stage 3+ APIs are active.
              </p>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}

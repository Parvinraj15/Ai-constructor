import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  BarChart3,
  Calculator,
  ExternalLink,
  FileText,
  FolderKanban,
  FolderPlus,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  UserCircle,
  X,
} from 'lucide-react';
import BrandLogo from '../components/common/BrandLogo';
import { useAuth } from '../context/AuthContext';

const SIDEBAR_LINKS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard, end: true },
  { label: 'My Projects', to: '/dashboard/projects', icon: FolderKanban, end: true },
  { label: 'Create Project', to: '/dashboard/projects/new', icon: FolderPlus, end: true },
  { label: 'Cost Estimation', to: '/dashboard/cost-estimation', icon: Calculator, end: true },
  { label: 'Delay Prediction', to: '/dashboard/delay-prediction', icon: AlertTriangle, end: true },
  { label: 'Material Prices', to: '/dashboard/materials', icon: Package, end: true },
  { label: 'Progress Tracking', to: '/dashboard/progress', icon: BarChart3, end: true },
  { label: 'Reports', to: '/dashboard/reports', icon: FileText, end: true },
  { label: 'Profile', to: '/dashboard/profile', icon: UserCircle, end: true },
];

export default function DashboardLayout() {
  const { user, authMode, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const activeNav = SIDEBAR_LINKS.find((item) =>
    item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)
  );
  const pageTitle = location.pathname.endsWith('/edit')
    ? 'Edit Project'
    : activeNav?.label || 'Dashboard';

  useEffect(() => {
    document.title = `${pageTitle} | Vivega Builders`;
    setMobileDrawerOpen(false);
  }, [location.pathname, pageTitle]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileDrawerOpen(false);
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  const renderSidebarNav = (onNavigate) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        <div className="border-b border-white/10 px-5 py-5">
          <Link to="/" className="inline-block rounded-lg">
            <BrandLogo compact />
          </Link>
        </div>

        <nav aria-label="Dashboard Navigation" className="mt-4 px-3">
          <ul className="space-y-1">
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.to}>
                  <NavLink
                    to={item.to}
                    end={item.end}
                    onClick={onNavigate}
                    className={({ isActive }) =>
                      `flex min-h-[44px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
                        isActive
                          ? 'bg-orange font-bold text-navy shadow-md shadow-orange/20'
                          : 'text-stone-300 hover:bg-white/10 hover:text-white'
                      }`
                    }
                  >
                    <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </NavLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="mb-3 rounded-xl border border-white/10 bg-navy-dark/70 px-3.5 py-2.5 text-xs">
          <div className="font-semibold text-white truncate">{user?.full_name}</div>
          <div className="truncate text-stone-400">{user?.email}</div>
        </div>

        <button
          type="button"
          onClick={handleLogout}
          className="flex min-h-[44px] w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200"
        >
          <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-[100dvh] bg-surface text-ink">
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden w-68 shrink-0 border-r border-white/10 bg-navy text-white lg:block">
        <div className="sticky top-0 h-[100dvh] overflow-y-auto">{renderSidebarNav()}</div>
      </aside>

      {/* Mobile Slide-Out Sidebar Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-navy-dark/70 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              aria-label="Mobile Dashboard Sidebar"
              className="relative z-10 h-full w-72 overflow-y-auto bg-navy text-white shadow-2xl"
            >
              <button
                type="button"
                aria-label="Close sidebar menu"
                onClick={() => setMobileDrawerOpen(false)}
                className="absolute right-3 top-4 inline-flex h-10 w-10 items-center justify-center rounded-lg text-stone-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
              {renderSidebarNav(() => setMobileDrawerOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 px-4 py-3.5 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileDrawerOpen(true)}
                aria-label="Open dashboard menu"
                className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border border-stone-300 bg-white text-navy hover:bg-surface lg:hidden"
              >
                <Menu className="h-5 w-5" aria-hidden="true" />
              </button>

              <div>
                <h1 className="font-display text-xl font-extrabold text-navy sm:text-2xl">
                  {pageTitle}
                </h1>
                <p className="text-xs text-ink-muted">
                  Vivega Builders &mdash; Construction Intelligence Workspace
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <span
                className={`rounded-full px-3 py-1 font-mono text-[0.7rem] font-semibold ${
                  authMode === 'jwt'
                    ? 'border border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border border-amber-300 bg-amber-50 text-amber-900'
                }`}
              >
                {authMode === 'jwt' ? 'Flask JWT Session' : 'Stage 2 UI Preview'}
              </span>

              <Link
                to="/"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-semibold text-navy transition-colors hover:border-orange hover:bg-surface"
              >
                <span>Public Site</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

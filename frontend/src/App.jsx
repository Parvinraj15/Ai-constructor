import { lazy, Suspense, useMemo, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import Navbar from './components/common/Navbar';
import ProtectedRoute from './components/common/ProtectedRoute';
import { AuthProvider } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import LandingPage from './pages/LandingPage';
import { useActiveSection } from './hooks/useActiveSection';
import { NAV_SECTIONS } from './data/landingContent';

const DashboardLayout = lazy(() => import('./layouts/DashboardLayout'));
const DashboardHomePage = lazy(() => import('./pages/dashboard/DashboardHomePage'));
const ProjectsPage = lazy(() => import('./pages/dashboard/ProjectsPage'));
const ProjectFormPage = lazy(() => import('./pages/dashboard/ProjectFormPage'));
const MaterialsPage = lazy(() => import('./pages/dashboard/MaterialsPage'));
const ProgressPage = lazy(() => import('./pages/dashboard/ProgressPage'));
const CostEstimationPage = lazy(() => import('./pages/dashboard/CostEstimationPage'));
const DelayPredictionPage = lazy(() => import('./pages/dashboard/DelayPredictionPage'));
const ReportsPage = lazy(() => import('./pages/dashboard/ReportsPage'));
const ProfilePage = lazy(() =>
  import('./pages/dashboard/DashboardModulePages').then((m) => ({ default: m.ProfilePage }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      className="flex min-h-[50dvh] items-center justify-center bg-surface text-sm font-semibold text-navy"
    >
      Loading workspace...
    </div>
  );
}

function AppShell() {
  const location = useLocation();
  const isLanding = location.pathname === '/';
  const isDashboard = location.pathname.startsWith('/dashboard');
  const sectionIds = useMemo(() => NAV_SECTIONS.map((s) => s.id), []);
  const { activeSection, isScrolled } = useActiveSection(sectionIds, isLanding);
  const [selectedFeature, setSelectedFeature] = useState(null);

  return (
    <div className="min-h-[100dvh] bg-white text-ink">
      <a
        href="#main-content"
        className="visually-hidden fixed left-4 top-4 z-[60] rounded-lg bg-orange px-4 py-2.5 text-sm font-bold text-navy shadow-lg"
      >
        Skip to main content
      </a>

      {!isDashboard && (
        <Navbar
          activeSection={activeSection}
          isScrolled={isScrolled}
          onSelectFeature={setSelectedFeature}
        />
      )}

      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route
            path="/"
            element={
              <LandingPage
                selectedFeature={selectedFeature}
                onSelectFeature={setSelectedFeature}
              />
            }
          />
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/register" element={<AuthPage initialMode="register" />} />
          <Route path="/forgot-password" element={<AuthPage initialMode="forgot" />} />

          {/* Protected Dashboard Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<DashboardHomePage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/new" element={<ProjectFormPage />} />
            <Route path="projects/:id/edit" element={<ProjectFormPage />} />
            <Route path="cost-estimation" element={<CostEstimationPage />} />
            <Route path="delay-prediction" element={<DelayPredictionPage />} />
            <Route path="materials" element={<MaterialsPage />} />
            <Route path="progress" element={<ProgressPage />} />
            <Route path="reports" element={<ReportsPage />} />
            <Route path="profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </div>
  );
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AuthProvider>
        <BrowserRouter>
          <AppShell />
        </BrowserRouter>
      </AuthProvider>
    </MotionConfig>
  );
}

import { lazy, Suspense } from 'react';
import { createBrowserRouter, Navigate, useLocation } from 'react-router-dom';

import { AppShell } from '@/app/layouts/AppShell';
import { LandingPage } from '@/app/routes/LandingPage';
import { LoginPage } from '@/app/routes/LoginPage';
import { NotFoundPage } from '@/app/routes/NotFoundPage';
import { RouteErrorBoundary } from '@/app/routes/RouteErrorBoundary';
import { Skeleton } from '@/components/ui/Skeleton';

const OverviewPage = lazy(() => import('@/features/overview/OverviewPage'));
const FunnelsPage = lazy(() => import('@/features/funnels/FunnelsPage'));
const ExperimentsPage = lazy(
  () => import('@/features/experiments/ExperimentsPage'),
);
const CustomersPage = lazy(() => import('@/features/customers/CustomersPage'));
const CustomerProfilePage = lazy(
  () => import('@/features/customers/CustomerProfilePage'),
);
const ReportsPage = lazy(() => import('@/features/reports/ReportsPage'));
const ReportDetailPage = lazy(
  () => import('@/features/reports/ReportDetailPage'),
);
const SettingsPage = lazy(() => import('@/features/settings/SettingsPage'));

export const router = createBrowserRouter([
  {
    element: <LandingPage />,
    errorElement: <RouteErrorBoundary />,
    path: '/',
  },
  {
    element: <LoginPage />,
    errorElement: <RouteErrorBoundary />,
    path: '/auth/login',
  },
  {
    element: (
      <ProtectedRoute>
        <AppShell />
      </ProtectedRoute>
    ),
    errorElement: <RouteErrorBoundary />,
    path: '/app',
    children: [
      { element: <Navigate replace to="/app/overview" />, index: true },
      {
        element: withSuspense(<OverviewPage />),
        path: 'overview',
      },
      {
        element: withSuspense(<FunnelsPage />),
        path: 'funnels',
      },
      {
        element: withSuspense(<ExperimentsPage />),
        path: 'experiments',
      },
      {
        element: withSuspense(<CustomersPage />),
        path: 'customers',
      },
      {
        element: withSuspense(<CustomerProfilePage />),
        path: 'customers/:customerId',
      },
      {
        element: withSuspense(<ReportsPage />),
        path: 'reports',
      },
      {
        element: withSuspense(<ReportDetailPage />),
        path: 'reports/:reportId',
      },
      {
        element: withSuspense(<SettingsPage />),
        path: 'settings',
      },
    ],
  },
  {
    element: <NotFoundPage />,
    path: '*',
  },
]);

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const isAuthenticated =
    window.localStorage.getItem('northstar-session') === 'demo';

  if (!isAuthenticated) {
    return (
      <Navigate replace state={{ from: location.pathname }} to="/auth/login" />
    );
  }

  return children;
}

function withSuspense(element: React.ReactNode) {
  return (
    <Suspense
      fallback={
        <div className="grid gap-4">
          <Skeleton variant="card" />
          <Skeleton variant="chart" />
        </div>
      }
    >
      {element}
    </Suspense>
  );
}

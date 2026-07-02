import { createBrowserRouter, RouterProvider, Navigate } from 'react-router-dom';
import ThemeProvider from './theme/ThemeProvider.jsx';
import ToastProvider from './components/Toast.jsx';
import Layout from './components/Layout.jsx';
import { isAuthenticated, getCurrentUserRole } from './utils/index.js';

/* ── Page imports ── */
import LandingPage from './pages/LandingPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import BlogListPage from './pages/BlogListPage.jsx';
import BlogDetailPage from './pages/BlogDetailPage.jsx';
import BlogEditorPage from './pages/BlogEditorPage.jsx';
import AdminDashboardPage from './pages/AdminDashboardPage.jsx';
import UserManagementPage from './pages/UserManagementPage.jsx';

/* ───────────────────────────────────────────
   Auth / admin guard wrappers
   ─────────────────────────────────────────── */

/**
 * Wraps a protected route — redirects to /login if not authenticated.
 *
 * @param {{ children: import('react').ReactNode }} props
 * @returns {JSX.Element}
 */
function RequireAuth({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  return children;
}

/**
 * Wraps an admin-only route — redirects to /blogs if not admin.
 *
 * @param {{ children: import('react').ReactNode }} props
 * @returns {JSX.Element}
 */
function RequireAdmin({ children }) {
  if (!isAuthenticated()) {
    return <Navigate to="/login" replace />;
  }
  if (getCurrentUserRole() !== 'admin') {
    return <Navigate to="/blogs" replace />;
  }
  return children;
}

/**
 * Redirects authenticated users away from auth pages (login/register).
 *
 * @param {{ children: import('react').ReactNode }} props
 * @returns {JSX.Element}
 */
function RedirectIfAuth({ children }) {
  if (isAuthenticated()) {
    return <Navigate to="/blogs" replace />;
  }
  return children;
}

/* ───────────────────────────────────────────
   Router — single source of routing
   ─────────────────────────────────────────── */

const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      /* ── Public routes ── */
      {
        path: '/',
        element: <LandingPage />,
      },
      {
        path: '/login',
        element: (
          <RedirectIfAuth>
            <LoginPage />
          </RedirectIfAuth>
        ),
      },
      {
        path: '/register',
        element: (
          <RedirectIfAuth>
            <RegisterPage />
          </RedirectIfAuth>
        ),
      },

      /* ── Protected routes (auth required) ── */
      {
        path: '/blogs',
        element: (
          <RequireAuth>
            <BlogListPage />
          </RequireAuth>
        ),
      },
      {
        path: '/blog/:id',
        element: (
          <RequireAuth>
            <BlogDetailPage />
          </RequireAuth>
        ),
      },
      {
        path: '/blog/new',
        element: (
          <RequireAuth>
            <BlogEditorPage />
          </RequireAuth>
        ),
      },
      {
        path: '/blog/:id/edit',
        element: (
          <RequireAuth>
            <BlogEditorPage />
          </RequireAuth>
        ),
      },

      /* ── Admin-only routes ── */
      {
        path: '/admin',
        element: (
          <RequireAdmin>
            <AdminDashboardPage />
          </RequireAdmin>
        ),
      },
      {
        path: '/users',
        element: (
          <RequireAdmin>
            <UserManagementPage />
          </RequireAdmin>
        ),
      },

      /* ── Catch-all → landing ── */
      {
        path: '*',
        element: <Navigate to="/" replace />,
      },
    ],
  },
]);

/* ───────────────────────────────────────────
   App root
   ─────────────────────────────────────────── */

/**
 * App — the root component.
 *
 * Wraps the router in ThemeProvider > ToastProvider so every
 * descendant has access to theming and toast notifications.
 *
 * @returns {JSX.Element}
 */
export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <RouterProvider router={router} />
      </ToastProvider>
    </ThemeProvider>
  );
}

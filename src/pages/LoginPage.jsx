import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { login, isAuthenticated, getCurrentUserRole } from '../utils/index.js';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';

/**
 * LoginPage — sign-in form at /login.
 *
 * Redirects already-authenticated users: admin → /admin, user → /blogs.
 * On successful login, navigates based on the returned role.
 *
 * @returns {JSX.Element}
 */
export default function LoginPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /* ── Already authenticated? ── */
  if (isAuthenticated()) {
    const role = getCurrentUserRole();
    return <Navigate to={role === 'admin' ? '/admin' : '/blogs'} replace />;
  }

  /**
   * Handle form submission.
   *
   * @param {import('react').FormEvent<HTMLFormElement>} e
   */
  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await login(username, password);

      if (!result.success) {
        setError(result.error || 'Login failed');
        return;
      }

      /* Navigate based on role returned in the session */
      const role = result.session?.role || getCurrentUserRole();
      navigate(role === 'admin' ? '/admin' : '/blogs', { replace: true });
    } catch (err) {
      console.error('LoginPage.handleSubmit:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-20 px-4">
      <Card padding="lg">
        <h1 className="text-2xl font-bold text-foreground">Welcome Back</h1>
        <p className="text-muted mt-1 mb-6">Sign in to your account</p>

        {error && (
          <div className="mb-4">
            <Alert variant="error" message={error} />
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate>
          <FormField label="Username" name="username" required>
            {({ id, ...inputProps }) => (
              <input
                id={id}
                type="text"
                autoFocus
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                {...inputProps}
              />
            )}
          </FormField>

          <FormField label="Password" name="password" required className="mt-4">
            {({ id, ...inputProps }) => (
              <input
                id={id}
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                {...inputProps}
              />
            )}
          </FormField>

          <div className="mt-6">
            <Button
              type="submit"
              variant="primary"
              loading={loading}
              className="w-full"
            >
              Sign In
            </Button>
          </div>
        </form>

        <div className="mt-6">
          <Alert variant="info" message="Demo: username 'admin' / password 'admin123'" />
        </div>

        <p className="mt-6 text-center text-sm text-muted">
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-medium text-primary-500 hover:text-primary-400 transition-colors"
          >
            Sign up
          </Link>
        </p>
      </Card>
    </div>
  );
}

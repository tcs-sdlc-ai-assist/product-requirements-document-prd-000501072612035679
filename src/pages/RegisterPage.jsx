import { useState } from 'react';
import { useNavigate, Navigate, Link } from 'react-router-dom';
import { register, isAuthenticated } from '../utils/index.js';
import Card from '../components/Card.jsx';
import Button from '../components/Button.jsx';
import FormField from '../components/FormField.jsx';
import Alert from '../components/Alert.jsx';

/**
 * RegisterPage — sign-up form at /register.
 *
 * Redirects already-authenticated users to /blogs.
 * On successful registration, navigates to /blogs.
 *
 * @returns {JSX.Element}
 */
export default function RegisterPage() {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  /* ── Already authenticated? ── */
  if (isAuthenticated()) {
    return <Navigate to="/blogs" replace />;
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
      const result = await register(username, password);

      if (!result.success) {
        setError(result.error || 'Registration failed');
        return;
      }

      navigate('/blogs', { replace: true });
    } catch (err) {
      console.error('RegisterPage.handleSubmit:', err);
      setError('An unexpected error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-md mx-auto mt-20 px-4">
      <Card padding="lg">
        <h1 className="text-2xl font-bold text-foreground">Create Account</h1>
        <p className="text-muted mt-1 mb-6">Start writing today</p>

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
                minLength={3}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Choose a username (min 3 characters)"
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
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Choose a password (min 6 characters)"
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
              Create Account
            </Button>
          </div>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-medium text-primary-500 hover:text-primary-400 transition-colors"
          >
            Sign in
          </Link>
        </p>
      </Card>
    </div>
  );
}

import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { getErrorMessage } from '../utils/format';

export function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      showToast(`Welcome back, ${user.name}.`);
      navigate(user.role === 'admin' && redirectTo === '/' ? '/admin' : redirectTo, {
        replace: true,
      });
    } catch (err) {
      setError(getErrorMessage(err, 'Invalid email or password.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container-site flex min-h-[75vh] items-center justify-center py-14">
      <div className="w-full max-w-md rounded-card border border-border bg-surface p-7 sm:p-9">
        <p className="eyebrow">Welcome back</p>
        <h1 className="editorial-heading mt-2 text-3xl">Sign in to BiteBox</h1>
        <p className="mt-2 text-sm text-muted">
          Track orders, manage saved addresses, and enjoy faster checkout.
        </p>

        {error && (
          <div className="mt-5 rounded-control border border-terracotta/40 bg-terracotta/10 px-4 py-3 text-xs text-terracotta-dark">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
          />
          <Button type="submit" fullWidth size="lg" loading={loading}>
            Sign in
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-muted">
          New to BiteBox?{' '}
          <Link to="/register" className="font-medium text-forest hover:underline">
            Create an account
          </Link>
        </p>

        <div className="mt-6 rounded-control border border-border bg-ivory p-3.5 text-xs text-muted">
          <p className="font-medium text-charcoal">Demo accounts (after running seed):</p>
          <p className="mt-1">Customer: ananya@example.com / Password@123</p>
          <p>Admin: admin@bitebox.in / Admin@12345</p>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const user = await login(email, password);
      if (user) {
        showToast(`Welcome back, ${user.fullName}!`, 'success');
        // Navigate to the generic dashboard entry, which will then redirect based on role.
        navigate('/app/dashboard', { replace: true });
      } else {
        // This case might not be reached if apiClient throws an error, but it's good for safety.
        showToast('Invalid email or password.', 'error');
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "An unknown login error occurred.";
      showToast(errorMessage, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl hover:shadow-2xl transition-shadow duration-300">
        <div className="text-center mb-8">
          <Link to="/" className="text-4xl font-bold text-sky-700">
            OPAIMS <span className="text-yellow-500">2</span>
          </Link>
          <h2 className="mt-2 text-2xl font-semibold text-gray-700">Sign in to your account</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block w-full px-4 py-3 border border-gray-300 rounded-md shadow-sm focus:ring-2 focus:ring-sky-400 focus:border-sky-400 sm:text-sm transition-all duration-150"
              placeholder="••••••••"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                className="h-4 w-4 text-sky-600 focus:ring-sky-500 border-gray-300 rounded"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
                Remember me
              </label>
            </div>
            <div className="text-sm">
              <Link to="/forgot-password" className="font-medium text-sky-600 hover:text-sky-500"> {/* Placeholder link */}
                Forgot your password?
              </Link>
            </div>
          </div>

          <div>
            <Button type="submit" fullWidth variant="secondary" size="lg" disabled={isLoading}>
              {isLoading ? 'Signing In...' : 'Sign In'}
            </Button>
          </div>
        </form>
        <p className="mt-8 text-center text-sm text-gray-600">
          Not a member?{' '}
          <Link to="/register" className="font-medium text-sky-600 hover:text-sky-500">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
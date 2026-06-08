import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Mail, Lock, Loader, ArrowRight } from 'lucide-react';
import Notification from '../components/Notification';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [notification, setNotification] = useState(null);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleDemoLogin = async (email) => {
    const demoCredentials = {
      email,
      password: 'password123',
    };
    setFormData(demoCredentials);
    
    setLoading(true);
    const result = await login(demoCredentials);
    setLoading(false);

    if (result.success) {
      setNotification({ type: 'success', message: 'Logged in successfully! Redirecting...' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } else {
      setNotification({ type: 'error', message: result.error });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      setNotification({ type: 'error', message: 'Please fill in all fields' });
      return;
    }

    setLoading(true);
    const result = await login(formData);
    setLoading(false);

    if (result.success) {
      setNotification({ type: 'success', message: 'Logged in successfully! Redirecting...' });
      setTimeout(() => {
        navigate('/dashboard');
      }, 1000);
    } else {
      setNotification({ type: 'error', message: result.error });
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center bg-slate-950 px-4 py-12 overflow-hidden">
      {/* Background radial glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-brand-900/10 blur-[120px] animate-pulse-glow" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-emerald-900/10 blur-[120px] animate-pulse-glow" />

      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight bg-gradient-to-r from-brand-400 via-sky-400 to-emerald-400 bg-clip-text text-transparent">
            TaskSphere
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            Sign in to access your secure dashboard and manage tasks
          </p>
        </div>

        <div className="glass-premium rounded-2xl p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email input */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Email Address
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Mail className="h-5 w-5" />
                </span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="john@example.com"
                  className="block w-full pl-10 pr-3 py-3 border border-slate-800 rounded-xl bg-slate-950/60 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all"
                  required
                />
              </div>
            </div>

            {/* Password input */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Password
                </label>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-500">
                  <Lock className="h-5 w-5" />
                </span>
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                  className="block w-full pl-10 pr-3 py-3 border border-slate-800 rounded-xl bg-slate-950/60 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all"
                  required
                />
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 px-4 bg-gradient-to-r from-brand-600 to-sky-600 hover:from-brand-500 hover:to-sky-500 text-white font-semibold rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 focus:ring-offset-slate-950 shadow-lg hover:shadow-brand-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader className="h-5 w-5 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-5 w-5" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Login Buttons */}
          <div className="mt-8 border-t border-slate-800/60 pt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 text-center mb-3">
              Quick Test Accounts
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => handleDemoLogin('user@gmail.com')}
                className="py-2.5 px-3 bg-slate-900/40 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 rounded-xl transition-all cursor-pointer text-center flex flex-col gap-1 items-center"
              >
                <span className="font-bold text-brand-400">Demo User</span>
                <span className="text-[10px] text-slate-500">user@gmail.com</span>
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin('admin@gmail.com')}
                className="py-2.5 px-3 bg-slate-900/40 hover:bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-medium text-slate-300 rounded-xl transition-all cursor-pointer text-center flex flex-col gap-1 items-center"
              >
                <span className="font-bold text-rose-400">Demo Admin</span>
                <span className="text-[10px] text-slate-500">admin@gmail.com</span>
              </button>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-400">
              Don't have an account?{' '}
              <Link to="/register" className="font-semibold text-brand-400 hover:text-brand-300 transition-colors">
                Sign Up
              </Link>
            </p>
          </div>
        </div>
      </div>

      {notification && (
        <Notification
          type={notification.type}
          message={notification.message}
          onClose={() => setNotification(null)}
        />
      )}
    </div>
  );
};

export default Login;

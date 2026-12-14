import React, { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useErrorLogs } from '../context/ErrorLogContext';
import { PageHeader, GlassCard, GradientButton, OutlineButton } from '../components/ui';
import { UserPlus, LogIn, Key, UserCheck, LogOut, Shield } from 'lucide-react';

export default function AuthPage() {
  const { token, user, login, logout } = useAuth();
  const { showToast } = useErrorLogs();

  const [activeTab, setActiveTab] = useState('login');

  // Signup State
  const [signupForm, setSignupForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'analyst',
  });

  // Login State
  const [loginForm, setLoginForm] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/signup', signupForm);
      if (res.data?.success) {
        login(res.data.data.token, res.data.data.user);
        showToast('Signup successful! Session token issued.', 'success');
      }
    } catch (err) {
      setAuthError(err.message || 'Signup failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);
    try {
      const res = await api.post('/auth/login', loginForm);
      if (res.data?.success) {
        login(res.data.data.token, res.data.data.user);
        showToast('Login successful!', 'success');
      }
    } catch (err) {
      setAuthError(err.message || 'Login failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <PageHeader
        eyebrow="Auth Diagnostics"
        icon={Shield}
        title="Authentication Module Harness"
        description="Verify user registration, password hashing, JWT issue, and session persistence."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form Column */}
        <GlassCard className="space-y-6">
          <div className="flex bg-[#F0EAF4] p-1 rounded-xl border border-[#DED9E3]">
            <button
              type="button"
              onClick={() => setActiveTab('login')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'login'
                  ? 'bg-[#17151D] text-white shadow-xs'
                  : 'text-[#77727E] hover:text-[#17151D]'
              }`}
            >
              Login Form
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('signup')}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                activeTab === 'signup'
                  ? 'bg-[#17151D] text-white shadow-xs'
                  : 'text-[#77727E] hover:text-[#17151D]'
              }`}
            >
              Signup Form
            </button>
          </div>

          {authError && (
            <div className="p-3 bg-[#FCEEEF] border border-[#F2BDC4] text-[#C53F52] text-xs rounded-xl">
              {authError}
            </div>
          )}

          {activeTab === 'login' ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Email Address</label>
                <input
                  type="email"
                  value={loginForm.email}
                  onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                  className="w-full mt-1.5 tg-input px-3.5 py-2.5 text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Password</label>
                <input
                  type="password"
                  value={loginForm.password}
                  onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                  className="w-full mt-1.5 tg-input px-3.5 py-2.5 text-xs"
                  required
                />
              </div>
              <GradientButton type="submit" disabled={loading} className="w-full">
                <LogIn className="w-3.5 h-3.5" />
                <span>{loading ? 'Authenticating...' : 'Execute POST /api/v1/auth/login'}</span>
              </GradientButton>
            </form>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Full Name</label>
                <input
                  type="text"
                  value={signupForm.name}
                  onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                  className="w-full mt-1.5 tg-input px-3.5 py-2.5 text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Email Address</label>
                <input
                  type="email"
                  value={signupForm.email}
                  onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                  className="w-full mt-1.5 tg-input px-3.5 py-2.5 text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Password</label>
                <input
                  type="password"
                  value={signupForm.password}
                  onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                  className="w-full mt-1.5 tg-input px-3.5 py-2.5 text-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Role</label>
                <select
                  value={signupForm.role}
                  onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value })}
                  className="w-full mt-1.5 tg-input px-3.5 py-2.5 text-xs"
                >
                  <option value="user">User</option>
                  <option value="analyst">Analyst</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
              <GradientButton type="submit" disabled={loading} className="w-full">
                <UserPlus className="w-3.5 h-3.5" />
                <span>{loading ? 'Creating User...' : 'Execute POST /api/v1/auth/signup'}</span>
              </GradientButton>
            </form>
          )}
        </GlassCard>

        {/* Token & Session Column */}
        <div className="space-y-6">
          <GlassCard className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#DED9E3] pb-3">
              <Key className="w-4 h-4 text-[#C77C9B]" />
              <h2 className="font-display text-sm font-semibold text-[#17151D]">Active JWT Session Token</h2>
            </div>
            {token ? (
              <div className="space-y-3">
                <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] break-all text-xs font-mono text-[#17151D] max-h-32 overflow-y-auto">
                  {token}
                </div>
                <div className="flex items-center justify-between text-xs text-[#77727E]">
                  <span>Attached to Axios Authorization Header</span>
                  <OutlineButton onClick={logout} size="sm">
                    <LogOut className="w-3.5 h-3.5 text-[#C53F52]" />
                    <span>Clear Token</span>
                  </OutlineButton>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[#77727E] italic">No active JWT token stored in localStorage.</p>
            )}
          </GlassCard>

          <GlassCard className="space-y-4">
            <div className="flex items-center space-x-2 border-b border-[#DED9E3] pb-3">
              <UserCheck className="w-4 h-4 text-[#2E7D5B]" />
              <h2 className="font-display text-sm font-semibold text-[#17151D]">Logged-in User Payload</h2>
            </div>
            {user ? (
              <pre className="p-3 bg-[#F8F5FB] rounded-xl text-xs font-mono text-[#17151D] border border-[#DED9E3] overflow-x-auto">
                {JSON.stringify(user, null, 2)}
              </pre>
            ) : (
              <p className="text-xs text-[#77727E] italic">Authenticate to inspect session user object.</p>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}

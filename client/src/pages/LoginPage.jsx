import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth, getRoleDefaultRoute } from '../context/AuthContext';
import { useErrorLogs } from '../context/ErrorLogContext';
import { BrandLogo } from '../components/ui';
import { Lock, Mail, ArrowRight, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useErrorLogs();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.post('/auth/login', {
        email: form.email,
        password: form.password,
      });

      if (res.data?.success) {
        const authenticatedUser = res.data.data.user;
        login(res.data.data.token, authenticatedUser);
        showToast('Login successful! Welcome to TrustGraph.', 'success');
        const targetRoute = getRoleDefaultRoute(authenticatedUser?.role);
        navigate(targetRoute);
      }
    } catch (err) {
      let userFriendlyMsg = 'Invalid email address or password.';
      if (err.status === 'NETWORK_ERROR' || err.message?.includes('Network Error') || err.message?.includes('Unable to connect')) {
        userFriendlyMsg = 'Unable to connect to TrustGraph server. Please verify backend URL & network status.';
      } else if (err.status === 'TIMEOUT' || err.message?.includes('timeout')) {
        userFriendlyMsg = 'TrustGraph server did not respond. Request timed out.';
      } else if (err.status === 401) {
        userFriendlyMsg = 'Invalid email address or password.';
      } else if (err.status === 403) {
        userFriendlyMsg = 'Access denied. Account may be suspended or unauthorized.';
      } else if (err.status === 404) {
        userFriendlyMsg = 'Authentication service endpoint was not found.';
      } else if (err.status === 500) {
        userFriendlyMsg = 'TrustGraph server encountered an internal error. Please try again later.';
      } else if (err.message) {
        userFriendlyMsg = err.message;
      }
      setErrorMsg(userFriendlyMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center p-4 sm:p-8 text-[#17151D] font-sans overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #F0EAF4 0%, #E5E3EA 100%)' }}
    >
      {/* Ambient Lavender & Pink Glows */}
      <div
        className="pointer-events-none absolute -top-24 right-[-6%] w-[460px] h-[460px] rounded-full opacity-45 blur-3xl"
        style={{ background: 'radial-gradient(circle, #E5A2BA 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none absolute -bottom-24 left-[-6%] w-[420px] h-[420px] rounded-full opacity-60 blur-3xl"
        style={{ background: 'radial-gradient(circle, #DCD3E8 0%, transparent 70%)' }}
      />

      <div className="relative z-10 w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        {/* Left Editorial Column */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between space-y-10 pr-6">
          <NavLink to="/">
            <BrandLogo size="lg" showTagline subtitle="Digital Forensics" />
          </NavLink>

          <div className="space-y-5">
            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white/80 backdrop-blur-md border border-[#DED9E3] text-[#5C5470] text-[10px] font-mono font-semibold uppercase tracking-[0.16em] rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C77C9B]" />
              <span>Security Operations Portal</span>
            </span>

            <h1 className="font-display text-4xl xl:text-5xl font-medium uppercase tracking-[-0.02em] leading-[1.06] text-[#17151D]">
              AUTHENTICATE TO YOUR{' '}
              <span className="text-[#C77C9B]">FORENSIC WORKSPACE.</span>
            </h1>

            <p className="text-sm text-[#77727E] leading-relaxed max-w-md">
              Access multi-modal document, image, website, text, and graph abuse-ring investigations protected by role-scoped JWT security.
            </p>
          </div>

          <p className="text-[11px] font-mono text-[#77727E]">
            © {new Date().getFullYear()} TrustGraph Security Intelligence
          </p>
        </div>

        {/* Right Authentication Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="tg-surface-card p-7 sm:p-10 space-y-6">
            <div className="lg:hidden pb-2">
              <NavLink to="/">
                <BrandLogo size="md" />
              </NavLink>
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#C77C9B]">
                Session Sign In
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#17151D] tracking-tight">
                Sign In to TrustGraph
              </h2>
              <p className="text-xs text-[#77727E]">
                Enter your credentials to access your role-scoped dashboard.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-[#FCEEEF] border border-[#F2BDC4] rounded-xl text-xs text-[#C53F52] flex items-start space-x-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} autoComplete="off" className="space-y-4">
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Email Address</label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
                  <input
                    type="email"
                    name="user_email"
                    autoComplete="off"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Enter your email address"
                    className="w-full pl-10 pr-4 py-3 tg-input text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Password</label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
                  <input
                    type="password"
                    name="user_password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-4 py-3 tg-input text-xs"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <label className="flex items-center space-x-2 text-[#77727E] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.rememberMe}
                    onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
                    className="rounded border-[#DED9E3] accent-[#C77C9B]"
                  />
                  <span>Remember me</span>
                </label>
                <a href="#forgot" className="text-[#C77C9B] hover:underline font-semibold">
                  Forgot Password?
                </a>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 tg-btn-gradient font-semibold rounded-xl text-xs flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Authenticating...' : 'Sign In to Dashboard'}</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </button>
            </form>

            <p className="text-xs text-center text-[#77727E] pt-3 border-t border-[#DED9E3]">
              Don't have an account?{' '}
              <NavLink to="/signup" className="text-[#17151D] font-semibold hover:text-[#C77C9B] transition-colors">
                Create an Account
              </NavLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

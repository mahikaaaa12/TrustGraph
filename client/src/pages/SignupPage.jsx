import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth, getRoleDefaultRoute } from '../context/AuthContext';
import { useErrorLogs } from '../context/ErrorLogContext';
import { BrandLogo } from '../components/ui';
import { User, Mail, Lock, ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react';

export default function SignupPage() {
  const { login, logout } = useAuth();
  const { showToast } = useErrorLogs();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState(null);

  const getPasswordStrength = (pass) => {
    let score = 0;
    if (pass.length > 6) score += 25;
    if (pass.length > 10) score += 25;
    if (/[A-Z]/.test(pass)) score += 25;
    if (/[0-9!]/.test(pass)) score += 25;
    return score;
  };

  const strength = getPasswordStrength(form.password);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.role) {
      setErrorMsg('Please select your role.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.post('/auth/signup', {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role,
      });

      if (res.data?.success) {
        const authenticatedUser = res.data.data.user;

        // Security check: reject ADMIN account creation returned via public signup
        if (!authenticatedUser?.role || authenticatedUser.role === 'ADMIN') {
          setErrorMsg('System Administrator accounts cannot be created via public registration.');
          logout();
          return;
        }

        login(res.data.data.token, authenticatedUser);
        showToast('Registration successful! Welcome to TrustGraph.', 'success');
        const targetRoute = getRoleDefaultRoute(authenticatedUser.role);
        navigate(targetRoute);
      }
    } catch (err) {
      setErrorMsg(err.message || 'Registration failed. Email may already exist.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen relative flex items-center justify-center p-4 sm:p-8 text-[#17151D] font-sans overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #F0EAF4 0%, #E5E3EA 100%)' }}
    >
      {/* Ambient Glows */}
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

          <div className="space-y-6">
            <h1 className="font-display text-4xl xl:text-5xl font-medium uppercase tracking-[-0.02em] leading-[1.06] text-[#17151D]">
              MULTI-MODAL{' '}
              <span className="text-[#C77C9B]">TRUST INTELLIGENCE.</span>
            </h1>

            <div className="space-y-3 text-xs text-[#5C5470]">
              <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/70 border border-[#DED9E3]">
                <CheckCircle className="text-[#2E7D5B] w-4 h-4 stroke-[2] shrink-0" />
                <span>Forensic verification across PDF, DOCX, TXT, and image artifacts</span>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/70 border border-[#DED9E3]">
                <CheckCircle className="text-[#2E7D5B] w-4 h-4 stroke-[2] shrink-0" />
                <span>Real-time SSL certificate telemetry and phishing risk signals</span>
              </div>
              <div className="flex items-center space-x-3 p-3 rounded-2xl bg-white/70 border border-[#DED9E3]">
                <CheckCircle className="text-[#2E7D5B] w-4 h-4 stroke-[2] shrink-0" />
                <span>Creator post verification and audit report exports</span>
              </div>
            </div>
          </div>

          <p className="text-[11px] font-mono text-[#77727E]">
            © {new Date().getFullYear()} TrustGraph Security Intelligence
          </p>
        </div>

        {/* Right Signup Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto">
          <div className="tg-surface-card p-7 sm:p-9 space-y-5">
            <div className="lg:hidden pb-1">
              <NavLink to="/">
                <BrandLogo size="md" />
              </NavLink>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#C77C9B]">
                Account Onboarding
              </span>
              <h2 className="font-display text-2xl font-semibold text-[#17151D] tracking-tight">
                Create Account
              </h2>
              <p className="text-xs text-[#77727E]">
                Get started with AI-powered digital trust evaluation.
              </p>
            </div>

            {errorMsg && (
              <div className="p-3.5 bg-[#FCEEEF] border border-[#F2BDC4] rounded-xl text-xs text-[#C53F52] flex items-start space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Full Name</label>
                <div className="relative mt-1">
                  <User className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Sarah Connor"
                    className="w-full pl-10 pr-4 py-2.5 tg-input text-xs"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Corporate Email</label>
                <div className="relative mt-1">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="analyst@enterprise.com"
                    className="w-full pl-10 pr-4 py-2.5 tg-input text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="text-xs font-semibold text-[#5C5470]">Password</label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
                    <input
                      type="password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 tg-input text-xs"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold text-[#5C5470]">Confirm Password</label>
                  <div className="relative mt-1">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
                    <input
                      type="password"
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-2.5 tg-input text-xs"
                      required
                    />
                  </div>
                </div>
              </div>

              {form.password && (
                <div className="space-y-1.5 pt-0.5">
                  <div className="flex justify-between text-[10px] font-mono text-[#77727E]">
                    <span>Password Strength</span>
                    <span className="font-semibold text-[#17151D]">{strength}%</span>
                  </div>
                  <div className="h-1.5 w-full bg-[#ECE7F1] rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        strength < 50 ? 'bg-[#C53F52]' : strength < 100 ? 'bg-[#B87514]' : 'bg-[#2E7D5B]'
                      }`}
                      style={{ width: `${strength}%` }}
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-[#5C5470]">Account Role</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full mt-1 tg-input px-3.5 py-2.5 text-xs"
                  required
                >
                  <option value="">-- Select Your Role --</option>
                  <option value="INDUSTRY_ANALYST">Industry Analyst</option>
                  <option value="CONTENT_CREATOR">Content Creator</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 tg-btn-gradient font-semibold rounded-xl text-xs flex items-center justify-center space-x-2 cursor-pointer disabled:opacity-50"
              >
                <span>{loading ? 'Creating Account...' : 'Create Account'}</span>
                <ArrowRight className="w-4 h-4 stroke-[2]" />
              </button>
            </form>

            <p className="text-xs text-center text-[#77727E] pt-3 border-t border-[#DED9E3]">
              Already have an account?{' '}
              <NavLink to="/login" className="text-[#17151D] font-semibold hover:text-[#C77C9B] transition-colors">
                Sign In
              </NavLink>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

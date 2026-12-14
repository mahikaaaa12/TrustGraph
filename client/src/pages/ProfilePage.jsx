import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useErrorLogs } from '../context/ErrorLogContext';
import api from '../services/api';
import {
  User,
  Shield,
  Key,
  Lock,
  Smartphone,
  History,
  Bell,
  Trash2,
  LogOut,
  CheckCircle,
  AlertTriangle,
  Laptop,
  Check,
  Edit2,
  Save,
  Loader2,
  ShieldAlert,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  StatusBadge,
  DataTable,
  Modal,
} from '../components/ui';

export default function ProfilePage() {
  const { user, logout, updateUser, updateToken } = useAuth();
  const { showToast } = useErrorLogs();

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(user?.name || '');
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState(null);
  const [passwordSuccess, setPasswordSuccess] = useState(null);

  const [preferences, setPreferences] = useState(
    user?.preferences || {
      emailNotifications: true,
      securityAlerts: true,
      riskAnalysisAlerts: true,
      reportNotifications: true,
    }
  );
  const [savingPreferences, setSavingPreferences] = useState(false);

  const [loginActivity, setLoginActivity] = useState([]);
  const [loadingActivity, setLoadingActivity] = useState(true);

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [deletingAccount, setDeletingAccount] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  useEffect(() => {
    if (user?.name) setProfileName(user.name);
    if (user?.preferences) setPreferences(user.preferences);

    const fetchActivity = async () => {
      try {
        const res = await api.get('/auth/login-activity');
        if (res.data?.success && res.data.data?.activity) {
          setLoginActivity(res.data.data.activity);
        }
      } catch (err) {
        console.warn('Could not fetch login activity:', err);
      } finally {
        setLoadingActivity(false);
      }
    };

    fetchActivity();
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileName.trim()) {
      showToast('Name cannot be empty.', 'error');
      return;
    }

    setSavingProfile(true);
    try {
      const res = await api.patch('/auth/me', { name: profileName.trim() });
      if (res.data?.success) {
        updateUser(res.data.data.user);
        setIsEditingProfile(false);
        showToast('Profile updated successfully.', 'success');
      }
    } catch (err) {
      showToast(err.response?.data?.message || err.message || 'Failed to update profile.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPasswordError(null);
    setPasswordSuccess(null);

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('Please fill in all password fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    const minLen = newPassword.length >= 8;
    const hasUpper = /[A-Z]/.test(newPassword);
    const hasLower = /[a-z]/.test(newPassword);
    const hasNum = /[0-9]/.test(newPassword);
    const hasSpecial = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword);

    if (!minLen || !hasUpper || !hasLower || !hasNum || !hasSpecial) {
      setPasswordError(
        'Password does not meet security requirements: Minimum 8 characters with uppercase, lowercase, number, and special character.'
      );
      return;
    }

    setSavingPassword(true);
    try {
      const res = await api.post('/auth/change-password', {
        currentPassword,
        newPassword,
        confirmPassword,
      });

      if (res.data?.success) {
        if (res.data.data?.token) {
          updateToken(res.data.data.token);
        }
        setPasswordSuccess('Password changed successfully.');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        showToast('Password changed successfully.', 'success');
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Failed to change password.';
      setPasswordError(msg);
      showToast(msg, 'error');
    } finally {
      setSavingPassword(false);
    }
  };

  const handleTogglePreference = async (key) => {
    const updated = {
      ...preferences,
      [key]: !preferences[key],
    };
    setPreferences(updated);
    setSavingPreferences(true);

    try {
      const res = await api.patch('/auth/preferences', updated);
      if (res.data?.success) {
        updateUser({ preferences: updated });
        showToast('Preferences saved.', 'success');
      }
    } catch (err) {
      showToast('Failed to save preferences.', 'error');
    } finally {
      setSavingPreferences(false);
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deletePassword) {
      setDeleteError('Password confirmation is required.');
      return;
    }

    setDeletingAccount(true);
    setDeleteError(null);

    try {
      const res = await api.post('/auth/delete-account', { password: deletePassword });
      if (res.data?.success) {
        showToast('Your account has been deleted.', 'info');
        logout();
      }
    } catch (err) {
      setDeleteError(err.response?.data?.message || err.message || 'Failed to delete account.');
    } finally {
      setDeletingAccount(false);
    }
  };

  const getPasswordStrength = () => {
    if (!newPassword) return null;
    let score = 0;
    if (newPassword.length >= 8) score++;
    if (/[A-Z]/.test(newPassword)) score++;
    if (/[0-9]/.test(newPassword)) score++;
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(newPassword)) score++;

    if (score <= 2) return { label: 'Weak', color: 'text-[#C53F52]', bg: 'bg-[#C53F52]' };
    if (score === 3) return { label: 'Medium', color: 'text-[#B87514]', bg: 'bg-[#B87514]' };
    return { label: 'Strong', color: 'text-[#2E7D5B]', bg: 'bg-[#2E7D5B]' };
  };

  const strength = getPasswordStrength();

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-16">
      <PageHeader
        eyebrow="Identity & Security"
        icon={User}
        title="Account & Security Center"
        description="Manage your operator identity, security credentials, active sessions, and notification preferences."
      />

      {/* 1. Account Information Card */}
      <GlassCard className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-[#DED9E3] pb-6">
          <div className="flex items-center space-x-4">
            <div
              className="w-16 h-16 rounded-full text-white flex items-center justify-center font-display font-bold text-2xl shadow-sm shrink-0"
              style={{ background: 'linear-gradient(135deg, #C77C9B, #E5A2BA)' }}
            >
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h2 className="font-display text-xl font-semibold text-[#17151D] truncate">
                  {user?.name || 'Security Analyst'}
                </h2>
                <span className="w-2 h-2 rounded-full bg-[#2E7D5B] shrink-0" title="Account Active" />
              </div>
              <p className="text-xs text-[#77727E] font-mono truncate">{user?.email || 'analyst@trustgraph.org'}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status="lavender">{user?.role || 'analyst'} Role</StatusBadge>
            <OutlineButton size="sm" onClick={() => setIsEditingProfile(!isEditingProfile)}>
              <Edit2 className="w-3.5 h-3.5" />
              <span>{isEditingProfile ? 'Cancel' : 'Edit Profile'}</span>
            </OutlineButton>
          </div>
        </div>

        {isEditingProfile && (
          <form onSubmit={handleSaveProfile} className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-3">
            <h3 className="text-xs font-semibold text-[#17151D]">Edit Display Name</h3>
            <div className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={profileName}
                onChange={(e) => setProfileName(e.target.value)}
                placeholder="Full Name"
                className="flex-1 px-3.5 py-2 tg-input text-xs font-mono"
              />
              <GradientButton type="submit" disabled={savingProfile} size="sm">
                {savingProfile ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                <span>Save Changes</span>
              </GradientButton>
            </div>
            <p className="text-[11px] text-[#77727E]">
              Note: Email address, Role, and Account ID are fixed security identifiers and cannot be altered.
            </p>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
          <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
            <span className="text-[#77727E] text-[10px] uppercase">Account ID</span>
            <p className="text-[#17151D] truncate font-semibold">{user?._id || 'acc_66b0e81ac8e2'}</p>
          </div>
          <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
            <span className="text-[#77727E] text-[10px] uppercase">Account Status</span>
            <p className="text-[#2E7D5B] font-semibold uppercase">{user?.status || 'Active'}</p>
          </div>
          <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
            <span className="text-[#77727E] text-[10px] uppercase">Created Date</span>
            <p className="text-[#17151D] font-semibold">
              {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active'}
            </p>
          </div>
          <div className="p-4 bg-[#F8F5FB] rounded-2xl border border-[#DED9E3] space-y-1">
            <span className="text-[#77727E] text-[10px] uppercase">Trust Level</span>
            <p className="text-[#2E7D5B] font-semibold">{user?.trustLevelScore || 50}.0 / 100</p>
          </div>
        </div>
      </GlassCard>

      {/* 2. Security Overview & Change Password */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <GlassCard className="space-y-4">
          <SectionHeader icon={Shield} title="Account Security Status" />
          <div className="space-y-2.5 text-xs">
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between">
              <span className="text-[#77727E]">Password Hashing</span>
              <span className="font-semibold text-[#2E7D5B] flex items-center space-x-1">
                <CheckCircle className="w-3.5 h-3.5" />
                <span>bcrypt</span>
              </span>
            </div>
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between">
              <span className="text-[#77727E]">Authentication</span>
              <span className="font-mono font-semibold text-[#2E7D5B]">JWT HS256</span>
            </div>
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between">
              <span className="text-[#77727E]">Session Status</span>
              <span className="font-semibold text-[#2E7D5B] flex items-center space-x-1.5">
                <span className="w-2 h-2 rounded-full bg-[#2E7D5B]" />
                <span>Active</span>
              </span>
            </div>
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between">
              <span className="text-[#77727E]">Two-Factor Auth</span>
              <span className="font-semibold text-[#77727E]">Not Configured</span>
            </div>
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between font-mono text-[11px]">
              <span className="text-[#77727E]">Password Changed</span>
              <span className="text-[#17151D]">
                {user?.lastPasswordChangeAt ? new Date(user.lastPasswordChangeAt).toLocaleDateString() : 'Recent'}
              </span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="lg:col-span-2 space-y-4">
          <SectionHeader icon={Lock} title="Change Security Password" />

          <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
            {passwordError && (
              <div className="p-3 bg-[#FCEEEF] border border-[#F2BDC4] rounded-xl text-[#C53F52] flex items-center space-x-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{passwordError}</span>
              </div>
            )}

            {passwordSuccess && (
              <div className="p-3 bg-[#EBF7F1] border border-[#BBE5D0] rounded-xl text-[#2E7D5B] flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 shrink-0" />
                <span>{passwordSuccess}</span>
              </div>
            )}

            <div>
              <label className="block text-[#5C5470] font-semibold mb-1">Current Password</label>
              <div className="relative">
                <input
                  type={showCurrentPassword ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full px-3.5 py-2.5 tg-input text-xs font-mono pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77727E] hover:text-[#17151D]"
                >
                  {showCurrentPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[#5C5470] font-semibold mb-1">New Password</label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full px-3.5 py-2.5 tg-input text-xs font-mono pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#77727E] hover:text-[#17151D]"
                  >
                    {showNewPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[#5C5470] font-semibold mb-1">Confirm New Password</label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm new password"
                  className="w-full px-3.5 py-2.5 tg-input text-xs font-mono"
                />
              </div>
            </div>

            {strength && (
              <div className="flex items-center space-x-2.5 pt-1 text-[11px]">
                <span className="text-[#77727E]">Strength:</span>
                <span className={`font-semibold ${strength.color}`}>{strength.label}</span>
                <div className="flex-1 h-1.5 bg-[#ECE7F1] rounded-full overflow-hidden">
                  <div
                    className={`h-full ${strength.bg}`}
                    style={{
                      width: strength.label === 'Strong' ? '100%' : strength.label === 'Medium' ? '66%' : '33%',
                    }}
                  />
                </div>
              </div>
            )}

            <div className="flex justify-end pt-1">
              <GradientButton type="submit" disabled={savingPassword} size="sm">
                {savingPassword && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Update Password</span>
              </GradientButton>
            </div>
          </form>
        </GlassCard>
      </div>

      {/* 3. Session Management & 2FA Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <GlassCard className="space-y-4">
          <SectionHeader
            icon={Key}
            title="Active Security Session"
            action={<StatusBadge status="success">Active</StatusBadge>}
          />

          <div className="space-y-2.5 text-xs font-mono">
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between">
              <span className="text-[#77727E]">Authentication Type</span>
              <span className="text-[#17151D] font-semibold">JWT Bearer Token</span>
            </div>
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between">
              <span className="text-[#77727E]">Client Environment</span>
              <span className="text-[#17151D] flex items-center space-x-1.5">
                <Laptop className="w-3.5 h-3.5 text-[#C77C9B]" />
                <span>Web Browser Session</span>
              </span>
            </div>
            <div className="p-3 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] flex items-center justify-between">
              <span className="text-[#77727E]">Session Lifetime</span>
              <span className="text-[#17151D]">24 Hours (Rolling)</span>
            </div>
          </div>

          <OutlineButton onClick={logout} className="w-full">
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out This Session</span>
          </OutlineButton>
        </GlassCard>

        <GlassCard className="space-y-4">
          <SectionHeader
            icon={Smartphone}
            title="Two-Factor Authentication (2FA)"
            action={<StatusBadge status="info">Disabled</StatusBadge>}
          />
          <p className="text-xs text-[#77727E] leading-relaxed">
            Two-factor authentication adds an extra layer of defense by requiring an authenticator code or SMS token in addition to your password.
          </p>
          <div className="p-3.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] text-xs text-[#77727E] italic">
            Two-factor authentication is not currently configured for this deployment environment.
          </div>
        </GlassCard>
      </div>

      {/* 4. Recent Login Activity */}
      <GlassCard className="space-y-4">
        <SectionHeader
          icon={History}
          title="Recent Login Activity"
          action={<span className="text-[11px] text-[#77727E] font-mono">Last 10 Events</span>}
        />

        {loadingActivity ? (
          <div className="p-8 text-center text-xs text-[#77727E]">
            <Loader2 className="w-5 h-5 animate-spin mx-auto text-[#C77C9B] mb-2" />
            <span>Loading activity history...</span>
          </div>
        ) : loginActivity.length > 0 ? (
          <DataTable
            columns={[
              { label: 'Timestamp' },
              { label: 'IP Address' },
              { label: 'Device / User Agent' },
              { label: 'Status' },
            ]}
          >
            {loginActivity.map((log, index) => (
              <tr key={index} className="hover:bg-[#F8F5FB] font-mono">
                <td className="px-4 py-3 text-[#17151D] whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString()}
                </td>
                <td className="px-4 py-3 text-[#77727E]">{log.ip || '127.0.0.1'}</td>
                <td className="px-4 py-3 text-[#77727E] max-w-[200px] truncate" title={log.userAgent}>
                  {log.userAgent || 'Browser'}
                </td>
                <td className="px-4 py-3">
                  <StatusBadge status="success">{log.status || 'Successful'}</StatusBadge>
                </td>
              </tr>
            ))}
          </DataTable>
        ) : (
          <div className="p-6 bg-[#F8F5FB] rounded-xl text-center text-xs text-[#77727E]">
            No previous login records found.
          </div>
        )}
      </GlassCard>

      {/* 5. Account Preferences */}
      <GlassCard className="space-y-4">
        <SectionHeader
          icon={Bell}
          title="Notification & Communication Preferences"
          action={savingPreferences && <Loader2 className="w-4 h-4 animate-spin text-[#C77C9B]" />}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          {[
            { key: 'emailNotifications', title: 'Email Notifications', desc: 'Receive audit updates via email' },
            { key: 'securityAlerts', title: 'Security Alerts', desc: 'Immediate notification on high/critical anomalies' },
            { key: 'riskAnalysisAlerts', title: 'Risk Analysis Updates', desc: 'Alerts when background risk pipelines finish' },
            { key: 'reportNotifications', title: 'Executive Report Alerts', desc: 'Notify when new audit reports are generated' },
          ].map(({ key, title, desc }) => (
            <div
              key={key}
              onClick={() => handleTogglePreference(key)}
              className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start justify-between gap-3 ${
                preferences[key]
                  ? 'bg-[#F0EAF4]/75 border-[#C77C9B]/50'
                  : 'bg-[#F8F5FB] border-[#DED9E3] opacity-75'
              }`}
            >
              <div>
                <p className="font-display font-semibold text-[#17151D]">{title}</p>
                <p className="text-[11px] text-[#77727E] mt-0.5">{desc}</p>
              </div>
              <div
                className={`w-5 h-5 rounded-md flex items-center justify-center border transition-colors shrink-0 ${
                  preferences[key]
                    ? 'bg-[#C77C9B] text-white border-[#C77C9B]'
                    : 'bg-white border-[#DED9E3]'
                }`}
              >
                {preferences[key] && <Check className="w-3.5 h-3.5" />}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* 6. Danger Zone */}
      <GlassCard className="border-[#F2BDC4] space-y-4">
        <div className="flex items-center space-x-2 text-[#C53F52] font-display font-semibold text-sm border-b border-[#F2BDC4] pb-3">
          <ShieldAlert className="w-4 h-4" />
          <span>Danger Zone</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h4 className="text-xs font-semibold text-[#17151D]">Permanent Account Deletion</h4>
            <p className="text-[11px] text-[#77727E] mt-0.5">
              Permanently delete your user profile and associated account credentials. This action cannot be undone.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsDeleteModalOpen(true)}
            className="px-4 py-2.5 bg-[#C53F52] hover:bg-[#AA3243] text-white text-xs font-semibold rounded-xl transition-colors flex items-center space-x-1.5 self-start sm:self-auto shadow-xs cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete Account</span>
          </button>
        </div>
      </GlassCard>

      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => {
          setIsDeleteModalOpen(false);
          setDeletePassword('');
          setDeleteError(null);
        }}
        title="Confirm Permanent Account Deletion"
        icon={AlertTriangle}
      >
        <div className="space-y-4">
          <p className="text-xs text-[#77727E] leading-relaxed">
            Are you sure you want to delete your account? All profile data will be permanently removed. Enter your password to proceed:
          </p>

          {deleteError && (
            <div className="p-3 bg-[#FCEEEF] border border-[#F2BDC4] rounded-xl text-[#C53F52] text-xs">
              {deleteError}
            </div>
          )}

          <form onSubmit={handleDeleteAccount} className="space-y-4">
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Confirm password"
              className="w-full px-3.5 py-2.5 tg-input text-xs font-mono"
            />

            <div className="flex items-center justify-end space-x-2 pt-2">
              <OutlineButton
                size="sm"
                onClick={() => {
                  setIsDeleteModalOpen(false);
                  setDeletePassword('');
                  setDeleteError(null);
                }}
              >
                Cancel
              </OutlineButton>
              <button
                type="submit"
                disabled={deletingAccount}
                className="px-4 py-2 bg-[#C53F52] hover:bg-[#AA3243] disabled:opacity-50 text-white text-xs font-semibold rounded-xl flex items-center space-x-1.5 cursor-pointer"
              >
                {deletingAccount && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Delete</span>
              </button>
            </div>
          </form>
        </div>
      </Modal>
    </div>
  );
}

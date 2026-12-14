import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Users,
  Shield,
  CheckCircle,
  AlertTriangle,
  Loader2,
  UserCheck,
} from 'lucide-react';
import {
  PageHeader,
  GlassCard,
  SectionHeader,
  GradientButton,
  OutlineButton,
  StatusBadge,
  DataTable,
  LoadingState,
  ErrorState,
  Modal,
} from '../components/ui';

export default function UserManagementPage() {
  const { user: currentUser, updateToken } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState('');

  const [pendingChange, setPendingChange] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/users');
      if (res.data?.success && res.data?.data?.users) {
        setUsers(res.data.data.users);
      }
    } catch (err) {
      setError(err.message || 'Failed to fetch user accounts list.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleRoleSelect = (targetUser, newRole) => {
    if (targetUser.role === newRole) return;
    setPendingChange({
      user: targetUser,
      newRole,
    });
  };

  const confirmRoleChange = async () => {
    if (!pendingChange) return;

    setIsUpdating(true);
    setError(null);
    setSuccessMsg('');

    try {
      const { user: targetUser, newRole } = pendingChange;
      const res = await api.patch(`/users/${targetUser._id}/role`, { role: newRole });

      if (res.data?.success) {
        const updatedUser = res.data.data.user;
        const freshToken = res.data.data.token;

        if (freshToken && String(currentUser?._id) === String(targetUser._id)) {
          updateToken(freshToken);
        }

        setSuccessMsg(`Successfully updated ${updatedUser.name}'s role to ${updatedUser.role}.`);
        setPendingChange(null);
        await fetchUsers();
      }
    } catch (err) {
      setError(err.message || 'Failed to update user role.');
      setPendingChange(null);
    } finally {
      setIsUpdating(false);
    }
  };

  const getRoleStatusTone = (r) => {
    if (r === 'ADMIN') return 'accent';
    if (r === 'CONTENT_CREATOR') return 'warning';
    return 'success';
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-8">
      <PageHeader
        eyebrow="Administration & RBAC"
        icon={Users}
        title="Admin User & Role Management"
        description="Manage system users, assign Role-Based Access Control (RBAC) permissions, and enforce security policies."
        actions={
          <StatusBadge status="lavender">
            <Shield className="w-3.5 h-3.5 text-[#C77C9B]" />
            <span>System Admins: {users.filter((u) => u.role === 'ADMIN').length} Active</span>
          </StatusBadge>
        }
      />

      {successMsg && (
        <div className="p-4 bg-[#EBF7F1] border border-[#BBE5D0] rounded-2xl text-xs text-[#2E7D5B] font-semibold flex items-center gap-2">
          <CheckCircle className="w-4 h-4 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {error && <ErrorState title="User Management Error" message={error} onDismiss={() => setError(null)} />}

      <GlassCard className="space-y-4">
        <SectionHeader
          icon={Users}
          title="Registered Platform Users"
          subtitle="View account privileges and modify logical system roles"
          action={<span className="text-xs font-mono text-[#77727E]">{users.length} Total Users</span>}
        />

        {loading ? (
          <LoadingState message="Loading user accounts database..." />
        ) : (
          <DataTable
            columns={[
              { label: 'User Identity' },
              { label: 'Email Address' },
              { label: 'Current RBAC Role' },
              { label: 'Account Status' },
              { label: 'Assign New Role', align: 'right' },
            ]}
          >
            {users.map((u) => {
              const isCurrentSessionUser = String(u._id) === String(currentUser?._id);

              return (
                <tr key={u._id} className="hover:bg-[#F8F5FB] transition-colors">
                  <td className="px-4 py-3.5">
                    <div className="flex items-center space-x-3">
                      <div
                        className="w-8 h-8 rounded-full text-white font-display font-bold flex items-center justify-center text-xs shrink-0"
                        style={{ background: 'linear-gradient(135deg, #C77C9B, #E5A2BA)' }}
                      >
                        {u.name?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <div className="flex flex-col">
                        <span className="font-semibold text-[#17151D]">{u.name}</span>
                        {isCurrentSessionUser && (
                          <span className="text-[10px] text-[#C77C9B] font-mono font-semibold">
                            (Your Active Session)
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-[#77727E] font-mono">{u.email}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={getRoleStatusTone(u.role)}>{u.role}</StatusBadge>
                  </td>
                  <td className="px-4 py-3.5">
                    <span className="inline-flex items-center space-x-1.5 text-[#2E7D5B] font-semibold text-[11px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E7D5B]" />
                      <span className="capitalize">{u.status || 'Active'}</span>
                    </span>
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    <select
                      value={u.role}
                      onChange={(e) => handleRoleSelect(u, e.target.value)}
                      className="px-3 py-1.5 tg-input text-xs font-medium cursor-pointer"
                    >
                      <option value="INDUSTRY_ANALYST">Industry Analyst</option>
                      <option value="CONTENT_CREATOR">Content Creator</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>
                </tr>
              );
            })}
          </DataTable>
        )}
      </GlassCard>

      <Modal
        isOpen={Boolean(pendingChange)}
        onClose={() => !isUpdating && setPendingChange(null)}
        title="Confirm Role Change"
        subtitle="Role modification requires administrator confirmation"
        icon={AlertTriangle}
        footer={
          <div className="flex justify-end space-x-2.5">
            <OutlineButton size="sm" onClick={() => setPendingChange(null)} disabled={isUpdating}>
              Cancel
            </OutlineButton>
            <GradientButton size="sm" onClick={confirmRoleChange} disabled={isUpdating}>
              {isUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserCheck className="w-4 h-4" />}
              <span>Confirm Role Change</span>
            </GradientButton>
          </div>
        }
      >
        {pendingChange && (
          <div className="p-4 bg-[#F8F5FB] border border-[#DED9E3] rounded-2xl text-xs space-y-3">
            <p className="text-[#17151D] font-medium leading-relaxed">
              Are you sure you want to change <strong>{pendingChange.user.name}</strong>'s role from{' '}
              <span className="font-mono text-[#C53F52]">{pendingChange.user.role}</span> to{' '}
              <span className="font-mono text-[#2E7D5B]">{pendingChange.newRole}</span>?
            </p>

            {pendingChange.newRole === 'ADMIN' && (
              <div className="p-3 bg-[#F0EAF4] border border-[#C77C9B]/40 rounded-xl text-[#17151D] text-[11px] font-medium flex items-start gap-2">
                <Shield className="w-4 h-4 text-[#C77C9B] shrink-0 mt-0.5" />
                <span>
                  <strong>Warning:</strong> Promoting this account to Administrator grants unrestricted system privileges across all modules and audit configurations.
                </span>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

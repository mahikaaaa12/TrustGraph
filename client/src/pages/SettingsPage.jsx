import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useErrorLogs } from '../context/ErrorLogContext';
import { Save, Trash2, Settings } from 'lucide-react';
import { PageHeader, GlassCard, GradientButton, OutlineButton } from '../components/ui';

export default function SettingsPage() {
  const { logout } = useAuth();
  const { clearErrorLogs, showToast } = useErrorLogs();

  const [apiUrl, setApiUrl] = useState(
    import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1'
  );

  const handleSaveSettings = (e) => {
    e.preventDefault();
    showToast('Developer settings updated successfully.', 'success');
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto pb-8">
      <PageHeader
        eyebrow="Workspace Configuration"
        icon={Settings}
        title="Developer Dashboard Settings"
        description="Configure local environment endpoints, token storage policies, and client error caches."
      />

      <GlassCard className="space-y-6">
        <form onSubmit={handleSaveSettings} className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-[#5C5470]">Target Backend API Base URL</label>
            <div className="mt-1.5 flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                className="flex-1 tg-input px-4 py-3 text-xs font-mono"
              />
              <GradientButton type="submit">
                <Save className="w-4 h-4 stroke-[1.75]" />
                <span>Save Base URL</span>
              </GradientButton>
            </div>
          </div>
        </form>

        <div className="border-t border-[#DED9E3] pt-6 space-y-4">
          <h2 className="text-[10px] font-mono font-semibold text-[#77727E] uppercase tracking-[0.16em]">
            Developer Cache Control
          </h2>
          <div className="flex flex-wrap gap-3">
            <OutlineButton
              onClick={() => {
                logout();
                showToast('Authentication session token cleared.', 'info');
              }}
            >
              <Trash2 className="w-4 h-4 text-[#C53F52]" />
              <span>Reset JWT Token Storage</span>
            </OutlineButton>
            <OutlineButton
              onClick={() => {
                clearErrorLogs();
                showToast('In-memory error logs cleared.', 'info');
              }}
            >
              <Trash2 className="w-4 h-4 text-[#C53F52]" />
              <span>Clear Error Logs Console</span>
            </OutlineButton>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

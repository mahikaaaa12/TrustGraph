import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Search, Bell, CheckCircle, AlertCircle, Menu } from 'lucide-react';

export default function Navbar({ onOpenMobileMenu }) {
  const { user, role } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [healthStatus, setHealthStatus] = useState('connected');
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const res = await api.get('/health');
        if (res.data?.database === 'connected') {
          setHealthStatus('connected');
        } else {
          setHealthStatus('degraded');
        }
      } catch (err) {
        setHealthStatus('disconnected');
      }
    };

    const fetchNotifications = async () => {
      try {
        const res = await api.get('/notifications?limit=5');
        if (res.data?.success) {
          setNotifications(res.data.data.notifications || []);
          setUnreadCount(res.data.data.unreadCount || 0);
        }
      } catch (err) {
        // Silent catch
      }
    };

    checkStatus();
    fetchNotifications();

    const interval = setInterval(() => {
      checkStatus();
      fetchNotifications();
    }, 15000);

    return () => clearInterval(interval);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    if (searchQuery.toLowerCase().includes('http')) {
      navigate(`/dashboard/website?url=${encodeURIComponent(searchQuery)}`);
    } else {
      navigate(`/dashboard/history?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="h-16 bg-white/75 backdrop-blur-xl border-b border-[#DED9E3] px-4 sm:px-6 flex items-center justify-between gap-3 sticky top-0 z-20 shrink-0">
      {/* Left: Mobile Menu + Search Input Bar */}
      <div className="flex items-center gap-2.5 flex-1 min-w-0">
        {onOpenMobileMenu && (
          <button
            type="button"
            onClick={onOpenMobileMenu}
            className="lg:hidden p-2 rounded-xl bg-white border border-[#DED9E3] text-[#17151D] hover:bg-[#F0EAF4] transition-colors shrink-0"
            aria-label="Open navigation menu"
          >
            <Menu className="w-4 h-4" />
          </button>
        )}

        <form onSubmit={handleSearchSubmit} className="relative w-full max-w-sm">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#77727E] w-4 h-4 stroke-[1.75]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search domain, entity, or history..."
            className="w-full pl-10 pr-4 py-2 tg-input text-xs font-mono"
          />
        </form>
      </div>

      {/* Right Navbar Controls */}
      <div className="flex items-center space-x-2.5 sm:space-x-3 shrink-0">
        {/* Cluster Telemetry Status Badge */}
        <div className="hidden md:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-white/90 border border-[#DED9E3] text-xs shadow-2xs">
          <span
            className={`w-2 h-2 rounded-full ${
              healthStatus === 'connected'
                ? 'bg-[#2E7D5B]'
                : healthStatus === 'degraded'
                ? 'bg-[#B87514]'
                : 'bg-[#C53F52]'
            }`}
          />
          <span className="text-[#77727E] font-mono text-[11px] uppercase tracking-wider">
            Atlas: <strong className="text-[#17151D] capitalize">{healthStatus}</strong>
          </span>
        </div>

        {/* Notifications Trigger */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl bg-white/90 border border-[#DED9E3] text-[#77727E] hover:text-[#17151D] hover:border-[#C77C9B]/50 transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4 stroke-[1.75]" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#C53F52] text-white rounded-full text-[10px] font-bold flex items-center justify-center border border-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-3 w-72 sm:w-80 bg-white border border-[#DED9E3] rounded-2xl shadow-2xl p-4 space-y-3 z-50">
              <div className="flex justify-between items-center border-b border-[#DED9E3] pb-2.5">
                <span className="font-display text-xs font-semibold text-[#17151D]">System Security Alerts</span>
                <NavLink
                  to="/dashboard/notifications"
                  onClick={() => setShowNotifications(false)}
                  className="text-[11px] font-semibold text-[#C77C9B] hover:underline"
                >
                  View All
                </NavLink>
              </div>
              <div className="space-y-2 max-h-72 overflow-y-auto">
                {notifications.length === 0 ? (
                  <p className="text-xs text-[#77727E] text-center py-4">No notifications recorded.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n._id}
                      className="p-2.5 bg-[#F8F5FB] rounded-xl border border-[#DED9E3] text-xs space-y-1"
                    >
                      <span
                        className={`font-semibold flex items-center space-x-1.5 ${
                          n.severity === 'critical'
                            ? 'text-[#C53F52]'
                            : n.severity === 'warning'
                            ? 'text-[#B87514]'
                            : 'text-[#2E7D5B]'
                        }`}
                      >
                        {n.severity === 'critical' ? (
                          <AlertCircle className="w-3.5 h-3.5 stroke-[1.75] shrink-0" />
                        ) : (
                          <CheckCircle className="w-3.5 h-3.5 stroke-[1.75] shrink-0" />
                        )}
                        <span className="truncate">{n.title}</span>
                      </span>
                      <p className="text-[#77727E] text-[11px] line-clamp-2">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Profile Badge */}
        <NavLink
          to="/dashboard/profile"
          className="flex items-center space-x-2.5 p-1.5 sm:pl-2 sm:pr-3 rounded-xl bg-white/90 border border-[#DED9E3] hover:border-[#C77C9B]/50 transition-colors"
        >
          <div
            className="w-7 h-7 rounded-full text-white flex items-center justify-center font-display font-bold text-xs shrink-0"
            style={{ background: 'linear-gradient(135deg, #C77C9B, #E5A2BA)' }}
          >
            {user?.name?.[0]?.toUpperCase() || 'U'}
          </div>
          <div className="hidden md:flex flex-col text-left">
            <span className="text-xs font-semibold text-[#17151D] leading-tight">
              {user?.name || 'Authenticated User'}
            </span>
            <span className="text-[9px] font-mono font-semibold text-[#77727E] tracking-wider uppercase">
              {role || 'USER'}
            </span>
          </div>
        </NavLink>
      </div>
    </header>
  );
}

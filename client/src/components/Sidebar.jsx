import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { BrandLogo } from './ui';
import {
  PieChart,
  FileText,
  Image,
  Globe,
  Type,
  Award,
  Clock,
  FileSpreadsheet,
  Terminal,
  AlertTriangle,
  Bell,
  Settings,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Home,
  Zap,
  Share2,
  Sparkles,
  Instagram,
  ShieldCheck,
  Briefcase,
  Layers,
  Users,
  X,
} from 'lucide-react';

export default function Sidebar({ isCollapsed, toggleSidebar, mobileOpen = false, onCloseMobile }) {
  const { user, role, hasRole, logout } = useAuth();
  const navigate = useNavigate();

  const navSections = [
    {
      title: 'OVERVIEW',
      items: [
        { name: 'Dashboard', path: '/dashboard', icon: PieChart, allowedRoles: ['INDUSTRY_ANALYST', 'CONTENT_CREATOR', 'ADMIN'] },
      ],
    },
    {
      title: 'ANALYSIS',
      items: [
        { name: 'Image Analysis', path: '/dashboard/image', icon: Image, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Document Analysis', path: '/dashboard/document', icon: FileText, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Website Analysis', path: '/dashboard/website', icon: Globe, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Text Analysis', path: '/dashboard/text', icon: Type, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Trust Score', path: '/dashboard/trust-score', icon: Award, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Batch Analysis', path: '/dashboard/batch', icon: Layers, allowedRoles: ['INDUSTRY_ANALYST', 'CONTENT_CREATOR', 'ADMIN'] },
      ],
    },
    {
      title: 'INVESTIGATION',
      items: [
        { name: 'Graph Investigation', path: '/dashboard/investigation', icon: Share2, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Transaction Simulator', path: '/dashboard/simulator', icon: Zap, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Analysis History', path: '/dashboard/history', icon: Clock, allowedRoles: ['INDUSTRY_ANALYST', 'CONTENT_CREATOR', 'ADMIN'] },
        { name: 'Reports', path: '/dashboard/reports', icon: FileSpreadsheet, allowedRoles: ['INDUSTRY_ANALYST', 'CONTENT_CREATOR', 'ADMIN'] },
      ],
    },
    {
      title: 'CREATOR INTELLIGENCE',
      items: [
        { name: 'Creator Workspace', path: '/dashboard/creator', icon: Sparkles, allowedRoles: ['CONTENT_CREATOR', 'ADMIN'] },
        { name: 'Instagram Analyzer', path: '/dashboard/instagram', icon: Instagram, allowedRoles: ['CONTENT_CREATOR', 'ADMIN'] },
        { name: 'Post Verification', path: '/dashboard/post-verification', icon: ShieldCheck, allowedRoles: ['CONTENT_CREATOR', 'ADMIN'] },
        { name: 'Brand Collaboration', path: '/dashboard/brand-collaboration', icon: Briefcase, allowedRoles: ['CONTENT_CREATOR', 'ADMIN'] },
      ],
    },
    {
      title: 'SYSTEM',
      items: [
        { name: 'Notifications', path: '/dashboard/notifications', icon: Bell, allowedRoles: ['INDUSTRY_ANALYST', 'CONTENT_CREATOR', 'ADMIN'] },
        { name: 'Settings', path: '/dashboard/settings', icon: Settings, allowedRoles: ['INDUSTRY_ANALYST', 'CONTENT_CREATOR', 'ADMIN'] },
        { name: 'User Management', path: '/dashboard/users', icon: Users, allowedRoles: ['ADMIN'] },
        { name: 'Error Logs', path: '/dashboard/error-logs', icon: AlertTriangle, allowedRoles: ['ADMIN'] },
        { name: 'API Tester', path: '/dashboard/api-tester', icon: Terminal, allowedRoles: ['INDUSTRY_ANALYST', 'ADMIN'] },
        { name: 'Profile', path: '/dashboard/profile', icon: User, allowedRoles: ['INDUSTRY_ANALYST', 'CONTENT_CREATOR', 'ADMIN'] },
      ],
    },
  ];

  const handleLogout = () => {
    logout();
    if (onCloseMobile) onCloseMobile();
    navigate('/');
  };

  const renderSidebarBody = (collapsedMode) => (
    <div
      className="flex flex-col h-full border-r border-[#DED9E3] select-none"
      style={{ background: 'linear-gradient(180deg, #EFE9F5 0%, #E8E1EF 55%, #E5E3EA 100%)' }}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-[#DED9E3]/90 shrink-0">
        <NavLink
          to="/dashboard"
          onClick={onCloseMobile}
          className="flex items-center overflow-hidden"
        >
          {collapsedMode ? (
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center border border-[#DED9E3] shadow-xs mx-auto"
              style={{ background: 'linear-gradient(135deg, #17151D 0%, #2B2638 100%)' }}
            >
              <span className="font-display font-bold text-xs text-[#E5A2BA]">TG</span>
            </div>
          ) : (
            <BrandLogo size="sm" showTagline subtitle="Forensic Platform" />
          )}
        </NavLink>

        {/* Desktop Collapse Toggle */}
        <button
          type="button"
          onClick={toggleSidebar}
          className="hidden lg:flex p-1.5 rounded-lg bg-white/75 hover:bg-white text-[#77727E] hover:text-[#17151D] border border-[#DED9E3] transition-colors cursor-pointer"
          title={collapsedMode ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {collapsedMode ? <ChevronRight className="w-4 h-4 stroke-[1.75]" /> : <ChevronLeft className="w-4 h-4 stroke-[1.75]" />}
        </button>

        {/* Mobile Close Button */}
        {onCloseMobile && (
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden p-1.5 rounded-lg bg-white/75 hover:bg-white text-[#77727E] hover:text-[#17151D] border border-[#DED9E3] transition-colors"
            aria-label="Close navigation menu"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Navigation Items - Dynamically Filtered per Role */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {navSections.map((section) => {
          const visibleItems = section.items.filter((item) => hasRole(item.allowedRoles));
          if (visibleItems.length === 0) return null;

          return (
            <div key={section.title} className="space-y-1">
              {!collapsedMode && (
                <h3 className="px-3 pb-1 text-[10px] font-mono font-semibold text-[#77727E] tracking-[0.16em] uppercase">
                  {section.title}
                </h3>
              )}
              {visibleItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/dashboard'}
                    onClick={onCloseMobile}
                    title={collapsedMode ? item.name : undefined}
                    className={({ isActive }) =>
                      `group flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                        isActive
                          ? 'bg-[#17151D] text-white shadow-sm font-semibold'
                          : 'text-[#5C5470] hover:text-[#17151D] hover:bg-white/70'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center space-x-3 min-w-0">
                          <Icon
                            className={`w-4 h-4 stroke-[1.75] shrink-0 ${
                              collapsedMode ? 'mx-auto' : ''
                            } ${isActive ? 'text-[#E5A2BA]' : 'text-[#77727E] group-hover:text-[#17151D]'}`}
                          />
                          {!collapsedMode && <span className="truncate">{item.name}</span>}
                        </div>
                        {!collapsedMode && isActive && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#E5A2BA] shrink-0" />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          );
        })}
      </div>

      {/* Public SaaS Site Link */}
      <div className="px-3 py-2 border-t border-[#DED9E3]/90">
        <NavLink
          to="/"
          onClick={onCloseMobile}
          title={collapsedMode ? 'Public SaaS Website' : undefined}
          className="flex items-center space-x-3 px-3 py-2 rounded-xl text-xs font-medium text-[#5C5470] hover:text-[#17151D] hover:bg-white/70 transition-colors"
        >
          <Home className={`w-4 h-4 stroke-[1.75] shrink-0 ${collapsedMode ? 'mx-auto' : ''}`} />
          {!collapsedMode && <span>Public Landing</span>}
        </NavLink>
      </div>

      {/* User Session Footer */}
      <div className="p-3 border-t border-[#DED9E3]/90 bg-white/45 backdrop-blur-sm shrink-0">
        {!collapsedMode ? (
          <div className="flex items-center justify-between gap-2">
            <NavLink
              to="/dashboard/profile"
              onClick={onCloseMobile}
              className="flex items-center space-x-2.5 overflow-hidden flex-1 hover:opacity-85 transition-opacity"
            >
              <div
                className="w-8 h-8 rounded-full text-white flex items-center justify-center font-display font-bold text-xs shrink-0 shadow-xs"
                style={{ background: 'linear-gradient(135deg, #C77C9B, #E5A2BA)' }}
              >
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex flex-col truncate">
                <span className="text-xs font-semibold text-[#17151D] truncate">
                  {user?.name || 'Authenticated User'}
                </span>
                <span className="text-[9px] font-mono text-[#77727E] font-semibold uppercase truncate tracking-wider">
                  {role || 'USER'}
                </span>
              </div>
            </NavLink>
            <button
              type="button"
              onClick={handleLogout}
              className="p-1.5 text-[#77727E] hover:text-[#C53F52] rounded-lg hover:bg-white transition-colors shrink-0 cursor-pointer"
              title="Logout Session"
            >
              <LogOut className="w-4 h-4 stroke-[1.75]" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleLogout}
            className="w-full py-2 flex items-center justify-center text-[#77727E] hover:text-[#C53F52] transition-colors cursor-pointer"
            title="Logout Session"
          >
            <LogOut className="w-4 h-4 stroke-[1.75]" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <motion.aside
        animate={{ width: isCollapsed ? 76 : 264 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="hidden lg:block relative h-screen z-30 shrink-0"
      >
        {renderSidebarBody(isCollapsed)}
      </motion.aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-[#17151D]/40 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="relative w-72 max-w-[85vw] h-full z-10 shadow-2xl"
            >
              {renderSidebarBody(false)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}

import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'framer-motion';
import { Lock, ShieldAlert, ArrowLeft, User } from 'lucide-react';
import { StatusBadge } from '../components/ui';

export default function UnauthorizedPage({ allowedRoles = [] }) {
  const { role, user } = useAuth();

  const formattedUserRole = role || 'UNSPECIFIED';
  const formattedAllowed = allowedRoles.length > 0 ? allowedRoles.join(', ') : 'Restricted Role';

  return (
    <div className="min-h-[75vh] flex items-center justify-center p-4 sm:p-6">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="max-w-md w-full tg-surface-card p-8 text-center space-y-6"
      >
        <div className="relative w-16 h-16 mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-[#FCEEEF] border border-[#F2BDC4] flex items-center justify-center text-[#C53F52]">
            <Lock className="w-7 h-7 stroke-[1.75]" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#C53F52] text-white flex items-center justify-center shadow-xs">
            <ShieldAlert className="w-3.5 h-3.5" />
          </div>
        </div>

        <div className="space-y-2">
          <StatusBadge status="danger">HTTP 403 Access Denied</StatusBadge>
          <h1 className="font-display text-xl font-semibold text-[#17151D] pt-1">Restricted Module</h1>
          <p className="text-xs text-[#77727E] leading-relaxed">
            You do not have permission to view or access this section of TrustGraph.
          </p>
        </div>

        <div className="p-4 bg-[#F8F5FB] border border-[#DED9E3] rounded-2xl text-left text-xs font-mono space-y-2">
          <div className="flex justify-between items-center text-[#77727E]">
            <span>Your Active Role:</span>
            <strong className="text-[#C53F52] font-semibold">{formattedUserRole}</strong>
          </div>
          <div className="flex justify-between items-center text-[#77727E]">
            <span>Required Role(s):</span>
            <strong className="text-[#17151D] font-semibold">{formattedAllowed}</strong>
          </div>
          <div className="flex justify-between items-center text-[#77727E] border-t border-[#DED9E3] pt-2 mt-2">
            <span>Account Session:</span>
            <span className="text-[#17151D] truncate max-w-[160px]">{user?.email || 'Authenticated'}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <NavLink
            to="/dashboard"
            className="flex-1 py-2.5 px-4 tg-btn-gradient font-semibold rounded-xl text-xs flex items-center justify-center space-x-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Dashboard</span>
          </NavLink>
          <NavLink
            to="/dashboard/profile"
            className="py-2.5 px-4 bg-white hover:bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] font-semibold rounded-xl text-xs flex items-center justify-center space-x-2 transition-colors"
          >
            <User className="w-4 h-4 text-[#77727E]" />
            <span>Profile</span>
          </NavLink>
        </div>
      </motion.div>
    </div>
  );
}

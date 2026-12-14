import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ProtectedRoute() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="h-screen w-screen flex flex-col items-center justify-center space-y-4"
        style={{ background: 'linear-gradient(135deg, #F0EAF4 0%, #E5E3EA 100%)' }}
      >
        <div className="w-11 h-11 rounded-full border-4 border-[#DCD3E8] border-t-[#C77C9B] animate-spin" />
        <span className="text-xs font-mono text-[#77727E]">Authenticating Session Token...</span>
      </div>
    );
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
}

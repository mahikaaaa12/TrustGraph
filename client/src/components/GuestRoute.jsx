import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function GuestRoute() {
  const { token, loading } = useAuth();

  if (loading) {
    return (
      <div
        className="h-screen w-screen flex flex-col items-center justify-center space-y-4"
        style={{ background: 'linear-gradient(135deg, #F0EAF4 0%, #E5E3EA 100%)' }}
      >
        <div className="w-11 h-11 rounded-full border-4 border-[#DCD3E8] border-t-[#C77C9B] animate-spin" />
      </div>
    );
  }

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
}

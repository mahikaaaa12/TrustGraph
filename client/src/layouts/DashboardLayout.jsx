import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import Toast from '../components/Toast';

export default function DashboardLayout() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div
      className="relative flex h-screen text-[#17151D] overflow-hidden font-sans"
      style={{ background: 'linear-gradient(135deg, #F0EAF4 0%, #E5E3EA 100%)' }}
    >
      {/* Subtle Ambient Rose & Lavender Aura */}
      <div
        className="pointer-events-none fixed -top-32 right-0 w-[460px] h-[460px] rounded-full opacity-25 blur-3xl z-0"
        style={{ background: 'radial-gradient(circle, #E5A2BA 0%, transparent 70%)' }}
      />
      <div
        className="pointer-events-none fixed -bottom-40 left-60 w-[420px] h-[420px] rounded-full opacity-30 blur-3xl z-0"
        style={{ background: 'radial-gradient(circle, #DCD3E8 0%, transparent 70%)' }}
      />

      {/* Collapsible Desktop Sidebar + Mobile Drawer */}
      <Sidebar
        isCollapsed={isCollapsed}
        toggleSidebar={() => setIsCollapsed(!isCollapsed)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <Navbar onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden px-4 py-6 sm:px-6 md:p-8">
          <Outlet />
        </main>
      </div>

      {/* Global Toast Error & Success Notifications */}
      <Toast />
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BrandLogo } from './ui';
import { ArrowRight, Menu, X } from 'lucide-react';

export default function LandingNavbar() {
  const { token } = useAuth();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/80 backdrop-blur-xl border-b border-[#DED9E3] py-3 shadow-xs'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-6 flex items-center justify-between gap-4">
        <NavLink to="/" className="group">
          <BrandLogo size="md" />
        </NavLink>

        <nav className="hidden md:flex items-center space-x-8 text-xs font-medium text-[#77727E]">
          <a href="#capabilities" className="hover:text-[#17151D] transition-colors">Capabilities</a>
          <a href="#how-it-works" className="hover:text-[#17151D] transition-colors">Architecture</a>
          <a href="#creator-suite" className="hover:text-[#17151D] transition-colors">Creator Suite</a>
          <a href="#faq" className="hover:text-[#17151D] transition-colors">FAQ</a>
        </nav>

        <div className="hidden md:flex items-center space-x-3">
          {token ? (
            <NavLink
              to="/dashboard"
              className="px-5 py-2.5 tg-btn-dark text-xs font-semibold rounded-full flex items-center space-x-2"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/login"
                className="text-xs font-semibold text-[#5C5470] hover:text-[#17151D] transition-colors px-4 py-2"
              >
                Sign In
              </NavLink>
              <NavLink
                to="/signup"
                className="px-5 py-2.5 tg-btn-gradient text-xs font-semibold rounded-full flex items-center space-x-2"
              >
                <span>Get Started</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[2]" />
              </NavLink>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-xl bg-white/80 border border-[#DED9E3] text-[#17151D]"
          aria-label="Toggle navigation menu"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden mx-4 mt-3 bg-white/95 backdrop-blur-xl border border-[#DED9E3] rounded-2xl p-5 space-y-3 text-xs font-semibold text-[#5C5470] shadow-xl">
          <a href="#capabilities" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#17151D]">Capabilities</a>
          <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#17151D]">Architecture</a>
          <a href="#creator-suite" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#17151D]">Creator Suite</a>
          <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 hover:text-[#17151D]">FAQ</a>
          <div className="pt-3 border-t border-[#DED9E3] flex flex-col space-y-2">
            {token ? (
              <NavLink
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="py-2.5 tg-btn-dark text-center font-semibold rounded-xl"
              >
                Open Workspace
              </NavLink>
            ) : (
              <>
                <NavLink to="/login" onClick={() => setMobileMenuOpen(false)} className="py-2 text-center border border-[#DED9E3] rounded-xl text-[#17151D]">
                  Sign In
                </NavLink>
                <NavLink to="/signup" onClick={() => setMobileMenuOpen(false)} className="py-2.5 tg-btn-gradient text-center font-semibold rounded-xl">
                  Get Started
                </NavLink>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

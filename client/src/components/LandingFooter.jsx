import React from 'react';
import { NavLink } from 'react-router-dom';
import { BrandLogo } from './ui';

export default function LandingFooter() {
  return (
    <footer className="bg-white/75 backdrop-blur-md border-t border-[#DED9E3] text-[#77727E] py-14 text-xs">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <BrandLogo size="md" showTagline subtitle="Forensic Security" />
          <p className="text-[#77727E] leading-relaxed">
            AI-powered digital authenticity and risk intelligence platform for enterprise forensics, graph abuse inspection, and creator verification.
          </p>
        </div>

        <div className="space-y-3">
          <h4 className="font-mono text-[#17151D] font-semibold uppercase tracking-[0.16em] text-[10px]">
            Forensic Modules
          </h4>
          <ul className="space-y-2">
            <li><NavLink to="/login" className="hover:text-[#17151D] transition-colors">Document PII &amp; Metadata</NavLink></li>
            <li><NavLink to="/login" className="hover:text-[#17151D] transition-colors">Image Forensics &amp; ELA</NavLink></li>
            <li><NavLink to="/login" className="hover:text-[#17151D] transition-colors">Website Security &amp; TLS</NavLink></li>
            <li><NavLink to="/login" className="hover:text-[#17151D] transition-colors">Text AI &amp; Social Engineering</NavLink></li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-mono text-[#17151D] font-semibold uppercase tracking-[0.16em] text-[10px]">
            Security Guardrails
          </h4>
          <ul className="space-y-2">
            <li>SHA-256 Artifact Deduplication</li>
            <li>Explainable Feature Attribution</li>
            <li>SSRF &amp; Upload Path Validation</li>
            <li>Graph Abuse-Ring Detection</li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="font-mono text-[#17151D] font-semibold uppercase tracking-[0.16em] text-[10px]">
            Platform Architecture
          </h4>
          <p className="text-[#77727E] leading-relaxed">
            Multi-modal forensic telemetry engineered with calibrated ML scoring, deterministic policy rules, and role-based access control.
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 pt-8 mt-10 border-t border-[#DED9E3] flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] font-mono text-[#77727E]">
        <p>© {new Date().getFullYear()} TrustGraph Security Intelligence.</p>
        <p>Editorial Cybersecurity Interface</p>
      </div>
    </footer>
  );
}

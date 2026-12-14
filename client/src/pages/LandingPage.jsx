import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import LandingNavbar from '../components/LandingNavbar';
import LandingFooter from '../components/LandingFooter';
import { motion } from 'framer-motion';
import {
  Shield,
  FileText,
  Image as ImageIcon,
  Globe,
  Type,
  Award,
  ArrowRight,
  ChevronDown,
  Check,
  Sparkles,
  Share2,
  Lock,
  Activity,
} from 'lucide-react';

export default function LandingPage() {
  const [openFaq, setOpenFaq] = useState(0);

  const creatorChecklist = [
    'Verify images & EXIF provenance',
    'Inspect captions for AI & urgency cues',
    'Audit external sponsor links & TLS',
    'Evaluate brand collaboration contracts',
    'Batch-analyze campaign assets',
    'Export shareable verification reports',
  ];

  const capabilities = [
    {
      title: 'Document Verification',
      desc: 'Detect unencrypted PII leaks, API key exposures, and metadata anomalies across PDF, DOCX, and TXT files.',
      icon: FileText,
      tag: 'PII & SECRETS',
    },
    {
      title: 'Image Forensics & ELA',
      desc: 'Inspect Error Level Analysis (ELA) pixel variance, editing software markers, and synthetic AI image probability.',
      icon: ImageIcon,
      tag: 'ELA HEATMAP',
    },
    {
      title: 'Website Trust Analysis',
      desc: 'Evaluate TLS socket certificate chains, WHOIS domain telemetry, DNS signals, and phishing indicators.',
      icon: Globe,
      tag: 'TLS & DNS',
    },
    {
      title: 'AI Text & Caption Provenance',
      desc: 'Measure perplexity, burstiness variance, sentiment, and social engineering manipulation patterns.',
      icon: Type,
      tag: 'NLP SIGNALS',
    },
    {
      title: 'Explainable Trust Engine',
      desc: 'Synthesize multi-modal evidence with calibrated ML scoring, expected loss estimation, and policy traces.',
      icon: Award,
      tag: 'POLICY & ML',
    },
    {
      title: 'Graph Abuse Investigation',
      desc: 'Trace multi-entity relational graphs across shared devices, IP subnets, and circular transfer rings.',
      icon: Share2,
      tag: 'TOPOLOGY',
    },
  ];

  const steps = [
    {
      num: '01',
      title: 'Submit Digital Artifacts',
      desc: 'Upload images, documents, text passages, URLs, or entity IDs into the unified TrustGraph workspace.',
    },
    {
      num: '02',
      title: 'Execute Multi-Modal Forensics',
      desc: 'Specialized engines inspect ELA compression, PII regex, TLS certificates, NLP burstiness, and graph topology.',
    },
    {
      num: '03',
      title: 'Review Attributions & Reports',
      desc: 'Inspect calibrated trust scores, directional feature evidence, and exportable audit reports.',
    },
  ];

  const architecturePillars = [
    { value: '5', label: 'Forensic Modalities' },
    { value: '0–100', label: 'Calibrated Trust Scale' },
    { value: 'RBAC', label: 'Role-Scoped Access' },
    { value: 'SHA-256', label: 'Artifact Deduplication' },
  ];

  const faqs = [
    {
      q: 'How does TrustGraph evaluate digital authenticity and risk?',
      a: 'TrustGraph combines specialized analyzers for images (ELA & ONNX detection), documents (PII & metadata), websites (TLS & phishing heuristics), text (entropy & burstiness), and graph topology into explainable trust assessments.',
    },
    {
      q: 'How does TrustGraph support content creators?',
      a: 'Creators can run pre-publish post verification, audit external sponsorship links, evaluate brand collaboration requests, connect Instagram accounts, and export verification reports.',
    },
    {
      q: 'What file formats are supported for document and image analysis?',
      a: 'Document Analysis supports PDF, DOCX, and TXT files up to 10MB. Image Forensics supports PNG, JPEG, and WebP images.',
    },
    {
      q: 'How are uploaded files and credentials protected?',
      a: 'Uploads are validated by extension, MIME type, and path sanitization, hashed with SHA-256 for deduplication, and protected behind JWT authentication and role-based access controls.',
    },
  ];

  return (
    <div
      className="min-h-screen text-[#17151D] font-sans selection:bg-[#C77C9B] selection:text-white overflow-x-hidden"
      style={{ background: 'linear-gradient(135deg, #F0EAF4 0%, #E5E3EA 100%)' }}
    >
      <LandingNavbar />

      {/* HERO SECTION */}
      <section className="relative pt-28 sm:pt-36 pb-20 sm:pb-28 overflow-hidden">
        {/* Subtle Ambient Glows */}
        <div
          className="pointer-events-none absolute top-16 right-[-8%] w-[520px] h-[520px] rounded-full opacity-45 blur-3xl"
          style={{ background: 'radial-gradient(circle, #E5A2BA 0%, #DCD3E8 45%, transparent 72%)' }}
        />
        <div
          className="pointer-events-none absolute -top-20 left-[-6%] w-[420px] h-[420px] rounded-full opacity-50 blur-3xl"
          style={{ background: 'radial-gradient(circle, #DCD3E8 0%, transparent 70%)' }}
        />

        <div className="max-w-7xl mx-auto px-5 sm:px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            {/* Left Editorial Typography & CTAs */}
            <div className="lg:col-span-6 space-y-7 text-left">
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/80 backdrop-blur-md border border-[#DED9E3] text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-[#5C5470] shadow-2xs"
              >
                <span className="w-2 h-2 rounded-full bg-[#C77C9B]" />
                <span>Digital Forensics &amp; Risk Intelligence</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.08 }}
                className="font-display text-4xl sm:text-6xl xl:text-[64px] font-medium uppercase tracking-[-0.03em] leading-[1.02] text-[#17151D]"
              >
                TRUST EVERY{' '}
                <span className="bg-gradient-to-r from-[#17151D] via-[#5C5470] to-[#C77C9B] bg-clip-text text-transparent">
                  DIGITAL SIGNAL.
                </span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.16 }}
                className="text-sm sm:text-base text-[#77727E] max-w-xl leading-relaxed"
              >
                Investigate digital authenticity, identify suspicious patterns, and understand risk through intelligent forensic analysis.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.24 }}
                className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-1"
              >
                <NavLink
                  to="/dashboard"
                  className="px-7 py-4 tg-btn-gradient rounded-full text-xs font-semibold flex items-center justify-center gap-2.5 group"
                >
                  <span>Explore TrustGraph</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </NavLink>

                <a
                  href="#capabilities"
                  className="px-7 py-4 rounded-full bg-white/85 hover:bg-white border border-[#DED9E3] text-[#17151D] text-xs font-semibold flex items-center justify-center gap-2 transition-all shadow-2xs"
                >
                  <span>Discover Capabilities</span>
                </a>
              </motion.div>

              {/* Editorial Pillar Strip */}
              <div className="pt-4 flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-mono text-[#77727E]">
                <span className="flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#C77C9B]" />
                  Multi-Modal Verification
                </span>
                <span className="flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-[#C77C9B]" />
                  Explainable Risk Attribution
                </span>
                <span className="flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-[#C77C9B]" />
                  Graph Ring Topology
                </span>
              </div>
            </div>

            {/* Right Interactive Cybersecurity Visual Composition */}
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.2 }}
              className="lg:col-span-6 relative"
            >
              {/* Soft Pink Glow Behind Hero Visual */}
              <div
                className="pointer-events-none absolute inset-4 rounded-full opacity-55 blur-3xl"
                style={{ background: 'linear-gradient(135deg, #C77C9B 0%, #E5A2BA 60%, #DCD3E8 100%)' }}
              />

              <div className="relative tg-glass-card p-5 sm:p-7 space-y-5 overflow-hidden">
                {/* Subtle Technical Grid Background */}
                <div
                  className="pointer-events-none absolute inset-0 opacity-30"
                  style={{
                    backgroundImage: 'radial-gradient(#C77C9B 0.75px, transparent 0.75px)',
                    backgroundSize: '18px 18px',
                  }}
                />

                {/* Window Header */}
                <div className="relative z-10 flex items-center justify-between border-b border-[#DED9E3] pb-3.5">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#17151D]/20" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C77C9B]/60" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E5A2BA]" />
                    <span className="ml-2 text-[11px] font-mono text-[#77727E]">
                      trustgraph://forensic-workspace
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F0EAF4] border border-[#DED9E3] text-[10px] font-mono font-semibold text-[#17151D]">
                    5 MODALITIES
                  </span>
                </div>

                {/* Inner Composition: Trust Score Gauge + Topology Illustration */}
                <div className="relative z-10 grid grid-cols-1 sm:grid-cols-12 gap-4 items-stretch">
                  {/* Floating Trust Score Card */}
                  <div className="sm:col-span-5 bg-white/95 rounded-2xl border border-[#DED9E3] p-4 flex flex-col justify-between space-y-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#77727E]">
                        Trust Engine
                      </span>
                      <Shield className="w-4 h-4 text-[#C77C9B]" />
                    </div>

                    <div className="flex items-center justify-center py-1">
                      <div className="relative w-24 h-24 flex items-center justify-center">
                        <svg className="w-24 h-24 -rotate-90" viewBox="0 0 100 100">
                          <circle cx="50" cy="50" r="40" fill="none" stroke="#EFEAF4" strokeWidth="7" />
                          <circle
                            cx="50"
                            cy="50"
                            r="40"
                            fill="none"
                            stroke="url(#heroRingGrad)"
                            strokeWidth="7"
                            strokeLinecap="round"
                            strokeDasharray="251.2"
                            strokeDashoffset="48"
                          />
                          <defs>
                            <linearGradient id="heroRingGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                              <stop offset="0%" stopColor="#17151D" />
                              <stop offset="100%" stopColor="#C77C9B" />
                            </linearGradient>
                          </defs>
                        </svg>
                        <div className="absolute inset-0 flex flex-col items-center justify-center">
                          <span className="font-display text-lg font-bold text-[#17151D]">0–100</span>
                          <span className="text-[9px] font-mono text-[#77727E] uppercase">Index</span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1.5 text-[10px] font-mono text-[#77727E] border-t border-[#ECE7F1] pt-3">
                      <div className="flex justify-between">
                        <span>Low Risk</span>
                        <span className="text-[#2E7D5B] font-semibold">ALLOW</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Elevated Risk</span>
                        <span className="text-[#B87514] font-semibold">REVIEW</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Critical Risk</span>
                        <span className="text-[#C53F52] font-semibold">BLOCK</span>
                      </div>
                    </div>
                  </div>

                  {/* Suspicious Relationship Graph Illustration */}
                  <div className="sm:col-span-7 bg-[#F6F2FA]/95 rounded-2xl border border-[#DED9E3] p-4 flex flex-col justify-between space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-semibold uppercase tracking-wider text-[#77727E]">
                        Relational Topology
                      </span>
                      <span className="text-[10px] font-mono text-[#C77C9B] font-semibold">
                        Entity • Device • IP
                      </span>
                    </div>

                    <svg viewBox="0 0 280 155" className="w-full h-36">
                      {/* Subtle orbital rings */}
                      <circle cx="140" cy="78" r="56" fill="none" stroke="#DED9E3" strokeDasharray="3 4" />
                      <circle cx="140" cy="78" r="28" fill="none" stroke="#E5A2BA" strokeOpacity="0.45" />

                      {/* Edges */}
                      <line x1="60" y1="42" x2="140" y2="78" stroke="#17151D" strokeOpacity="0.35" strokeWidth="1.5" />
                      <line x1="220" y1="42" x2="140" y2="78" stroke="#C77C9B" strokeWidth="2" />
                      <line x1="65" y1="122" x2="140" y2="78" stroke="#17151D" strokeOpacity="0.35" strokeWidth="1.5" strokeDasharray="3 3" />
                      <line x1="215" y1="122" x2="140" y2="78" stroke="#C77C9B" strokeWidth="2" />
                      <line x1="220" y1="42" x2="215" y2="122" stroke="#C77C9B" strokeWidth="1.75" strokeDasharray="4 3" />

                      {/* Center Hub Node */}
                      <circle cx="140" cy="78" r="14" fill="#17151D" />
                      <circle cx="140" cy="78" r="5" fill="#E5A2BA" />

                      {/* Outer Nodes */}
                      <g>
                        <circle cx="60" cy="42" r="10" fill="#FFFFFF" stroke="#17151D" strokeWidth="2" />
                        <circle cx="60" cy="42" r="3.5" fill="#2E7D5B" />
                      </g>
                      <g>
                        <circle cx="220" cy="42" r="10" fill="#FFFFFF" stroke="#C77C9B" strokeWidth="2.5" />
                        <circle cx="220" cy="42" r="3.5" fill="#C77C9B" />
                      </g>
                      <g>
                        <circle cx="65" cy="122" r="10" fill="#FFFFFF" stroke="#17151D" strokeWidth="2" />
                        <circle cx="65" cy="122" r="3.5" fill="#17151D" />
                      </g>
                      <g>
                        <circle cx="215" cy="122" r="10" fill="#FFFFFF" stroke="#C77C9B" strokeWidth="2.5" />
                        <circle cx="215" cy="122" r="3.5" fill="#C53F52" />
                      </g>

                      <text x="140" y="106" textAnchor="middle" fill="#17151D" fontSize="8" fontFamily="monospace" fontWeight="600">
                        SHARED HUB
                      </text>
                      <text x="60" y="25" textAnchor="middle" fill="#77727E" fontSize="7" fontFamily="monospace">
                        DOC
                      </text>
                      <text x="220" y="25" textAnchor="middle" fill="#A55879" fontSize="7" fontFamily="monospace" fontWeight="600">
                        LINK
                      </text>
                      <text x="65" y="142" textAnchor="middle" fill="#77727E" fontSize="7" fontFamily="monospace">
                        MEDIA
                      </text>
                      <text x="215" y="142" textAnchor="middle" fill="#C53F52" fontSize="7" fontFamily="monospace" fontWeight="600">
                        RING
                      </text>
                    </svg>

                    <div className="flex items-center justify-between text-[10px] font-mono text-[#77727E] border-t border-[#DED9E3] pt-2.5">
                      <span>Cycle &amp; Hub Detection</span>
                      <span className="text-[#17151D] font-semibold">DFS + Centrality</span>
                    </div>
                  </div>
                </div>

                {/* Modality Pills */}
                <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-1">
                  {['Image ELA', 'Document PII', 'TLS & DNS', 'NLP Entropy'].map((mod) => (
                    <div
                      key={mod}
                      className="px-3 py-2 rounded-xl bg-white/90 border border-[#DED9E3] text-center font-mono text-[10px] font-semibold text-[#17151D]"
                    >
                      {mod}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ARCHITECTURE PILLARS */}
      <section className="py-10 border-y border-[#DED9E3] bg-white/55 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {architecturePillars.map((st) => (
              <div key={st.label} className="space-y-1">
                <div className="font-display text-2xl sm:text-3xl font-semibold text-[#17151D] tracking-tight">
                  {st.value}
                </div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#77727E]">{st.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CAPABILITIES GRID */}
      <section id="capabilities" className="py-20 sm:py-24 max-w-7xl mx-auto px-5 sm:px-6 space-y-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#C77C9B]">
              Core Forensic Suite
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#17151D] tracking-tight">
              Multi-Modal Digital Trust Analysis
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#77727E] max-w-md leading-relaxed">
            Engineered to evaluate authenticity, security posture, and relational risk across specialized forensic domains.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {capabilities.map((f) => {
            const Icon = f.icon;
            return (
              <div
                key={f.title}
                className="tg-surface-card tg-card-hover p-7 space-y-4 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] flex items-center justify-center">
                      <Icon className="w-5 h-5 stroke-[1.75]" />
                    </div>
                    <span className="text-[10px] font-mono font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#DCD3E8]/50 text-[#5C5470]">
                      {f.tag}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#17151D]">{f.title}</h3>
                  <p className="text-xs text-[#77727E] leading-relaxed">{f.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* CREATOR WORKFLOW SECTION */}
      <section id="creator-suite" className="py-20 bg-white/75 backdrop-blur-md border-y border-[#DED9E3]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0EAF4] border border-[#DED9E3] text-[#17151D] text-[11px] font-mono font-semibold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-[#C77C9B]" />
              <span>Creator Intelligence Suite</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#17151D] tracking-tight">
              Pre-publish verification for creators and media teams.
            </h2>
            <p className="text-xs sm:text-sm text-[#77727E] leading-relaxed">
              Verify social media assets, evaluate sponsorship collaboration requests, and audit external links before publishing to protect audience trust.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              {creatorChecklist.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 p-3.5 rounded-2xl bg-[#F8F5FB] border border-[#DED9E3]"
                >
                  <div className="w-6 h-6 rounded-full bg-[#EBF7F1] border border-[#BBE5D0] text-[#2E7D5B] flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                  </div>
                  <span className="text-xs font-medium text-[#17151D]">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="tg-bg-lavender-accent p-7 sm:p-8 rounded-3xl border border-[#DED9E3] space-y-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-[#DED9E3] pb-4">
              <div>
                <h3 className="font-display text-base font-semibold text-[#17151D]">
                  Unified Creator Verification
                </h3>
                <p className="text-xs text-[#77727E]">Multi-signal package inspection</p>
              </div>
              <span className="px-3 py-1 rounded-full bg-white border border-[#DED9E3] text-[#17151D] font-mono text-[10px] font-semibold">
                WORKFLOW
              </span>
            </div>

            <div className="space-y-3 text-xs">
              {[
                { label: 'Image Forensics & ELA', meta: 'Pixel compression & AI check' },
                { label: 'Caption NLP & Urgency', meta: 'Burstiness & clickbait signals' },
                { label: 'External Sponsor Link', meta: 'TLS certificate & domain age' },
                { label: 'Brand Contract Scan', meta: 'PII & sensitive token check' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between p-3.5 bg-white/95 rounded-2xl border border-[#DED9E3]"
                >
                  <span className="font-semibold text-[#17151D]">{row.label}</span>
                  <span className="font-mono text-[11px] text-[#77727E]">{row.meta}</span>
                </div>
              ))}
            </div>

            <NavLink
              to="/dashboard/post-verification"
              className="w-full py-3.5 tg-btn-dark text-xs font-semibold rounded-2xl flex items-center justify-center gap-2"
            >
              <span>Launch Post Verification</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </NavLink>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 sm:py-24 max-w-7xl mx-auto px-5 sm:px-6 space-y-14">
        <div className="text-center space-y-3 max-w-2xl mx-auto">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#C77C9B]">
            Forensic Pipeline
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#17151D] tracking-tight">
            How TrustGraph Works
          </h2>
          <p className="text-xs sm:text-sm text-[#77727E]">
            Three structured stages from raw digital artifact to explainable risk telemetry.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.num} className="tg-surface-card p-7 space-y-4">
              <span className="inline-block font-mono text-2xl font-bold text-[#C77C9B]">{s.num}</span>
              <h3 className="font-display text-lg font-semibold text-[#17151D]">{s.title}</h3>
              <p className="text-xs text-[#77727E] leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="pb-24 pt-6 max-w-4xl mx-auto px-5 sm:px-6 space-y-8">
        <div className="text-center space-y-2">
          <span className="text-[10px] font-mono font-semibold uppercase tracking-[0.18em] text-[#C77C9B]">
            Documentation
          </span>
          <h2 className="font-display text-3xl font-semibold text-[#17151D]">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-3.5">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
              className="tg-surface-card p-5 sm:p-6 cursor-pointer space-y-2"
            >
              <div className="flex justify-between items-center gap-4 font-display font-semibold text-sm text-[#17151D]">
                <span>{faq.q}</span>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 transition-transform ${
                    openFaq === idx ? 'rotate-180 text-[#C77C9B]' : 'text-[#77727E]'
                  }`}
                />
              </div>
              {openFaq === idx && (
                <p className="text-xs text-[#77727E] pt-3 border-t border-[#DED9E3] leading-relaxed">
                  {faq.a}
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <LandingFooter />
    </div>
  );
}

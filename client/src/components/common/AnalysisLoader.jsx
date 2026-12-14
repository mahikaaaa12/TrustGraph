import React from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Loader2, Sparkles, Layers } from 'lucide-react';

export default function AnalysisLoader({
  message,
  subMessage,
  fullScreen = false,
  batch = false,
  compact = false,
  icon: CustomIcon,
}) {
  const IconToRender = CustomIcon || (batch ? Layers : ShieldCheck);

  const defaultTitle = batch
    ? 'Analyzing your files...'
    : 'Processing your content...';

  const defaultSub = batch
    ? 'TrustGraph is processing the submitted batch content.'
    : 'Please wait while TrustGraph analyzes the submitted data.';

  const displayMessage = message || defaultTitle;
  const displaySubMessage = subMessage || defaultSub;

  if (compact) {
    return (
      <div className="flex items-center gap-3 p-4 rounded-2xl border border-[#DED9E3] bg-white/85 backdrop-blur-md shadow-xs">
        <Loader2 className="w-5 h-5 animate-spin text-[#C77C9B] shrink-0" />
        <div>
          <p className="font-display text-sm font-semibold text-[#17151D]">{displayMessage}</p>
          <p className="text-xs text-[#77727E]">{displaySubMessage}</p>
        </div>
      </div>
    );
  }

  const containerClasses = fullScreen
    ? 'fixed inset-0 z-50 flex items-center justify-center bg-[#17151D]/40 backdrop-blur-md p-4'
    : 'w-full my-6 p-8 rounded-3xl border border-[#DED9E3] bg-white/85 backdrop-blur-xl shadow-sm text-center relative overflow-hidden';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.25 }}
      className={containerClasses}
    >
      <div
        className="pointer-events-none absolute -top-16 left-1/2 -translate-x-1/2 w-64 h-32 rounded-full opacity-35 blur-2xl"
        style={{ background: 'linear-gradient(135deg, #C77C9B, #E5A2BA)' }}
      />

      <div className="relative z-10 max-w-md mx-auto flex flex-col items-center justify-center space-y-4">
        <div className="relative flex items-center justify-center">
          <div className="absolute w-20 h-20 rounded-full bg-[#C77C9B]/20 animate-ping" />
          <div className="w-16 h-16 rounded-full border-4 border-[#DCD3E8] border-t-[#17151D] border-r-[#C77C9B] animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-[#17151D]">
            <IconToRender className="w-6 h-6" />
          </div>
        </div>

        <div className="space-y-1.5 pt-2">
          <div className="flex items-center justify-center gap-1.5 text-[10px] font-mono font-semibold uppercase tracking-[0.16em] text-[#C77C9B]">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Analysis In Progress</span>
          </div>

          <h3 className="font-display text-lg font-semibold text-[#17151D] tracking-tight">
            {displayMessage}
          </h3>

          <p className="text-xs text-[#77727E] max-w-sm mx-auto leading-relaxed">
            {displaySubMessage}
          </p>
        </div>

        <div className="w-full max-w-xs h-1.5 bg-[#DCD3E8] rounded-full overflow-hidden relative mt-2">
          <motion.div
            className="h-full rounded-full"
            style={{ width: '60%', background: 'linear-gradient(90deg, #C77C9B, #17151D, #E5A2BA)' }}
            animate={{ x: ['-100%', '165%'] }}
            transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </motion.div>
  );
}

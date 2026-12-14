import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { useErrorLogs } from '../context/ErrorLogContext';

export default function Toast({ toast: propToast }) {
  const errorLogContext = useErrorLogs();
  const toast = propToast || errorLogContext?.toast;

  const icons = {
    success: <CheckCircle2 className="w-4 h-4 text-[#2E7D5B] shrink-0" />,
    error: <AlertTriangle className="w-4 h-4 text-[#C53F52] shrink-0" />,
    info: <Info className="w-4 h-4 text-[#C77C9B] shrink-0" />,
  };

  const styles = {
    success: 'border-[#BBE5D0] bg-white/95 text-[#17151D]',
    error: 'border-[#F2BDC4] bg-white/95 text-[#17151D]',
    info: 'border-[#DED9E3] bg-white/95 text-[#17151D]',
  };

  const badges = {
    success: 'bg-[#EBF7F1]',
    error: 'bg-[#FCEEEF]',
    info: 'bg-[#F0EAF4]',
  };

  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          key={toast.id || toast.message}
          initial={{ opacity: 0, y: 24, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.96 }}
          transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
          className={`fixed bottom-5 right-5 z-50 max-w-sm flex items-center gap-3 px-4 py-3 rounded-2xl border backdrop-blur-xl shadow-xl ${
            styles[toast.type] || styles.info
          }`}
        >
          <div className={`p-1.5 rounded-xl ${badges[toast.type] || badges.info}`}>
            {icons[toast.type] || icons.info}
          </div>
          <span className="text-xs font-medium leading-snug">{toast.message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

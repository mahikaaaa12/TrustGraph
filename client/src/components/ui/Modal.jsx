import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

export default function Modal({
  isOpen,
  onClose,
  title,
  subtitle,
  icon: Icon,
  maxWidth = 'max-w-lg',
  children,
  footer,
}) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17151D]/45 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            className={`bg-white rounded-3xl ${maxWidth} w-full p-6 shadow-2xl border border-[#DED9E3] space-y-5 max-h-[90vh] overflow-y-auto`}
          >
            {(title || onClose) && (
              <div className="flex items-start justify-between gap-3 border-b border-[#DED9E3] pb-3.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  {Icon && (
                    <div className="w-8 h-8 rounded-xl bg-[#F0EAF4] border border-[#DED9E3] text-[#C77C9B] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </div>
                  )}
                  <div className="min-w-0">
                    {title && (
                      <h3 className="font-display text-base font-semibold text-[#17151D] truncate">
                        {title}
                      </h3>
                    )}
                    {subtitle && <p className="text-xs text-[#77727E] mt-0.5">{subtitle}</p>}
                  </div>
                </div>
                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-1.5 rounded-xl text-[#77727E] hover:text-[#17151D] hover:bg-[#F0EAF4] transition-colors shrink-0"
                    aria-label="Close modal"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}

            <div>{children}</div>

            {footer && <div className="pt-2 border-t border-[#DED9E3]">{footer}</div>}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

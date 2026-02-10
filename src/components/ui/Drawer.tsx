import { useEffect, useRef, type ReactNode } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';

interface DrawerProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  children: ReactNode;
  width?: string;
  showHeader?: boolean;
}

export function Drawer({ 
  isOpen, 
  onClose, 
  title, 
  subtitle, 
  children, 
  width = 'w-[480px]',
  showHeader = false 
}: DrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
          />
          {/* Drawer panel */}
          <motion.div
            ref={drawerRef}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className={`
              fixed top-0 right-0 bottom-0 z-50 ${width}
              max-w-[90vw] flex flex-col
              bg-[var(--gh-canvas)] border-l border-[var(--gh-border-default)]
              shadow-2xl
            `}
          >
            {/* Header (optional - can be provided by children) */}
            {showHeader && title && (
              <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-[var(--gh-border-muted)] shrink-0">
                <div className="min-w-0">
                  <h2 className="text-base font-semibold text-[var(--gh-fg-default)] truncate">
                    {title}
                  </h2>
                  {subtitle && (
                    <p className="mt-0.5 text-sm text-[var(--gh-fg-muted)] line-clamp-2">{subtitle}</p>
                  )}
                </div>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg text-[var(--gh-fg-muted)]
                    hover:text-[var(--gh-fg-default)] hover:bg-[var(--gh-canvas-subtle)]
                    transition-colors cursor-pointer shrink-0"
                  aria-label="Close drawer"
                >
                  <X size={18} />
                </button>
              </div>
            )}
            {/* Body */}
            <div className="flex-1 overflow-y-auto flex flex-col">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

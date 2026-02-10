import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Toaster } from 'react-hot-toast';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { CreateBranchModal } from '@/components/branches/CreateBranchModal';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { useBranches } from '@/hooks/useBranches';

/* Page transition animation */
const pageVariants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' as const } },
  exit: { opacity: 0, y: -8, transition: { duration: 0.15, ease: 'easeIn' as const } }
};

export function AppLayout() {
  const [showNewBranch, setShowNewBranch] = useState(false);
  const { createBranch, branches } = useBranches();
  const location = useLocation();

  /* Graph view gets full-bleed (no padding/max-width) */
  const isGraphView = location.pathname === '/';

  const handleCreateBranch = async (name: string, description: string) => {
    const { error } = await createBranch(name, description);
    if (error) throw new Error(error);
  };

  return (
    <div className="flex h-screen flex-col bg-[var(--gh-canvas)]">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar onNewBranch={() => setShowNewBranch(true)} />
        <main className="flex-1 overflow-y-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              className={isGraphView ? 'h-full' : 'h-auto'}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      <CreateBranchModal
        isOpen={showNewBranch}
        onClose={() => setShowNewBranch(false)}
        onSubmit={handleCreateBranch}
        existingBranches={branches}
      />

      {/* Global Command Palette (Cmd+K) */}
      <CommandPalette onNewBranch={() => setShowNewBranch(true)} />

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--gh-overlay)',
            color: 'var(--gh-fg-default)',
            border: '1px solid var(--gh-border-default)',
            borderRadius: '12px',
            fontSize: '13px',
            boxShadow: 'var(--gh-shadow-xl)',
            padding: '12px 16px',
          },
        }}
      />
    </div>
  );
}

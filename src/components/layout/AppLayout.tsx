import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { CreateBranchModal } from '@/components/branches/CreateBranchModal';
import { useBranches } from '@/hooks/useBranches';

export function AppLayout() {
  const [showNewBranch, setShowNewBranch] = useState(false);
  const { createBranch } = useBranches();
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
          {isGraphView ? (
            <Outlet />
          ) : (
            <div className="p-6 max-w-[1200px] mx-auto">
              <Outlet />
            </div>
          )}
        </main>
      </div>

      <CreateBranchModal
        isOpen={showNewBranch}
        onClose={() => setShowNewBranch(false)}
        onSubmit={handleCreateBranch}
      />

      <Toaster
        position="bottom-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: 'var(--gh-overlay)',
            color: 'var(--gh-fg-default)',
            border: '1px solid var(--gh-border-default)',
            borderRadius: 'var(--gh-radius-md)',
            fontSize: '13px',
            boxShadow: 'var(--gh-shadow-lg)',
          },
        }}
      />
    </div>
  );
}

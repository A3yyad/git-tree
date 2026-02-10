import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  useReactFlow,
  ReactFlowProvider,
  type Node,
  type Edge,
  type NodeProps,
  Handle,
  Position,
  ConnectionLineType,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import {
  GitBranch, ListTodo, GitCommit, Plus, Search, Maximize2,
  Pencil, Archive, RotateCcw, Trash2, AlertCircle,
} from 'lucide-react';
import { useBranches } from '@/hooks/useBranches';
import { BranchDrawer } from '@/components/branches/BranchDrawer';
import { CreateBranchModal } from '@/components/branches/CreateBranchModal';
import { Button } from '@/components/ui/Button';
import type { Branch } from '@/types/database';
import toast from 'react-hot-toast';

/* ——— Context Menu ——— */
interface ContextMenuProps {
  x: number;
  y: number;
  branch: Branch;
  onClose: () => void;
  onEdit: () => void;
  onArchive: () => void;
  onRestore: () => void;
  onDelete: () => void;
}

function ContextMenu({ x, y, branch, onClose, onEdit, onArchive, onRestore, onDelete }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as HTMLElement)) {
        onClose();
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [onClose]);

  return (
    <motion.div
      ref={menuRef}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.1 }}
      className="fixed z-50 min-w-[180px] rounded-xl border border-[var(--gh-border-default)]
        bg-[var(--gh-overlay)] shadow-[var(--gh-shadow-xl)] py-1.5 overflow-hidden"
      style={{ left: x, top: y }}
    >
      <div className="px-3 py-2 border-b border-[var(--gh-border-muted)]">
        <p className="text-xs font-semibold text-[var(--gh-fg-default)] truncate">{branch.name}</p>
        <p className="text-[10px] text-[var(--gh-fg-muted)]">{branch.status}</p>
      </div>
      <div className="py-1">
        <button
          onClick={onEdit}
          className="flex w-full items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--gh-fg-default)]
            hover:bg-[var(--gh-canvas-subtle)] transition-colors cursor-pointer"
        >
          <Pencil size={14} className="text-[var(--gh-fg-muted)]" />
          Edit branch
        </button>
        {branch.status === 'active' ? (
          <button
            onClick={onArchive}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--gh-fg-default)]
              hover:bg-[var(--gh-canvas-subtle)] transition-colors cursor-pointer"
          >
            <Archive size={14} className="text-[var(--gh-fg-muted)]" />
            Archive branch
          </button>
        ) : (
          <button
            onClick={onRestore}
            className="flex w-full items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--gh-fg-default)]
              hover:bg-[var(--gh-canvas-subtle)] transition-colors cursor-pointer"
          >
            <RotateCcw size={14} className="text-[var(--gh-fg-muted)]" />
            Restore branch
          </button>
        )}
        <div className="my-1 border-t border-[var(--gh-border-muted)]" />
        <button
          onClick={onDelete}
          className="flex w-full items-center gap-2.5 px-3 py-2 text-[13px] text-[var(--gh-danger)]
            hover:bg-[var(--gh-danger-subtle)] transition-colors cursor-pointer"
        >
          <Trash2 size={14} />
          Delete branch
        </button>
      </div>
    </motion.div>
  );
}

/* ——— Main Node (single circle representing main branch) ——— */
function MainNode({ data }: NodeProps) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className="group cursor-pointer"
    >
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />
      
      <div className="relative flex flex-col items-center">
        {/* Main node circle */}
        <div
          className="w-14 h-14 rounded-full flex items-center justify-center
            border-4 border-[var(--gh-canvas)] shadow-lg
            bg-[var(--node-main)] transition-transform group-hover:scale-105"
        >
          <GitBranch size={24} className="text-white" />
        </div>
        {/* Label */}
        <div className="mt-2 px-3 py-1 rounded-full bg-[var(--node-main)] text-white text-xs font-bold shadow-md">
          {data.label as string || 'main'}
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-0 !h-0" />
    </motion.div>
  );
}

/* ——— Branch node card ——— */
function BranchNode({ data }: NodeProps) {
  const nodeColor = (data.nodeColor as string) || 'var(--node-feature)';
  const isArchived = data.status === 'archived';

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: isArchived ? 0.7 : 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      className="group cursor-pointer"
    >
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />

      <div
        className={`rounded-xl border bg-[var(--gh-canvas)] shadow-md
          hover:shadow-lg transition-all hover:-translate-y-0.5 overflow-hidden
          min-w-[200px] max-w-[240px]
          ${isArchived ? 'border-[var(--gh-border-muted)]' : 'border-[var(--gh-border-default)]'}`}
      >
        {/* Colored top bar */}
        <div className="h-1.5" style={{ backgroundColor: nodeColor }} />

        <div className="px-4 py-3">
          <div className="flex items-center gap-2 mb-1.5">
            <GitBranch size={14} style={{ color: nodeColor }} className="shrink-0" />
            <span className="text-[13px] font-semibold text-[var(--gh-fg-default)] truncate flex-1">
              {data.label as string}
            </span>
          </div>

          <p className="text-[12px] text-[var(--gh-fg-muted)] line-clamp-2 leading-relaxed mb-2.5">
            {data.description as string || 'No description'}
          </p>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold"
              style={{
                backgroundColor: isArchived 
                  ? 'var(--gh-canvas-subtle)'
                  : `color-mix(in srgb, ${nodeColor} 15%, transparent)`,
                color: isArchived ? 'var(--gh-fg-subtle)' : nodeColor,
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {data.status as string}
            </span>
            {(data.taskCount as number) > 0 && (
              <span className="flex items-center gap-1 text-[11px] text-[var(--gh-fg-muted)]">
                <ListTodo size={11} />
                {data.taskCount as number}
              </span>
            )}
          </div>
        </div>
      </div>

      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-0 !h-0" />
    </motion.div>
  );
}

const nodeTypes = {
  main: MainNode,
  branch: BranchNode,
};

/* Branch color palette — semantic by prefix */
function getBranchColor(name: string, status: string): string {
  if (status === 'archived') return 'var(--node-archived)';
  const lower = name.toLowerCase();
  if (lower === 'main' || lower === 'master') return 'var(--node-main)';
  if (lower.startsWith('dev') || lower === 'develop' || lower === 'development') return 'var(--node-dev)';
  if (lower.startsWith('feature/')) return 'var(--node-feature)';
  if (lower.startsWith('fix/') || lower.startsWith('hotfix/') || lower.startsWith('bugfix/')) return 'var(--node-fix)';
  if (lower.startsWith('release/')) return 'var(--node-release)';
  return 'var(--node-feature)';
}

/* ——— Layout calculation: main as root, branches diverge ——— */
function calculateLayout(branches: Branch[]): { nodes: Node[]; edges: Edge[] } {
  const nodes: Node[] = [];
  const edges: Edge[] = [];

  const MAIN_X = 150;
  const MAIN_Y = 300;
  const BRANCH_SPACING_X = 300;
  const BRANCH_SPACING_Y = 160;

  // Always add main node as the root
  nodes.push({
    id: 'main',
    type: 'main',
    position: { x: MAIN_X, y: MAIN_Y },
    data: { label: 'main' },
    draggable: true,
  });

  if (branches.length === 0) {
    // Just show main node when no branches exist
    return { nodes, edges };
  }

  // Separate active and archived branches
  const activeBranches = branches.filter(b => b.status === 'active');
  const archivedBranches = branches.filter(b => b.status === 'archived');
  const allBranches = [...activeBranches, ...archivedBranches];

  // Position branches in a tree-like layout
  allBranches.forEach((branch, index) => {
    const color = getBranchColor(branch.name, branch.status);
    
    // Alternate branches above and below main
    const isAbove = index % 2 === 0;
    const row = Math.floor(index / 2);
    
    const x = MAIN_X + BRANCH_SPACING_X + (row * 80); // Stagger horizontally
    const y = isAbove 
      ? MAIN_Y - BRANCH_SPACING_Y - (row * 40)
      : MAIN_Y + BRANCH_SPACING_Y + (row * 40);

    nodes.push({
      id: branch.id,
      type: 'branch',
      position: { x, y },
      data: {
        label: branch.name,
        description: branch.description,
        status: branch.status,
        taskCount: branch.task_count || 0,
        nodeColor: color,
        branchId: branch.id,
      },
      draggable: true,
    });

    // Edge from main to branch (curved)
    edges.push({
      id: `edge-main-${branch.id}`,
      source: 'main',
      target: branch.id,
      type: 'smoothstep',
      style: { 
        stroke: color, 
        strokeWidth: 2,
      },
      animated: branch.status === 'active',
    });
  });

  return { nodes, edges };
}

/* ——— Graph Inner Component (needs ReactFlowProvider) ——— */
function GraphInner() {
  const { branches, loading, updateBranch, deleteBranch, createBranch } = useBranches();
  const { fitView } = useReactFlow();
  
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; branch: Branch } | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearch, setShowSearch] = useState(false);

  // Calculate nodes and edges from branches
  const { nodes: calculatedNodes, edges: calculatedEdges } = useMemo(() => {
    return calculateLayout(branches);
  }, [branches]);

  const [nodes, setNodes, onNodesChange] = useNodesState(calculatedNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(calculatedEdges);

  // Sync nodes/edges when branches change
  useEffect(() => {
    const { nodes: newNodes, edges: newEdges } = calculateLayout(branches);
    setNodes(newNodes);
    setEdges(newEdges);
    
    // Fit view after layout update
    setTimeout(() => {
      fitView({ padding: 0.3, duration: 300 });
    }, 100);
  }, [branches, setNodes, setEdges, fitView]);

  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'branch') {
      const branch = branches.find((b) => b.id === node.id);
      if (branch) setSelectedBranch(branch);
    } else if (node.type === 'main') {
      // Could show a main branch info panel or do nothing
      toast('Main branch selected. Create new branches from here!', { icon: '🌳' });
    }
  }, [branches]);

  const handleNodeContextMenu = useCallback((e: React.MouseEvent, node: Node) => {
    e.preventDefault();
    if (node.type === 'branch') {
      const branch = branches.find((b) => b.id === node.id);
      if (branch) {
        setContextMenu({ x: e.clientX, y: e.clientY, branch });
      }
    }
  }, [branches]);

  const handleArchive = useCallback(async () => {
    if (!contextMenu) return;
    const { error } = await updateBranch(contextMenu.branch.id, { status: 'archived' });
    if (error) {
      toast.error(`Failed to archive: ${error}`);
    } else {
      toast.success(`Archived ${contextMenu.branch.name}`);
    }
    setContextMenu(null);
  }, [contextMenu, updateBranch]);

  const handleRestore = useCallback(async () => {
    if (!contextMenu) return;
    const { error } = await updateBranch(contextMenu.branch.id, { status: 'active' });
    if (error) {
      toast.error(`Failed to restore: ${error}`);
    } else {
      toast.success(`Restored ${contextMenu.branch.name}`);
    }
    setContextMenu(null);
  }, [contextMenu, updateBranch]);

  const handleDelete = useCallback(async () => {
    if (!contextMenu) return;
    const branch = contextMenu.branch;
    
    // Check if branch has tasks
    if (branch.task_count && branch.task_count > 0) {
      toast.error(
        <div className="flex flex-col gap-1">
          <span className="font-semibold">Cannot delete branch</span>
          <span className="text-xs">This branch has {branch.task_count} task(s). Delete or move them first.</span>
        </div>,
        { duration: 5000, icon: <AlertCircle size={18} className="text-red-500" /> }
      );
      setContextMenu(null);
      return;
    }

    const { error } = await deleteBranch(branch.id);
    if (error) {
      toast.error(`Failed to delete: ${error}`);
    } else {
      toast.success(`Deleted ${branch.name}`);
    }
    setContextMenu(null);
  }, [contextMenu, deleteBranch]);

  const handleCreateBranch = async (name: string, description: string) => {
    const { data, error } = await createBranch(name, description);
    if (error) {
      toast.error(`Failed to create branch: ${error}`);
      throw new Error(error);
    }
    if (data) {
      toast.success(`Created branch: ${name}`);
    }
  };

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.3, duration: 300 });
  }, [fitView]);

  // Filter nodes by search
  const filteredNodes = useMemo(() => {
    if (!searchQuery.trim()) return nodes;
    const query = searchQuery.toLowerCase();
    return nodes.filter(node => {
      if (node.type === 'main') return true; // Always show main
      const label = (node.data.label as string || '').toLowerCase();
      const desc = (node.data.description as string || '').toLowerCase();
      return label.includes(query) || desc.includes(query);
    });
  }, [nodes, searchQuery]);

  const filteredEdges = useMemo(() => {
    const nodeIds = new Set(filteredNodes.map(n => n.id));
    return edges.filter(e => nodeIds.has(e.source) && nodeIds.has(e.target));
  }, [edges, filteredNodes]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-zinc-300 border-t-zinc-600 rounded-full animate-spin" />
          <span className="text-sm text-[var(--gh-fg-muted)]">Loading graph…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full relative">
      {/* Workstation Controls — top-left inside graph */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-4 left-4 z-10 flex items-center gap-2"
      >
        {/* New Branch button */}
        <Button
          onClick={() => setShowCreateModal(true)}
          variant="secondary"
          size="sm"
          className="gap-1.5 shadow-md bg-[var(--gh-canvas)] border-[var(--gh-border-default)]"
        >
          <Plus size={14} />
          New branch
        </Button>

        {/* Search toggle */}
        <div className="relative">
          <Button
            onClick={() => setShowSearch(!showSearch)}
            variant="ghost"
            size="sm"
            className={`shadow-md bg-[var(--gh-canvas)] border border-[var(--gh-border-default)]
              ${showSearch ? 'bg-[var(--gh-canvas-subtle)]' : ''}`}
          >
            <Search size={14} />
          </Button>
          
          <AnimatePresence>
            {showSearch && (
              <motion.div
                initial={{ opacity: 0, width: 0, x: -10 }}
                animate={{ opacity: 1, width: 200, x: 0 }}
                exit={{ opacity: 0, width: 0, x: -10 }}
                transition={{ duration: 0.2 }}
                className="absolute left-10 top-0"
              >
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search branches..."
                  autoFocus
                  className="h-8 w-full px-3 rounded-lg text-sm
                    border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
                    text-[var(--gh-fg-default)] placeholder:text-[var(--gh-fg-subtle)]
                    focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)] shadow-md"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Fit view button */}
        <Button
          onClick={handleFitView}
          variant="ghost"
          size="sm"
          className="shadow-md bg-[var(--gh-canvas)] border border-[var(--gh-border-default)]"
          title="Fit view"
        >
          <Maximize2 size={14} />
        </Button>
      </motion.div>

      {/* Info card — top-left below controls */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="absolute top-16 left-4 z-10"
      >
        <div className="flex items-center gap-3 bg-[var(--gh-canvas)] border border-[var(--gh-border-default)]
          rounded-xl px-4 py-3 shadow-lg">
          <div className="p-2 rounded-lg bg-[var(--gh-canvas-subtle)]">
            <GitCommit size={18} className="text-[var(--gh-fg-muted)]" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-[var(--gh-fg-default)]">Branch Graph</h1>
            <p className="text-xs text-[var(--gh-fg-muted)]">
              {branches.length} branch{branches.length !== 1 ? 'es' : ''} · Click to edit · Right-click for options
            </p>
          </div>
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="absolute top-4 right-4 z-10"
      >
        <div className="flex items-center gap-4 bg-[var(--gh-canvas)] border border-[var(--gh-border-default)]
          rounded-xl px-4 py-2.5 shadow-lg text-[11px]">
          {[
            { label: 'Main', color: 'var(--node-main)' },
            { label: 'Dev', color: 'var(--node-dev)' },
            { label: 'Feature', color: 'var(--node-feature)' },
            { label: 'Fix', color: 'var(--node-fix)' },
            { label: 'Archived', color: 'var(--node-archived)' },
          ].map(({ label, color }) => (
            <span key={label} className="flex items-center gap-1.5 text-[var(--gh-fg-muted)]">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
              {label}
            </span>
          ))}
        </div>
      </motion.div>

      <ReactFlow
        nodes={filteredNodes}
        edges={filteredEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        onNodeContextMenu={handleNodeContextMenu}
        nodeTypes={nodeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        fitView
        fitViewOptions={{ padding: 0.4 }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.3}
        maxZoom={2}
      >
        <Background color="var(--gh-border-muted)" gap={28} size={1} />
        <Controls showInteractive={false} position="bottom-left" className="!bottom-4 !left-4" />
        <MiniMap
          nodeColor={(node) => {
            if (node.type === 'main') return 'var(--node-main)';
            return (node.data.nodeColor as string) || 'var(--node-feature)';
          }}
          maskColor="rgba(0,0,0,0.08)"
          position="bottom-right"
          className="!bottom-4 !right-4"
        />
      </ReactFlow>

      {/* Context Menu */}
      <AnimatePresence>
        {contextMenu && (
          <ContextMenu
            x={contextMenu.x}
            y={contextMenu.y}
            branch={contextMenu.branch}
            onClose={() => setContextMenu(null)}
            onEdit={() => {
              setSelectedBranch(contextMenu.branch);
              setContextMenu(null);
            }}
            onArchive={handleArchive}
            onRestore={handleRestore}
            onDelete={handleDelete}
          />
        )}
      </AnimatePresence>

      {/* Branch Drawer */}
      <BranchDrawer
        branch={selectedBranch}
        onClose={() => setSelectedBranch(null)}
      />

      {/* Create Branch Modal */}
      <CreateBranchModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onSubmit={handleCreateBranch}
        existingBranches={branches}
      />
    </div>
  );
}

/* ——— Main export wrapped in ReactFlowProvider ——— */
export function GraphView() {
  return (
    <ReactFlowProvider>
      <GraphInner />
    </ReactFlowProvider>
  );
}

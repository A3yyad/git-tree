import { useState, useMemo, useCallback, useRef, useEffect } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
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
  GitBranch, ListTodo, GitCommit, MoreHorizontal,
  Pencil, Archive, RotateCcw, Trash2,
} from 'lucide-react';
import { useBranches } from '@/hooks/useBranches';
import { BranchDrawer } from '@/components/branches/BranchDrawer';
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

/* ——— Commit dot node ——— */
function CommitNode({ data }: NodeProps) {
  return (
    <div className="relative flex items-center justify-center">
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />
      <div
        className="w-4 h-4 rounded-full border-2 border-[var(--gh-canvas)] transition-all shadow-sm"
        style={{ backgroundColor: (data.color as string) || 'var(--node-main)' }}
      />
      {(data.label as string) ? (
        <span className="absolute -bottom-5 text-[10px] font-mono text-[var(--gh-fg-subtle)] whitespace-nowrap">
          {data.label as string}
        </span>
      ) : null}
      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-0 !h-0" />
    </div>
  );
}

/* ——— Branch node card ——— */
function BranchNode({ data }: NodeProps) {
  const nodeColor = (data.nodeColor as string) || 'var(--node-feature)';
  const isArchived = data.status === 'archived';

  return (
    <div className="group cursor-pointer">
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />

      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: isArchived ? 0.7 : 1, scale: 1 }}
        whileHover={{ scale: 1.02, y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className={`rounded-xl border bg-[var(--gh-canvas)] shadow-md
          hover:shadow-lg transition-shadow overflow-hidden
          min-w-[210px] max-w-[250px]
          ${isArchived ? 'border-[var(--gh-border-muted)] opacity-70' : 'border-[var(--gh-border-default)]'}`}
      >
        {/* Colored top bar */}
        <div className="h-1.5" style={{ backgroundColor: nodeColor }} />

        <div className="px-4 py-3">
          <div className="flex items-center gap-2 mb-1.5">
            <GitBranch size={14} style={{ color: nodeColor }} className="shrink-0" />
            <span className="text-[13px] font-semibold text-[var(--gh-fg-default)] truncate flex-1">
              {data.label as string}
            </span>
            {/* More menu indicator */}
            <MoreHorizontal size={14} className="text-[var(--gh-fg-subtle)] opacity-0 group-hover:opacity-100 transition-opacity" />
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
      </motion.div>

      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-0 !h-0" />
    </div>
  );
}

/* ——— Main rail node ——— */
function MainRailNode({ data }: NodeProps) {
  return (
    <div className="relative flex items-center justify-center">
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />
      <div className="w-5 h-5 rounded-full bg-[var(--node-main)] border-[3px] border-[var(--gh-canvas)] shadow-[0_0_0_2px_var(--node-main)]" />
      {(data.label as string) ? (
        <span className="absolute -bottom-6 text-[11px] font-bold text-[var(--gh-fg-default)] whitespace-nowrap">
          {data.label as string}
        </span>
      ) : null}
      <Handle type="source" position={Position.Right} className="!bg-transparent !border-0 !w-0 !h-0" />
    </div>
  );
}

const nodeTypes = {
  branch: BranchNode,
  commit: CommitNode,
  mainRail: MainRailNode,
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

export function GraphView() {
  const { branches, loading, updateBranch, deleteBranch } = useBranches();
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number; branch: Branch } | null>(null);

  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    const RAIL_Y = 300;
    const RAIL_SPACING = 220;
    const BRANCH_OFFSET_Y = 170;

    const totalRailDots = Math.max(branches.length + 2, 5);

    // Main label
    nodes.push({
      id: 'main-label',
      type: 'mainRail',
      position: { x: 60, y: RAIL_Y },
      data: { label: 'main' },
      draggable: false,
    });

    // Rail dots
    for (let i = 0; i < totalRailDots; i++) {
      const dotId = `rail-${i}`;
      nodes.push({
        id: dotId,
        type: 'commit',
        position: { x: 200 + i * RAIL_SPACING, y: RAIL_Y },
        data: { color: 'var(--node-main)' },
        draggable: false,
      });

      const prevId = i === 0 ? 'main-label' : `rail-${i - 1}`;
      edges.push({
        id: `rail-edge-${i}`,
        source: prevId,
        target: dotId,
        type: 'smoothstep',
        style: { stroke: 'var(--node-main)', strokeWidth: 3 },
      });
    }

    // End node
    const endX = 200 + totalRailDots * RAIL_SPACING;
    nodes.push({
      id: 'rail-end',
      type: 'commit',
      position: { x: endX, y: RAIL_Y },
      data: { color: 'var(--node-main)' },
      draggable: false,
    });
    edges.push({
      id: 'rail-edge-end',
      source: `rail-${totalRailDots - 1}`,
      target: 'rail-end',
      type: 'smoothstep',
      style: { stroke: 'var(--node-main)', strokeWidth: 3 },
    });

    // Branch cards
    const activeB = branches.filter((b) => b.status === 'active');
    const archivedB = branches.filter((b) => b.status === 'archived');
    const allBranches = [...activeB, ...archivedB];

    allBranches.forEach((branch, i) => {
      const railDotIndex = i + 1;
      const railDotId = `rail-${railDotIndex}`;
      const goUp = i % 2 === 0;
      const branchY = goUp ? RAIL_Y - BRANCH_OFFSET_Y - 40 : RAIL_Y + BRANCH_OFFSET_Y + 40;
      const branchX = 200 + railDotIndex * RAIL_SPACING - 50;
      const color = getBranchColor(branch.name, branch.status);

      nodes.push({
        id: branch.id,
        type: 'branch',
        position: { x: branchX, y: branchY },
        data: {
          label: branch.name,
          description: branch.description,
          status: branch.status,
          taskCount: branch.task_count || 0,
          nodeColor: color,
          branchId: branch.id,
        },
      });

      edges.push({
        id: `branch-${branch.id}`,
        source: railDotId,
        target: branch.id,
        type: 'smoothstep',
        style: { stroke: color, strokeWidth: 2 },
        animated: branch.status === 'active',
      });

      const railNode = nodes.find((n) => n.id === railDotId);
      if (railNode) {
        railNode.data = { ...railNode.data, color };
      }
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [branches]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const handleNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    if (node.type === 'branch') {
      const branch = branches.find((b) => b.id === node.id);
      if (branch) setSelectedBranch(branch);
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
    await updateBranch(contextMenu.branch.id, { status: 'archived' });
    toast.success(`Archived ${contextMenu.branch.name}`);
    setContextMenu(null);
  }, [contextMenu, updateBranch]);

  const handleRestore = useCallback(async () => {
    if (!contextMenu) return;
    await updateBranch(contextMenu.branch.id, { status: 'active' });
    toast.success(`Restored ${contextMenu.branch.name}`);
    setContextMenu(null);
  }, [contextMenu, updateBranch]);

  const handleDelete = useCallback(async () => {
    if (!contextMenu) return;
    const branchName = contextMenu.branch.name;
    await deleteBranch(contextMenu.branch.id);
    setContextMenu(null);
    toast((t) => (
      <div className="flex items-center gap-3">
        <span>Deleted <strong>{branchName}</strong></span>
        <button
          onClick={() => toast.dismiss(t.id)}
          className="text-xs text-zinc-400 hover:text-white px-2 py-1 rounded bg-zinc-700"
        >
          Dismiss
        </button>
      </div>
    ), { duration: 5000 });
  }, [contextMenu, deleteBranch]);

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
      {/* Floating title card */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-5 left-5 z-10"
      >
        <div className="flex items-center gap-3 bg-[var(--gh-canvas)] border border-[var(--gh-border-default)]
          rounded-xl px-4 py-3 shadow-lg">
          <div className="p-2 rounded-lg bg-[var(--gh-canvas-subtle)]">
            <GitCommit size={18} className="text-[var(--gh-fg-muted)]" />
          </div>
          <div>
            <h1 className="text-sm font-semibold text-[var(--gh-fg-default)]">Branch Graph</h1>
            <p className="text-xs text-[var(--gh-fg-muted)]">
              {branches.length} branches · Right-click for options
            </p>
          </div>
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="absolute top-5 right-5 z-10"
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
        nodes={nodes}
        edges={edges}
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
        <Controls showInteractive={false} position="bottom-left" />
        <MiniMap
          nodeColor={(node) => {
            if (node.type === 'branch') return (node.data.nodeColor as string) || 'var(--node-feature)';
            return (node.data.color as string) || 'var(--node-main)';
          }}
          maskColor="rgba(0,0,0,0.08)"
          position="bottom-right"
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
    </div>
  );
}

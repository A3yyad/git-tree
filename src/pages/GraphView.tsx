import { useState, useMemo, useCallback } from 'react';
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
import { motion } from 'framer-motion';
import { GitBranch, ListTodo, GitCommit } from 'lucide-react';
import { useBranches } from '@/hooks/useBranches';
import { BranchDrawer } from '@/components/branches/BranchDrawer';
import type { Branch } from '@/types/database';

/* ——— Commit dot node (on the main rail) ——— */
function CommitNode({ data }: NodeProps) {
  return (
    <div className="relative flex items-center justify-center">
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />
      <div
        className="w-4 h-4 rounded-full border-2 border-[var(--gh-border-default)] transition-all"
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

/* ——— Branch node (the rich card) ——— */
function BranchNode({ data }: NodeProps) {
  const nodeColor = (data.nodeColor as string) || 'var(--node-feature)';

  return (
    <div className="group cursor-pointer">
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />

      <motion.div
        whileHover={{ scale: 1.03, y: -2 }}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        className="rounded-[var(--gh-radius-lg)] border border-[var(--gh-border-default)]
          bg-[var(--gh-canvas)] shadow-[var(--gh-shadow-md)]
          hover:shadow-[var(--gh-shadow-lg)] transition-shadow
          min-w-[200px] max-w-[240px] overflow-hidden"
      >
        {/* Colored top bar */}
        <div className="h-1" style={{ backgroundColor: nodeColor }} />

        <div className="px-4 py-3">
          <div className="flex items-center gap-2 mb-1">
            <GitBranch size={13} style={{ color: nodeColor }} className="shrink-0" />
            <span className="text-[12px] font-bold text-[var(--gh-fg-default)] truncate">
              {data.label as string}
            </span>
          </div>

          <p className="text-[11px] text-[var(--gh-fg-muted)] line-clamp-2 leading-relaxed mb-2">
            {data.description as string}
          </p>

          <div className="flex items-center gap-2">
            <span
              className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-semibold"
              style={{
                backgroundColor: `color-mix(in srgb, ${(data.status as string) === 'active' ? 'var(--gh-success)' : 'var(--gh-fg-subtle)'} 12%, transparent)`,
                color: (data.status as string) === 'active' ? 'var(--gh-success)' : 'var(--gh-fg-subtle)',
              }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {data.status as string}
            </span>
            {(data.taskCount as number) > 0 && (
              <span className="flex items-center gap-0.5 text-[10px] text-[var(--gh-fg-subtle)]">
                <ListTodo size={10} />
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

/* ——— Main branch rail node ——— */
function MainRailNode({ data }: NodeProps) {
  return (
    <div className="relative flex items-center justify-center">
      <Handle type="target" position={Position.Left} className="!bg-transparent !border-0 !w-0 !h-0" />
      <div className="w-5 h-5 rounded-full bg-[var(--gh-fg-muted)] border-[3px] border-[var(--gh-canvas)] shadow-[0_0_0_2px_var(--gh-fg-muted)]" />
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

/* Color palette for branches */
function getBranchColor(name: string, status: string): string {
  if (status === 'archived') return 'var(--node-fix)';
  if (name.startsWith('fix/')) return 'var(--node-fix)';
  if (name.startsWith('release/')) return 'var(--node-release)';
  return 'var(--node-feature)';
}

export function GraphView() {
  const { branches, loading } = useBranches();
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  const { initialNodes, initialEdges } = useMemo(() => {
    const nodes: Node[] = [];
    const edges: Edge[] = [];

    const RAIL_Y = 300;
    const RAIL_SPACING = 200;
    const BRANCH_OFFSET_Y = 160;

    /* Main branch rail — horizontal line of dots */
    const totalRailDots = Math.max(branches.length + 2, 5);

    // "main" label node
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

      // Connect to previous
      const prevId = i === 0 ? 'main-label' : `rail-${i - 1}`;
      edges.push({
        id: `rail-edge-${i}`,
        source: prevId,
        target: dotId,
        type: 'smoothstep',
        style: { stroke: 'var(--node-main)', strokeWidth: 3 },
        animated: false,
      });
    }

    // Trailing edge to a final invisible point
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

    /* Place branch cards alternating above and below the rail */
    const activeB = branches.filter((b) => b.status === 'active');
    const archivedB = branches.filter((b) => b.status === 'archived');
    const allBranches = [...activeB, ...archivedB];

    allBranches.forEach((branch, i) => {
      const railDotIndex = i + 1; // Connect to rail dot i+1
      const railDotId = `rail-${railDotIndex}`;
      const goUp = i % 2 === 0; // Alternate above/below
      const branchY = goUp ? RAIL_Y - BRANCH_OFFSET_Y - 50 : RAIL_Y + BRANCH_OFFSET_Y + 30;
      const branchX = 200 + railDotIndex * RAIL_SPACING - 40;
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

      // Curved edge from rail dot to branch
      edges.push({
        id: `branch-${branch.id}`,
        source: railDotId,
        target: branch.id,
        type: 'smoothstep',
        style: { stroke: color, strokeWidth: 2.5 },
        animated: branch.status === 'active',
      });

      // Branch dot on the rail — make it colored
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-[var(--gh-border-default)] border-t-[var(--gh-accent)] rounded-full animate-spin" />
          <span className="text-xs text-[var(--gh-fg-muted)]">Loading graph…</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full relative">
      {/* Floating title */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="absolute top-4 left-5 z-10 flex items-center gap-3"
      >
        <div className="flex items-center gap-2 bg-[var(--gh-canvas)] border border-[var(--gh-border-default)]
          rounded-[var(--gh-radius-md)] px-3 py-2 shadow-[var(--gh-shadow-md)]">
          <GitCommit size={16} className="text-[var(--gh-fg-muted)]" />
          <div>
            <h1 className="text-sm font-bold text-[var(--gh-fg-default)] leading-none">Branch Graph</h1>
            <p className="text-[10px] text-[var(--gh-fg-muted)] mt-0.5">
              {branches.length} branches · Click a node to inspect
            </p>
          </div>
        </div>
      </motion.div>

      {/* Legend */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="absolute top-4 right-5 z-10 flex items-center gap-3 bg-[var(--gh-canvas)]
          border border-[var(--gh-border-default)] rounded-[var(--gh-radius-md)] px-3 py-2
          shadow-[var(--gh-shadow-md)] text-[10px]"
      >
        {[
          { label: 'Main', color: 'var(--node-main)' },
          { label: 'Feature', color: 'var(--node-feature)' },
          { label: 'Fix', color: 'var(--node-fix)' },
          { label: 'Archived', color: 'var(--node-fix)' },
        ].map(({ label, color }) => (
          <span key={label} className="flex items-center gap-1.5 text-[var(--gh-fg-muted)]">
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: color }} />
            {label}
          </span>
        ))}
      </motion.div>

      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={handleNodeClick}
        nodeTypes={nodeTypes}
        connectionLineType={ConnectionLineType.SmoothStep}
        fitView
        fitViewOptions={{ padding: 0.4 }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.3}
        maxZoom={2}
      >
        <Background color="var(--gh-border-subtle)" gap={24} size={1} />
        <Controls
          showInteractive={false}
          position="bottom-left"
        />
        <MiniMap
          nodeColor={(node) => {
            if (node.type === 'branch') return (node.data.nodeColor as string) || 'var(--node-feature)';
            return (node.data.color as string) || 'var(--node-main)';
          }}
          maskColor="rgba(0,0,0,0.08)"
          position="bottom-right"
        />
      </ReactFlow>

      {/* Branch detail drawer */}
      <BranchDrawer
        branch={selectedBranch}
        onClose={() => setSelectedBranch(null)}
      />
    </div>
  );
}

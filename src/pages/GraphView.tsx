import { useMemo } from 'react';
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
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { GitBranch, ListTodo } from 'lucide-react';
import { useBranches } from '@/hooks/useBranches';
import { Badge } from '@/components/ui/Badge';
import { SkeletonList } from '@/components/ui/Skeleton';

/* ——— Custom node ——— */
function BranchNode({ data }: NodeProps) {
  return (
    <div
      className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)]
        bg-[var(--gh-canvas)] shadow-[var(--gh-shadow-md)] px-4 py-3 min-w-[180px]
        hover:shadow-[var(--gh-shadow-lg)] transition-shadow"
    >
      <Handle type="target" position={Position.Left} className="!bg-[var(--gh-accent)] !w-2 !h-2 !border-0" />

      <div className="flex items-center gap-2 mb-1.5">
        <GitBranch size={14} className="text-[var(--gh-accent)] shrink-0" />
        <span className="text-xs font-semibold text-[var(--gh-fg-default)] truncate max-w-[140px]">
          {data.label as string}
        </span>
      </div>

      <p className="text-[11px] text-[var(--gh-fg-muted)] line-clamp-2 mb-2 leading-relaxed">
        {data.description as string}
      </p>

      <div className="flex items-center gap-2">
        <Badge variant={(data.status as string) === 'active' ? 'success' : 'default'} dot>
          {data.status as string}
        </Badge>
        {(data.taskCount as number) > 0 && (
          <span className="flex items-center gap-0.5 text-[10px] text-[var(--gh-fg-subtle)]">
            <ListTodo size={10} />
            {data.taskCount as number}
          </span>
        )}
      </div>

      <Handle type="source" position={Position.Right} className="!bg-[var(--gh-accent)] !w-2 !h-2 !border-0" />
    </div>
  );
}

const nodeTypes = { branch: BranchNode };

export function GraphView() {
  const { branches, loading } = useBranches();

  /* Build nodes + edges from branches */
  const { initialNodes, initialEdges } = useMemo(() => {
    // Root node (main)
    const root: Node = {
      id: 'main',
      type: 'branch',
      position: { x: 100, y: 200 },
      data: {
        label: 'main',
        description: 'Main development branch',
        status: 'active',
        taskCount: 0,
      },
    };

    const nodes: Node[] = [root];
    const edges: Edge[] = [];

    const activeB = branches.filter((b) => b.status === 'active');
    const archivedB = branches.filter((b) => b.status === 'archived');

    // Lay out active branches in a column on the right
    activeB.forEach((b, i) => {
      nodes.push({
        id: b.id,
        type: 'branch',
        position: { x: 400, y: 60 + i * 130 },
        data: {
          label: b.name,
          description: b.description,
          status: b.status,
          taskCount: b.task_count || 0,
        },
      });
      edges.push({
        id: `main-${b.id}`,
        source: 'main',
        target: b.id,
        animated: true,
        style: { stroke: 'var(--gh-accent)', strokeWidth: 2 },
      });
    });

    // Archived branches further right
    archivedB.forEach((b, i) => {
      nodes.push({
        id: b.id,
        type: 'branch',
        position: { x: 720, y: 80 + i * 130 },
        data: {
          label: b.name,
          description: b.description,
          status: b.status,
          taskCount: b.task_count || 0,
        },
      });
      // Connect archived branches to one of the active ones or main
      const parentId = activeB.length > 0 ? activeB[Math.min(i, activeB.length - 1)].id : 'main';
      edges.push({
        id: `${parentId}-${b.id}`,
        source: parentId,
        target: b.id,
        style: { stroke: 'var(--gh-fg-subtle)', strokeWidth: 1.5, strokeDasharray: '6 3' },
      });
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [branches]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  if (loading) {
    return (
      <div>
        <div className="h-7 w-36 rounded bg-[var(--gh-canvas-inset)] animate-pulse mb-6" />
        <SkeletonList count={3} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-lg font-bold text-[var(--gh-fg-default)]">Branch Graph</h1>
        <p className="text-xs text-[var(--gh-fg-muted)] mt-0.5">
          Visual map of your branches and their relationships
        </p>
      </div>

      <div
        className="rounded-[var(--gh-radius-lg)] border border-[var(--gh-border-default)]
          bg-[var(--gh-canvas)] overflow-hidden"
        style={{ height: 'calc(100vh - 200px)', minHeight: 400 }}
      >
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          fitViewOptions={{ padding: 0.3 }}
          proOptions={{ hideAttribution: true }}
        >
          <Background color="var(--gh-border-muted)" gap={20} size={1} />
          <Controls
            showInteractive={false}
            className="!bg-[var(--gh-canvas)] !border-[var(--gh-border-default)] !shadow-[var(--gh-shadow-md)] !rounded-[var(--gh-radius-md)]"
          />
          <MiniMap
            nodeColor="var(--gh-accent)"
            maskColor="rgba(0,0,0,0.08)"
            className="!bg-[var(--gh-canvas-subtle)] !border-[var(--gh-border-default)] !rounded-[var(--gh-radius-md)]"
          />
        </ReactFlow>
      </div>
    </div>
  );
}

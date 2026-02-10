
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, Tooltip,
} from 'recharts';
import {
  GitBranch, ListTodo, CheckCircle2, TrendingUp,
  ArrowRight, Circle, Activity,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useBranches } from '@/hooks/useBranches';
import { useTasks } from '@/hooks/useTasks';
import { Badge } from '@/components/ui/Badge';
import { SkeletonList } from '@/components/ui/Skeleton';
import { TaskDetailsDrawer } from '@/components/tasks/TaskDetailsDrawer';
import type { Task, TaskStatus } from '@/types/database';

/* Collect all tasks across demo branches */
function useAllTasks(branchIds: string[]) {
  const results = [
    useTasks(branchIds[0] || ''),
    useTasks(branchIds[1] || ''),
    useTasks(branchIds[2] || ''),
    useTasks(branchIds[3] || ''),
  ];
  const allTasks: Task[] = [];
  let loading = false;
  results.forEach((r, i) => {
    if (branchIds[i]) {
      allTasks.push(...r.tasks);
      if (r.loading) loading = true;
    }
  });
  
  const updateStatus = async (taskId: string, status: TaskStatus) => {
    for (const r of results) {
      const found = r.tasks.find((t) => t.id === taskId);
      if (found) { await r.updateTaskStatus(taskId, status); return; }
    }
  };

  const remove = async (taskId: string) => {
    for (const r of results) {
      const found = r.tasks.find((t) => t.id === taskId);
      if (found) { await r.deleteTask(taskId); return; }
    }
  };

  return { allTasks, loading, updateStatus, remove };
}

const containerAnim = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.05 } },
};
const itemAnim = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { type: 'spring' as const, damping: 25 } },
};

const CHART_COLORS = ['var(--node-archived)', 'var(--node-dev)', 'var(--gh-success)'];

export function Dashboard() {
  const { branches, loading: branchLoading } = useBranches();
  const branchIds = branches.map((b) => b.id);
  const { allTasks, loading: tasksLoading, updateStatus, remove } = useAllTasks(branchIds);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  // Build branch name map
  const branchMap: Record<string, string> = {};
  branches.forEach((b) => { branchMap[b.id] = b.name; });

  const activeBranches = branches.filter((b) => b.status === 'active');
  const todoCnt = allTasks.filter((t) => t.status === 'todo').length;
  const inProgressCnt = allTasks.filter((t) => t.status === 'in_progress').length;
  const doneCnt = allTasks.filter((t) => t.status === 'done').length;
  const completionRate = allTasks.length > 0
    ? Math.round((doneCnt / allTasks.length) * 100)
    : 0;

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await updateStatus(taskId, status);
    if (selectedTask?.id === taskId) {
      setSelectedTask({ ...selectedTask, status });
    }
  };

  const handleDelete = async (taskId: string) => {
    await remove(taskId);
    if (selectedTask?.id === taskId) {
      setSelectedTask(null);
    }
  };

  const pieData = [
    { name: 'Todo', value: todoCnt },
    { name: 'In Progress', value: inProgressCnt },
    { name: 'Done', value: doneCnt },
  ];

  const barData = branches.map((b) => ({
    name: b.name.split('/').pop() || b.name,
    tasks: b.task_count || 0,
  }));

  /* Activity feed — recent task updates, sorted newest first */
  const recentActivity = [...allTasks]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 6);

  if (branchLoading || tasksLoading) {
    return (
      <div className="container-main py-6">
        <div className="h-8 w-40 rounded-lg bg-[var(--gh-canvas-subtle)] animate-pulse mb-6" />
        <SkeletonList count={4} />
      </div>
    );
  }

  return (
    <motion.div variants={containerAnim} initial="hidden" animate="show" className="container-main py-6 space-y-6">
      {/* Page heading */}
      <motion.div variants={itemAnim}>
        <h1 className="text-xl font-semibold text-[var(--gh-fg-default)]">Dashboard</h1>
        <p className="text-sm text-[var(--gh-fg-muted)] mt-1">
          Overview of your branches and task progress
        </p>
      </motion.div>

      {/* Stat cards */}
      <motion.div variants={itemAnim} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Branches', value: activeBranches.length, icon: GitBranch, color: 'var(--node-feature)' },
          { label: 'Total Tasks', value: allTasks.length, icon: ListTodo, color: 'var(--node-dev)' },
          { label: 'Completed', value: doneCnt, icon: CheckCircle2, color: 'var(--gh-success)' },
          { label: 'Completion Rate', value: `${completionRate}%`, icon: TrendingUp, color: completionRate >= 70 ? 'var(--gh-success)' : 'var(--node-dev)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-xl border border-[var(--gh-border-default)]
              bg-[var(--gh-canvas)] p-5 flex items-center gap-4 transition-shadow hover:shadow-md"
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl"
              style={{ backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)` }}
            >
              <Icon size={22} style={{ color }} />
            </div>
            <div>
              <p className="text-2xl font-bold text-[var(--gh-fg-default)] leading-none">{value}</p>
              <p className="text-xs text-[var(--gh-fg-muted)] mt-1.5">{label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Charts row */}
      <motion.div variants={itemAnim} className="grid gap-4 lg:grid-cols-2">
        {/* Pie chart — task breakdown */}
        <div className="rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-5">
          <h3 className="text-sm font-semibold text-[var(--gh-fg-default)] mb-4">Task Status Breakdown</h3>
          {allTasks.length === 0 ? (
            <p className="text-sm text-[var(--gh-fg-muted)] py-12 text-center">No tasks yet</p>
          ) : (
            <div className="flex items-center gap-6">
              <ResponsiveContainer width={140} height={140}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={65}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 flex-1">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-3 text-sm">
                    <span className="h-3 w-3 rounded-full shrink-0" style={{ backgroundColor: CHART_COLORS[i] }} />
                    <span className="text-[var(--gh-fg-muted)] flex-1">{d.name}</span>
                    <span className="font-semibold text-[var(--gh-fg-default)]">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bar chart — tasks per branch */}
        <div className="rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-5">
          <h3 className="text-sm font-semibold text-[var(--gh-fg-default)] mb-4">Tasks per Branch</h3>
          {barData.length === 0 ? (
            <p className="text-sm text-[var(--gh-fg-muted)] py-12 text-center">No branches yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={barData} barCategoryGap="20%">
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: 'var(--gh-fg-subtle)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--gh-fg-subtle)' }} axisLine={false} tickLine={false} width={24} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--gh-overlay)',
                    border: '1px solid var(--gh-border-default)',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: 'var(--gh-fg-default)',
                    boxShadow: 'var(--gh-shadow-lg)',
                  }}
                  cursor={{ fill: 'var(--gh-canvas-subtle)' }}
                />
                <Bar dataKey="tasks" fill="var(--node-feature)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Bottom row — recent branches + activity feed */}
      <motion.div variants={itemAnim} className="grid gap-4 lg:grid-cols-2">
        {/* Recent branches */}
        <div className="rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] overflow-hidden">
          <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--gh-border-muted)]">
            <h3 className="text-sm font-semibold text-[var(--gh-fg-default)]">Recent Branches</h3>
            <Link to="/branches" className="flex items-center gap-1 text-xs text-[var(--gh-info)] hover:underline">
              View all <ArrowRight size={12} />
            </Link>
          </div>
          {activeBranches.length === 0 ? (
            <p className="p-8 text-center text-sm text-[var(--gh-fg-muted)]">
              No active branches.{' '}
              <Link to="/branches" className="text-[var(--gh-info)]">Create one</Link>
            </p>
          ) : (
            <ul className="divide-y divide-[var(--gh-border-muted)]">
              {activeBranches.slice(0, 4).map((branch) => (
                <li key={branch.id}>
                  <Link
                    to="/"
                    className="flex items-center justify-between px-5 py-3
                      hover:bg-[var(--gh-canvas-subtle)] transition-colors no-underline"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <GitBranch size={16} className="text-[var(--gh-fg-subtle)] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--gh-fg-default)] truncate">{branch.name}</p>
                        <p className="text-xs text-[var(--gh-fg-muted)] truncate">{branch.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0 ml-3">
                      {branch.task_count !== undefined && branch.task_count > 0 && (
                        <Badge variant="info">{branch.task_count}</Badge>
                      )}
                      <ArrowRight size={14} className="text-[var(--gh-fg-subtle)]" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Activity feed */}
        <div className="rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-[var(--gh-border-muted)]">
            <Activity size={14} className="text-[var(--gh-fg-muted)]" />
            <h3 className="text-sm font-semibold text-[var(--gh-fg-default)]">Recent Activity</h3>
          </div>
          {recentActivity.length === 0 ? (
            <p className="p-8 text-center text-sm text-[var(--gh-fg-muted)]">No recent activity</p>
          ) : (
            <ul className="divide-y divide-[var(--gh-border-muted)]">
              {recentActivity.map((task) => (
                <li
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className="flex items-start gap-3 px-5 py-3 cursor-pointer
                    hover:bg-[var(--gh-canvas-subtle)] transition-colors"
                >
                  {task.status === 'done' && <CheckCircle2 size={16} className="mt-0.5 text-[var(--gh-success)] shrink-0" />}
                  {task.status === 'in_progress' && (
                    <span className="mt-1 h-3.5 w-3.5 rounded-full bg-[var(--gh-warning)] shrink-0 animate-pulse" />
                  )}
                  {task.status === 'todo' && <Circle size={16} className="mt-0.5 text-[var(--gh-fg-subtle)] shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[var(--gh-fg-default)] truncate">{task.title}</p>
                    <p className="text-xs text-[var(--gh-fg-subtle)] mt-0.5">
                      {formatDistanceToNow(new Date(task.updated_at), { addSuffix: true })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>

      {/* Task details drawer */}
      <TaskDetailsDrawer
        task={selectedTask}
        isOpen={!!selectedTask}
        branchName={selectedTask?.branch_id ? branchMap[selectedTask.branch_id] : undefined}
        onClose={() => setSelectedTask(null)}
        onStatusChange={handleStatusChange}
        onDelete={handleDelete}
      />
    </motion.div>
  );
}

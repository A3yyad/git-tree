
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, Tooltip,
} from 'recharts';
import {
  GitBranch, ListTodo, CheckCircle2, TrendingUp,
  ArrowRight, Loader2, Circle,
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useBranches } from '@/hooks/useBranches';
import { useTasks } from '@/hooks/useTasks';
import { Badge } from '@/components/ui/Badge';
import { SkeletonList } from '@/components/ui/Skeleton';
import type { Task } from '@/types/database';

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
  return { allTasks, loading };
}

const containerAnim = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06 } },
};
const itemAnim = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0 },
};

const CHART_COLORS = ['var(--gh-fg-subtle)', 'var(--gh-warning)', 'var(--gh-success)'];

export function Dashboard() {
  const { branches, loading: branchLoading } = useBranches();
  const branchIds = branches.map((b) => b.id);
  const { allTasks, loading: tasksLoading } = useAllTasks(branchIds);

  const activeBranches = branches.filter((b) => b.status === 'active');
  const todoCnt = allTasks.filter((t) => t.status === 'todo').length;
  const inProgressCnt = allTasks.filter((t) => t.status === 'in_progress').length;
  const doneCnt = allTasks.filter((t) => t.status === 'done').length;
  const completionRate = allTasks.length > 0
    ? Math.round((doneCnt / allTasks.length) * 100)
    : 0;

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
      <div>
        <div className="h-7 w-32 rounded bg-[var(--gh-canvas-inset)] animate-pulse mb-6" />
        <SkeletonList count={4} />
      </div>
    );
  }

  return (
    <motion.div variants={containerAnim} initial="hidden" animate="show" className="space-y-6">
      {/* Page heading */}
      <motion.div variants={itemAnim}>
        <h1 className="text-lg font-bold text-[var(--gh-fg-default)]">Dashboard</h1>
        <p className="text-xs text-[var(--gh-fg-muted)] mt-0.5">
          Overview of your branches and tasks
        </p>
      </motion.div>

      {/* Stat cards */}
      <motion.div variants={itemAnim} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active branches', value: activeBranches.length, icon: GitBranch, color: 'var(--gh-fg-muted)' },
          { label: 'Total tasks', value: allTasks.length, icon: ListTodo, color: 'var(--gh-warning)' },
          { label: 'Completed', value: doneCnt, icon: CheckCircle2, color: 'var(--gh-success)' },
          { label: 'Completion', value: `${completionRate}%`, icon: TrendingUp, color: 'var(--gh-success)' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div
            key={label}
            className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)]
              bg-[var(--gh-canvas)] p-4 flex items-center gap-3 transition-shadow hover:shadow-[var(--gh-shadow-sm)]"
          >
            <div
              className="flex h-9 w-9 items-center justify-center rounded-[var(--gh-radius-sm)]"
              style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` }}
            >
              <Icon size={18} style={{ color }} />
            </div>
            <div>
              <p className="text-xl font-bold text-[var(--gh-fg-default)] leading-none">{value}</p>
              <p className="text-[11px] text-[var(--gh-fg-muted)] mt-1">{label}</p>
            </div>
          </div>
        ))}
      </motion.div>

      {/* Charts row */}
      <motion.div variants={itemAnim} className="grid gap-4 lg:grid-cols-2">
        {/* Pie chart — task breakdown */}
        <div className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-4">
          <h3 className="text-xs font-semibold text-[var(--gh-fg-default)] mb-3">Task Breakdown</h3>
          {allTasks.length === 0 ? (
            <p className="text-xs text-[var(--gh-fg-muted)] py-8 text-center">No tasks yet</p>
          ) : (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width={120} height={120}>
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    dataKey="value"
                    stroke="none"
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-2">
                {pieData.map((d, i) => (
                  <div key={d.name} className="flex items-center gap-2 text-xs">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i] }} />
                    <span className="text-[var(--gh-fg-muted)]">{d.name}</span>
                    <span className="font-semibold text-[var(--gh-fg-default)] ml-auto">{d.value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Bar chart — tasks per branch */}
        <div className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-4">
          <h3 className="text-xs font-semibold text-[var(--gh-fg-default)] mb-3">Tasks per Branch</h3>
          {barData.length === 0 ? (
            <p className="text-xs text-[var(--gh-fg-muted)] py-8 text-center">No branches yet</p>
          ) : (
            <ResponsiveContainer width="100%" height={140}>
              <BarChart data={barData}>
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: 'var(--gh-fg-subtle)' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: 'var(--gh-fg-subtle)' }} axisLine={false} tickLine={false} width={20} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'var(--gh-overlay)',
                    border: '1px solid var(--gh-border-default)',
                    borderRadius: 'var(--gh-radius-sm)',
                    fontSize: '11px',
                    color: 'var(--gh-fg-default)',
                  }}
                />
                <Bar dataKey="tasks" fill="var(--gh-accent)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </motion.div>

      {/* Bottom row — recent branches + activity feed */}
      <motion.div variants={itemAnim} className="grid gap-4 lg:grid-cols-2">
        {/* Recent branches */}
        <div className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]">
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--gh-border-muted)]">
            <h3 className="text-xs font-semibold text-[var(--gh-fg-default)]">Recent branches</h3>
            <Link to="/branches" className="flex items-center gap-0.5 text-[11px] text-[var(--gh-accent)] hover:underline">
              View all <ArrowRight size={11} />
            </Link>
          </div>
          {activeBranches.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--gh-fg-muted)]">
              No active branches.{' '}
              <Link to="/branches" className="text-[var(--gh-accent)]">Create one</Link>
            </p>
          ) : (
            <ul className="divide-y divide-[var(--gh-border-muted)]">
              {activeBranches.slice(0, 4).map((branch) => (
                <li key={branch.id}>
                  <Link
                    to="/branches"
                    className="flex items-center justify-between px-4 py-2.5
                      hover:bg-[var(--gh-canvas-subtle)] transition-colors no-underline"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <GitBranch size={14} className="text-[var(--gh-fg-subtle)] shrink-0" />
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-[var(--gh-accent)] truncate">{branch.name}</p>
                        <p className="text-[11px] text-[var(--gh-fg-muted)] truncate">{branch.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0 ml-2">
                      {branch.task_count !== undefined && branch.task_count > 0 && (
                        <Badge variant="info">{branch.task_count}</Badge>
                      )}
                      <ArrowRight size={12} className="text-[var(--gh-fg-subtle)]" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Activity feed */}
        <div className="rounded-[var(--gh-radius-md)] border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]">
          <div className="px-4 py-3 border-b border-[var(--gh-border-muted)]">
            <h3 className="text-xs font-semibold text-[var(--gh-fg-default)]">Recent activity</h3>
          </div>
          {recentActivity.length === 0 ? (
            <p className="p-6 text-center text-xs text-[var(--gh-fg-muted)]">No recent activity</p>
          ) : (
            <ul className="divide-y divide-[var(--gh-border-muted)]">
              {recentActivity.map((task) => (
                <li key={task.id} className="flex items-start gap-2.5 px-4 py-2.5">
                  {task.status === 'done' && <CheckCircle2 size={14} className="mt-0.5 text-[var(--gh-success)] shrink-0" />}
                  {task.status === 'in_progress' && <Loader2 size={14} className="mt-0.5 text-[var(--gh-warning)] shrink-0 animate-spin" />}
                  {task.status === 'todo' && <Circle size={14} className="mt-0.5 text-[var(--gh-fg-subtle)] shrink-0" />}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-[var(--gh-fg-default)] truncate">{task.title}</p>
                    <p className="text-[11px] text-[var(--gh-fg-subtle)]">
                      {formatDistanceToNow(new Date(task.updated_at), { addSuffix: true })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}

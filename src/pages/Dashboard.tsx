
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, PieChart, Pie, Cell, ResponsiveContainer,
  XAxis, YAxis, Tooltip, AreaChart, Area,
} from 'recharts';
import {
  GitBranch, ListTodo, CheckCircle2, TrendingUp,
  ArrowRight, Circle, Activity, Plus, Zap, Clock, Target,
  Flame, Calendar, ArrowUpRight,
} from 'lucide-react';
import { formatDistanceToNow, format, subDays } from 'date-fns';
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

  /* Generate sparkline data for last 7 days (mock trending data) */
  const sparklineData = Array.from({ length: 7 }, (_, i) => ({
    day: format(subDays(new Date(), 6 - i), 'EEE'),
    tasks: Math.floor(Math.random() * 5) + doneCnt / 7,
  }));

  /* Tasks due soon */
  const tasksDueSoon = allTasks
    .filter((t) => t.due_date && new Date(t.due_date) > new Date() && t.status !== 'done')
    .sort((a, b) => new Date(a.due_date!).getTime() - new Date(b.due_date!).getTime())
    .slice(0, 3);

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
      {/* Welcome Header with Quick Actions */}
      <motion.div variants={itemAnim} className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[var(--gh-fg-default)] flex items-center gap-2">
            Good {new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 18 ? 'afternoon' : 'evening'}
            <span className="text-2xl">👋</span>
          </h1>
          <p className="text-sm text-[var(--gh-fg-muted)] mt-1">
            Here's what's happening with your branches today
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            to="/branches"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
              bg-[var(--node-feature)] text-white hover:brightness-110 transition-all
              shadow-[0_2px_8px_rgba(59,130,246,0.25)]"
          >
            <Plus size={16} />
            New Branch
          </Link>
          <Link
            to="/tasks"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium
              border border-[var(--gh-border-default)] text-[var(--gh-fg-default)]
              hover:bg-[var(--gh-canvas-subtle)] transition-colors"
          >
            <ListTodo size={16} />
            View Tasks
          </Link>
        </div>
      </motion.div>

      {/* Stat cards with enhanced design */}
      <motion.div variants={itemAnim} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Active Branches', value: activeBranches.length, icon: GitBranch, color: 'var(--gh-success)', trend: '+2 this week' },
          { label: 'Total Tasks', value: allTasks.length, icon: ListTodo, color: 'var(--node-dev)', trend: `${inProgressCnt} in progress` },
          { label: 'Completed', value: doneCnt, icon: CheckCircle2, color: 'var(--node-feature)', trend: 'Great progress!' },
          { label: 'Completion Rate', value: `${completionRate}%`, icon: TrendingUp, color: completionRate >= 70 ? 'var(--gh-success)' : 'var(--node-dev)', trend: completionRate >= 70 ? 'On track' : 'Keep going' },
        ].map(({ label, value, icon: Icon, color, trend }) => (
          <motion.div
            key={label}
            whileHover={{ y: -2, boxShadow: 'var(--gh-shadow-lg)' }}
            className="relative overflow-hidden rounded-xl border border-[var(--gh-border-default)]
              bg-[var(--gh-canvas)] p-5 transition-all"
          >
            {/* Background gradient accent */}
            <div
              className="absolute top-0 right-0 w-24 h-24 opacity-10 blur-2xl rounded-full -mr-8 -mt-8"
              style={{ backgroundColor: color }}
            />

            <div className="relative flex items-start justify-between">
              <div>
                <p className="text-xs font-medium text-[var(--gh-fg-muted)] uppercase tracking-wider">{label}</p>
                <p className="text-3xl font-bold text-[var(--gh-fg-default)] mt-2 leading-none">{value}</p>
                <p className="text-[11px] text-[var(--gh-fg-subtle)] mt-2 flex items-center gap-1">
                  <Zap size={10} style={{ color }} />
                  {trend}
                </p>
              </div>
              <div
                className="flex h-10 w-10 items-center justify-center rounded-lg"
                style={{ backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)` }}
              >
                <Icon size={20} style={{ color }} />
              </div>
            </div>
          </motion.div>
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

      {/* Productivity & Due Soon row */}
      <motion.div variants={itemAnim} className="grid gap-4 lg:grid-cols-3">
        {/* Weekly Activity Chart */}
        <div className="lg:col-span-2 rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-[var(--gh-fg-default)]">Weekly Productivity</h3>
            <div className="flex items-center gap-1 text-xs text-[var(--gh-fg-muted)]">
              <Flame size={12} className="text-[var(--node-fix)]" />
              <span>{doneCnt} tasks completed</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={120}>
            <AreaChart data={sparklineData}>
              <defs>
                <linearGradient id="colorTasks" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--node-feature)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="var(--node-feature)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'var(--gh-fg-subtle)' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--gh-overlay)',
                  border: '1px solid var(--gh-border-default)',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: 'var(--gh-fg-default)',
                  boxShadow: 'var(--gh-shadow-lg)',
                }}
              />
              <Area
                type="monotone"
                dataKey="tasks"
                stroke="var(--node-feature)"
                strokeWidth={2}
                fill="url(#colorTasks)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Tasks Due Soon */}
        <div className="rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas)] overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-[var(--gh-border-muted)]">
            <Calendar size={14} className="text-[var(--node-dev)]" />
            <h3 className="text-sm font-semibold text-[var(--gh-fg-default)]">Due Soon</h3>
          </div>
          {tasksDueSoon.length === 0 ? (
            <div className="p-6 text-center">
              <Target size={24} className="mx-auto text-[var(--gh-fg-subtle)] mb-2" />
              <p className="text-sm text-[var(--gh-fg-muted)]">No upcoming deadlines</p>
            </div>
          ) : (
            <ul className="divide-y divide-[var(--gh-border-muted)]">
              {tasksDueSoon.map((task) => (
                <li
                  key={task.id}
                  onClick={() => setSelectedTask(task)}
                  className="flex items-center gap-3 px-5 py-3 cursor-pointer
                    hover:bg-[var(--gh-canvas-subtle)] transition-colors"
                >
                  <Clock size={14} className="text-[var(--node-dev)] shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-[var(--gh-fg-default)] truncate">{task.title}</p>
                    <p className="text-[11px] text-[var(--node-dev)]">
                      {format(new Date(task.due_date!), 'MMM d')}
                    </p>
                  </div>
                  <ArrowUpRight size={12} className="text-[var(--gh-fg-subtle)]" />
                </li>
              ))}
            </ul>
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

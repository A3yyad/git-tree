import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Clock, Plus, Circle, Loader2, CheckCircle2,
  Trash2, AlertCircle,
  GitBranch, CalendarDays, Activity,
} from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusChip } from '@/components/ui/StatusChip';
import { Input, Textarea } from '@/components/ui/Input';
import { useTasks } from '@/hooks/useTasks';
import type { Branch, TaskStatus } from '@/types/database';

interface BranchDrawerProps {
  branch: Branch | null;
  onClose: () => void;
}

export function BranchDrawer({ branch, onClose }: BranchDrawerProps) {
  if (!branch) return null;

  return (
    <Drawer
      isOpen={!!branch}
      onClose={onClose}
      title={branch.name}
      subtitle={branch.description}
      width="w-[540px]"
    >
      <BranchDrawerContent branch={branch} />
    </Drawer>
  );
}

/* ——— Branch color helper ——— */
function getBranchColor(name: string, status: string): string {
  if (status === 'archived') return 'var(--node-archived)';
  const lower = name.toLowerCase();
  if (lower === 'main' || lower === 'master') return 'var(--node-main)';
  if (lower.startsWith('dev') || lower === 'develop') return 'var(--node-dev)';
  if (lower.startsWith('feature/')) return 'var(--node-feature)';
  if (lower.startsWith('fix/') || lower.startsWith('hotfix/')) return 'var(--node-fix)';
  if (lower.startsWith('release/')) return 'var(--node-release)';
  return 'var(--node-feature)';
}

function BranchDrawerContent({ branch }: { branch: Branch }) {
  const { tasks, loading, createTask, updateTaskStatus, deleteTask } = useTasks(branch.id);
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [creating, setCreating] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'tasks' | 'activity'>('overview');

  const branchColor = getBranchColor(branch.name, branch.status);

  /* Demo activity log */
  const activityLog = [
    { id: '1', action: 'Branch created', user: 'Developer', time: branch.created_at },
    { id: '2', action: 'Task "Setup initial structure" added', user: 'Developer', time: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: '3', action: 'Status changed to active', user: 'System', time: new Date(Date.now() - 86400000).toISOString() },
  ];

  /* Demo assignees */
  const assignees = [
    { id: '1', name: 'Alex Chen', initials: 'AC', color: '#3b82f6' },
    { id: '2', name: 'Sarah Kim', initials: 'SK', color: '#8b5cf6' },
  ];

  const statusFlow: TaskStatus[] = ['todo', 'in_progress', 'done'];

  const cycleStatus = async (taskId: string, current: TaskStatus) => {
    const next = statusFlow[(statusFlow.indexOf(current) + 1) % statusFlow.length];
    await updateTaskStatus(taskId, next);
  };

  const handleCreate = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    const { error } = await createTask(newTitle.trim(), newDesc.trim());
    if (!error) {
      toast.success('Task created');
      setNewTitle('');
      setNewDesc('');
      setNewDueDate('');
      setShowAdd(false);
    }
    setCreating(false);
  };

  const handleDelete = async (taskId: string) => {
    await deleteTask(taskId);
    toast.success('Task deleted');
  };

  const counts = {
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  const tabs = [
    { key: 'overview' as const, label: 'Overview', icon: GitBranch },
    { key: 'tasks' as const, label: 'Tasks', icon: CheckCircle2, count: tasks.length },
    { key: 'activity' as const, label: 'Activity', icon: Activity, count: activityLog.length },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Branch header with color bar */}
      <div className="relative">
        <div className="h-1.5" style={{ backgroundColor: branchColor }} />
        <div className="px-5 py-4 border-b border-[var(--gh-border-muted)] bg-[var(--gh-canvas-subtle)]">
          <div className="flex items-center gap-3 mb-3">
            <Badge variant={branch.status === 'active' ? 'success' : 'default'} dot>
              {branch.status}
            </Badge>
            <span className="flex items-center gap-1.5 text-xs text-[var(--gh-fg-muted)]">
              <Clock size={12} />
              Updated {formatDistanceToNow(new Date(branch.updated_at), { addSuffix: true })}
            </span>
          </div>

          {/* Assignees */}
          <div className="flex items-center gap-3">
            <span className="text-[11px] text-[var(--gh-fg-subtle)] uppercase tracking-wider font-medium">
              Assignees
            </span>
            <div className="flex items-center -space-x-1.5">
              {assignees.map((a) => (
                <div
                  key={a.id}
                  className="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white border-2 border-[var(--gh-canvas-subtle)]"
                  style={{ backgroundColor: a.color }}
                  title={a.name}
                >
                  {a.initials}
                </div>
              ))}
              <button className="h-6 w-6 rounded-full flex items-center justify-center text-[var(--gh-fg-subtle)]
                bg-[var(--gh-canvas)] border border-dashed border-[var(--gh-border-default)]
                hover:border-[var(--gh-fg-subtle)] hover:text-[var(--gh-fg-muted)] transition-colors cursor-pointer">
                <Plus size={12} />
              </button>
            </div>
          </div>

          {/* Task stats */}
          <div className="flex items-center gap-4 mt-3 pt-3 border-t border-[var(--gh-border-muted)]">
            {(['todo', 'in_progress', 'done'] as const).map((s) => (
              <div key={s} className="flex items-center gap-1.5 text-xs">
                {s === 'todo' && <Circle size={13} className="text-[var(--gh-fg-subtle)]" />}
                {s === 'in_progress' && <Loader2 size={13} className="text-[var(--gh-warning)]" />}
                {s === 'done' && <CheckCircle2 size={13} className="text-[var(--gh-success)]" />}
                <span className="text-[var(--gh-fg-muted)] font-medium">{counts[s]}</span>
                <span className="text-[var(--gh-fg-subtle)] text-[11px]">
                  {s === 'todo' ? 'To Do' : s === 'in_progress' ? 'In Progress' : 'Done'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[var(--gh-border-muted)] px-5 bg-[var(--gh-canvas)]">
        {tabs.map(({ key, label, icon: Icon, count }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`
              flex items-center gap-2 px-4 py-3 text-[13px] font-medium transition-colors cursor-pointer
              border-b-2 -mb-[1px]
              ${activeTab === key
                ? 'border-[var(--gh-fg-default)] text-[var(--gh-fg-default)]'
                : 'border-transparent text-[var(--gh-fg-muted)] hover:text-[var(--gh-fg-default)]'
              }
            `}
          >
            <Icon size={14} />
            {label}
            {count !== undefined && (
              <span className="text-[11px] px-1.5 py-0.5 rounded-full bg-[var(--gh-canvas-subtle)]">
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div className="flex-1 overflow-y-auto">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              key="overview"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-5 py-4"
            >
              <div className="space-y-4">
                <div>
                  <label className="text-[11px] text-[var(--gh-fg-subtle)] uppercase tracking-wider font-medium block mb-1.5">
                    Description
                  </label>
                  <p className="text-sm text-[var(--gh-fg-default)] leading-relaxed">
                    {branch.description || 'No description provided.'}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-[11px] text-[var(--gh-fg-subtle)] uppercase tracking-wider font-medium block mb-1.5">
                      Created
                    </label>
                    <p className="text-sm text-[var(--gh-fg-muted)]">
                      {format(new Date(branch.created_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                  <div>
                    <label className="text-[11px] text-[var(--gh-fg-subtle)] uppercase tracking-wider font-medium block mb-1.5">
                      Last Updated
                    </label>
                    <p className="text-sm text-[var(--gh-fg-muted)]">
                      {format(new Date(branch.updated_at), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="text-[11px] text-[var(--gh-fg-subtle)] uppercase tracking-wider font-medium block mb-1.5">
                    Branch Type
                  </label>
                  <div className="flex items-center gap-2">
                    <span
                      className="h-3 w-3 rounded-full"
                      style={{ backgroundColor: branchColor }}
                    />
                    <span className="text-sm text-[var(--gh-fg-muted)]">
                      {branch.name.includes('/') ? branch.name.split('/')[0] : 'main'}
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'tasks' && (
            <motion.div
              key="tasks"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-5 py-4"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-[var(--gh-fg-default)]">
                  Tasks
                </h3>
                <Button variant="ghost" size="sm" onClick={() => setShowAdd(!showAdd)}>
                  <Plus size={14} />
                  Add Task
                </Button>
              </div>

              {/* Create task form */}
              <AnimatePresence>
                {showAdd && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden mb-4"
                  >
                    <div className="rounded-xl border border-[var(--gh-border-default)] bg-[var(--gh-canvas-subtle)] p-4 space-y-3">
                      <Input
                        placeholder="Task title…"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        autoFocus
                      />
                      <Textarea
                        placeholder="Description (optional)"
                        value={newDesc}
                        onChange={(e) => setNewDesc(e.target.value)}
                        rows={2}
                      />
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2 flex-1">
                          <CalendarDays size={14} className="text-[var(--gh-fg-subtle)]" />
                          <input
                            type="date"
                            value={newDueDate}
                            onChange={(e) => setNewDueDate(e.target.value)}
                            className="h-8 px-2 rounded-md border border-[var(--gh-border-default)]
                              bg-[var(--gh-canvas)] text-xs text-[var(--gh-fg-muted)]
                              focus:outline-none focus:ring-2 focus:ring-[var(--gh-fg-subtle)]"
                          />
                        </div>
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setShowAdd(false)}>
                            Cancel
                          </Button>
                          <Button variant="primary" size="sm" loading={creating} onClick={handleCreate}>
                            Create
                          </Button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 size={20} className="animate-spin text-[var(--gh-fg-subtle)]" />
                </div>
              ) : tasks.length === 0 ? (
                <div className="py-12 text-center">
                  <AlertCircle size={28} className="mx-auto mb-3 text-[var(--gh-fg-subtle)]" />
                  <p className="text-sm text-[var(--gh-fg-muted)]">No tasks yet</p>
                  <p className="text-xs text-[var(--gh-fg-subtle)] mt-1">
                    Click "Add Task" to create your first task
                  </p>
                </div>
              ) : (
                <div className="space-y-2">
                  <AnimatePresence>
                    {tasks.map((task) => (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: 10, scale: 0.95 }}
                        className={`
                          group flex items-start gap-3 rounded-xl
                          border border-[var(--gh-border-muted)] bg-[var(--gh-canvas)]
                          hover:border-[var(--gh-border-default)] hover:shadow-sm
                          px-4 py-3 transition-all
                          ${task.status === 'done' ? 'opacity-60' : ''}
                        `}
                      >
                        <button
                          onClick={() => cycleStatus(task.id, task.status)}
                          className="mt-0.5 shrink-0 cursor-pointer transition-transform hover:scale-110"
                          title="Cycle status"
                        >
                          {task.status === 'todo' && <Circle size={18} className="text-[var(--gh-fg-subtle)]" />}
                          {task.status === 'in_progress' && <Loader2 size={18} className="text-[var(--gh-warning)] animate-spin" />}
                          {task.status === 'done' && <CheckCircle2 size={18} className="text-[var(--gh-success)]" />}
                        </button>

                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium text-[var(--gh-fg-default)] leading-snug
                            ${task.status === 'done' ? 'line-through' : ''}`}>
                            {task.title}
                          </p>
                          {task.description && (
                            <p className="text-xs text-[var(--gh-fg-muted)] line-clamp-2 mt-1">
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mt-2">
                            <StatusChip status={task.status} size="sm" />
                            {task.priority === 'high' && (
                              <Badge variant="danger">High</Badge>
                            )}
                          </div>
                        </div>

                        <button
                          onClick={() => handleDelete(task.id)}
                          className="shrink-0 p-1.5 rounded-lg text-[var(--gh-fg-subtle)]
                            hover:text-[var(--gh-danger)] hover:bg-[var(--gh-danger-subtle)]
                            opacity-0 group-hover:opacity-100 transition-all cursor-pointer"
                        >
                          <Trash2 size={14} />
                        </button>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'activity' && (
            <motion.div
              key="activity"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="px-5 py-4"
            >
              <h3 className="text-sm font-semibold text-[var(--gh-fg-default)] mb-4">
                Activity Log
              </h3>

              <div className="relative">
                {/* Timeline line */}
                <div className="absolute left-3 top-2 bottom-2 w-px bg-[var(--gh-border-default)]" />

                <div className="space-y-4">
                  {activityLog.map((item) => (
                    <div key={item.id} className="flex gap-4 relative">
                      <div className="shrink-0 w-6 h-6 rounded-full bg-[var(--gh-canvas-subtle)] border border-[var(--gh-border-default)]
                        flex items-center justify-center z-10">
                        <Activity size={12} className="text-[var(--gh-fg-subtle)]" />
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="text-sm text-[var(--gh-fg-default)]">{item.action}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-[var(--gh-fg-muted)]">{item.user}</span>
                          <span className="text-xs text-[var(--gh-fg-subtle)]">•</span>
                          <span className="text-xs text-[var(--gh-fg-subtle)]">
                            {formatDistanceToNow(new Date(item.time), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

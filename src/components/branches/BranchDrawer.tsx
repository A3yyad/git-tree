import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Clock, Plus, Circle, Loader2, CheckCircle2, MoreHorizontal,
  Trash2, GitBranch, CalendarDays, Activity,
  Pencil, Archive, RotateCcw, X, User, Search,
} from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { StatusChip } from '@/components/ui/StatusChip';
import { Input, Textarea } from '@/components/ui/Input';
import { Panel, SectionTitle, Divider } from '@/components/ui/Panel';
import { Tabs, TabList, TabTrigger, TabContent } from '@/components/ui/Tabs';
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
      title=""
      width="w-[560px]"
    >
      <BranchDrawerContent branch={branch} onClose={onClose} />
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

function getBranchType(name: string): string {
  const lower = name.toLowerCase();
  if (lower === 'main' || lower === 'master') return 'main';
  if (lower.startsWith('dev') || lower === 'develop') return 'develop';
  if (lower.startsWith('feature/')) return 'feature';
  if (lower.startsWith('fix/') || lower.startsWith('hotfix/')) return 'fix';
  if (lower.startsWith('release/')) return 'release';
  return 'branch';
}

function BranchDrawerContent({ branch, onClose }: { branch: Branch; onClose: () => void }) {
  const { tasks, loading, createTask, updateTaskStatus, deleteTask } = useTasks(branch.id);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState('');
  const [creating, setCreating] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [taskSearch, setTaskSearch] = useState('');

  const branchColor = getBranchColor(branch.name, branch.status);
  const branchType = getBranchType(branch.name);

  /* Demo activity log */
  const activityLog = [
    { id: '1', action: 'Branch created', user: 'Developer', time: branch.created_at },
    { id: '2', action: 'Task added', user: 'Developer', time: new Date(Date.now() - 86400000 * 2).toISOString() },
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

  const handleCreateTask = async () => {
    if (!newTitle.trim()) return;
    setCreating(true);
    const { error } = await createTask(newTitle.trim(), newDesc.trim());
    if (!error) {
      toast.success('Task created');
      setNewTitle('');
      setNewDesc('');
      setNewDueDate('');
      setShowAddTask(false);
    }
    setCreating(false);
  };

  const handleDeleteTask = async (taskId: string) => {
    await deleteTask(taskId);
    toast.success('Task deleted');
  };

  const counts = {
    todo: tasks.filter((t) => t.status === 'todo').length,
    in_progress: tasks.filter((t) => t.status === 'in_progress').length,
    done: tasks.filter((t) => t.status === 'done').length,
  };

  const filteredTasks = tasks.filter(t =>
    t.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
    t.description?.toLowerCase().includes(taskSearch.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full">
      {/* ——— Drawer Header ——— */}
      <div className="relative shrink-0">
        {/* Color bar */}
        <div className="h-1" style={{ backgroundColor: branchColor }} />
        
        {/* Header content */}
        <div className="px-5 py-4 border-b border-[var(--gh-border-muted)]">
          {/* Top row: Branch name + actions */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 mb-1">
                <GitBranch size={16} style={{ color: branchColor }} className="shrink-0" />
                <h2 className="text-base font-semibold text-[var(--gh-fg-default)] truncate">
                  {branch.name}
                </h2>
              </div>
              {branch.description && (
                <p className="text-sm text-[var(--gh-fg-muted)] line-clamp-2">
                  {branch.description}
                </p>
              )}
            </div>

            {/* Actions menu + Close */}
            <div className="flex items-center gap-1 shrink-0">
              <div className="relative">
                <Button
                  variant="ghost"
                  size="xs"
                  onClick={() => setShowActionsMenu(!showActionsMenu)}
                  className="h-8 w-8 p-0"
                >
                  <MoreHorizontal size={16} />
                </Button>

                <AnimatePresence>
                  {showActionsMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -4 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -4 }}
                      className="absolute right-0 top-10 z-20 min-w-[160px] rounded-xl border border-[var(--gh-border-default)]
                        bg-[var(--gh-overlay)] shadow-lg py-1"
                    >
                      <button
                        onClick={() => { setShowActionsMenu(false); toast('Edit coming soon'); }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-[13px] text-[var(--gh-fg-default)]
                          hover:bg-[var(--gh-canvas-subtle)] cursor-pointer"
                      >
                        <Pencil size={14} className="text-[var(--gh-fg-muted)]" />
                        Edit branch
                      </button>
                      {branch.status === 'active' ? (
                        <button
                          onClick={() => { setShowActionsMenu(false); toast('Archive coming soon'); }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-[13px] text-[var(--gh-fg-default)]
                            hover:bg-[var(--gh-canvas-subtle)] cursor-pointer"
                        >
                          <Archive size={14} className="text-[var(--gh-fg-muted)]" />
                          Archive
                        </button>
                      ) : (
                        <button
                          onClick={() => { setShowActionsMenu(false); toast('Restore coming soon'); }}
                          className="flex w-full items-center gap-2 px-3 py-2 text-[13px] text-[var(--gh-fg-default)]
                            hover:bg-[var(--gh-canvas-subtle)] cursor-pointer"
                        >
                          <RotateCcw size={14} className="text-[var(--gh-fg-muted)]" />
                          Restore
                        </button>
                      )}
                      <Divider className="my-1" />
                      <button
                        onClick={() => { setShowActionsMenu(false); toast.error('Delete coming soon'); }}
                        className="flex w-full items-center gap-2 px-3 py-2 text-[13px] text-[var(--gh-danger)]
                          hover:bg-[var(--gh-danger-subtle)] cursor-pointer"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <Button variant="ghost" size="xs" onClick={onClose} className="h-8 w-8 p-0">
                <X size={16} />
              </Button>
            </div>
          </div>

          {/* Pills row */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant={branch.status === 'active' ? 'success' : 'default'} dot>
              {branch.status}
            </Badge>
            <Badge
              variant="default"
              className="capitalize"
              style={{
                borderColor: branchColor,
                color: branchColor,
                backgroundColor: `color-mix(in srgb, ${branchColor} 10%, transparent)`,
              }}
            >
              {branchType}
            </Badge>
            <span className="flex items-center gap-1.5 text-xs text-[var(--gh-fg-muted)] ml-auto">
              <Clock size={12} />
              Updated {formatDistanceToNow(new Date(branch.updated_at), { addSuffix: true })}
            </span>
          </div>
        </div>
      </div>

      {/* ——— Tabs ——— */}
      <Tabs defaultTab="overview" className="flex-1 flex flex-col overflow-hidden">
        <TabList className="px-5 shrink-0">
          <TabTrigger value="overview" icon={<GitBranch size={14} />}>
            Overview
          </TabTrigger>
          <TabTrigger value="tasks" icon={<CheckCircle2 size={14} />} count={tasks.length}>
            Tasks
          </TabTrigger>
          <TabTrigger value="activity" icon={<Activity size={14} />} count={activityLog.length}>
            Activity
          </TabTrigger>
        </TabList>

        <div className="flex-1 overflow-y-auto">
          {/* ——— Overview Tab ——— */}
          <TabContent value="overview" className="space-y-4">
            {/* Description Panel */}
            <Panel>
              <SectionTitle className="mb-2">Description</SectionTitle>
              <p className="text-sm text-[var(--gh-fg-default)] leading-relaxed">
                {branch.description || 'No description provided.'}
              </p>
            </Panel>

            {/* Metadata Panel */}
            <Panel>
              <SectionTitle className="mb-3">Details</SectionTitle>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-[var(--gh-fg-subtle)] mb-1">Created</p>
                  <p className="text-sm text-[var(--gh-fg-default)]">
                    {format(new Date(branch.created_at), 'MMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--gh-fg-subtle)] mb-1">Last Updated</p>
                  <p className="text-sm text-[var(--gh-fg-default)]">
                    {format(new Date(branch.updated_at), 'MMM d, yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[var(--gh-fg-subtle)] mb-1">Source Branch</p>
                  <div className="flex items-center gap-1.5">
                    <GitBranch size={12} className="text-[var(--node-main)]" />
                    <span className="text-sm text-[var(--gh-fg-default)]">main</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-[var(--gh-fg-subtle)] mb-1">Branch Type</p>
                  <div className="flex items-center gap-1.5">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: branchColor }} />
                    <span className="text-sm text-[var(--gh-fg-default)] capitalize">{branchType}</span>
                  </div>
                </div>
              </div>
            </Panel>

            {/* Assignees Panel */}
            <Panel>
              <SectionTitle className="mb-3">Assignees</SectionTitle>
              <div className="flex items-center gap-2 flex-wrap">
                {assignees.map((a) => (
                  <div
                    key={a.id}
                    className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[var(--gh-canvas)] border border-[var(--gh-border-muted)]"
                  >
                    <div
                      className="h-6 w-6 rounded-full flex items-center justify-center text-[10px] font-semibold text-white"
                      style={{ backgroundColor: a.color }}
                    >
                      {a.initials}
                    </div>
                    <span className="text-sm text-[var(--gh-fg-default)]">{a.name}</span>
                  </div>
                ))}
                <button className="flex items-center gap-1.5 px-2 py-1 rounded-lg text-xs
                  text-[var(--gh-fg-muted)] border border-dashed border-[var(--gh-border-default)]
                  hover:border-[var(--gh-fg-subtle)] hover:text-[var(--gh-fg-default)] transition-colors cursor-pointer">
                  <Plus size={12} />
                  Add
                </button>
              </div>
            </Panel>

            {/* Task Stats Panel */}
            <Panel>
              <SectionTitle className="mb-3">Task Progress</SectionTitle>
              <div className="flex items-center gap-6">
                {([
                  { key: 'todo', label: 'To Do', icon: Circle, color: 'var(--gh-fg-subtle)' },
                  { key: 'in_progress', label: 'In Progress', icon: Loader2, color: 'var(--gh-warning)' },
                  { key: 'done', label: 'Done', icon: CheckCircle2, color: 'var(--gh-success)' },
                ] as const).map(({ key, label, icon: Icon, color }) => (
                  <div key={key} className="flex items-center gap-2">
                    <Icon size={16} style={{ color }} className={key === 'in_progress' ? 'animate-spin' : ''} />
                    <div>
                      <p className="text-lg font-semibold text-[var(--gh-fg-default)]">{counts[key]}</p>
                      <p className="text-xs text-[var(--gh-fg-muted)]">{label}</p>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </TabContent>

          {/* ——— Tasks Tab ——— */}
          <TabContent value="tasks" className="space-y-4">
            {/* Toolbar */}
            <div className="flex items-center gap-3">
              <Button variant="secondary" size="sm" onClick={() => setShowAddTask(!showAddTask)}>
                <Plus size={14} />
                New task
              </Button>
              <div className="flex-1 relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--gh-fg-subtle)]" />
                <input
                  type="text"
                  value={taskSearch}
                  onChange={(e) => setTaskSearch(e.target.value)}
                  placeholder="Search tasks..."
                  className="w-full h-8 pl-9 pr-3 rounded-lg text-sm
                    border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
                    text-[var(--gh-fg-default)] placeholder:text-[var(--gh-fg-subtle)]
                    focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)]"
                />
              </div>
            </div>

            {/* Create task form */}
            <AnimatePresence>
              {showAddTask && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <Panel className="space-y-3">
                    <Input
                      placeholder="Task title..."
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
                          className="h-8 px-3 rounded-lg border border-[var(--gh-border-default)]
                            bg-[var(--gh-canvas)] text-xs text-[var(--gh-fg-default)]
                            focus:outline-none focus:ring-2 focus:ring-[var(--gh-accent)]"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setShowAddTask(false)}>
                          Cancel
                        </Button>
                        <Button variant="primary" size="sm" loading={creating} onClick={handleCreateTask}>
                          Create
                        </Button>
                      </div>
                    </div>
                  </Panel>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Task list */}
            {loading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 size={24} className="animate-spin text-[var(--gh-fg-subtle)]" />
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="py-16 text-center">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--gh-canvas-subtle)] mb-3">
                  <CheckCircle2 size={24} className="text-[var(--gh-fg-subtle)]" />
                </div>
                <p className="text-sm font-medium text-[var(--gh-fg-default)]">
                  {tasks.length === 0 ? 'No tasks yet' : 'No matching tasks'}
                </p>
                <p className="text-xs text-[var(--gh-fg-muted)] mt-1">
                  {tasks.length === 0 ? 'Click "New task" to create your first task' : 'Try a different search term'}
                </p>
              </div>
            ) : (
              <div className="space-y-2">
                <AnimatePresence>
                  {filteredTasks.map((task) => (
                    <motion.div
                      key={task.id}
                      layout
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95 }}
                      className={`
                        group flex items-start gap-3 rounded-xl
                        border border-[var(--gh-border-muted)] bg-[var(--gh-canvas)]
                        hover:border-[var(--gh-border-default)] hover:shadow-sm
                        p-4 transition-all
                        ${task.status === 'done' ? 'opacity-60' : ''}
                      `}
                    >
                      {/* Status toggle */}
                      <button
                        onClick={() => cycleStatus(task.id, task.status)}
                        className="mt-0.5 shrink-0 cursor-pointer transition-transform hover:scale-110"
                        title="Click to change status"
                      >
                        {task.status === 'todo' && <Circle size={20} className="text-[var(--gh-fg-subtle)]" />}
                        {task.status === 'in_progress' && <Loader2 size={20} className="text-[var(--gh-warning)] animate-spin" />}
                        {task.status === 'done' && <CheckCircle2 size={20} className="text-[var(--gh-success)]" />}
                      </button>

                      {/* Task content */}
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-medium text-[var(--gh-fg-default)] leading-snug
                          ${task.status === 'done' ? 'line-through' : ''}`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-xs text-[var(--gh-fg-muted)] line-clamp-2 mt-1 leading-relaxed">
                            {task.description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 mt-2.5">
                          <StatusChip status={task.status} size="sm" />
                          {task.priority === 'high' && (
                            <Badge variant="danger">High</Badge>
                          )}
                          {/* Assignee placeholder */}
                          <div className="ml-auto flex items-center gap-1.5">
                            <div className="h-5 w-5 rounded-full bg-[var(--gh-canvas-subtle)] flex items-center justify-center">
                              <User size={10} className="text-[var(--gh-fg-subtle)]" />
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Delete button */}
                      <button
                        onClick={() => handleDeleteTask(task.id)}
                        className="shrink-0 p-2 rounded-lg text-[var(--gh-fg-subtle)]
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
          </TabContent>

          {/* ——— Activity Tab ——— */}
          <TabContent value="activity">
            <Panel padding="none">
              <div className="px-4 py-3 border-b border-[var(--gh-border-muted)]">
                <SectionTitle>Activity Log</SectionTitle>
              </div>
              <div className="p-4">
                <div className="relative">
                  {/* Timeline line */}
                  <div className="absolute left-3 top-2 bottom-2 w-px bg-[var(--gh-border-default)]" />

                  <div className="space-y-4">
                    {activityLog.map((item, index) => (
                      <div key={item.id} className="flex gap-4 relative">
                        <div className="shrink-0 w-6 h-6 rounded-full bg-[var(--gh-canvas)] border border-[var(--gh-border-default)]
                          flex items-center justify-center z-10">
                          <Activity size={12} className="text-[var(--gh-fg-subtle)]" />
                        </div>
                        <div className={`flex-1 ${index < activityLog.length - 1 ? 'pb-4' : ''}`}>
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
              </div>
            </Panel>
          </TabContent>
        </div>
      </Tabs>
    </div>
  );
}

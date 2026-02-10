import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { formatDistanceToNow, format } from 'date-fns';
import toast from 'react-hot-toast';
import {
  Clock, Plus, Circle, Loader2, CheckCircle2, MoreHorizontal,
  Trash2, GitBranch, CalendarDays, Activity,
  Pencil, Archive, RotateCcw, X,
} from 'lucide-react';
import { Drawer } from '@/components/ui/Drawer';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Textarea } from '@/components/ui/Input';
import { Panel, SectionTitle, Divider } from '@/components/ui/Panel';
import { Tabs, TabList, TabTrigger, TabContent } from '@/components/ui/Tabs';
import { TaskRow, TaskRowSkeletonList } from '@/components/ui/TaskRow';
import { TaskDetailsDrawer } from '@/components/tasks/TaskDetailsDrawer';
import { SearchInput } from '@/components/ui/FilterBar';
import { useTasks } from '@/hooks/useTasks';
import type { Branch, Task, TaskStatus } from '@/types/database';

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
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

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

  // Status flow for cycling is handled inside TaskRow

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    await updateTaskStatus(taskId, status);
    // Update selected task if it's the one being changed
    if (selectedTask?.id === taskId) {
      setSelectedTask({ ...selectedTask, status });
    }
    if (status === 'done') toast.success('Task completed! 🎉');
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
    if (selectedTask?.id === taskId) {
      setSelectedTask(null);
    }
    toast.success('Task deleted');
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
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
              <SearchInput
                value={taskSearch}
                onChange={setTaskSearch}
                placeholder="Search tasks..."
                className="flex-1"
              />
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
              <TaskRowSkeletonList count={3} />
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
                <AnimatePresence mode="popLayout">
                  {filteredTasks.map((task) => (
                    <TaskRow
                      key={task.id}
                      task={task}
                      isSelected={selectedTask?.id === task.id}
                      onClick={handleTaskClick}
                      onStatusChange={handleStatusChange}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </AnimatePresence>
              </div>
            )}

            {/* Task Details Drawer */}
            <TaskDetailsDrawer
              task={selectedTask}
              branchName={branch.name}
              isOpen={!!selectedTask}
              onClose={() => setSelectedTask(null)}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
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

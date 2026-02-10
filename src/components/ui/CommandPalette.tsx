/**
 * Command Palette — Cmd+K global search and actions.
 * Inspired by VS Code, Notion, and Linear command palettes.
 */

import { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search, Network, LayoutDashboard, GitBranch, ListTodo, FolderTree,
  Plus, Moon, Sun, ArrowRight, Command,
} from 'lucide-react';
import { useTheme } from '@/contexts/ThemeContext';
import { useBranches } from '@/hooks/useBranches';

interface CommandItem {
  id: string;
  label: string;
  description?: string;
  icon: React.ReactNode;
  action: () => void;
  category: 'navigation' | 'action' | 'branch' | 'task' | 'settings';
  keywords?: string[];
}

interface CommandPaletteProps {
  onNewBranch?: () => void;
}

export function CommandPalette({ onNewBranch }: CommandPaletteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();
  const { branches } = useBranches();

  // Build command list
  const commands = useMemo<CommandItem[]>(() => {
    const navCommands: CommandItem[] = [
      {
        id: 'nav-graph',
        label: 'Go to Graph',
        description: 'View branch visualization',
        icon: <Network size={16} />,
        action: () => navigate('/'),
        category: 'navigation',
        keywords: ['graph', 'network', 'visualization', 'tree'],
      },
      {
        id: 'nav-dashboard',
        label: 'Go to Dashboard',
        description: 'View stats and activity',
        icon: <LayoutDashboard size={16} />,
        action: () => navigate('/dashboard'),
        category: 'navigation',
        keywords: ['dashboard', 'stats', 'overview', 'home'],
      },
      {
        id: 'nav-branches',
        label: 'Go to Branches',
        description: 'Manage all branches',
        icon: <GitBranch size={16} />,
        action: () => navigate('/branches'),
        category: 'navigation',
        keywords: ['branches', 'git', 'list'],
      },
      {
        id: 'nav-tasks',
        label: 'Go to Tasks',
        description: 'View all tasks',
        icon: <ListTodo size={16} />,
        action: () => navigate('/tasks'),
        category: 'navigation',
        keywords: ['tasks', 'todo', 'list'],
      },
      {
        id: 'nav-repository',
        label: 'Go to Repository',
        description: 'Browse file tree',
        icon: <FolderTree size={16} />,
        action: () => navigate('/tree'),
        category: 'navigation',
        keywords: ['repository', 'tree', 'files', 'code'],
      },
    ];

    const actionCommands: CommandItem[] = [
      {
        id: 'action-new-branch',
        label: 'Create New Branch',
        description: 'Start a new feature or fix',
        icon: <Plus size={16} />,
        action: () => {
          setIsOpen(false);
          onNewBranch?.();
        },
        category: 'action',
        keywords: ['new', 'create', 'branch', 'add'],
      },
      {
        id: 'action-toggle-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        description: 'Toggle color theme',
        icon: theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />,
        action: () => {
          toggleTheme();
          setIsOpen(false);
        },
        category: 'settings',
        keywords: ['theme', 'dark', 'light', 'mode', 'toggle'],
      },
    ];

    const branchCommands: CommandItem[] = branches.map((branch) => ({
      id: `branch-${branch.id}`,
      label: branch.name,
      description: branch.description?.slice(0, 50) || 'No description',
      icon: <GitBranch size={16} />,
      action: () => {
        navigate('/');
        // Could navigate to branch detail or select in graph
        setIsOpen(false);
      },
      category: 'branch',
      keywords: [branch.name, 'branch', branch.status],
    }));

    return [...navCommands, ...actionCommands, ...branchCommands];
  }, [navigate, theme, toggleTheme, branches, onNewBranch]);

  // Filter commands based on query
  const filteredCommands = useMemo(() => {
    if (!query.trim()) return commands;

    const lowerQuery = query.toLowerCase();
    return commands.filter((cmd) => {
      const matchLabel = cmd.label.toLowerCase().includes(lowerQuery);
      const matchDesc = cmd.description?.toLowerCase().includes(lowerQuery);
      const matchKeywords = cmd.keywords?.some((k) => k.toLowerCase().includes(lowerQuery));
      return matchLabel || matchDesc || matchKeywords;
    });
  }, [commands, query]);

  // Group commands by category
  const groupedCommands = useMemo(() => {
    const groups: Record<string, CommandItem[]> = {};
    for (const cmd of filteredCommands) {
      if (!groups[cmd.category]) groups[cmd.category] = [];
      groups[cmd.category].push(cmd);
    }
    return groups;
  }, [filteredCommands]);

  const categoryLabels: Record<string, string> = {
    navigation: 'Navigation',
    action: 'Actions',
    branch: 'Branches',
    task: 'Tasks',
    settings: 'Settings',
  };

  // Keyboard shortcut to open (Cmd+K / Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      inputRef.current?.focus();
      setQuery('');
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, filteredCommands.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        filteredCommands[selectedIndex].action();
        setIsOpen(false);
      }
    }
  };

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Scroll selected item into view
  useEffect(() => {
    const item = listRef.current?.querySelector(`[data-index="${selectedIndex}"]`);
    item?.scrollIntoView({ block: 'nearest' });
  }, [selectedIndex]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsOpen(false)}
          />

          {/* Dialog */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: -20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: -20 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-x-4 top-[15%] z-50 mx-auto max-w-xl
              bg-[var(--gh-overlay)] rounded-xl border border-[var(--gh-border-default)]
              shadow-[var(--gh-shadow-xl)] overflow-hidden"
          >
            {/* Search Input */}
            <div className="flex items-center gap-3 px-4 py-3 border-b border-[var(--gh-border-muted)]">
              <Search size={18} className="text-[var(--gh-fg-muted)]" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search commands, branches, tasks..."
                className="flex-1 bg-transparent text-[var(--gh-fg-default)] text-sm
                  placeholder:text-[var(--gh-fg-subtle)] outline-none"
              />
              <kbd className="hidden sm:flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px]
                bg-[var(--gh-canvas-subtle)] text-[var(--gh-fg-muted)] border border-[var(--gh-border-muted)]">
                <Command size={10} />K
              </kbd>
            </div>

            {/* Results */}
            <div ref={listRef} className="max-h-[50vh] overflow-y-auto py-2">
              {filteredCommands.length === 0 ? (
                <div className="px-4 py-8 text-center text-sm text-[var(--gh-fg-muted)]">
                  No results found for "{query}"
                </div>
              ) : (
                Object.entries(groupedCommands).map(([category, items]) => (
                  <div key={category} className="mb-2">
                    <div className="px-4 py-1.5 text-[10px] font-semibold uppercase tracking-wider
                      text-[var(--gh-fg-subtle)]">
                      {categoryLabels[category] || category}
                    </div>
                    {items.map((cmd) => {
                      const globalIndex = filteredCommands.indexOf(cmd);
                      const isSelected = globalIndex === selectedIndex;

                      return (
                        <button
                          key={cmd.id}
                          data-index={globalIndex}
                          onClick={() => {
                            cmd.action();
                            setIsOpen(false);
                          }}
                          onMouseEnter={() => setSelectedIndex(globalIndex)}
                          className={`
                            w-full flex items-center gap-3 px-4 py-2.5 text-left
                            transition-colors cursor-pointer
                            ${isSelected
                              ? 'bg-[var(--gh-accent-subtle)] text-[var(--gh-fg-default)]'
                              : 'text-[var(--gh-fg-muted)] hover:bg-[var(--gh-canvas-subtle)]'
                            }
                          `}
                        >
                          <span className={`shrink-0 ${isSelected ? 'text-[var(--node-feature)]' : ''}`}>
                            {cmd.icon}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium truncate">{cmd.label}</div>
                            {cmd.description && (
                              <div className="text-xs text-[var(--gh-fg-subtle)] truncate">
                                {cmd.description}
                              </div>
                            )}
                          </div>
                          {isSelected && (
                            <ArrowRight size={14} className="text-[var(--gh-fg-subtle)]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* Footer hints */}
            <div className="flex items-center gap-4 px-4 py-2 border-t border-[var(--gh-border-muted)]
              text-[10px] text-[var(--gh-fg-subtle)]">
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-[var(--gh-canvas-subtle)] border border-[var(--gh-border-muted)]">↑↓</kbd>
                Navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-[var(--gh-canvas-subtle)] border border-[var(--gh-border-muted)]">↵</kbd>
                Select
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1 py-0.5 rounded bg-[var(--gh-canvas-subtle)] border border-[var(--gh-border-muted)]">esc</kbd>
                Close
              </span>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;

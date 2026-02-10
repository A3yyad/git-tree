import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GitBranch, ChevronDown, Check, AlertCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { SectionTitle, Divider } from '@/components/ui/Panel';
import type { Branch } from '@/types/database';

interface CreateBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string) => Promise<void>;
  existingBranches?: Branch[];
}

const branchTypes = [
  { value: 'feature/', label: 'Feature', color: 'var(--node-feature)', desc: 'New functionality' },
  { value: 'fix/', label: 'Fix', color: 'var(--node-fix)', desc: 'Bug fixes' },
  { value: 'hotfix/', label: 'Hotfix', color: 'var(--node-fix)', desc: 'Urgent fixes' },
  { value: 'release/', label: 'Release', color: 'var(--node-release)', desc: 'Release prep' },
];

export function CreateBranchModal({ isOpen, onClose, onSubmit, existingBranches = [] }: CreateBranchModalProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sourceBranch, setSourceBranch] = useState('main');
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);

  // Reset form when opened
  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setSourceBranch('main');
      setSelectedType(null);
      setError('');
    }
  }, [isOpen]);

  // Handle escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  // Validate branch name in real-time
  const nameValidation = (() => {
    if (!name.trim()) return null;
    if (!/^[a-zA-Z0-9/_-]+$/.test(name.trim())) {
      return { valid: false, message: 'Only letters, numbers, hyphens, underscores, and slashes' };
    }
    if (existingBranches.some(b => b.name.toLowerCase() === name.trim().toLowerCase())) {
      return { valid: false, message: 'Branch name already exists' };
    }
    return { valid: true, message: 'Valid name' };
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Branch name is required');
      return;
    }
    if (nameValidation && !nameValidation.valid) {
      setError(nameValidation.message);
      return;
    }
    if (!description.trim()) {
      setError('Description is required');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(name.trim(), description.trim());
      onClose();
    } catch {
      setError('Failed to create branch');
    } finally {
      setLoading(false);
    }
  };

  const handleTypeSelect = (prefix: string) => {
    setSelectedType(prefix);
    if (prefix && !name.startsWith(prefix)) {
      // Replace any existing prefix
      const namePart = name.split('/').pop() || '';
      setName(prefix + namePart);
    }
  };

  // Detect branch color from name
  const getBranchColor = () => {
    const lower = name.toLowerCase();
    if (lower.startsWith('feature/')) return 'var(--node-feature)';
    if (lower.startsWith('fix/') || lower.startsWith('hotfix/')) return 'var(--node-fix)';
    if (lower.startsWith('release/')) return 'var(--node-release)';
    if (lower.startsWith('dev')) return 'var(--node-dev)';
    return 'var(--node-archived)';
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          ref={overlayRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          onClick={(e) => e.target === overlayRef.current && onClose()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-6"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
            className="w-full max-w-lg rounded-2xl border border-[var(--gh-border-default)]
              bg-[var(--gh-overlay)] shadow-2xl overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[var(--gh-border-muted)]">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-lg bg-[var(--gh-canvas-subtle)]">
                  <GitBranch size={18} className="text-[var(--gh-fg-muted)]" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-[var(--gh-fg-default)]">Create new branch</h2>
                  <p className="text-xs text-[var(--gh-fg-muted)]">Branch off from an existing branch</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 rounded-lg text-[var(--gh-fg-muted)]
                  hover:text-[var(--gh-fg-default)] hover:bg-[var(--gh-canvas-subtle)]
                  transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              {/* Error message */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="rounded-xl bg-[var(--gh-danger-subtle)] border border-[var(--gh-danger)]
                      px-4 py-3 text-sm text-[var(--gh-danger)] flex items-center gap-2"
                  >
                    <AlertCircle size={16} className="shrink-0" />
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Section 1: Source branch */}
              <div className="space-y-2">
                <SectionTitle>Source Branch</SectionTitle>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setShowSourceDropdown(!showSourceDropdown)}
                    className="w-full flex items-center justify-between h-11 px-4 rounded-xl
                      border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
                      text-sm text-[var(--gh-fg-default)] hover:border-[var(--gh-fg-subtle)]
                      transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-2">
                      <GitBranch size={14} className="text-[var(--node-main)]" />
                      <span>{sourceBranch}</span>
                    </div>
                    <ChevronDown size={14} className={`text-[var(--gh-fg-subtle)] transition-transform
                      ${showSourceDropdown ? 'rotate-180' : ''}`} />
                  </button>

                  <AnimatePresence>
                    {showSourceDropdown && (
                      <motion.div
                        initial={{ opacity: 0, y: -8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        className="absolute z-10 top-13 left-0 right-0 rounded-xl border border-[var(--gh-border-default)]
                          bg-[var(--gh-overlay)] shadow-lg py-1 max-h-48 overflow-y-auto"
                      >
                        <button
                          type="button"
                          onClick={() => { setSourceBranch('main'); setShowSourceDropdown(false); }}
                          className="w-full flex items-center justify-between px-4 py-2.5 text-sm
                            hover:bg-[var(--gh-canvas-subtle)] cursor-pointer"
                        >
                          <div className="flex items-center gap-2">
                            <GitBranch size={14} className="text-[var(--node-main)]" />
                            <span>main</span>
                          </div>
                          {sourceBranch === 'main' && <Check size={14} className="text-[var(--gh-success)]" />}
                        </button>
                        {existingBranches.filter(b => b.status === 'active').map(branch => (
                          <button
                            key={branch.id}
                            type="button"
                            onClick={() => { setSourceBranch(branch.name); setShowSourceDropdown(false); }}
                            className="w-full flex items-center justify-between px-4 py-2.5 text-sm
                              hover:bg-[var(--gh-canvas-subtle)] cursor-pointer"
                          >
                            <div className="flex items-center gap-2">
                              <GitBranch size={14} className="text-[var(--gh-fg-subtle)]" />
                              <span className="truncate">{branch.name}</span>
                            </div>
                            {sourceBranch === branch.name && <Check size={14} className="text-[var(--gh-success)]" />}
                          </button>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                <p className="text-xs text-[var(--gh-fg-subtle)]">
                  New branch will be created from <span className="font-medium text-[var(--gh-fg-muted)]">{sourceBranch}</span>
                </p>
              </div>

              <Divider />

              {/* Section 2: Branch type selector */}
              <div className="space-y-2">
                <SectionTitle>Branch Type</SectionTitle>
                <div className="grid grid-cols-4 gap-2">
                  {branchTypes.map(type => {
                    const isSelected = selectedType === type.value || name.toLowerCase().startsWith(type.value);
                    return (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => handleTypeSelect(type.value)}
                        className={`
                          flex flex-col items-center gap-1.5 p-3 rounded-xl border transition-all cursor-pointer
                          ${isSelected
                            ? 'border-[var(--gh-fg-default)] bg-[var(--gh-canvas-subtle)]'
                            : 'border-[var(--gh-border-default)] hover:border-[var(--gh-border-muted)] hover:bg-[var(--gh-canvas-subtle)]'
                          }
                        `}
                      >
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color }} />
                        <span className="text-xs font-medium text-[var(--gh-fg-default)]">{type.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Section 3: Branch name */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <SectionTitle>Branch Name</SectionTitle>
                  {nameValidation && (
                    <span className={`text-[11px] flex items-center gap-1 ${nameValidation.valid ? 'text-[var(--gh-success)]' : 'text-[var(--gh-danger)]'}`}>
                      {nameValidation.valid ? <Check size={11} /> : <AlertCircle size={11} />}
                      {nameValidation.message}
                    </span>
                  )}
                </div>
                <div className="relative">
                  <div
                    className="absolute left-4 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full transition-colors"
                    style={{ backgroundColor: name ? getBranchColor() : 'var(--gh-fg-subtle)' }}
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="feature/my-feature-name"
                    className={`w-full h-11 pl-9 pr-4 rounded-xl border bg-[var(--gh-canvas)]
                      text-sm text-[var(--gh-fg-default)] placeholder:text-[var(--gh-fg-subtle)]
                      focus:outline-none focus:ring-2 focus:border-transparent transition-all
                      ${nameValidation && !nameValidation.valid
                        ? 'border-[var(--gh-danger)] focus:ring-[var(--gh-danger)]'
                        : 'border-[var(--gh-border-default)] focus:ring-[var(--gh-accent)]'
                      }`}
                    autoFocus
                  />
                </div>
              </div>

              {/* Section 4: Description */}
              <div className="space-y-2">
                <SectionTitle>Description</SectionTitle>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="What will this branch accomplish? Describe the purpose..."
                  rows={3}
                  className="!rounded-xl"
                />
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <Button type="button" variant="ghost" size="md" onClick={onClose}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  loading={loading}
                  disabled={!name.trim() || !description.trim() || Boolean(nameValidation && !nameValidation.valid)}
                >
                  Create branch
                </Button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

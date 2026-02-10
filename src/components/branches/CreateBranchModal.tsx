import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Input';
import { GitBranch, ChevronDown, Check, AlertCircle } from 'lucide-react';
import type { Branch } from '@/types/database';

interface CreateBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string) => Promise<void>;
  existingBranches?: Branch[];
}

const branchPrefixes = [
  { value: 'feature/', label: 'Feature', color: 'var(--node-feature)' },
  { value: 'fix/', label: 'Fix', color: 'var(--node-fix)' },
  { value: 'hotfix/', label: 'Hotfix', color: 'var(--node-fix)' },
  { value: 'release/', label: 'Release', color: 'var(--node-release)' },
  { value: '', label: 'Other', color: 'var(--node-archived)' },
];

export function CreateBranchModal({ isOpen, onClose, onSubmit, existingBranches = [] }: CreateBranchModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [sourceBranch, setSourceBranch] = useState('main');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSourceDropdown, setShowSourceDropdown] = useState(false);

  // Reset form when opened
  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setSourceBranch('main');
      setError('');
    }
  }, [isOpen]);

  // Validate branch name in real-time
  const nameValidation = (() => {
    if (!name.trim()) return null;
    if (!/^[a-zA-Z0-9/_-]+$/.test(name.trim())) {
      return { valid: false, message: 'Only letters, numbers, hyphens, underscores, and slashes allowed' };
    }
    if (existingBranches.some(b => b.name.toLowerCase() === name.trim().toLowerCase())) {
      return { valid: false, message: 'A branch with this name already exists' };
    }
    return { valid: true, message: 'Valid branch name' };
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

  // Detect branch type for color indicator
  const getBranchColor = () => {
    const lower = name.toLowerCase();
    if (lower.startsWith('feature/')) return 'var(--node-feature)';
    if (lower.startsWith('fix/') || lower.startsWith('hotfix/')) return 'var(--node-fix)';
    if (lower.startsWith('release/')) return 'var(--node-release)';
    if (lower.startsWith('dev')) return 'var(--node-dev)';
    return 'var(--node-archived)';
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create new branch">
      <form onSubmit={handleSubmit} className="space-y-5">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-lg bg-[var(--gh-danger-subtle)] border border-[var(--gh-danger)]
              p-3 text-sm text-[var(--gh-danger)] flex items-center gap-2"
          >
            <AlertCircle size={16} />
            {error}
          </motion.div>
        )}

        {/* Source branch selector */}
        <div>
          <label className="text-xs font-medium text-[var(--gh-fg-muted)] block mb-1.5">
            Source branch
          </label>
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowSourceDropdown(!showSourceDropdown)}
              className="w-full flex items-center justify-between h-10 px-3 rounded-lg
                border border-[var(--gh-border-default)] bg-[var(--gh-canvas)]
                text-sm text-[var(--gh-fg-default)] hover:border-[var(--gh-fg-subtle)]
                transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <GitBranch size={14} className="text-[var(--node-main)]" />
                <span>{sourceBranch}</span>
              </div>
              <ChevronDown size={14} className="text-[var(--gh-fg-subtle)]" />
            </button>

            {showSourceDropdown && (
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="absolute z-10 top-12 left-0 right-0 rounded-lg border border-[var(--gh-border-default)]
                  bg-[var(--gh-overlay)] shadow-lg py-1 max-h-48 overflow-y-auto"
              >
                <button
                  type="button"
                  onClick={() => { setSourceBranch('main'); setShowSourceDropdown(false); }}
                  className="w-full flex items-center justify-between px-3 py-2 text-sm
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
                    className="w-full flex items-center justify-between px-3 py-2 text-sm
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
          </div>
          <p className="text-[11px] text-[var(--gh-fg-subtle)] mt-1">
            New branch will be created from <span className="font-medium">{sourceBranch}</span>
          </p>
        </div>

        {/* Branch name input with validation */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-xs font-medium text-[var(--gh-fg-muted)]">
              Branch name
            </label>
            {nameValidation && (
              <span className={`text-[11px] flex items-center gap-1 ${nameValidation.valid ? 'text-[var(--gh-success)]' : 'text-[var(--gh-danger)]'}`}>
                {nameValidation.valid ? <Check size={11} /> : <AlertCircle size={11} />}
                {nameValidation.message}
              </span>
            )}
          </div>
          <div className="relative">
            <div
              className="absolute left-3 top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: name ? getBranchColor() : 'var(--gh-fg-subtle)' }}
            />
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="feature/my-feature"
              className="w-full h-10 pl-8 pr-3 rounded-lg border border-[var(--gh-border-default)]
                bg-[var(--gh-canvas)] text-sm text-[var(--gh-fg-default)]
                placeholder:text-[var(--gh-fg-subtle)] focus:outline-none
                focus:ring-2 focus:ring-[var(--gh-fg-subtle)] focus:border-transparent"
              autoFocus
            />
          </div>
          <p className="text-[11px] text-[var(--gh-fg-subtle)] mt-1">
            Use format: feature/name, fix/name, or release/version
          </p>
        </div>

        {/* Quick prefix buttons */}
        <div className="flex flex-wrap gap-2">
          {branchPrefixes.slice(0, 4).map(prefix => (
            <button
              key={prefix.value}
              type="button"
              onClick={() => setName(prefix.value)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs
                border border-[var(--gh-border-default)] bg-[var(--gh-canvas-subtle)]
                text-[var(--gh-fg-muted)] hover:border-[var(--gh-fg-subtle)]
                hover:text-[var(--gh-fg-default)] transition-colors cursor-pointer"
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: prefix.color }} />
              {prefix.label}
            </button>
          ))}
        </div>

        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What will this branch accomplish?"
          rows={3}
        />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            loading={loading}
            disabled={!name.trim() || !description.trim() || Boolean(nameValidation && !nameValidation.valid)}
          >
            Create branch
          </Button>
        </div>
      </form>
    </Modal>
  );
}

import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface CreateBranchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (name: string, description: string) => Promise<void>;
}

export function CreateBranchModal({ isOpen, onClose, onSubmit }: CreateBranchModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Branch name is required');
      return;
    }
    if (!description.trim()) {
      setError('Description is required');
      return;
    }
    // Validate branch name format
    if (!/^[a-zA-Z0-9/_-]+$/.test(name.trim())) {
      setError('Branch name can only contain letters, numbers, hyphens, underscores, and slashes');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(name.trim(), description.trim());
      setName('');
      setDescription('');
      onClose();
    } catch {
      setError('Failed to create branch');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create new branch">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="rounded-md bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 p-3 text-sm text-[var(--color-danger)]">
            {error}
          </div>
        )}

        <div>
          <label htmlFor="branch-name" className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
            Branch name
          </label>
          <input
            id="branch-name"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="feature/my-feature"
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)]
              px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-tertiary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent"
            autoFocus
          />
          <p className="mt-1 text-xs text-[var(--color-text-tertiary)]">
            Use format: feature/name, fix/name, or release/version
          </p>
        </div>

        <div>
          <label htmlFor="branch-desc" className="block text-sm font-medium text-[var(--color-text)] mb-1.5">
            Description <span className="text-[var(--color-danger)]">*</span>
          </label>
          <textarea
            id="branch-desc"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What will this branch accomplish?"
            rows={3}
            className="w-full rounded-md border border-[var(--color-border)] bg-[var(--color-bg)]
              px-3 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-tertiary)]
              focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)] focus:border-transparent resize-none"
          />
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={loading}>
            {loading ? 'Creating...' : 'Create branch'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}

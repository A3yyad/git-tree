import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input, Textarea } from '@/components/ui/Input';
import { GitBranch } from 'lucide-react';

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
          <div className="rounded-[var(--gh-radius-sm)] bg-[var(--gh-danger-subtle)] border border-[var(--gh-danger)]
            p-2.5 text-xs text-[var(--gh-danger)]">
            {error}
          </div>
        )}

        <Input
          label="Branch name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="feature/my-feature"
          hint="Use format: feature/name, fix/name, or release/version"
          icon={<GitBranch size={14} />}
          autoFocus
        />

        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="What will this branch accomplish?"
          rows={3}
        />

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="primary" size="sm" loading={loading}>
            Create branch
          </Button>
        </div>
      </form>
    </Modal>
  );
}

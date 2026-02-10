import { useState } from 'react';
import { TreeItem } from './TreeItem';
import type { TreeNode } from '@/types/database';

interface FileTreeProps {
  data: TreeNode[];
}

export function FileTree({ data }: FileTreeProps) {
  const [selectedPath, setSelectedPath] = useState<string | null>(null);

  return (
    <div role="tree" className="font-mono text-sm">
      {data.map((node) => (
        <TreeItem
          key={node.path}
          node={node}
          depth={0}
          selectedPath={selectedPath}
          onSelect={setSelectedPath}
        />
      ))}
    </div>
  );
}

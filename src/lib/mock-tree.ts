import type { TreeNode } from '@/types/database';

export const mockTreeData: TreeNode[] = [
  {
    name: 'src',
    path: 'src',
    type: 'folder',
    children: [
      {
        name: 'components',
        path: 'src/components',
        type: 'folder',
        children: [
          {
            name: 'layout',
            path: 'src/components/layout',
            type: 'folder',
            children: [
              { name: 'Header.tsx', path: 'src/components/layout/Header.tsx', type: 'file' },
              { name: 'Sidebar.tsx', path: 'src/components/layout/Sidebar.tsx', type: 'file' },
              { name: 'AppLayout.tsx', path: 'src/components/layout/AppLayout.tsx', type: 'file' },
            ],
          },
          {
            name: 'branches',
            path: 'src/components/branches',
            type: 'folder',
            children: [
              { name: 'BranchList.tsx', path: 'src/components/branches/BranchList.tsx', type: 'file' },
              { name: 'BranchCard.tsx', path: 'src/components/branches/BranchCard.tsx', type: 'file' },
              { name: 'CreateBranchModal.tsx', path: 'src/components/branches/CreateBranchModal.tsx', type: 'file' },
            ],
          },
          {
            name: 'tasks',
            path: 'src/components/tasks',
            type: 'folder',
            children: [
              { name: 'TaskList.tsx', path: 'src/components/tasks/TaskList.tsx', type: 'file' },
              { name: 'TaskCard.tsx', path: 'src/components/tasks/TaskCard.tsx', type: 'file' },
              { name: 'CreateTaskModal.tsx', path: 'src/components/tasks/CreateTaskModal.tsx', type: 'file' },
            ],
          },
          {
            name: 'tree',
            path: 'src/components/tree',
            type: 'folder',
            children: [
              { name: 'FileTree.tsx', path: 'src/components/tree/FileTree.tsx', type: 'file' },
              { name: 'TreeItem.tsx', path: 'src/components/tree/TreeItem.tsx', type: 'file' },
            ],
          },
          {
            name: 'ui',
            path: 'src/components/ui',
            type: 'folder',
            children: [
              { name: 'Button.tsx', path: 'src/components/ui/Button.tsx', type: 'file' },
              { name: 'Badge.tsx', path: 'src/components/ui/Badge.tsx', type: 'file' },
              { name: 'Modal.tsx', path: 'src/components/ui/Modal.tsx', type: 'file' },
            ],
          },
        ],
      },
      {
        name: 'contexts',
        path: 'src/contexts',
        type: 'folder',
        children: [
          { name: 'AuthContext.tsx', path: 'src/contexts/AuthContext.tsx', type: 'file' },
          { name: 'ThemeContext.tsx', path: 'src/contexts/ThemeContext.tsx', type: 'file' },
        ],
      },
      {
        name: 'hooks',
        path: 'src/hooks',
        type: 'folder',
        children: [
          { name: 'useBranches.ts', path: 'src/hooks/useBranches.ts', type: 'file' },
          { name: 'useTasks.ts', path: 'src/hooks/useTasks.ts', type: 'file' },
        ],
      },
      {
        name: 'lib',
        path: 'src/lib',
        type: 'folder',
        children: [
          { name: 'supabase.ts', path: 'src/lib/supabase.ts', type: 'file' },
        ],
      },
      {
        name: 'pages',
        path: 'src/pages',
        type: 'folder',
        children: [
          { name: 'Dashboard.tsx', path: 'src/pages/Dashboard.tsx', type: 'file' },
          { name: 'BranchDetail.tsx', path: 'src/pages/BranchDetail.tsx', type: 'file' },
          { name: 'Login.tsx', path: 'src/pages/Login.tsx', type: 'file' },
          { name: 'Signup.tsx', path: 'src/pages/Signup.tsx', type: 'file' },
        ],
      },
      {
        name: 'types',
        path: 'src/types',
        type: 'folder',
        children: [
          { name: 'database.ts', path: 'src/types/database.ts', type: 'file' },
        ],
      },
      { name: 'App.tsx', path: 'src/App.tsx', type: 'file' },
      { name: 'main.tsx', path: 'src/main.tsx', type: 'file' },
      { name: 'index.css', path: 'src/index.css', type: 'file' },
    ],
  },
  {
    name: 'public',
    path: 'public',
    type: 'folder',
    children: [
      { name: 'vite.svg', path: 'public/vite.svg', type: 'file' },
    ],
  },
  {
    name: 'supabase',
    path: 'supabase',
    type: 'folder',
    children: [
      { name: 'schema.sql', path: 'supabase/schema.sql', type: 'file' },
    ],
  },
  { name: '.env.example', path: '.env.example', type: 'file' },
  { name: '.gitignore', path: '.gitignore', type: 'file' },
  { name: 'index.html', path: 'index.html', type: 'file' },
  { name: 'package.json', path: 'package.json', type: 'file' },
  { name: 'README.md', path: 'README.md', type: 'file' },
  { name: 'tsconfig.json', path: 'tsconfig.json', type: 'file' },
  { name: 'vite.config.ts', path: 'vite.config.ts', type: 'file' },
];

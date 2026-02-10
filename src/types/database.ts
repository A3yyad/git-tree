export interface Profile {
  id: string;
  email: string;
  full_name: string;
  avatar_url: string;
  created_at: string;
  updated_at: string;
}

export interface Branch {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'archived';
  created_by: string;
  created_at: string;
  updated_at: string;
  creator?: Profile;
  task_count?: number;
}

export interface BranchMember {
  id: string;
  branch_id: string;
  user_id: string;
  role: 'owner' | 'member';
  joined_at: string;
  profile?: Profile;
}

export type TaskStatus = 'todo' | 'in_progress' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Task {
  id: string;
  branch_id: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  assigned_to: string | null;
  created_by: string;
  position: number;
  due_date: string | null;
  created_at: string;
  updated_at: string;
  assignee?: Profile;
  creator?: Profile;
}

export type ActivityType =
  | 'branch_created'
  | 'branch_archived'
  | 'task_created'
  | 'task_status_changed'
  | 'task_completed';

export interface Activity {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  branch_name?: string;
  created_at: string;
}

export interface TreeNode {
  name: string;
  path: string;
  type: 'file' | 'folder';
  children?: TreeNode[];
}

export interface Comment {
  id: string;
  branch_id: string;
  user_id: string;
  content: string;
  created_at: string;
  updated_at: string;
  author?: Profile;
}

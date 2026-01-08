
export interface Task {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  progress: number; // 0 to 100
  priority: 'low' | 'medium' | 'high';
  createdAt: number;
  deadline: number; // New: Specific timestamp for when the task is considered delayed
  completedAt?: number;
}

export type FilterType = 'active' | 'completed' | 'all';

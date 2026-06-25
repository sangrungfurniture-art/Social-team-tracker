export type TaskStatus = 'todo' | 'doing' | 'review' | 'done';
export type ContentStatus = 'draft' | 'scheduled' | 'posted';

export interface Member {
  id: string;
  nickname: string;
  role: string;
  avatarColor: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  assigneeId: string; // Member ID
  dueDate: string; // YYYY-MM-DD
  link?: string;
  status: TaskStatus;
  isUrgent: boolean;
}

export interface Content {
  id: string;
  title: string;
  platform: 'TikTok' | 'Facebook' | 'Instagram' | 'YouTube' | 'Twitter' | 'Web';
  postDate: string; // YYYY-MM-DD
  status: ContentStatus;
  link?: string;
}

export interface Idea {
  id: string;
  title: string;
  category: string;
  description?: string;
  creatorName: string;
  votes: number;
}

export interface Activity {
  id: string;
  text: string;
  timestamp: string; // ISO string
  type: 'task' | 'content' | 'idea' | 'member';
}

export interface SyncConfig {
  scriptUrl: string;
  isEnabled: boolean;
  lastSyncedAt?: string;
}

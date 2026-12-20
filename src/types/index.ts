export type Task = {
  id: string;
  title: string;
  done: boolean;
  createdAt: string;
};

export type Goal = {
  id: string;
  title: string;
  progress: number;
};

export type Memory = {
  id: string;
  text: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
};

export type TabName = 'Home' | 'Chat' | 'Tasks' | 'Goals' | 'Memory' | 'Settings';

export type StorageData = {
  tasks: Task[];
  goals: Goal[];
  memories: Memory[];
  messages: ChatMessage[];
};

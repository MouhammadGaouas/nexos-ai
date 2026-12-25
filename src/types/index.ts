export type AiProvider = 'openrouter' | 'gemini';

export type Memory = {
  id: string;
  text: string;
};

export type ChatMessage = {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  createdAt: string;
};

export type Conversation = {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
};

export type ConversationSummary = Conversation & {
  preview: string;
};

export type TabName = 'Home' | 'Chat' | 'Memory' | 'Settings';

export type StorageData = {
  memories: Memory[];
};

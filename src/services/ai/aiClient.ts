import { type ChatMessage, type Goal, type Memory, type Task } from '@/types';

export const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const OPENROUTER_KEYS_URL = 'https://openrouter.ai/keys';
export const DEFAULT_OPENROUTER_MODEL = 'openrouter/free';

const API_KEY_PREFIX = 'sk-or-v1-';
const REQUEST_TIMEOUT_MS = 50_000;
const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;
const MAX_CONTEXT_ITEMS = 50;
const MAX_MEMORIES = 100;
const MAX_TITLE_CHARS = 160;
const MAX_MEMORY_CHARS = 500;

export type AiContext = {
  tasks: Task[];
  goals: Goal[];
  memories: Memory[];
};

type SendChatOptions = {
  apiKey: string;
  messages: ChatMessage[];
  context: AiContext;
  model?: string;
};

const MODEL_ID_PATTERN = /^[A-Za-z0-9._:/@+-]{1,200}$/;

export function normalizeModelId(raw?: string | null): string {
  const trimmed = raw?.trim() ?? '';
  return trimmed && MODEL_ID_PATTERN.test(trimmed) ? trimmed : DEFAULT_OPENROUTER_MODEL;
}

export function normalizeApiKey(raw: string): string {
  return raw.trim();
}

export function isValidOpenRouterKey(raw: string): boolean {
  const key = normalizeApiKey(raw);
  return key.startsWith(API_KEY_PREFIX) && key.length > API_KEY_PREFIX.length;
}

export function maskApiKey(raw: string): string {
  const key = normalizeApiKey(raw);
  if (key.length <= 12) return '••••••••';
  return `${key.slice(0, 10)}…${key.slice(-4)}`;
}

function normalizeMessages(messages: ChatMessage[]) {
  return messages
    .map(message => ({
      role: message.role === 'user' ? ('user' as const) : ('assistant' as const),
      content: message.text.trim().slice(0, MAX_MESSAGE_CHARS),
    }))
    .filter(message => message.content.length > 0)
    .slice(-MAX_HISTORY_MESSAGES);
}

function normalizeContext(context: AiContext) {
  const tasks = context.tasks
    .slice(0, MAX_CONTEXT_ITEMS)
    .map(task => {
      const title = task.title.trim().slice(0, MAX_TITLE_CHARS);
      return title ? { title, done: Boolean(task.done) } : null;
    })
    .filter((task): task is { title: string; done: boolean } => task !== null);

  const goals = context.goals
    .slice(0, MAX_CONTEXT_ITEMS)
    .map(goal => {
      const title = goal.title.trim().slice(0, MAX_TITLE_CHARS);
      if (!title) return null;
      const progress = Number.isFinite(goal.progress)
        ? Math.max(0, Math.min(100, Math.round(goal.progress)))
        : 0;
      return { title, progress };
    })
    .filter((goal): goal is { title: string; progress: number } => goal !== null);

  const memories = context.memories
    .slice(0, MAX_MEMORIES)
    .map(memory => memory.text.trim().slice(0, MAX_MEMORY_CHARS))
    .filter(text => text.length > 0);

  return { tasks, goals, memories };
}

function formatBulletList(items: string[]) {
  return items.length ? items.map(item => `- ${item}`).join('\n') : '- None saved.';
}

export function buildSystemPrompt(context: AiContext): string {
  const normalized = normalizeContext(context);
  const tasks = normalized.tasks.map(task => `- [${task.done ? 'done' : 'open'}] ${task.title}`);
  const goals = normalized.goals.map(goal => `- ${goal.title} (${goal.progress}% complete)`);

  return [
    'You are Mouh AI, a warm, practical personal assistant inside the Mouh AI mobile app.',
    'Help the user plan, reflect, learn, and practice scenarios. Be concise, encouraging, and specific.',
    'Use clean Markdown when helpful: headings, lists, tables, and fenced code blocks with a language tag for any code or commands.',
    'Use the saved context below when it is relevant. Never invent tasks, goals, or memories that are not listed.',
    '',
    'Saved memories:',
    formatBulletList(normalized.memories),
    '',
    'Tasks:',
    formatBulletList(tasks),
    '',
    'Goals:',
    formatBulletList(goals),
  ].join('\n');
}

function parseJson(raw: string): Record<string, unknown> | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === 'object' ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'AbortError'
  );
}

function extractContent(data: Record<string, unknown> | null): string {
  const choices = data?.choices;
  if (!Array.isArray(choices) || !choices.length) return '';
  const first = choices[0] as { message?: { content?: unknown } } | undefined;
  const content = first?.message?.content;
  if (typeof content === 'string') return content.trim();
  if (Array.isArray(content)) {
    return content
      .map(part =>
        typeof part === 'string' ? part : part && typeof part.text === 'string' ? part.text : ''
      )
      .join('')
      .trim();
  }
  return '';
}

function extractUpstreamError(data: Record<string, unknown> | null): string {
  const error = data?.error;
  if (typeof error === 'string') return error;
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message;
    if (typeof message === 'string') return message;
  }
  return '';
}

function redactKey(text: string, apiKey: string): string {
  return text.split(apiKey).join('[redacted]');
}

export async function sendChat({
  apiKey,
  messages,
  context,
  model,
}: SendChatOptions): Promise<string> {
  const key = normalizeApiKey(apiKey);
  if (!key) {
    throw new Error('Add your OpenRouter API key in Settings to start chatting.');
  }
  if (!isValidOpenRouterKey(key)) {
    throw new Error('Your OpenRouter API key looks invalid. It should start with "sk-or-v1-".');
  }

  const history = normalizeMessages(messages);
  if (!history.some(message => message.role === 'user')) {
    throw new Error('Type a message to start chatting.');
  }

  const payload = {
    model: normalizeModelId(model),
    messages: [{ role: 'system' as const, content: buildSystemPrompt(context) }, ...history],
    temperature: 0.7,
    max_tokens: 700,
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(OPENROUTER_CHAT_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': 'https://nexos-ai.local',
        'X-Title': 'Mouh AI',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const raw = await response.text();
    const data = parseJson(raw);

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error('Your OpenRouter API key is invalid or revoked. Update it in Settings.');
      }
      if (response.status === 402) {
        throw new Error(
          'Your OpenRouter account is out of credits. Add credits at openrouter.ai or use another API key.'
        );
      }
      if (response.status === 429) {
        throw new Error('OpenRouter rate-limited the request. Wait a moment and try again.');
      }
      const upstream = extractUpstreamError(data);
      if (upstream) {
        const safe = redactKey(upstream, key).slice(0, 300);
        throw new Error(`OpenRouter error (${response.status}): ${safe}`);
      }
      throw new Error(`OpenRouter returned ${response.status}. Please try again.`);
    }

    const reply = extractContent(data);
    if (!reply) {
      throw new Error('The AI returned an empty reply. Please try again.');
    }
    return reply;
  } catch (error) {
    if (isAbortError(error)) {
      throw new Error('Mouh AI took too long to respond. Please try again.');
    }
    if (error instanceof TypeError) {
      throw new Error('Can\u2019t reach OpenRouter. Check your internet connection and try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

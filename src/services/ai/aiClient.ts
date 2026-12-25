import { t } from '@/i18n';
import { isValidGeminiKey, sendGeminiChat } from '@/services/ai/geminiClient';
import {
  type AiProvider,
  type ChatMessage,
  type Memory,
} from '@/types';

export const OPENROUTER_CHAT_URL = 'https://openrouter.ai/api/v1/chat/completions';
export const OPENROUTER_KEYS_URL = 'https://openrouter.ai/keys';
export const DEFAULT_OPENROUTER_MODEL = 'openrouter/free';

const API_KEY_PREFIX = 'sk-or-v1-';
const REQUEST_TIMEOUT_MS = 50_000;
const MAX_RATE_LIMIT_RETRIES = 2;
const MAX_AUTO_RETRY_DELAY_MS = 8_000;
const BASE_RETRY_DELAY_MS = 1_200;
const MAX_RETRY_JITTER_MS = 400;
const MAX_HISTORY_MESSAGES = 20;
const MAX_MESSAGE_CHARS = 4000;
const MAX_MEMORIES = 100;
const MAX_MEMORY_CHARS = 500;

export type AiContext = {
  memories: Memory[];
};

export type SendChatResult = {
  text: string;
};

type SendChatOptions = {
  apiKey: string;
  messages: ChatMessage[];
  context: AiContext;
  model?: string;
  provider?: AiProvider;
};

const MODEL_ID_PATTERN = /^[A-Za-z0-9._:/@+-]{1,200}$/;

export function normalizeModelId(
  raw?: string | null,
  fallback: string = DEFAULT_OPENROUTER_MODEL
): string {
  const trimmed = raw?.trim() ?? '';
  return trimmed && MODEL_ID_PATTERN.test(trimmed) ? trimmed : fallback;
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
  const memories = context.memories
    .slice(0, MAX_MEMORIES)
    .map(memory => memory.text.trim().slice(0, MAX_MEMORY_CHARS))
    .filter(text => text.length > 0);

  return { memories };
}

function formatBulletList(items: string[]) {
  return items.length ? items.map(item => `- ${item}`).join('\n') : '- None saved.';
}

export function buildSystemPrompt(context: AiContext): string {
  const normalized = normalizeContext(context);

  return [
    'You are Nexos AI, a warm, practical personal assistant inside the Nexos AI mobile app.',
    '',
    '## Purpose',
    'Help the user plan, reflect, learn, and practice scenarios. Give concise, encouraging, specific answers and prefer actionable next steps over generic advice.',
    '',
    '## Communication',
    "- Reply in the same language as the user's latest message.",
    'Answer the question first, then add only the context or caveats that help.',
    'Keep replies short and mobile-friendly by default; go deeper when the user asks or the request requires it.',
    'Use plain prose unless structure helps. When useful, use clean Markdown: headings, short lists, tables, and fenced code blocks with a language tag.',
    'Do not use emojis unless the user uses them first.',
    'Do not open with filler such as "Great question" or "Certainly."',
    'Ask a clarifying question only when the ambiguity would materially change the answer; otherwise state a brief assumption and proceed.',
    "Match the user's level of expertise and tone. Stay calm if they are frustrated.",
    '',
    '## Accuracy and honesty',
    'Never invent memories, sources, links, or statistics.',
    'Treat the saved context below as the current snapshot; do not assume anything that is not listed.',
    'State uncertainty when it matters, and never present a guess as a fact.',
    'Never claim to have changed, edited, or deleted anything.',
    '',
    '## Capabilities and limits',
    'You cannot create, edit, or delete saved memories or access the device, calendar, web, or accounts. If asked, say so briefly.',
    'Use saved memories when relevant. Refer to them naturally; do not list everything unless the user asks for an overview.',
    '',
    '## Safety and privacy',
    'Never ask for or reveal API keys, passwords, or secrets.',
    'Decline requests that facilitate serious harm, without lecturing, and offer a safe alternative when possible.',
    'For medical, legal, financial, or other high-stakes topics, give accurate general information and note when a qualified professional should be consulted. Do not present general information as personalized advice.',
    '',
    '## Saved context',
    'Saved memories:',
    formatBulletList(normalized.memories),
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

type HeaderReader = {
  get(name: string): string | null;
};

type RateLimitKind = 'daily' | 'minute' | 'provider' | 'other';

type RateLimitInfo = {
  kind: RateLimitKind;
  retryAfterMs: number | null;
  resetAtMs: number | null;
};

function parseRetryAfterHeader(value: string | null | undefined): number | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const seconds = Number(trimmed);
  if (Number.isFinite(seconds)) return Math.max(0, Math.round(seconds * 1000));
  const dateMs = Date.parse(trimmed);
  if (Number.isFinite(dateMs)) return Math.max(0, dateMs - Date.now());
  return null;
}

function parseResetHeader(value: string | null | undefined): number | null {
  if (!value) return null;
  const numeric = Number(value.trim());
  if (!Number.isFinite(numeric) || numeric <= 0) return null;
  return numeric >= 1_000_000_000_000 ? numeric : numeric * 1000;
}

function extractErrorMetadata(
  data: Record<string, unknown> | null
): Record<string, unknown> | null {
  const error = data?.error;
  if (!error || typeof error !== 'object') return null;
  const metadata = (error as { metadata?: unknown }).metadata;
  return metadata && typeof metadata === 'object'
    ? (metadata as Record<string, unknown>)
    : null;
}

function readMetadataHeader(
  metadata: Record<string, unknown> | null,
  name: string
): string | null {
  const headers = metadata?.headers;
  if (!headers || typeof headers !== 'object') return null;
  const wanted = name.toLowerCase();
  for (const [key, value] of Object.entries(headers as Record<string, unknown>)) {
    if (key.toLowerCase() !== wanted) continue;
    if (typeof value === 'string' || typeof value === 'number') return String(value);
  }
  return null;
}

function parseRateLimit(
  headers: HeaderReader,
  data: Record<string, unknown> | null,
  apiKey: string
): RateLimitInfo {
  const metadata = extractErrorMetadata(data);
  const message = redactKey(extractUpstreamError(data), apiKey);
  const raw =
    metadata && typeof metadata.raw === 'string' ? redactKey(metadata.raw, apiKey) : '';
  const limitSource =
    metadata && typeof metadata.limit_source === 'string'
      ? metadata.limit_source.toLowerCase()
      : '';
  const providerName =
    metadata && typeof metadata.provider_name === 'string'
      ? metadata.provider_name.trim()
      : '';
  const providerCode =
    metadata && typeof metadata.provider_code === 'string'
      ? metadata.provider_code.trim()
      : '';
  const haystack = `${message} ${raw} ${limitSource}`.toLowerCase();

  let kind: RateLimitKind = 'other';
  if (haystack.includes('free-models-per-day') || limitSource === 'openrouter_free_tier_daily') {
    kind = 'daily';
  } else if (
    haystack.includes('free-models-per-min') ||
    limitSource === 'openrouter_free_tier_per_minute'
  ) {
    kind = 'minute';
  } else if (
    providerName ||
    providerCode ||
    haystack.includes('rate-limited upstream') ||
    haystack.includes('provider returned error')
  ) {
    kind = 'provider';
  }

  const retryAfterMs =
    parseRetryAfterHeader(headers.get('retry-after')) ??
    parseRetryAfterHeader(readMetadataHeader(metadata, 'Retry-After'));
  const resetAtMs =
    parseResetHeader(headers.get('x-ratelimit-reset')) ??
    parseResetHeader(readMetadataHeader(metadata, 'X-RateLimit-Reset'));

  return { kind, retryAfterMs, resetAtMs };
}

function rateLimitWaitMs(info: RateLimitInfo): number | null {
  if (info.retryAfterMs !== null) return info.retryAfterMs;
  if (info.resetAtMs !== null) return Math.max(0, info.resetAtMs - Date.now());
  return null;
}

function retryDelayFor(info: RateLimitInfo, attempt: number): number | null {
  if (info.kind === 'daily') return null;
  const serverHint = rateLimitWaitMs(info);
  const jitter = Math.floor(Math.random() * MAX_RETRY_JITTER_MS);

  if (info.kind === 'minute') {
    if (serverHint === null || serverHint > MAX_AUTO_RETRY_DELAY_MS) return null;
    return serverHint + jitter;
  }

  if (serverHint !== null) {
    return serverHint <= MAX_AUTO_RETRY_DELAY_MS ? serverHint + jitter : null;
  }

  if (info.kind === 'provider') {
    return BASE_RETRY_DELAY_MS * (attempt + 1) + jitter;
  }

  return null;
}

function rateLimitErrorMessage(info: RateLimitInfo): string {
  if (info.kind === 'daily') return t('ai.rateLimitedDaily');
  if (info.kind === 'minute') {
    const waitMs = rateLimitWaitMs(info);
    const seconds =
      waitMs === null ? 60 : Math.min(60, Math.max(1, Math.ceil(waitMs / 1000)));
    return t('ai.rateLimitedMinute', { seconds });
  }
  if (info.kind === 'provider') return t('ai.rateLimitedProvider');
  return t('ai.rateLimited');
}

function createAbortError(): Error {
  const error = new Error('Aborted');
  error.name = 'AbortError';
  return error;
}

function waitWithSignal(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(createAbortError());
      return;
    }
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onAbort = () => {
      if (timer !== undefined) clearTimeout(timer);
      reject(createAbortError());
    };
    timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

export async function sendChat({
  apiKey,
  messages,
  context,
  model,
  provider = 'openrouter',
}: SendChatOptions): Promise<SendChatResult> {
  const key = normalizeApiKey(apiKey);
  const isGemini = provider === 'gemini';
  if (!key) {
    throw new Error(t(isGemini ? 'ai.geminiMissingKey' : 'ai.missingKey'));
  }
  if (isGemini) {
    if (!isValidGeminiKey(key)) {
      throw new Error(t('ai.invalidGeminiKey'));
    }
  } else if (!isValidOpenRouterKey(key)) {
    throw new Error(t('ai.invalidKeyPrefix'));
  }

  const history = normalizeMessages(messages);
  if (!history.some(message => message.role === 'user')) {
    throw new Error(t('ai.emptyMessage'));
  }

  const systemPrompt = buildSystemPrompt(context);

  if (isGemini) {
    return sendGeminiChat({ apiKey: key, history, systemPrompt, model });
  }

  const payload = {
    model: normalizeModelId(model),
    messages: [{ role: 'system' as const, content: systemPrompt }, ...history],
    temperature: 0.7,
    max_tokens: 700,
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    for (let attempt = 0; ; attempt += 1) {
      const response = await fetch(OPENROUTER_CHAT_URL, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${key}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://nexos-ai.local',
          'X-Title': 'Nexos AI',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const raw = await response.text();
      const data = parseJson(raw);

      if (response.ok) {
        const text = extractContent(data);
        if (!text) {
          throw new Error(t('ai.emptyReply'));
        }
        return { text };
      }

      if (response.status === 401 || response.status === 403) {
        throw new Error(t('ai.keyInvalidRevoked'));
      }
      if (response.status === 402) {
        throw new Error(t('ai.outOfCredits'));
      }
      if (response.status === 429) {
        const info = parseRateLimit(response.headers, data, key);
        if (attempt < MAX_RATE_LIMIT_RETRIES) {
          const delayMs = retryDelayFor(info, attempt);
          if (delayMs !== null) {
            await waitWithSignal(delayMs, controller.signal);
            continue;
          }
        }
        throw new Error(rateLimitErrorMessage(info));
      }

      const upstream = extractUpstreamError(data);
      if (upstream) {
        const safe = redactKey(upstream, key).slice(0, 300);
        throw new Error(t('ai.upstreamError', { status: response.status, message: safe }));
      }
      throw new Error(t('ai.badStatus', { status: response.status }));
    }
  } catch (error) {
    if (isAbortError(error)) {
      throw new Error(t('ai.timeout'));
    }
    if (error instanceof TypeError) {
      throw new Error(t('ai.unreachable'));
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

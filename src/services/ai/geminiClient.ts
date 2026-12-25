import { t } from '@/i18n';

export const DEFAULT_GEMINI_MODEL = 'gemini-flash-latest';
export const GEMINI_KEYS_URL = 'https://aistudio.google.com/apikey';
export const GEMINI_API_BASE = 'https://generativelanguage.googleapis.com/v1beta';
export const GEMINI_MODELS_URL = `${GEMINI_API_BASE}/models?pageSize=1000`;

const REQUEST_TIMEOUT_MS = 50_000;
const MAX_RATE_LIMIT_RETRIES = 2;
const MAX_AUTO_RETRY_DELAY_MS = 8_000;
const MAX_RETRY_JITTER_MS = 400;
const MAX_OUTPUT_TOKENS = 4096;
const MAX_ERROR_MESSAGE_CHARS = 300;
const GEMINI_MODEL_ID_PATTERN = /^[A-Za-z0-9._-]{1,200}$/;
const BLOCKED_FINISH_REASONS = new Set([
  'SAFETY',
  'RECITATION',
  'BLOCKLIST',
  'PROHIBITED_CONTENT',
  'SPII',
  'IMAGE_SAFETY',
]);

export type GeminiChatHistoryMessage = {
  role: 'user' | 'assistant';
  content: string;
};

export type SendGeminiChatOptions = {
  apiKey: string;
  history: GeminiChatHistoryMessage[];
  systemPrompt: string;
  model?: string | null;
};

export type GeminiPayloadInput = {
  systemPrompt: string;
  history: GeminiChatHistoryMessage[];
  model?: string | null;
};

export type GeminiParsedReply = {
  text: string;
  blocked: boolean;
};

export type GeminiChatResult = {
  text: string;
};

type GeminiErrorDetails = {
  message: string;
  status: string;
  reasons: string[];
  retryAfterMs: number | null;
  retryDelayMs: number | null;
};

type HeaderReader = {
  get(name: string): string | null;
};

type GeminiContent = {
  role: 'user' | 'model';
  parts: { text: string }[];
};

export function geminiChatUrl(modelId: string): string {
  return `${GEMINI_API_BASE}/models/${encodeURIComponent(modelId)}:generateContent`;
}

export function normalizeGeminiKey(raw: string): string {
  return raw.trim();
}

export function isValidGeminiKey(raw: string): boolean {
  const key = normalizeGeminiKey(raw);
  return key.length >= 10 && !/\s/.test(key);
}

export function normalizeGeminiModelId(raw?: string | null): string {
  const trimmed = raw?.trim().replace(/^models\//, '') ?? '';
  return trimmed && GEMINI_MODEL_ID_PATTERN.test(trimmed) ? trimmed : DEFAULT_GEMINI_MODEL;
}

export function usesThinkingLevel(modelId: string): boolean {
  if (/-latest$/i.test(modelId)) return true;
  const match = /^gemini-(\d+)/i.exec(modelId);
  return Boolean(match && Number(match[1]) >= 3);
}

function toGeminiContents(history: GeminiChatHistoryMessage[]) {
  const contents: GeminiContent[] = [];
  for (const message of history) {
    const text = message.content.trim();
    if (!text) continue;
    const role = message.role === 'assistant' ? 'model' : 'user';
    const previous = contents[contents.length - 1];
    if (previous && previous.role === role) {
      previous.parts.push({ text });
    } else {
      contents.push({ role, parts: [{ text }] });
    }
  }
  while (contents.length && contents[0].role !== 'user') {
    contents.shift();
  }
  return contents;
}

export function buildGeminiPayload({ systemPrompt, history, model }: GeminiPayloadInput) {
  const modelId = normalizeGeminiModelId(model);
  const generationConfig: Record<string, unknown> = {
    maxOutputTokens: MAX_OUTPUT_TOKENS,
  };
  if (usesThinkingLevel(modelId)) {
    generationConfig.thinkingConfig = { thinkingLevel: 'low' };
  }
  return {
    systemInstruction: { parts: [{ text: systemPrompt }] },
    contents: toGeminiContents(history),
    generationConfig,
  };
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

export function parseGeminiResponse(data: Record<string, unknown> | null): GeminiParsedReply {
  const result: GeminiParsedReply = { text: '', blocked: false };
  if (!data) return result;

  const feedback = data.promptFeedback;
  if (feedback && typeof feedback === 'object') {
    const blockReason = (feedback as { blockReason?: unknown }).blockReason;
    if (typeof blockReason === 'string' && blockReason.trim()) {
      result.blocked = true;
      return result;
    }
  }

  const candidates = data.candidates;
  if (!Array.isArray(candidates) || !candidates.length) return result;
  const first = candidates[0];
  if (!first || typeof first !== 'object') return result;
  const { content, finishReason } = first as { content?: unknown; finishReason?: unknown };

  const textParts: string[] = [];
  if (content && typeof content === 'object') {
    const parts = (content as { parts?: unknown }).parts;
    if (Array.isArray(parts)) {
      for (const rawPart of parts) {
        if (!rawPart || typeof rawPart !== 'object') continue;
        const part = rawPart as { text?: unknown; thought?: unknown };
        if (part.thought === true) continue;
        if (typeof part.text === 'string' && part.text.length) {
          textParts.push(part.text);
        }
      }
    }
  }

  result.text = textParts.join('').trim();
  if (
    typeof finishReason === 'string' &&
    BLOCKED_FINISH_REASONS.has(finishReason) &&
    !result.text
  ) {
    result.blocked = true;
  }
  return result;
}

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

function parseRetryDelay(value: unknown): number | null {
  if (typeof value !== 'string') return null;
  const match = /^(\d+(?:\.\d+)?)(ms|s)$/i.exec(value.trim());
  if (!match) return null;
  const amount = Number(match[1]);
  if (!Number.isFinite(amount)) return null;
  return Math.max(0, Math.round(match[2].toLowerCase() === 's' ? amount * 1000 : amount));
}

function extractGeminiError(data: Record<string, unknown> | null): GeminiErrorDetails {
  const result: GeminiErrorDetails = {
    message: '',
    status: '',
    reasons: [],
    retryAfterMs: null,
    retryDelayMs: null,
  };
  const error = data?.error;
  if (!error || typeof error !== 'object') return result;

  const parsed = error as { message?: unknown; status?: unknown; details?: unknown };
  if (typeof parsed.message === 'string') result.message = parsed.message;
  if (typeof parsed.status === 'string') result.status = parsed.status;
  if (Array.isArray(parsed.details)) {
    for (const raw of parsed.details) {
      if (!raw || typeof raw !== 'object') continue;
      const detail = raw as { reason?: unknown; retryDelay?: unknown };
      if (typeof detail.reason === 'string' && detail.reason.trim()) {
        result.reasons.push(detail.reason.trim());
      }
      if (detail.retryDelay != null && result.retryDelayMs === null) {
        result.retryDelayMs = parseRetryDelay(detail.retryDelay);
      }
    }
  }
  return result;
}

function redactKey(text: string, apiKey: string): string {
  if (!apiKey) return text;
  return text.split(apiKey).join('[redacted]');
}

function isGeminiKeyError(
  status: number,
  error: GeminiErrorDetails,
  safeMessage: string
): boolean {
  if (status === 401 || status === 403) return true;
  if (error.status === 'UNAUTHENTICATED' || error.status === 'PERMISSION_DENIED') return true;
  if (
    error.reasons.some(reason =>
      reason === 'API_KEY_INVALID' ||
      reason === 'API_KEY_EXPIRED' ||
      reason === 'API_KEY_SERVICE_BLOCKED'
    )
  ) {
    return true;
  }
  return /api key not valid|api_key_invalid|api key expired/i.test(safeMessage);
}

function isModelUnavailable(status: number, error: GeminiErrorDetails, safeMessage: string): boolean {
  if (status === 404 || error.status === 'NOT_FOUND') return true;
  return /model[^.]*not found|not found[^.]*model|is not supported for generatecontent/i.test(
    safeMessage
  );
}

function isDailyQuotaExceeded(safeMessage: string): boolean {
  return /per day|perday|daily/i.test(safeMessage);
}

function retryDelayFor(headers: HeaderReader, error: GeminiErrorDetails): number | null {
  const hint = parseRetryAfterHeader(headers.get('retry-after')) ?? error.retryDelayMs;
  if (hint === null || hint > MAX_AUTO_RETRY_DELAY_MS) return null;
  return hint + Math.floor(Math.random() * MAX_RETRY_JITTER_MS);
}

function createAbortError(): Error {
  const error = new Error('Aborted');
  error.name = 'AbortError';
  return error;
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'AbortError'
  );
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

export async function sendGeminiChat({
  apiKey,
  history,
  systemPrompt,
  model,
}: SendGeminiChatOptions): Promise<GeminiChatResult> {
  const key = normalizeGeminiKey(apiKey);
  if (!key) {
    throw new Error(t('ai.geminiMissingKey'));
  }
  if (!isValidGeminiKey(key)) {
    throw new Error(t('ai.invalidGeminiKey'));
  }

  const cleanHistory = history.filter(message => message.content.trim().length > 0);
  if (!cleanHistory.some(message => message.role === 'user')) {
    throw new Error(t('ai.emptyMessage'));
  }

  const modelId = normalizeGeminiModelId(model);
  const payload = buildGeminiPayload({ systemPrompt, history: cleanHistory, model: modelId });

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    for (let attempt = 0; ; attempt += 1) {
      const response = await fetch(geminiChatUrl(modelId), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const raw = await response.text();
      const data = parseJson(raw);

      if (response.ok) {
        const reply = parseGeminiResponse(data);
        if (reply.blocked) {
          throw new Error(t('ai.geminiBlocked'));
        }
        if (!reply.text) {
          throw new Error(t('ai.emptyReply'));
        }
        return { text: reply.text };
      }

      const error = extractGeminiError(data);
      const safeMessage = redactKey(error.message, key).trim().slice(0, MAX_ERROR_MESSAGE_CHARS);

      if (isGeminiKeyError(response.status, error, safeMessage)) {
        throw new Error(t('ai.geminiKeyInvalid'));
      }
      if (isModelUnavailable(response.status, error, safeMessage)) {
        throw new Error(t('ai.geminiModelUnavailable'));
      }
      if (response.status === 429 || error.status === 'RESOURCE_EXHAUSTED') {
        if (isDailyQuotaExceeded(safeMessage)) {
          throw new Error(t('ai.geminiDailyLimit'));
        }
        if (attempt < MAX_RATE_LIMIT_RETRIES) {
          const delayMs = retryDelayFor(response.headers, error);
          if (delayMs !== null) {
            await waitWithSignal(delayMs, controller.signal);
            continue;
          }
        }
        throw new Error(t('ai.geminiRateLimited'));
      }

      if (safeMessage) {
        throw new Error(t('ai.geminiError', { status: response.status, message: safeMessage }));
      }
      throw new Error(t('ai.geminiBadStatus', { status: response.status }));
    }
  } catch (error) {
    if (isAbortError(error)) {
      throw new Error(t('ai.timeout'));
    }
    if (error instanceof TypeError) {
      throw new Error(t('ai.geminiUnreachable'));
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

import { t } from '@/i18n';
import { DEFAULT_OPENROUTER_MODEL } from '@/services/ai/aiClient';
import { DEFAULT_GEMINI_MODEL, GEMINI_MODELS_URL } from '@/services/ai/geminiClient';

export const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';

const MODELS_TIMEOUT_MS = 15_000;
const GEMINI_EXCLUDED_MODEL_TOKENS = [
  'tts',
  'image',
  'audio',
  'live',
  'embedding',
  'embed',
  'aqa',
  'veo',
  'lyria',
  'imagen',
  'robotics',
  'computer-use',
  'computer_use',
  'deep-research',
  'deep_research',
  'native-audio',
  'dialog',
  'nano-banana',
  'thinking',
];

export type ModelOption = {
  id: string;
  name: string;
  contextLength?: number;
};

export type OpenRouterModelOption = ModelOption;
export type GeminiModelOption = ModelOption;

type RawModel = {
  id?: unknown;
  name?: unknown;
  pricing?: unknown;
  context_length?: unknown;
};

type RawGeminiModel = {
  name?: unknown;
  displayName?: unknown;
  supportedGenerationMethods?: unknown;
  inputTokenLimit?: unknown;
};

function isZeroPrice(value: unknown): boolean {
  if (typeof value === 'number') return value === 0;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (!trimmed) return false;
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) && parsed === 0;
  }
  return false;
}

export function filterFreeModels(payload: unknown): OpenRouterModelOption[] {
  const rawList = (payload as { data?: unknown } | null)?.data;
  if (!Array.isArray(rawList)) return [];

  const seen = new Set<string>();
  const freeModels: OpenRouterModelOption[] = [];

  for (const raw of rawList) {
    if (!raw || typeof raw !== 'object') continue;
    const model = raw as RawModel;
    if (typeof model.id !== 'string' || !model.id.trim()) continue;

    const id = model.id.trim();
    if (id === DEFAULT_OPENROUTER_MODEL || seen.has(id)) continue;

    const pricing = model.pricing;
    if (!pricing || typeof pricing !== 'object') continue;
    const price = pricing as Record<string, unknown>;
    if (!isZeroPrice(price.prompt) || !isZeroPrice(price.completion)) continue;
    if (
      ['request', 'image', 'web_search', 'internal_reasoning'].some(
        key => price[key] != null && !isZeroPrice(price[key])
      )
    ) {
      continue;
    }

    seen.add(id);
    const name =
      typeof model.name === 'string' && model.name.trim() ? model.name.trim() : id;
    const contextLength =
      typeof model.context_length === 'number' && model.context_length > 0
        ? model.context_length
        : undefined;

    freeModels.push({ id, name, contextLength });
  }

  return freeModels.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

export function filterGeminiModels(payload: unknown): GeminiModelOption[] {
  const rawList = (payload as { models?: unknown } | null)?.models;
  if (!Array.isArray(rawList)) return [];

  const seen = new Set<string>();
  const models: GeminiModelOption[] = [];

  for (const raw of rawList) {
    if (!raw || typeof raw !== 'object') continue;
    const model = raw as RawGeminiModel;
    if (typeof model.name !== 'string') continue;

    const id = model.name.trim().replace(/^models\//, '');
    if (!id.startsWith('gemini-') || id === DEFAULT_GEMINI_MODEL || seen.has(id)) continue;

    const methods = model.supportedGenerationMethods;
    if (!Array.isArray(methods) || !methods.includes('generateContent')) continue;

    const lower = id.toLowerCase();
    if (GEMINI_EXCLUDED_MODEL_TOKENS.some(token => lower.includes(token))) continue;

    seen.add(id);
    const name =
      typeof model.displayName === 'string' && model.displayName.trim()
        ? model.displayName.trim()
        : id;
    const contextLength =
      typeof model.inputTokenLimit === 'number' && model.inputTokenLimit > 0
        ? model.inputTokenLimit
        : undefined;

    models.push({ id, name, contextLength });
  }

  return models.sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
}

function isAbortError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'name' in error &&
    (error as { name?: string }).name === 'AbortError'
  );
}

export async function fetchFreeModels(apiKey?: string | null): Promise<OpenRouterModelOption[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), MODELS_TIMEOUT_MS);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    'HTTP-Referer': 'https://nexos-ai.local',
    'X-Title': 'Nexos AI',
  };
  if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

  try {
    const response = await fetch(OPENROUTER_MODELS_URL, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 401 || response.status === 403) {
        throw new Error(t('models.keyRejected'));
      }
      throw new Error(t('models.loadError', { status: response.status }));
    }

    const data: unknown = await response.json();
    return filterFreeModels(data);
  } catch (error) {
    if (isAbortError(error)) {
      throw new Error(t('models.timeout'));
    }
    if (error instanceof TypeError) {
      throw new Error(t('models.unreachable'));
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export async function fetchGeminiModels(apiKey?: string | null): Promise<GeminiModelOption[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), MODELS_TIMEOUT_MS);
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
  };
  if (apiKey) headers['x-goog-api-key'] = apiKey;

  try {
    const response = await fetch(GEMINI_MODELS_URL, {
      method: 'GET',
      headers,
      signal: controller.signal,
    });

    if (!response.ok) {
      if (response.status === 400 || response.status === 401 || response.status === 403) {
        throw new Error(t('models.geminiKeyRejected'));
      }
      throw new Error(t('models.geminiLoadError', { status: response.status }));
    }

    const data: unknown = await response.json();
    return filterGeminiModels(data);
  } catch (error) {
    if (isAbortError(error)) {
      throw new Error(t('models.geminiTimeout'));
    }
    if (error instanceof TypeError) {
      throw new Error(t('models.geminiUnreachable'));
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

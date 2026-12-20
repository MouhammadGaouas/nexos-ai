import { DEFAULT_OPENROUTER_MODEL } from '@/services/ai/aiClient';

export const OPENROUTER_MODELS_URL = 'https://openrouter.ai/api/v1/models';

const MODELS_TIMEOUT_MS = 15_000;

export type OpenRouterModelOption = {
  id: string;
  name: string;
  contextLength?: number;
};

type RawModel = {
  id?: unknown;
  name?: unknown;
  pricing?: unknown;
  context_length?: unknown;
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
    'X-Title': 'Mouh AI',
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
        throw new Error('OpenRouter rejected the API key while loading models.');
      }
      throw new Error(`Couldn\u2019t load free models (${response.status}). Please try again.`);
    }

    const data: unknown = await response.json();
    return filterFreeModels(data);
  } catch (error) {
    if (isAbortError(error)) {
      throw new Error('Loading free models timed out. Please try again.');
    }
    if (error instanceof TypeError) {
      throw new Error('Can\u2019t reach OpenRouter to load models. Check your connection.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

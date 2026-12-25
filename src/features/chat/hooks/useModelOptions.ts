import { useCallback, useEffect, useRef, useState } from 'react';

import { t as runtimeT } from '@/i18n';
import { fetchFreeModels, fetchGeminiModels, type ModelOption } from '@/services/ai/models';
import { type AiProvider } from '@/types';

type UseModelOptionsParams = {
  apiKey: string | null;
  provider: AiProvider;
  autoLoad?: boolean;
};

export function useModelOptions({
  apiKey,
  provider,
  autoLoad = true,
}: UseModelOptionsParams) {
  const requestIdRef = useRef(0);
  const [models, setModels] = useState<ModelOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadModels = useCallback(async () => {
    const requestId = ++requestIdRef.current;
    if (!apiKey) {
      setModels([]);
      setError(null);
      setLoading(false);
      return;
    }
    setModels([]);
    setLoading(true);
    setError(null);
    try {
      const list =
        provider === 'gemini' ? await fetchGeminiModels(apiKey) : await fetchFreeModels(apiKey);
      if (requestIdRef.current === requestId) setModels(list);
    } catch (loadError) {
      if (requestIdRef.current === requestId) {
        setError(
          loadError instanceof Error
            ? loadError.message
            : runtimeT(
                provider === 'gemini'
                  ? 'settings.geminiModelsErrorGeneric'
                  : 'settings.modelsErrorGeneric'
              )
        );
      }
    } finally {
      if (requestIdRef.current === requestId) setLoading(false);
    }
  }, [apiKey, provider]);

  useEffect(() => {
    if (!autoLoad) return;
    const timer = setTimeout(() => {
      loadModels().catch(() => {});
    }, 0);
    return () => {
      clearTimeout(timer);
      requestIdRef.current += 1;
    };
  }, [autoLoad, loadModels]);

  return { models, loading, error, reload: loadModels };
}

import { useCallback, useEffect, useState } from 'react';
import { type Memory } from '@/types';
import { memoryStorage } from '@/services/storage/repositories';
import { uid } from '@/utils/uid';
import { useLanguage } from '@/i18n/LanguageProvider';
import { confirmDestructive } from '@/utils/confirm';

type UseMemoryProps = {
  initialMemories: Memory[];
};

export function useMemory({ initialMemories }: UseMemoryProps) {
  const { t } = useLanguage();
  const [memories, setMemories] = useState<Memory[]>(initialMemories);

  useEffect(() => {
    let cancelled = false;
    memoryStorage
      .getAll()
      .then(stored => {
        if (!cancelled) setMemories(stored);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const addMemory = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const memory: Memory = { id: uid(), text: trimmed };
    setMemories(prev => [memory, ...prev]);
    memoryStorage.insert(memory).catch(() => {});
  }, []);

  const removeMemory = useCallback((id: string) => {
    confirmDestructive(
      {
        title: t('memory.deleteTitle'),
        message: t('memory.deleteMessage'),
      },
      () => {
        setMemories(prev => prev.filter(m => m.id !== id));
        memoryStorage.remove(id).catch(() => {});
      }
    );
  }, [t]);

  return { memories, addMemory, removeMemory };
}

import { useCallback, useState } from 'react';
import { type Memory } from '@/types';
import { uid } from '@/utils/uid';
import { confirmDestructive } from '@/utils/confirm';

type UseMemoryProps = {
  initialMemories: Memory[];
};

export function useMemory({ initialMemories }: UseMemoryProps) {
  const [memories, setMemories] = useState<Memory[]>(initialMemories);

  const addMemory = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    setMemories(prev => [{ id: uid(), text: trimmed }, ...prev]);
  }, []);

  const removeMemory = useCallback((id: string) => {
    confirmDestructive(
      { title: 'Delete memory?', message: 'Remove this saved memory?' },
      () => setMemories(prev => prev.filter(m => m.id !== id))
    );
  }, []);

  return { memories, setMemories, addMemory, removeMemory };
}

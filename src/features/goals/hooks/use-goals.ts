import { useCallback, useState } from 'react';
import { type Goal } from '@/types';

type UseGoalsProps = {
  initialGoals: Goal[];
};

export function useGoals({ initialGoals }: UseGoalsProps) {
  const [goals, setGoals] = useState<Goal[]>(initialGoals);

  const updateProgress = useCallback((id: string, value: number) => {
    setGoals(prev => prev.map(g => g.id === id ? { ...g, progress: value } : g));
  }, []);

  return { goals, setGoals, updateProgress };
}

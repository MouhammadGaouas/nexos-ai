import { useCallback, useMemo, useState } from 'react';
import { type Task } from '@/types';
import { uid } from '@/utils/uid';
import { confirmDestructive } from '@/utils/confirm';

type UseTasksProps = {
  initialTasks: Task[];
};

export function useTasks({ initialTasks }: UseTasksProps) {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);

  const completed = useMemo(() => tasks.filter(t => t.done).length, [tasks]);
  const completion = useMemo(() => (tasks.length ? Math.round((completed / tasks.length) * 100) : 0), [completed, tasks.length]);

  const addTask = useCallback((title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    setTasks(prev => [{ id: uid(), title: trimmed, done: false, createdAt: new Date().toISOString() }, ...prev]);
  }, []);

  const toggleTask = useCallback((id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t));
  }, []);

  const removeTask = useCallback((id: string) => {
    confirmDestructive(
      { title: 'Delete task?', message: 'This task will be removed from your list.' },
      () => setTasks(prev => prev.filter(t => t.id !== id))
    );
  }, []);

  return { tasks, setTasks, completed, completion, addTask, toggleTask, removeTask };
}

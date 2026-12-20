import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Empty } from '@/components/ui/Empty';
import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { type Task } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { TaskItem } from '@/components/ui/TaskItem';

type TasksScreenProps = {
  tasks: Task[];
  taskDraft: string;
  completed: number;
  onTaskDraftChange: (text: string) => void;
  onAddTask: () => void;
  onTaskToggle: (id: string) => void;
  onTaskDelete: (id: string) => void;
};

export function TasksScreen({
  tasks,
  taskDraft,
  completed,
  onTaskDraftChange,
  onAddTask,
  onTaskToggle,
  onTaskDelete,
}: TasksScreenProps) {
  const left = tasks.length - completed;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>GET THINGS DONE</Text>
        <Text style={styles.h1}>Tasks</Text>
        <Text style={styles.sub}>Keep your next actions clear and manageable.</Text>

        <View style={styles.inputRow}>
          <Input
            value={taskDraft}
            onChangeText={onTaskDraftChange}
            placeholder="Add a task..."
            onSubmitEditing={onAddTask}
            returnKeyType="done"
            style={styles.taskInput}
          />
          <Button
            title="＋"
            accessibilityLabel="Add task"
            onPress={onAddTask}
            style={styles.addButton}
            textStyle={styles.addButtonText}
          />
        </View>

        <Text style={styles.cardLabel}>{completed} COMPLETED · {left} LEFT</Text>

        {tasks.length > 0 && (
          <View style={styles.listCard}>
            {tasks.map((task, index) => (
              <TaskItem
                key={task.id}
                task={task}
                last={index === tasks.length - 1}
                onToggle={() => onTaskToggle(task.id)}
                onDelete={() => onTaskDelete(task.id)}
              />
            ))}
          </View>
        )}

        {!tasks.length && <Empty text="No tasks yet. Add one small next step." />}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 26 },
  eyebrow: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.bold,
    fontSize: 9,
    letterSpacing: 1.8,
    marginBottom: 6,
  },
  h1: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.extrabold,
    fontSize: 34,
    letterSpacing: -1.1,
  },
  sub: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 13,
    marginTop: 6,
    marginBottom: 22,
    lineHeight: 19,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 20,
  },
  taskInput: {
    flex: 1,
  },
  addButton: {
    width: 48,
    height: 48,
    borderRadius: 16,
    paddingVertical: 0,
    paddingHorizontal: 0,
  },
  addButtonText: {
    fontSize: 22,
    lineHeight: 26,
  },
  cardLabel: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.bold,
    fontSize: 9,
    letterSpacing: 1.3,
    marginBottom: 10,
    marginLeft: 4,
  },
  listCard: {
    backgroundColor: MouhTheme.panel,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
});

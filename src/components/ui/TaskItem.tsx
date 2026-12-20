import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { type Task } from '@/types';

type TaskItemProps = {
  task: Task;
  onToggle: () => void;
  onDelete: () => void;
  last?: boolean;
  style?: ViewStyle;
  taskTextStyle?: TextStyle;
};

export function TaskItem({ task, onToggle, onDelete, last, style, taskTextStyle }: TaskItemProps) {
  return (
    <View style={[styles.row, last && styles.rowLast, style]}>
      <Pressable
        testID={`task-toggle-${task.id}`}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.done }}
        accessibilityLabel={task.title}
        onPress={onToggle}
        style={[styles.check, task.done && styles.checked]}>
        {task.done && <Ionicons name="checkmark" size={15} color={MouhTheme.text} />}
      </Pressable>
      <Text style={[styles.taskText, task.done && styles.taskDone, taskTextStyle]}>{task.title}</Text>
      <Pressable
        testID={`task-delete-${task.id}`}
        accessibilityRole="button"
        accessibilityLabel={`Delete ${task.title}`}
        onPress={onDelete}
        hitSlop={12}
        style={styles.deleteButton}>
        <Ionicons name="ellipsis-horizontal" size={18} color={MouhTheme.mutedDim} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: MouhTheme.line,
    gap: 12,
  },
  rowLast: {
    borderBottomWidth: 0,
  },
  check: {
    width: 24,
    height: 24,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checked: {
    backgroundColor: MouhTheme.violet,
    borderColor: MouhTheme.violetBright,
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 4,
  },
  taskText: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.medium,
    fontSize: 14.5,
    lineHeight: 20,
    flex: 1,
  },
  taskDone: {
    color: MouhTheme.mutedDim,
    textDecorationLine: 'line-through',
  },
  deleteButton: {
    padding: 4,
  },
});

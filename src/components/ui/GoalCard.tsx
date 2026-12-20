import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View, type TextStyle, type ViewStyle } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { type Goal } from '@/types';

type GoalCardProps = {
  goal: Goal;
  editable?: boolean;
  onChange?: (v: number) => void;
  style?: ViewStyle;
  goalTitleStyle?: TextStyle;
  goalPercentStyle?: TextStyle;
};

export function GoalCard({ goal, editable, onChange, style, goalTitleStyle, goalPercentStyle }: GoalCardProps) {
  return (
    <View style={[styles.card, style]}>
      <View style={styles.top}>
        <Text style={[styles.title, goalTitleStyle]}>{goal.title}</Text>
        <View style={styles.percentPill}>
          <Text style={[styles.percent, goalPercentStyle]}>{goal.progress}%</Text>
        </View>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={['#7C3AED', '#A855F7', '#D946EF']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${Math.max(0, Math.min(100, goal.progress))}%` }]}
        />
      </View>
      {editable && (
        <View style={styles.adjustRow}>
          <Text style={styles.mutedSmall}>Update progress</Text>
          <View style={styles.adjustButtons}>
            <Pressable
              testID={`goal-decrease-${goal.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Decrease progress for ${goal.title}`}
              onPress={() => onChange?.(Math.max(0, goal.progress - 5))}
              style={styles.adjustButton}>
              <Ionicons name="remove" size={16} color={MouhTheme.violetSoft} />
            </Pressable>
            <Pressable
              testID={`goal-increase-${goal.id}`}
              accessibilityRole="button"
              accessibilityLabel={`Increase progress for ${goal.title}`}
              onPress={() => onChange?.(Math.min(100, goal.progress + 5))}
              style={styles.adjustButton}>
              <Ionicons name="add" size={16} color={MouhTheme.violetSoft} />
            </Pressable>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: MouhTheme.panel,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
  },
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
    gap: 12,
  },
  title: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.semibold,
    fontSize: 15.5,
    flex: 1,
    lineHeight: 21,
  },
  percentPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.24)',
  },
  percent: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.extrabold,
    fontSize: 17,
  },
  track: {
    height: 7,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    overflow: 'hidden',
    marginBottom: 12,
  },
  fill: {
    height: '100%',
    borderRadius: 8,
  },
  adjustRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  mutedSmall: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.medium,
    fontSize: 11,
  },
  adjustButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  adjustButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: MouhTheme.line,
  },
});

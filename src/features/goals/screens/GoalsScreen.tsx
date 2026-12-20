import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { type Goal } from '@/types';
import { GoalCard } from '@/components/ui/GoalCard';

type GoalsScreenProps = {
  goals: Goal[];
  onGoalProgressChange: (id: string, value: number) => void;
};

export function GoalsScreen({ goals, onGoalProgressChange }: GoalsScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.eyebrow}>THE BIGGER PICTURE</Text>
      <Text style={styles.h1}>Goals</Text>
      <Text style={styles.sub}>Progress over perfection.</Text>

      {goals.map(goal => (
        <GoalCard
          key={goal.id}
          goal={goal}
          editable
          onChange={value => onGoalProgressChange(goal.id, value)}
        />
      ))}

      <View style={styles.noteCard}>
        <View style={styles.noteIcon}>
          <Ionicons name="compass-outline" size={18} color={MouhTheme.violetSoft} />
        </View>
        <View style={styles.noteBody}>
          <Text style={styles.noteTitle}>Keep it realistic</Text>
          <Text style={styles.noteText}>Choose a small action you can repeat. Update progress as you go.</Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  noteCard: {
    backgroundColor: MouhTheme.panel,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    borderRadius: 24,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginTop: 2,
  },
  noteIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.24)',
  },
  noteBody: { flex: 1 },
  noteTitle: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.semibold,
    fontSize: 14.5,
    marginBottom: 4,
  },
  noteText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 12.5,
    lineHeight: 18,
  },
});

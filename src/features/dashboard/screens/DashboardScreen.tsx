import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { GradientButton } from '@/components/ui/GradientButton';

type DashboardScreenProps = {
  onStartChat: () => void;
  onStartScenario: (prompt: string) => void;
};

const SCENARIOS = [
  {
    emoji: '🎬',
    title: 'Job Interview Warm-Up',
    subtitle: 'Practice introducing yourself and describing your experience',
    prompt: "Let's do a job interview warm-up and practice my introduction.",
  },
  {
    emoji: '🎤',
    title: 'Starting a Presentation',
    subtitle: 'Practice opening a business presentation with confidence',
    prompt: 'Help me practice opening a business presentation confidently.',
  },
  {
    emoji: '💡',
    title: 'Pitching a New Idea',
    subtitle: 'Convince your team or manager to support your project',
    prompt: 'Help me practice pitching a new idea to my team or manager.',
  },
];

export function DashboardScreen({ onStartChat, onStartScenario }: DashboardScreenProps) {
  return (
    <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <View style={styles.topBar}>
        <View style={styles.avatarRing}>
          <Image
            source={require('../../../../assets/images/avatar-flag.png')}
            style={styles.avatar}
            contentFit="cover"
          />
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Quick actions"
          style={({ pressed }) => [styles.flashButton, pressed && styles.pressed]}>
          <Ionicons name="flash" size={18} color="#EDE4FF" />
        </Pressable>
      </View>

      <Text style={styles.greeting}>Hi, there</Text>
      <Text style={styles.title}>Let&apos;s have a chat</Text>

      <GradientButton title="Start Now" onPress={onStartChat} style={styles.cta} />

      <View style={styles.roleCard}>
        <View pointerEvents="none" style={styles.roleGlow} />
        <View style={styles.roleHead}>
          <Text style={styles.roleLabel}>Role-Play</Text>
          <View style={styles.roleArrow}>
            <Ionicons name="arrow-up" size={15} color="#D8CFE6" style={styles.diagonalArrow} />
          </View>
        </View>

        {SCENARIOS.map((scenario, index) => (
          <Pressable
            key={scenario.title}
            onPress={() => onStartScenario(scenario.prompt)}
            style={({ pressed }) => [
              styles.scenario,
              index === SCENARIOS.length - 1 && styles.scenarioLast,
              pressed && styles.scenarioPressed,
            ]}>
            <Text style={styles.scenarioEmoji}>{scenario.emoji}</Text>
            <View style={styles.scenarioBody}>
              <Text style={styles.scenarioTitle}>{scenario.title}</Text>
              <Text style={styles.scenarioSubtitle}>{scenario.subtitle}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color="rgba(255, 255, 255, 0.38)" />
          </Pressable>
        ))}
      </View>

      <Pressable onPress={onStartChat} style={({ pressed }) => [styles.extraRow, pressed && styles.pressed]}>
        <Text style={styles.extraText}>For extra practice</Text>
        <Ionicons name="arrow-up" size={17} color="rgba(255, 255, 255, 0.55)" style={styles.diagonalArrow} />
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 28,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatarRing: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.10)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.78)',
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  flashButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: MouhTheme.lineStrong,
  },
  pressed: {
    opacity: 0.8,
  },
  greeting: {
    marginTop: 28,
    color: '#B9B0C7',
    fontFamily: MouhFonts.medium,
    fontSize: 15,
    letterSpacing: 0.1,
  },
  title: {
    marginTop: 2,
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 36,
    lineHeight: 43,
    letterSpacing: -1.1,
  },
  cta: {
    marginTop: 24,
  },
  roleCard: {
    marginTop: 28,
    borderRadius: 28,
    paddingHorizontal: 14,
    paddingTop: 16,
    paddingBottom: 4,
    backgroundColor: 'rgba(10, 6, 18, 0.62)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.09)',
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 12 },
    elevation: 10,
  },
  roleGlow: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(139, 92, 246, 0.10)',
  },
  roleHead: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 4,
    paddingBottom: 12,
  },
  roleLabel: {
    color: 'rgba(255, 255, 255, 0.56)',
    fontFamily: MouhFonts.medium,
    fontSize: 13.5,
    letterSpacing: 0.1,
  },
  roleArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderWidth: 1,
    borderColor: MouhTheme.line,
  },
  diagonalArrow: {
    transform: [{ rotate: '45deg' }],
  },
  scenario: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderTopWidth: 1,
    borderTopColor: MouhTheme.line,
  },
  scenarioLast: {
    borderBottomWidth: 0,
  },
  scenarioPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
    borderRadius: 16,
  },
  scenarioEmoji: {
    fontSize: 20,
    width: 28,
    textAlign: 'center',
  },
  scenarioBody: {
    flex: 1,
  },
  scenarioTitle: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.semibold,
    fontSize: 15,
    letterSpacing: -0.1,
  },
  scenarioSubtitle: {
    marginTop: 4,
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 11.5,
    lineHeight: 16,
  },
  extraRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 6,
    paddingVertical: 12,
  },
  extraText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.medium,
    fontSize: 13,
  },
});

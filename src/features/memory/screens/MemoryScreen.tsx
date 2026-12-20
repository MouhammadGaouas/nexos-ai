import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { type Memory } from '@/types';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Empty } from '@/components/ui/Empty';

type MemoryScreenProps = {
  memories: Memory[];
  memoryDraft: string;
  onMemoryDraftChange: (text: string) => void;
  onAddMemory: () => void;
  onRemoveMemory: (id: string) => void;
};

export function MemoryScreen({
  memories,
  memoryDraft,
  onMemoryDraftChange,
  onAddMemory,
  onRemoveMemory,
}: MemoryScreenProps) {
  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={styles.eyebrow}>WHAT YOUR AI CAN REMEMBER</Text>
        <Text style={styles.h1}>Memory</Text>
        <Text style={styles.sub}>You stay in control of your personal context.</Text>

        <View style={styles.inputRow}>
          <Input
            value={memoryDraft}
            onChangeText={onMemoryDraftChange}
            placeholder="Add a useful memory..."
            onSubmitEditing={onAddMemory}
            returnKeyType="done"
            style={styles.memoryInput}
          />
          <Button
            title="＋"
            accessibilityLabel="Add memory"
            onPress={onAddMemory}
            style={styles.addButton}
            textStyle={styles.addButtonText}
          />
        </View>

        {memories.length > 0 && (
          <View style={styles.listCard}>
            {memories.map((memory, index) => (
              <View
                key={memory.id}
                style={[styles.memoryRow, index === memories.length - 1 && styles.memoryRowLast]}>
                <View style={styles.memoryIcon}>
                  <Ionicons name="sparkles" size={14} color={MouhTheme.violetSoft} />
                </View>
                <Text style={styles.memoryText}>{memory.text}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Remove ${memory.text}`}
                  onPress={() => onRemoveMemory(memory.id)}
                  hitSlop={10}
                  style={styles.deleteButton}>
                  <Ionicons name="close" size={16} color={MouhTheme.mutedDim} />
                </Pressable>
              </View>
            ))}
          </View>
        )}

        {!memories.length && <Empty text="No saved memories. Add information you want to keep." />}

        <View style={styles.privacyRow}>
          <Ionicons name="lock-closed-outline" size={12} color={MouhTheme.mutedDim} />
          <Text style={styles.privacy}>Memories are currently stored on this device only.</Text>
        </View>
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
  memoryInput: {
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
  listCard: {
    backgroundColor: MouhTheme.panel,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    borderRadius: 24,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  memoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: MouhTheme.line,
  },
  memoryRowLast: {
    borderBottomWidth: 0,
  },
  memoryIcon: {
    width: 30,
    height: 30,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.2)',
  },
  memoryText: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.medium,
    fontSize: 13.5,
    lineHeight: 19,
    flex: 1,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 16,
    paddingHorizontal: 4,
  },
  privacy: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.regular,
    fontSize: 11,
    lineHeight: 16,
  },
});

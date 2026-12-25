import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Empty } from '@/components/ui/Empty';
import { PageHeader } from '@/components/ui/PageHeader';
import { QuickAddRow } from '@/components/ui/QuickAddRow';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';
import { type Memory } from '@/types';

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
  const { t } = useLanguage();

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <PageHeader
          eyebrow={t('memory.eyebrow')}
          title={t('memory.title')}
          subtitle={t('memory.subtitle')}
        />

        <QuickAddRow
          value={memoryDraft}
          onChangeText={onMemoryDraftChange}
          onSubmit={onAddMemory}
          placeholder={t('memory.placeholder')}
          addLabel={t('memory.addLabel')}
          inputTestID="memory-input"
          addTestID="memory-add"
        />

        {memories.length > 0 ? (
          <View style={styles.listCard}>
            {memories.map((memory, index) => (
              <View
                key={memory.id}
                style={[styles.memoryRow, index === memories.length - 1 && styles.memoryRowLast]}>
                <View style={styles.memoryIcon}>
                  <MaterialIcons name="auto-awesome" size={14} color={NexosTheme.primary} />
                </View>
                <AppText style={styles.memoryText}>{memory.text}</AppText>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={t('memory.removeA11y', { text: memory.text })}
                  onPress={() => onRemoveMemory(memory.id)}
                  hitSlop={8}
                  style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
                  <MaterialIcons name="close" size={14} color={NexosTheme.onSurfaceVariant} />
                </Pressable>
              </View>
            ))}
          </View>
        ) : (
          <Empty text={t('memory.empty')} />
        )}

        <View style={styles.privacyRow}>
          <MaterialIcons name="lock" size={14} color={NexosTheme.onSurfaceVariant} />
          <AppText style={styles.privacy}>{t('memory.privacy')}</AppText>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 24,
    gap: 16,
  },
  listCard: {
    backgroundColor: NexosTheme.surfaceContainer,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    borderRadius: 24,
    paddingHorizontal: 12,
  },
  memoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: NexosTheme.outlineVariant,
  },
  memoryRowLast: {
    borderBottomWidth: 0,
  },
  memoryIcon: {
    width: 32,
    height: 32,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primaryContainer,
    borderWidth: 1,
    borderColor: NexosTheme.primary,
  },
  memoryText: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.body,
    fontSize: 14,
    lineHeight: 21,
    flex: 1,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceHigh,
  },
  pressed: {
    opacity: 0.65,
  },
  privacyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
  },
  privacy: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
    flex: 1,
  },
});

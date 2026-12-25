import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { FlatList, Modal, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { Empty } from '@/components/ui/Empty';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';
import { type ConversationSummary } from '@/types';

type ChatHistorySheetProps = {
  visible: boolean;
  conversations: ConversationSummary[];
  activeConversationId: string | null;
  onSelectConversation: (conversationId: string) => void;
  onDeleteConversation: (conversationId: string) => void;
  onClose: () => void;
};

export function ChatHistorySheet({
  visible,
  conversations,
  activeConversationId,
  onSelectConversation,
  onDeleteConversation,
  onClose,
}: ChatHistorySheetProps) {
  const insets = useSafeAreaInsets();
  const { t, isRtl } = useLanguage();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}>
      <View style={[styles.modalRoot, { direction: isRtl ? 'rtl' : 'ltr' }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t('chat.closeHistoryA11y')}
          onPress={onClose}
          style={styles.modalBackdrop}
        />
        <View style={[styles.modalSheet, { paddingBottom: Math.max(insets.bottom, 24) }]}>
          <View style={styles.modalHandle} />
          <View style={styles.modalHeader}>
            <View style={styles.modalTitleWrap}>
              <AppText style={styles.modalTitle}>{t('chat.historyTitle')}</AppText>
              <AppText style={styles.modalSubtitle}>{t('chat.historySubtitle')}</AppText>
            </View>
            <Pressable
              testID="chat-history-close"
              accessibilityRole="button"
              accessibilityLabel={t('chat.closeHistoryA11y')}
              onPress={onClose}
              hitSlop={6}
              style={({ pressed }) => [styles.modalCloseButton, pressed && styles.pressed]}>
              <MaterialIcons name="close" size={18} color={NexosTheme.onSurfaceVariant} />
            </Pressable>
          </View>

          <FlatList
            testID="chat-history-list"
            data={conversations}
            keyExtractor={item => item.id}
            style={styles.list}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[
              styles.listContent,
              conversations.length === 0 && styles.emptyListContent,
            ]}
            ListEmptyComponent={<Empty text={t('chat.historyEmpty')} />}
            renderItem={({ item }) => {
              const active = item.id === activeConversationId;
              return (
                <View style={[styles.row, active && styles.rowActive]}>
                  <Pressable
                    testID={`chat-history-item-${item.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.openConversationA11y', { title: item.title })}
                    accessibilityState={{ selected: active }}
                    onPress={() => onSelectConversation(item.id)}
                    style={({ pressed }) => [styles.rowMain, pressed && styles.pressed]}>
                    <View style={[styles.rowIcon, active && styles.rowIconActive]}>
                      <MaterialIcons
                        name={active ? 'chat-bubble' : 'chat-bubble-outline'}
                        size={16}
                        color={active ? NexosTheme.primary : NexosTheme.onSurfaceVariant}
                      />
                    </View>
                    <View style={styles.rowText}>
                      <AppText
                        numberOfLines={1}
                        style={[styles.rowTitle, active && styles.rowTitleActive]}>
                        {item.title}
                      </AppText>
                      <AppText numberOfLines={1} style={styles.rowPreview}>
                        {item.preview || t('chat.noPreview')}
                      </AppText>
                    </View>
                    {active ? (
                      <MaterialIcons
                        name="check-circle"
                        size={16}
                        color={NexosTheme.primary}
                      />
                    ) : null}
                  </Pressable>
                  <Pressable
                    testID={`chat-history-delete-${item.id}`}
                    accessibilityRole="button"
                    accessibilityLabel={t('chat.deleteConversationA11y', {
                      title: item.title,
                    })}
                    onPress={() => onDeleteConversation(item.id)}
                    hitSlop={6}
                    style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
                    <MaterialIcons
                      name="delete-outline"
                      size={18}
                      color={NexosTheme.onSurfaceVariant}
                    />
                  </Pressable>
                </View>
              );
            }}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(13, 14, 20, 0.82)',
  },
  modalSheet: {
    width: '100%',
    maxWidth: 448,
    alignSelf: 'center',
    height: '72%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    borderTopWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
    paddingHorizontal: 16,
    paddingTop: 12,
    gap: 12,
  },
  modalHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 9999,
    backgroundColor: NexosTheme.outline,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  modalTitleWrap: {
    flex: 1,
    minWidth: 0,
  },
  modalTitle: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 20,
    lineHeight: 28,
  },
  modalSubtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  modalCloseButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceHigh,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    flexShrink: 0,
  },
  list: {
    flex: 1,
  },
  listContent: {
    gap: 8,
    paddingBottom: 4,
  },
  emptyListContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceLow,
  },
  rowActive: {
    borderColor: NexosTheme.primary,
    backgroundColor: NexosTheme.primaryContainer,
  },
  rowMain: {
    flex: 1,
    minWidth: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingStart: 12,
    paddingEnd: 4,
  },
  rowIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.surfaceContainer,
    flexShrink: 0,
  },
  rowIconActive: {
    backgroundColor: NexosTheme.surfaceHigh,
  },
  rowText: {
    flex: 1,
    minWidth: 0,
    gap: 2,
  },
  rowTitle: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  rowTitleActive: {
    color: NexosTheme.onPrimaryContainer,
  },
  rowPreview: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  deleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 8,
    backgroundColor: NexosTheme.surfaceHigh,
    flexShrink: 0,
  },
  pressed: {
    opacity: 0.7,
  },
});

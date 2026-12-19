import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ScrollViewInstance,
} from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { type ChatMessage } from '@/types';
import { Input } from '@/components/ui/Input';
import { ApiKeyPanel } from '@/features/chat/components/ApiKeyPanel';
import { MarkdownMessage } from '@/features/chat/components/MarkdownMessage';
import { maskApiKey } from '@/services/ai/aiClient';
import { confirmDestructive } from '@/utils/confirm';

type ChatScreenProps = {
  apiKey: string | null;
  messages: ChatMessage[];
  draft: string;
  isSending: boolean;
  error?: string | null;
  onSaveApiKey: (key: string) => Promise<void>;
  onRemoveApiKey: () => Promise<void>;
  onStartNewChat: () => void;
  onDraftChange: (text: string) => void;
  onSendMessage: () => void;
};

export function ChatScreen({
  apiKey,
  messages,
  draft,
  isSending,
  error,
  onSaveApiKey,
  onRemoveApiKey,
  onStartNewChat,
  onDraftChange,
  onSendMessage,
}: ChatScreenProps) {
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [editingKey, setEditingKey] = useState(false);
  const canSend = draft.trim().length > 0 && !isSending;

  const handleSaveKey = async (key: string) => {
    await onSaveApiKey(key);
    setEditingKey(false);
  };

  const handleRemoveKey = () => {
    confirmDestructive(
      {
        title: 'Remove API key?',
        message: 'You will need to add a key again before chatting with Mouh AI.',
        confirmLabel: 'Remove',
      },
      () => {
        setEditingKey(false);
        onRemoveApiKey().catch(() => {});
      }
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.chatHeading}>
        <View style={styles.headerRow}>
          <View style={styles.headerText}>
            <Text style={styles.eyebrow}>MOUH AI</Text>
            <Text style={styles.h1}>Let&apos;s talk.</Text>
            <Text style={styles.sub}>Think out loud. Plan. Reflect.</Text>
          </View>
          <Pressable
            testID="chat-new"
            accessibilityRole="button"
            accessibilityLabel="Start new chat"
            accessibilityState={{ disabled: isSending }}
            disabled={isSending}
            onPress={onStartNewChat}
            style={({ pressed }) => [
              styles.newChatButton,
              isSending && styles.newChatDisabled,
              pressed && !isSending && styles.newChatPressed,
            ]}>
            <Ionicons name="create-outline" size={15} color={MouhTheme.violetSoft} />
            <Text style={styles.newChatText}>New chat</Text>
          </Pressable>
        </View>
      </View>

      {apiKey ? (
        <>
          <ScrollView
            ref={scrollRef}
            style={styles.scrollView}
            contentContainerStyle={styles.chatMessages}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}>
            {messages.map(message => {
              const isUser = message.role === 'user';
              return (
                <View
                  key={message.id}
                  style={[styles.bubble, isUser ? styles.userBubble : styles.aiBubble]}>
                  {isUser && (
                    <LinearGradient
                      colors={['#7C3AED', '#9333EA', '#A855F7']}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={StyleSheet.absoluteFill}
                    />
                  )}
                  <Text style={[styles.bubbleRole, isUser && styles.userRole]}>
                    {isUser ? 'YOU' : 'MOUH AI'}
                  </Text>
                  <MarkdownMessage text={message.text} />
                </View>
              );
            })}
            {isSending && (
              <View testID="chat-typing" style={[styles.bubble, styles.aiBubble]}>
                <Text style={styles.bubbleRole}>MOUH AI</Text>
                <View style={styles.typingRow}>
                  <ActivityIndicator size="small" color={MouhTheme.violetSoft} />
                  <Text style={styles.typingText}>Mouh AI is thinking…</Text>
                </View>
              </View>
            )}
          </ScrollView>

          {error ? (
            <View testID="chat-error" accessibilityRole="alert" style={styles.errorBanner}>
              <Ionicons
                name="alert-circle-outline"
                size={16}
                color="#FCA5A5"
                style={styles.errorIcon}
              />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {editingKey ? (
            <ApiKeyPanel onSave={handleSaveKey} onCancel={() => setEditingKey(false)} />
          ) : (
            <View testID="api-key-status" style={styles.keyStatusRow}>
              <Ionicons name="key-outline" size={13} color={MouhTheme.green} />
              <Text style={styles.keyStatusText} numberOfLines={1}>
                OpenRouter · {maskApiKey(apiKey)}
              </Text>
              <Pressable
                testID="api-key-change"
                accessibilityRole="button"
                accessibilityLabel="Change API key"
                onPress={() => setEditingKey(true)}
                style={({ pressed }) => [styles.keyAction, pressed && styles.pressed]}>
                <Text style={styles.keyActionText}>Change</Text>
              </Pressable>
              <Pressable
                testID="api-key-remove"
                accessibilityRole="button"
                accessibilityLabel="Remove API key"
                onPress={handleRemoveKey}
                style={({ pressed }) => [styles.keyRemoveButton, pressed && styles.pressed]}>
                <Ionicons name="trash-outline" size={14} color={MouhTheme.muted} />
              </Pressable>
            </View>
          )}

          <View style={styles.chatComposer}>
            <Input
              value={draft}
              onChangeText={onDraftChange}
              placeholder="Message Mouh AI..."
              multiline
              style={styles.chatInput}
            />
            <Pressable
              testID="chat-send"
              accessibilityRole="button"
              accessibilityLabel="Send message"
              accessibilityState={{ disabled: !canSend, busy: isSending }}
              disabled={!canSend}
              onPress={onSendMessage}
              style={({ pressed }) => [
                styles.sendButton,
                !canSend && styles.sendDisabled,
                pressed && canSend && styles.sendPressed,
              ]}>
              <LinearGradient
                colors={['#7C3AED', '#A855F7', '#D946EF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={StyleSheet.absoluteFill}
              />
              <Ionicons name="arrow-up" size={20} color={MouhTheme.text} />
            </Pressable>
          </View>

          <Text style={styles.disclaimer}>
            Mouh AI can make mistakes. Double-check important details.
          </Text>
        </>
      ) : (
        <ScrollView
          contentContainerStyle={styles.setupScroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled">
          <ApiKeyPanel onSave={handleSaveKey} />
          <Text style={styles.setupHint}>
            Mouh AI reads your saved tasks, goals, and memories to give more relevant answers.
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  chatHeading: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
  },
  headerText: {
    flex: 1,
  },
  newChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: 11,
    marginTop: 6,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: MouhTheme.lineStrong,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  newChatDisabled: {
    opacity: 0.45,
  },
  newChatPressed: {
    backgroundColor: 'rgba(196, 181, 253, 0.14)',
  },
  newChatText: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.semibold,
    fontSize: 12,
  },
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
    lineHeight: 19,
  },
  scrollView: { flex: 1 },
  chatMessages: { paddingHorizontal: 20, paddingBottom: 18, gap: 12 },
  bubble: {
    borderRadius: 22,
    paddingHorizontal: 15,
    paddingVertical: 12,
    maxWidth: '86%',
    borderWidth: 1,
  },
  userBubble: {
    alignSelf: 'flex-end',
    borderTopRightRadius: 8,
    borderColor: 'rgba(255, 255, 255, 0.18)',
    shadowColor: '#8B5CF6',
    shadowOpacity: 0.35,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 8,
  },
  aiBubble: {
    alignSelf: 'flex-start',
    borderTopLeftRadius: 8,
    maxWidth: '92%',
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderColor: MouhTheme.line,
  },
  bubbleRole: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.bold,
    fontSize: 9,
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  userRole: {
    color: 'rgba(255, 255, 255, 0.72)',
  },
  typingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  typingText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.medium,
    fontSize: 13,
    lineHeight: 19,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.35)',
    backgroundColor: 'rgba(239, 68, 68, 0.12)',
  },
  errorIcon: {
    marginTop: 1,
  },
  errorText: {
    flex: 1,
    color: '#FCA5A5',
    fontFamily: MouhFonts.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  keyStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginHorizontal: 16,
    marginBottom: 8,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 6,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  keyStatusText: {
    flex: 1,
    color: MouhTheme.muted,
    fontFamily: MouhFonts.medium,
    fontSize: 11.5,
  },
  keyAction: {
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  keyActionText: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.semibold,
    fontSize: 11.5,
  },
  keyRemoveButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.75,
  },
  setupScroll: {
    flexGrow: 1,
    paddingTop: 4,
    paddingBottom: 28,
  },
  setupHint: {
    marginHorizontal: 36,
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.regular,
    fontSize: 11.5,
    lineHeight: 17,
    textAlign: 'center',
  },
  chatComposer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 8,
    borderTopWidth: 1,
    borderTopColor: MouhTheme.line,
    backgroundColor: 'rgba(10, 5, 18, 0.55)',
  },
  chatInput: {
    flex: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 11,
    textAlignVertical: 'center',
    minHeight: 46,
    maxHeight: 112,
  },
  sendButton: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.22)',
    shadowColor: '#A855F7',
    shadowOpacity: 0.5,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 8,
  },
  sendPressed: {
    opacity: 0.85,
  },
  sendDisabled: {
    opacity: 0.45,
  },
  disclaimer: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.regular,
    fontSize: 10,
    textAlign: 'center',
    marginHorizontal: 20,
    paddingBottom: 8,
    lineHeight: 15,
  },
});

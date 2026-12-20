import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { ApiKeyPanel } from '@/features/chat/components/ApiKeyPanel';
import { maskApiKey } from '@/services/ai/aiClient';
import { confirmDestructive } from '@/utils/confirm';

type SettingsScreenProps = {
  apiKey: string | null;
  onSaveApiKey: (key: string) => Promise<void>;
  onRemoveApiKey: () => Promise<void>;
};

export function SettingsScreen({ apiKey, onSaveApiKey, onRemoveApiKey }: SettingsScreenProps) {
  const [editingKey, setEditingKey] = useState(false);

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
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled">
      <View style={styles.heading}>
        <Text style={styles.eyebrow}>PREFERENCES</Text>
        <Text style={styles.h1}>Settings.</Text>
        <Text style={styles.sub}>Manage how Mouh AI connects.</Text>
      </View>

      <Text style={styles.sectionLabel}>OPENROUTER API KEY</Text>

      {apiKey && !editingKey ? (
        <View testID="settings-api-key-status" style={styles.statusCard}>
          <View style={styles.statusIcon}>
            <Ionicons name="key-outline" size={18} color={MouhTheme.green} />
          </View>
          <View style={styles.statusText}>
            <Text style={styles.statusTitle}>Connected</Text>
            <Text testID="settings-api-key-masked" style={styles.statusValue} numberOfLines={1}>
              {maskApiKey(apiKey)}
            </Text>
          </View>
          <Pressable
            testID="settings-api-key-change"
            accessibilityRole="button"
            accessibilityLabel="Change API key"
            onPress={() => setEditingKey(true)}
            style={({ pressed }) => [styles.changeButton, pressed && styles.pressed]}>
            <Text style={styles.changeText}>Change</Text>
          </Pressable>
          <Pressable
            testID="settings-api-key-remove"
            accessibilityRole="button"
            accessibilityLabel="Remove API key"
            onPress={handleRemoveKey}
            style={({ pressed }) => [styles.removeButton, pressed && styles.pressed]}>
            <Ionicons name="trash-outline" size={15} color={MouhTheme.muted} />
          </Pressable>
        </View>
      ) : null}

      {!apiKey || editingKey ? (
        <ApiKeyPanel
          onSave={handleSaveKey}
          onCancel={apiKey ? () => setEditingKey(false) : undefined}
        />
      ) : null}

      <View style={styles.noteCard}>
        <Ionicons name="shield-checkmark-outline" size={14} color={MouhTheme.mutedDim} />
        <Text style={styles.noteText}>
          Your key stays on this device. Chat requests go directly from the app to OpenRouter.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  content: { paddingBottom: 32 },
  heading: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 16 },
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
  sectionLabel: {
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.bold,
    fontSize: 9,
    letterSpacing: 1.5,
    marginHorizontal: 36,
    marginBottom: 8,
  },
  statusCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginBottom: 14,
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    backgroundColor: 'rgba(18, 11, 30, 0.78)',
  },
  statusIcon: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.12)',
    borderWidth: 1,
    borderColor: 'rgba(134, 239, 172, 0.22)',
  },
  statusText: { flex: 1 },
  statusTitle: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 14,
  },
  statusValue: {
    marginTop: 2,
    color: MouhTheme.muted,
    fontFamily: MouhFonts.medium,
    fontSize: 11.5,
  },
  changeButton: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  changeText: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.semibold,
    fontSize: 12,
  },
  removeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
  noteCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    marginHorizontal: 20,
    marginTop: 4,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  noteText: {
    flex: 1,
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.regular,
    fontSize: 11,
    lineHeight: 16,
  },
});

import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Input } from '@/components/ui/Input';
import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import {
  OPENROUTER_KEYS_URL,
  isValidOpenRouterKey,
  normalizeApiKey,
} from '@/services/ai/aiClient';

type ApiKeyPanelProps = {
  onSave: (key: string) => Promise<void>;
  onCancel?: () => void;
};

export function ApiKeyPanel({ onSave, onCancel }: ApiKeyPanelProps) {
  const [draft, setDraft] = useState('');
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const key = normalizeApiKey(draft);
    if (!isValidOpenRouterKey(key)) {
      setError('Enter a valid OpenRouter API key. It should start with "sk-or-v1-".');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(key);
      setDraft('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Couldn\u2019t save your API key. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  const openKeysPage = () => {
    Linking.openURL(OPENROUTER_KEYS_URL).catch(() => {});
  };

  return (
    <View testID="api-key-panel" style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <Ionicons name="key-outline" size={18} color={MouhTheme.violetSoft} />
        </View>
        <View style={styles.headerText}>
          <Text style={styles.title}>{onCancel ? 'Update API key' : 'Connect OpenRouter'}</Text>
          <Text style={styles.subtitle}>
            Paste your own OpenRouter API key to chat with Mouh AI on free models.
          </Text>
        </View>
      </View>

      <Pressable
        testID="api-key-keys-link"
        accessibilityRole="link"
        onPress={openKeysPage}
        style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}>
        <Text style={styles.linkText}>Get a key at openrouter.ai/keys</Text>
        <Ionicons name="open-outline" size={14} color={MouhTheme.violetSoft} />
      </Pressable>

      <View style={styles.inputRow}>
        <Input
          testID="api-key-input"
          value={draft}
          onChangeText={text => {
            setDraft(text);
            if (error) setError(null);
          }}
          placeholder="sk-or-v1-..."
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          editable={!saving}
          accessibilityLabel="OpenRouter API key"
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={visible ? 'Hide API key' : 'Show API key'}
          onPress={() => setVisible(value => !value)}
          style={styles.eyeButton}>
          <Ionicons
            name={visible ? 'eye-off-outline' : 'eye-outline'}
            size={19}
            color={MouhTheme.muted}
          />
        </Pressable>
      </View>

      {error ? (
        <Text testID="api-key-error" accessibilityRole="alert" style={styles.errorText}>
          {error}
        </Text>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          testID="api-key-save"
          accessibilityRole="button"
          accessibilityState={{ disabled: saving, busy: saving }}
          disabled={saving || draft.trim().length === 0}
          onPress={handleSave}
          style={({ pressed }) => [
            styles.primaryButton,
            (saving || draft.trim().length === 0) && styles.primaryDisabled,
            pressed && styles.pressed,
          ]}>
          {saving ? (
            <ActivityIndicator size="small" color={MouhTheme.text} />
          ) : (
            <Text style={styles.primaryText}>Save key</Text>
          )}
        </Pressable>

        {onCancel ? (
          <Pressable
            testID="api-key-cancel"
            accessibilityRole="button"
            disabled={saving}
            onPress={onCancel}
            style={({ pressed }) => [styles.secondaryButton, pressed && styles.pressed]}>
            <Text style={styles.secondaryText}>Cancel</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.noteRow}>
        <Ionicons name="shield-checkmark-outline" size={13} color={MouhTheme.mutedDim} />
        <Text style={styles.noteText}>
          Stored securely on this device only. Requests go directly to OpenRouter.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginBottom: 14,
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: MouhTheme.line,
    backgroundColor: 'rgba(18, 11, 30, 0.78)',
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  iconBadge: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.22)',
  },
  headerText: {
    flex: 1,
  },
  title: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 15,
  },
  subtitle: {
    marginTop: 2,
    color: MouhTheme.muted,
    fontFamily: MouhFonts.regular,
    fontSize: 11.5,
    lineHeight: 16,
  },
  linkRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingVertical: 2,
  },
  linkText: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.semibold,
    fontSize: 12,
  },
  inputRow: {
    justifyContent: 'center',
  },
  input: {
    paddingRight: 46,
  },
  eyeButton: {
    position: 'absolute',
    right: 6,
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: '#FCA5A5',
    fontFamily: MouhFonts.medium,
    fontSize: 11.5,
    lineHeight: 16,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  primaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#7C3AED',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.18)',
  },
  primaryDisabled: {
    opacity: 0.45,
  },
  primaryText: {
    color: MouhTheme.text,
    fontFamily: MouhFonts.bold,
    fontSize: 14,
  },
  secondaryButton: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: MouhTheme.lineStrong,
    backgroundColor: 'rgba(255, 255, 255, 0.04)',
  },
  secondaryText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.semibold,
    fontSize: 13,
  },
  pressed: {
    opacity: 0.82,
  },
  noteRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
  },
  noteText: {
    flex: 1,
    color: MouhTheme.mutedDim,
    fontFamily: MouhFonts.regular,
    fontSize: 10.5,
    lineHeight: 15,
  },
});

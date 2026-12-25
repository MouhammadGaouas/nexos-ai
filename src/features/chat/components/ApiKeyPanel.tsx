import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Input } from '@/components/ui/Input';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { useLanguage } from '@/i18n/LanguageProvider';
import {
  OPENROUTER_KEYS_URL,
  isValidOpenRouterKey,
  normalizeApiKey,
} from '@/services/ai/aiClient';
import {
  GEMINI_KEYS_URL,
  isValidGeminiKey,
} from '@/services/ai/geminiClient';
import { type AiProvider } from '@/types';

type ApiKeyPanelProps = {
  onSave: (key: string) => Promise<void>;
  onCancel?: () => void;
  provider?: AiProvider;
};

export function ApiKeyPanel({
  onSave,
  onCancel,
  provider = 'openrouter',
}: ApiKeyPanelProps) {
  const { t } = useLanguage();
  const isGemini = provider === 'gemini';
  const [draft, setDraft] = useState('');
  const [visible, setVisible] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async () => {
    const key = normalizeApiKey(draft);
    const valid = isGemini ? isValidGeminiKey(key) : isValidOpenRouterKey(key);
    if (!valid) {
      setError(t(isGemini ? 'apiKey.geminiValidationError' : 'apiKey.validationError'));
      return;
    }

    setSaving(true);
    setError(null);
    try {
      await onSave(key);
      setDraft('');
    } catch (err) {
      setError(
        err instanceof Error ? err.message : t('apiKey.saveError')
      );
    } finally {
      setSaving(false);
    }
  };

  const openKeysPage = () => {
    Linking.openURL(isGemini ? GEMINI_KEYS_URL : OPENROUTER_KEYS_URL).catch(() => {});
  };

  return (
    <View testID="api-key-panel" style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.iconBadge}>
          <MaterialIcons name="key" size={18} color={NexosTheme.primary} />
        </View>
        <View style={styles.headerText}>
          <AppText style={[styles.title, onCancel ? styles.titleUpdate : null]}>
            {onCancel
              ? t('apiKey.updateTitle')
              : isGemini
                ? t('apiKey.connectGeminiTitle')
                : t('apiKey.connectTitle')}
          </AppText>
          <AppText style={styles.subtitle}>
            {t(isGemini ? 'apiKey.geminiSubtitle' : 'apiKey.subtitle')}
          </AppText>
        </View>
      </View>

      <Pressable
        testID="api-key-keys-link"
        accessibilityRole="link"
        onPress={openKeysPage}
        hitSlop={8}
        style={({ pressed }) => [styles.linkRow, pressed && styles.pressed]}>
        <AppText style={styles.linkText}>
          {t(isGemini ? 'apiKey.geminiKeyLink' : 'apiKey.getKeyLink')}
        </AppText>
        <MaterialIcons name="open-in-new" size={14} color={NexosTheme.primary} />
      </Pressable>

      <View style={styles.inputRow}>
        <Input
          testID="api-key-input"
          value={draft}
          onChangeText={text => {
            setDraft(text);
            if (error) setError(null);
          }}
          placeholder={isGemini ? t('apiKey.geminiPlaceholder') : 'sk-or-v1-...'}
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          editable={!saving}
          accessibilityLabel={t(isGemini ? 'apiKey.geminiInputA11y' : 'apiKey.inputA11y')}
          style={styles.input}
        />
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={
            visible ? t('apiKey.hideKeyA11y') : t('apiKey.showKeyA11y')
          }
          onPress={() => setVisible(value => !value)}
          hitSlop={6}
          style={({ pressed }) => [styles.eyeButton, pressed && styles.pressed]}>
          <MaterialIcons
            name={visible ? 'visibility-off' : 'visibility'}
            size={20}
            color={NexosTheme.onSurfaceVariant}
          />
        </Pressable>
      </View>

      {error ? (
        <AppText testID="api-key-error" accessibilityRole="alert" style={styles.errorText}>
          {error}
        </AppText>
      ) : null}

      <View style={styles.actions}>
        <Pressable
          testID="api-key-save"
          accessibilityRole="button"
          accessibilityState={{ disabled: saving || draft.trim().length === 0, busy: saving }}
          disabled={saving || draft.trim().length === 0}
          onPress={handleSave}
          style={({ pressed }) => [
            styles.primaryButton,
            (saving || draft.trim().length === 0) && styles.disabled,
            pressed && !saving && draft.trim().length > 0 && styles.pressed,
          ]}>
          {saving ? (
            <ActivityIndicator size="small" color={NexosTheme.onPrimary} />
          ) : (
            <AppText style={styles.primaryText}>{t('apiKey.save')}</AppText>
          )}
        </Pressable>

        {onCancel ? (
          <Pressable
            testID="api-key-cancel"
            accessibilityRole="button"
            accessibilityState={{ disabled: saving }}
            disabled={saving}
            onPress={onCancel}
            style={({ pressed }) => [
              styles.secondaryButton,
              saving && styles.disabled,
              pressed && !saving && styles.pressed,
            ]}>
            <AppText style={styles.secondaryText}>{t('common.cancel')}</AppText>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.noteRow}>
        <MaterialIcons name="verified-user" size={14} color={NexosTheme.onSurfaceVariant} />
        <AppText style={styles.noteText}>
          {t(isGemini ? 'apiKey.geminiNote' : 'apiKey.note')}
        </AppText>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primaryContainer,
  },
  headerText: {
    flex: 1,
    minWidth: 0,
  },
  title: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.display,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  titleUpdate: {
    fontSize: 16,
    lineHeight: 24,
  },
  subtitle: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  linkRow: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 2,
  },
  linkText: {
    color: NexosTheme.primary,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  inputRow: {
    justifyContent: 'center',
  },
  input: {
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingEnd: 44,
    borderRadius: 16,
    backgroundColor: NexosTheme.surfaceLow,
    fontFamily: NexosFonts.mono,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'left',
    writingDirection: 'ltr',
    letterSpacing: 0,
  },
  eyeButton: {
    position: 'absolute',
    end: 4,
    top: 2,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorText: {
    color: NexosTheme.error,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  primaryButton: {
    flex: 1,
    height: 44,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: NexosTheme.primary,
  },
  primaryText: {
    color: NexosTheme.onPrimary,
    fontFamily: NexosFonts.semibold,
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  secondaryButton: {
    height: 44,
    paddingHorizontal: 16,
    borderRadius: 9999,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceHigh,
  },
  secondaryText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  disabled: {
    opacity: 0.45,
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
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.body,
    fontSize: 12,
    lineHeight: 17,
  },
});

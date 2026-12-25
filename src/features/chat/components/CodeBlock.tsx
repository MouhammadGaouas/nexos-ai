import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { NexosFonts, NexosTheme } from '@/constants/nexos-theme';
import { highlightCode } from '@/features/chat/utils/highlightCode';
import { useLanguage } from '@/i18n/LanguageProvider';

type CodeBlockProps = {
  code: string;
  language?: string;
};

const LTR_DIRECTION = { direction: 'ltr' as const };

export function CodeBlock({ code, language }: CodeBlockProps) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState(false);
  const resetTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { lines, languageLabel } = useMemo(() => highlightCode(code, language), [code, language]);

  useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await Clipboard.setStringAsync(code);
      setCopied(true);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 1800);
    } catch {
      return;
    }
  };

  return (
    <View testID="code-block" style={[styles.card, LTR_DIRECTION]}>
      <View style={styles.header}>
        <View style={styles.languageBadge}>
          <View style={styles.languageDot} />
          <Text style={styles.languageText}>{languageLabel.toUpperCase()}</Text>
        </View>
        <Pressable
          testID="code-copy"
          accessibilityRole="button"
          accessibilityLabel={
            copied ? t('codeBlock.copiedA11y') : t('codeBlock.copyA11y')
          }
          onPress={handleCopy}
          hitSlop={8}
          style={({ pressed }) => [styles.copyButton, pressed && styles.copyPressed]}>
          <MaterialIcons
            name={copied ? 'check' : 'content-copy'}
            size={14}
            color={NexosTheme.primary}
          />
          <AppText style={[styles.copyText, copied && styles.copiedText]}>
            {copied ? t('codeBlock.copied') : t('codeBlock.copy')}
          </AppText>
        </Pressable>
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        nestedScrollEnabled
        contentContainerStyle={styles.codeScroll}>
        <View style={styles.codeLines}>
          {lines.map((line, lineIndex) => (
            <Text key={lineIndex} selectable style={styles.codeLine}>
              {line.length
                ? line.map((segment, segmentIndex) => (
                    <Text key={segmentIndex} style={{ color: segment.color }}>
                      {segment.text}
                    </Text>
                  ))
                : ' '}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: NexosTheme.outlineVariant,
    backgroundColor: NexosTheme.surfaceContainer,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: NexosTheme.outlineVariant,
  },
  languageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  languageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: NexosTheme.primary,
  },
  languageText: {
    color: NexosTheme.onSurfaceVariant,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.6,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 8,
  },
  copyPressed: {
    opacity: 0.7,
  },
  copyText: {
    color: NexosTheme.primary,
    fontFamily: NexosFonts.medium,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  copiedText: {
    color: NexosTheme.primary,
  },
  codeScroll: {
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  codeLines: {
    flexDirection: 'column',
  },
  codeLine: {
    color: NexosTheme.onSurface,
    fontFamily: NexosFonts.mono,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
});

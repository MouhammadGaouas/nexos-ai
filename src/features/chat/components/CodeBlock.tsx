import Ionicons from '@expo/vector-icons/Ionicons';
import * as Clipboard from 'expo-clipboard';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { highlightCode } from '@/features/chat/utils/highlightCode';

type CodeBlockProps = {
  code: string;
  language?: string;
};

export function CodeBlock({ code, language }: CodeBlockProps) {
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
      // Clipboard access can be denied on web; keep the code visible for manual copy.
    }
  };

  return (
    <View testID="code-block" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.languageBadge}>
          <View style={styles.languageDot} />
          <Text style={styles.languageText}>{languageLabel.toUpperCase()}</Text>
        </View>
        <Pressable
          testID="code-copy"
          accessibilityRole="button"
          accessibilityLabel={copied ? 'Code copied' : 'Copy code'}
          onPress={handleCopy}
          hitSlop={8}
          style={({ pressed }) => [styles.copyButton, pressed && styles.copyPressed]}>
          <Ionicons
            name={copied ? 'checkmark' : 'copy-outline'}
            size={14}
            color={copied ? '#86EFAC' : MouhTheme.muted}
          />
          <Text style={[styles.copyText, copied && styles.copiedText]}>
            {copied ? 'Copied' : 'Copy'}
          </Text>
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
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.16)',
    backgroundColor: 'rgba(7, 4, 13, 0.86)',
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 12,
    paddingRight: 6,
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.07)',
    backgroundColor: 'rgba(255, 255, 255, 0.03)',
  },
  languageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  languageDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: MouhTheme.violetBright,
  },
  languageText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.bold,
    fontSize: 9,
    letterSpacing: 1.1,
  },
  copyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  copyPressed: {
    opacity: 0.7,
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
  },
  copyText: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.semibold,
    fontSize: 10.5,
  },
  copiedText: {
    color: '#86EFAC',
  },
  codeScroll: {
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  codeLines: {
    flexDirection: 'column',
  },
  codeLine: {
    color: '#E6DDF5',
    fontFamily: MouhFonts.mono,
    fontSize: 12.5,
    lineHeight: 19,
  },
});

import { useMemo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Renderer,
  useMarkdown,
  type MarkedStyles,
  type useMarkdownHookOptions,
} from 'react-native-marked';

import {
  localizeFontFamily,
  NexosFonts,
  NexosTheme,
} from '@/constants/nexos-theme';
import { CodeBlock } from '@/features/chat/components/CodeBlock';
import { preprocessTaskLists } from '@/features/chat/utils/highlightCode';
import { type Language } from '@/i18n/translations';

type MarkdownTheme = NonNullable<useMarkdownHookOptions['theme']>;
type MarkdownSize = 'md' | 'lg';

const MARKDOWN_THEME: MarkdownTheme = {
  colors: {
    text: NexosTheme.onSurface,
    link: NexosTheme.primary,
    border: NexosTheme.outlineVariant,
    code: NexosTheme.surfaceHigh,
  },
  spacing: { xs: 2, s: 4, m: 8, l: 12 },
};

function containsArabic(text: string): boolean {
  return /[\u0600-\u06FF]/.test(text);
}

function buildMarkdownStyles(
  rtl: boolean,
  fontLanguage: Language,
  size: MarkdownSize
): MarkedStyles {
  const font = (family: string) =>
    localizeFontFamily(family, fontLanguage) ?? family;
  const align = rtl
    ? ({ textAlign: 'right', writingDirection: 'rtl' } as const)
    : ({ textAlign: 'left', writingDirection: 'ltr' } as const);
  const headingSpacing = rtl ? 0 : -0.3;
  const bodySize = size === 'lg' ? 16 : 14;
  const bodyLineHeight = size === 'lg' ? 24 : 21;

  return {
    text: {
      color: NexosTheme.onSurface,
      fontFamily: font(NexosFonts.body),
      fontSize: bodySize,
      lineHeight: bodyLineHeight,
      letterSpacing: rtl ? 0 : undefined,
      ...align,
    },
    paragraph: {
      paddingVertical: 3,
    },
    strong: {
      color: NexosTheme.onSurface,
      fontFamily: font(NexosFonts.semibold),
      fontWeight: 'normal',
    },
    em: {
      fontStyle: 'italic',
    },
    strikethrough: {
      color: NexosTheme.onSurfaceVariant,
      textDecorationLine: 'line-through',
    },
    link: {
      color: NexosTheme.primary,
      fontFamily: font(NexosFonts.semibold),
      fontStyle: 'normal',
      textDecorationLine: 'underline',
    },
    h1: {
      color: NexosTheme.onSurface,
      fontFamily: font(NexosFonts.display),
      fontWeight: 'normal',
      fontSize: 24,
      lineHeight: 32,
      letterSpacing: headingSpacing,
      marginTop: 6,
      marginBottom: 4,
      paddingBottom: 0,
      borderBottomWidth: 0,
      ...align,
    },
    h2: {
      color: NexosTheme.onSurface,
      fontFamily: font(NexosFonts.display),
      fontWeight: 'normal',
      fontSize: 20,
      lineHeight: 28,
      letterSpacing: headingSpacing,
      marginTop: 6,
      marginBottom: 3,
      paddingBottom: 0,
      borderBottomWidth: 0,
      ...align,
    },
    h3: {
      color: NexosTheme.onSurface,
      fontFamily: font(NexosFonts.display),
      fontWeight: 'normal',
      fontSize: 18,
      lineHeight: 26,
      marginTop: 5,
      marginBottom: 2,
      ...align,
    },
    h4: {
      color: NexosTheme.onSurface,
      fontFamily: font(NexosFonts.display),
      fontWeight: 'normal',
      fontSize: 16,
      lineHeight: 24,
      marginTop: 4,
      marginBottom: 2,
      ...align,
    },
    h5: {
      color: NexosTheme.primary,
      fontFamily: font(NexosFonts.display),
      fontWeight: 'normal',
      fontSize: 15,
      lineHeight: 22,
      marginTop: 4,
      marginBottom: 2,
      ...align,
    },
    h6: {
      color: NexosTheme.onSurfaceVariant,
      fontFamily: font(NexosFonts.display),
      fontWeight: 'normal',
      fontSize: 14,
      lineHeight: 21,
      marginTop: 4,
      marginBottom: 2,
      ...align,
    },
    codespan: {
      color: NexosTheme.onPrimaryContainer,
      fontFamily: NexosFonts.mono,
      fontSize: 12.5,
      fontStyle: 'normal',
      fontWeight: 'normal',
      backgroundColor: NexosTheme.primaryContainer,
      borderWidth: 1,
      borderColor: NexosTheme.outlineVariant,
      borderRadius: 6,
      paddingHorizontal: 4,
      paddingVertical: 1,
      writingDirection: 'ltr',
    },
    blockquote: {
      borderStartColor: NexosTheme.primary,
      borderStartWidth: 3,
      borderRadius: 12,
      backgroundColor: NexosTheme.surfaceContainer,
      paddingStart: 12,
      paddingEnd: 8,
      paddingVertical: 4,
      marginVertical: 4,
      opacity: 1,
    },
    list: {
      paddingVertical: 2,
    },
    li: {
      color: NexosTheme.onSurface,
      fontFamily: font(NexosFonts.body),
      fontSize: bodySize,
      lineHeight: bodyLineHeight,
      flexShrink: 1,
      ...align,
    },
    hr: {
      borderBottomWidth: 1,
      borderBottomColor: NexosTheme.outlineVariant,
      marginVertical: 10,
    },
    table: {
      borderWidth: 1,
      borderColor: NexosTheme.outlineVariant,
      borderRadius: 12,
    },
    tableRow: {},
    tableCell: {
      padding: 8,
      ...align,
    },
    image: {
      borderRadius: 12,
    },
  };
}

class MarkdownRenderer extends Renderer {
  constructor() {
    super({ selectable: true });
  }

  code(text: string, language?: string): ReactNode {
    return <CodeBlock key={this.getKey()} code={text} language={language} />;
  }
}

type MarkdownMessageProps = {
  text: string;
  size?: MarkdownSize;
};

export function MarkdownMessage({ text, size = 'lg' }: MarkdownMessageProps) {
  const renderer = useMemo(() => new MarkdownRenderer(), []);
  const markdown = useMemo(() => preprocessTaskLists(text), [text]);
  const rtlText = useMemo(() => containsArabic(markdown), [markdown]);
  const fontLanguage: Language = rtlText ? 'ar' : 'en';
  const markdownStyles = useMemo(
    () => buildMarkdownStyles(rtlText, fontLanguage, size),
    [rtlText, fontLanguage, size]
  );
  const elements = useMarkdown(markdown, {
    renderer,
    styles: markdownStyles,
    theme: MARKDOWN_THEME,
  });

  return (
    <View style={[styles.container, { direction: rtlText ? 'rtl' : 'ltr' }]}>
      {elements}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexShrink: 1,
  },
});

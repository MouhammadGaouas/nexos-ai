import { useMemo, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  Renderer,
  useMarkdown,
  type MarkedStyles,
  type useMarkdownHookOptions,
} from 'react-native-marked';

import { MouhFonts, MouhTheme } from '@/constants/mouh-theme';
import { CodeBlock } from '@/features/chat/components/CodeBlock';
import { preprocessTaskLists } from '@/features/chat/utils/highlightCode';

type MarkdownTheme = NonNullable<useMarkdownHookOptions['theme']>;

const MARKDOWN_THEME: MarkdownTheme = {
  colors: {
    text: '#F5F0FF',
    link: '#FFFFFF',
    border: 'rgba(255, 255, 255, 0.12)',
    code: 'rgba(139, 92, 246, 0.16)',
  },
  spacing: { xs: 2, s: 4, m: 8, l: 12 },
};

const MARKDOWN_STYLES: MarkedStyles = {
  text: {
    color: '#F5F0FF',
    fontFamily: MouhFonts.regular,
    fontSize: 14,
    lineHeight: 21,
  },
  paragraph: {
    paddingVertical: 3,
  },
  strong: {
    color: '#FFFFFF',
    fontFamily: MouhFonts.bold,
    fontWeight: 'normal',
  },
  em: {
    fontStyle: 'italic',
  },
  strikethrough: {
    color: MouhTheme.muted,
    textDecorationLine: 'line-through',
  },
  link: {
    color: '#FFFFFF',
    fontFamily: MouhFonts.semibold,
    fontStyle: 'normal',
    textDecorationLine: 'underline',
  },
  h1: {
    color: '#FFFFFF',
    fontFamily: MouhFonts.extrabold,
    fontWeight: 'normal',
    fontSize: 21,
    lineHeight: 27,
    letterSpacing: -0.3,
    marginTop: 6,
    marginBottom: 4,
    paddingBottom: 0,
    borderBottomWidth: 0,
  },
  h2: {
    color: '#FFFFFF',
    fontFamily: MouhFonts.bold,
    fontWeight: 'normal',
    fontSize: 18,
    lineHeight: 24,
    marginTop: 6,
    marginBottom: 3,
    paddingBottom: 0,
    borderBottomWidth: 0,
  },
  h3: {
    color: '#FFFFFF',
    fontFamily: MouhFonts.bold,
    fontWeight: 'normal',
    fontSize: 16,
    lineHeight: 22,
    marginTop: 5,
    marginBottom: 2,
  },
  h4: {
    color: '#FFFFFF',
    fontFamily: MouhFonts.bold,
    fontWeight: 'normal',
    fontSize: 15,
    lineHeight: 21,
    marginTop: 4,
    marginBottom: 2,
  },
  h5: {
    color: MouhTheme.violetSoft,
    fontFamily: MouhFonts.bold,
    fontWeight: 'normal',
    fontSize: 14,
    lineHeight: 20,
    marginTop: 4,
    marginBottom: 2,
  },
  h6: {
    color: MouhTheme.muted,
    fontFamily: MouhFonts.bold,
    fontWeight: 'normal',
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
    marginBottom: 2,
  },
  codespan: {
    color: '#E9D5FF',
    fontFamily: MouhFonts.mono,
    fontSize: 12.5,
    fontStyle: 'normal',
    fontWeight: 'normal',
    backgroundColor: 'rgba(139, 92, 246, 0.18)',
    borderWidth: 1,
    borderColor: 'rgba(196, 181, 253, 0.16)',
    borderRadius: 5,
    paddingHorizontal: 4,
    paddingVertical: 1,
  },
  blockquote: {
    borderLeftColor: MouhTheme.violetBright,
    borderLeftWidth: 3,
    borderRadius: 8,
    backgroundColor: 'rgba(139, 92, 246, 0.10)',
    paddingLeft: 12,
    paddingRight: 8,
    paddingVertical: 4,
    marginVertical: 4,
    opacity: 1,
  },
  list: {
    paddingVertical: 2,
  },
  li: {
    color: '#F5F0FF',
    fontFamily: MouhFonts.regular,
    fontSize: 14,
    lineHeight: 21,
    flexShrink: 1,
  },
  hr: {
    borderBottomWidth: 1,
    borderBottomColor: MouhTheme.lineStrong,
    marginVertical: 10,
  },
  table: {
    borderWidth: 1,
    borderColor: MouhTheme.lineStrong,
    borderRadius: 10,
  },
  tableRow: {},
  tableCell: {
    padding: 8,
  },
  image: {
    borderRadius: 12,
  },
};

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
};

export function MarkdownMessage({ text }: MarkdownMessageProps) {
  const renderer = useMemo(() => new MarkdownRenderer(), []);
  const markdown = useMemo(() => preprocessTaskLists(text), [text]);
  const elements = useMarkdown(markdown, {
    renderer,
    styles: MARKDOWN_STYLES,
    theme: MARKDOWN_THEME,
  });

  return <View style={styles.container}>{elements}</View>;
}

const styles = StyleSheet.create({
  container: {
    flexShrink: 1,
  },
});

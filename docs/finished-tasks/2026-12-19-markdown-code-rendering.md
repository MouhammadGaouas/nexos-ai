# TASK: Professional Markdown and Code Rendering in Chat

Status: done
Priority: high
Created: 2026-12-19
Owner: AI

## Summary

Render chat messages as professional GitHub-flavored markdown with syntax-highlighted code blocks, language labels, copy buttons, selectable text, and tappable links.

## Motivation / Context

AI replies contain headings, lists, tables, links, and fenced code. The chat previously rendered every message as plain text. User chose (via pre-implementation questions):

- Markdown library + highlighter
- Full GFM + code (headings, bold/italic, strikethrough, lists, task lists, blockquotes, links, tables, inline code, fenced code)
- Code blocks with language label + copy button, syntax highlighting, horizontal scroll, monospace font
- Selectable text + tappable links

## Definition of Done

- [x] Chat bubbles render GFM markdown via `react-native-marked` with purple glass theme styles
- [x] Code blocks render with highlight.js syntax colors, language label, horizontal scroll, and Copy button with Copied feedback (`expo-clipboard`)
- [x] Common languages registered (JS/TS, Python, Java, Kotlin, Swift, C/C++/C#, Go, Rust, PHP, Ruby, Dart, Bash/Shell, JSON, YAML, XML/HTML, CSS, SQL, Markdown, GraphQL, Lua, R, Perl, Objective-C, Diff, Dockerfile, plaintext)
- [x] Task list checkboxes and GFM tables supported; task-list preprocessing skips fenced code
- [x] Selectable message text and tappable links (open in browser)
- [x] JetBrains Mono font loaded in `App.tsx` for code
- [x] System prompt asks the model to use clean Markdown and fenced code blocks
- [x] Lint passes (`npm run lint`)
- [x] Typecheck passes (`npx tsc --noEmit`)
- [x] Android + web exports succeed; highlight/preprocess logic verified with Node checks
- [x] Task file moved to `docs/finished-tasks/`

## Steps

1. Ask clarifying questions on renderer, feature scope, code UX, and interaction.
2. Install `react-native-marked`, `highlight.js`, `react-native-svg`, `expo-clipboard`, and JetBrains Mono font.
3. Build `highlightCode.ts` (registered languages, custom parser, task-list preprocess).
4. Build `CodeBlock.tsx` and `MarkdownMessage.tsx` with custom markdown renderer and theme styles.
5. Wire `MarkdownMessage` into `ChatScreen` bubbles; load mono font and update system prompt/docs.
6. Verify with lint, typecheck, exports, and Node checks.

## Notes / Decisions

- `react-native-marked` renders via `useMarkdown` hook (avoids nesting FlatList in the chat ScrollView).
- Auto-detection is only used when no known language tag is present and relevance >= 7; otherwise plain text, avoiding noisy highlighting on short snippets.
- Task lists are preprocessed to ☑/☐ outside fenced code blocks because react-native-marked drops marked checkbox tokens.
- JetBrains Mono Regular is used for code; highlighting is color-based only.

## Related Files

- `src/features/chat/components/MarkdownMessage.tsx`
- `src/features/chat/components/CodeBlock.tsx`
- `src/features/chat/utils/highlightCode.ts`
- `src/features/chat/screens/ChatScreen.tsx`
- `src/constants/mouh-theme.ts`
- `App.tsx`
- `src/services/ai/aiClient.ts`
- `docs/README.md`
- `package.json`, `app.json`

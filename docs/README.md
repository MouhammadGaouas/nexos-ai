# nexos-ai Documentation

Mobile app built with [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/), React Native, and inline tab navigation from `App.tsx`.

## Tech stack

- [Expo](https://expo.dev) ~58.1.5
- [React Native](https://reactnative.dev) 0.88.2
- [React](https://react.dev) 19.3.0
- [TypeScript](https://www.typescriptlang.org) ~6.0.3
- [expo-secure-store](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/) ~58.0.4 (stores the user's OpenRouter and Gemini API keys)
- [Markdown](https://www.npmjs.com/package/react-native-marked) `react-native-marked` + [highlight.js](https://highlightjs.org) for chat markdown and code highlighting
- [expo-clipboard](https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/) ~58.0.4 for code block Copy buttons
- [expo-localization](https://docs.expo.dev/versions/v58.0.0/sdk/localization/) ~58.0.5 for the device-language default
- [expo-sqlite](https://docs.expo.dev/versions/v58.0.0/sdk/sqlite/) ~58.0.20 for on-device SQLite storage of memories and chat history
- [@expo/vector-icons](https://docs.expo.dev/guides/icons/) `MaterialIcons` for all icons
- Google Fonts packages for Crimson Pro (display), Commissioner (English body), Spline Sans Mono (code), Noto Naskh Arabic (Arabic display), and Noto Sans Arabic (Arabic body)

## Visual style

Flat navy/indigo interface:

- Deep navy background (`#0D0E14`) with flat surface-container cards, one-pixel outlines, and no gradients, glass effects, or ambient decoration
- Primary indigo actions and text accents, with MaterialIcons throughout
- Flat bottom tab bar with a simple active indicator
- Typography loaded in `App.tsx`: Crimson Pro for editorial/display headings, Commissioner for English UI/body, Spline Sans Mono for code and technical LTR text, and Noto Naskh Arabic / Noto Sans Arabic for Arabic text
- Chat messages render GitHub-flavored markdown (headings, lists, task lists, tables, blockquotes, links, inline code) and syntax-highlighted code blocks with language labels and Copy buttons
- The Chat header has **History** and **New chat** buttons. New chat opens a fresh empty conversation while keeping past conversations saved; History opens a bottom sheet listing saved conversations with auto-generated titles, last-message previews, and delete confirmation. Both buttons are disabled while Nexos AI is replying
- The model pill above the Chat composer opens the shared model picker so the active provider's model can be switched from Chat or Settings; without an API key it still shows the default option and a hint to add a key
- Color, spacing, radius, and font tokens live in `src/constants/nexos-theme.ts`; `src/constants/mouh-theme.ts` only re-exports them for compatibility

## Project structure

```
src/
├── components/
│   ├── ui/                       # Shared presentational components
│   │   ├── AppText.tsx           # Localized/RTL-aware text wrapper
│   │   ├── Empty.tsx
│   │   ├── Input.tsx
│   │   ├── PageHeader.tsx        # Shared screen header with optional action
│   │   └── QuickAddRow.tsx       # Inline add form for memories
│   └── layout/
│       └── TabBar.tsx            # Flat bottom tab bar
├── features/                     # Feature-based modules
│   ├── dashboard/
│   │   └── screens/
│   │       └── DashboardScreen.tsx
│   ├── chat/
│   │   ├── components/
│   │   │   ├── ApiKeyPanel.tsx       # BYOK OpenRouter / Gemini key form
│   │   │   ├── ChatHistorySheet.tsx  # Saved conversations bottom sheet
│   │   │   ├── CodeBlock.tsx         # Highlighted code card + copy button
│   │   │   ├── MarkdownMessage.tsx   # GFM markdown renderer for chat bubbles
│   │   │   └── ModelPickerSheet.tsx  # Shared searchable model bottom sheet
│   │   ├── hooks/
│   │   │   ├── useChatHistory.ts     # Conversation list, opening, saving, deleting
│   │   │   └── useModelOptions.ts    # Loads provider models + retry state
│   │   ├── screens/
│   │   │   └── ChatScreen.tsx
│   │   └── utils/
│   │       └── highlightCode.ts      # highlight.js setup + task-list preprocess
│   ├── memory/
│   │   ├── screens/
│   │   │   └── MemoryScreen.tsx
│   │   └── hooks/
│   │       └── use-memory.ts
│   └── settings/
│       └── screens/
│           └── SettingsScreen.tsx   # Language, AI provider, API key + model selector
├── constants/
│   ├── defaults.ts               # First-run and legacy-fallback sample data
│   ├── nexos-theme.ts            # Nexos AI colors, spacing, radii, and fonts
│   └── mouh-theme.ts             # Compatibility re-exports of Nexos theme
├── i18n/
│   ├── index.ts                    # Runtime translator + interpolation
│   ├── LanguageProvider.tsx        # Language state, RTL flag, direction, persistence
│   └── translations.ts             # English/Arabic UI dictionary + keys
├── services/
│   ├── ai/
│   │   ├── aiClient.ts             # Chat entry point + OpenRouter client + prompt builder
│   │   ├── geminiClient.ts         # Native Google Gemini client + key validation/errors
│   │   └── models.ts               # Live model catalog fetch/filter (OpenRouter + Gemini)
│   └── storage/
│       ├── apiKeyStorage.ts         # SecureStore wrapper (native, per provider)
│       ├── apiKeyStorage.web.ts     # AsyncStorage fallback (web, per provider)
│       ├── database.ts              # SQLite connection, schema migrations, seeding
│       ├── repositories.ts          # Row-level CRUD for memories and conversations
│       ├── languageStorage.ts       # Selected app language persistence
│       ├── modelStorage.ts          # Selected chat model persistence (per provider)
│       ├── providerStorage.ts       # Selected AI provider persistence
│       └── asyncStorage.ts          # Legacy `mouh-ai-v1` blob loader for one-time migration
├── types/
│   └── index.ts                    # Shared TypeScript types
└── utils/
    ├── confirm.ts                  # Cross-platform destructive confirm
    └── uid.ts                      # ID generation + storage key
```

App entry point: `App.tsx` (root) — manages global state, tab navigation, and persisted chat conversations.

## Routes

Nexos AI uses inline tab navigation rather than file-based routes:

| Tab | Screen | Description |
|-----|--------|-------------|
| Home | `src/features/dashboard/screens/DashboardScreen.tsx` | Chat entry and role-play practice scenarios |
| Memory | `src/features/memory/screens/MemoryScreen.tsx` | Personal memory storage |
| Chat | `src/features/chat/screens/ChatScreen.tsx` | AI companion chat + model switcher + history sheet + New chat |
| Settings | `src/features/settings/screens/SettingsScreen.tsx` | Language toggle, AI provider selector (OpenRouter / Gemini), per-provider API key + model selector |

## Getting started

```bash
# Install dependencies
npm install

# Start the dev server
npx expo start

# Platform-specific
npx expo start --android
npx expo start --ios
npx expo start --web
```

## AI chat setup (bring your own OpenRouter or Gemini key)

The Chat tab calls the selected provider's API directly from the app using an API key the user pastes into the Settings tab. No backend server, deployment, or build-time env var is required.

1. Open **Settings → AI provider** and choose **OpenRouter** or **Gemini**.
2. Add a key for the active provider:
   - **OpenRouter:** create a key at https://openrouter.ai/keys (set a credit limit on the key) and paste it into the **Connect OpenRouter** panel.
   - **Gemini:** create a key at https://aistudio.google.com/apikey and paste it into the **Connect Gemini** panel. Both legacy `AIza...` keys and new `AQ....` auth keys are accepted; newly created keys can take up to a minute to become active.
3. Tap **Save key**.
4. Optionally pick a model under **Chat model** in Settings or by tapping the model pill above the Chat composer, then send a message.

How it works:

- Each provider has its own saved API key and selected model. Keys are stored on the device with `expo-secure-store` (Android Keystore / iOS Keychain) on native and `AsyncStorage` on web; switching providers keeps both providers' keys and models. Removing a key resets only that provider's model to its default.
- The active provider is saved in `AsyncStorage` (`mouh-ai-provider`) and restored on launch.
- **OpenRouter:** requests go to `https://openrouter.ai/api/v1/chat/completions` with the key in the `Authorization` header. The default model is `openrouter/free`, OpenRouter's router that automatically picks an available free model for each request. Free models have rate limits (typically 20 requests/min and 50 requests/day without credits; 1,000/day after a one-time credit purchase). Rate-limit (429) errors are explained specifically: daily free-model caps show the 00:00 UTC reset and credits option, per-minute caps show the wait time, and provider-level limits suggest retrying or switching models. Brief transient 429s are retried automatically with backoff using OpenRouter's `Retry-After` / `X-RateLimit-Reset` hints; daily caps are never retried.
- **Gemini:** requests go to the native Gemini API (`POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`) with the key in the `x-goog-api-key` header (not `Authorization: Bearer`, which rejects new `AQ.` auth keys). The default model is `gemini-flash-latest`. Gemini 429s are retried up to twice when `Retry-After` or `RetryInfo.retryDelay` is 8 seconds or less; daily quota errors are never retried.
- Gemini requests do not send `temperature` (sampling parameters are deprecated on the newest models). Gemini 3+ models (and `*-latest` aliases) request `thinkingConfig.thinkingLevel = "low"`; Gemini 2.5 and earlier omit thinking config because they reject `thinkingLevel` and deprecate `thinkingBudget` on newer models. `thought: true` response parts are ignored.
- Settings shows a **Chat model** selector and the Chat model pill opens the same searchable bottom sheet for the active provider (via `useModelOptions` + `ModelPickerSheet`), always offering its default option plus live models:
  - **OpenRouter** loads `/api/v1/models`, keeps only models with $0 prompt and completion pricing, and offers **Auto (Free router)** plus each free model.
  - **Gemini** loads `GET /v1beta/models?pageSize=1000` with `x-goog-api-key`, keeps `gemini-*` models that support `generateContent`, excludes image/audio/TTS/live/embedding/robotics/computer-use/thinking variants, and offers **Gemini Flash (latest)** plus each chat-capable model.
- The selected model is saved per provider on device and shown in the Chat pill above the composer; tapping it switches models. Without an API key the picker still opens with the default option and a hint to add a key in Settings.
- The chat sends the last 20 messages plus saved memories as context. For Gemini, assistant history maps to the `model` role, consecutive same-role messages are merged, and leading non-user messages are dropped.
- Tap **New chat** in the Chat header to start a fresh empty conversation without confirmation; unsent draft text is cleared, while past conversations, the saved API key, and memories remain. The button is disabled while a reply is being generated.
- Chat history is saved in SQLite as multiple conversations. A conversation is created on the first sent message and titled automatically from that message. Tap **History** in the Chat header to open a bottom sheet of saved conversations (newest first) with a last-message preview; tap one to reopen it, or use its delete button (with confirmation) to remove it and its messages. On app launch the most recent conversation is reopened automatically.
- Replies render GitHub-flavored markdown with selectable text and tappable links; fenced code blocks are syntax-highlighted (highlight.js, common languages registered) with a language label, horizontal scroll, and a Copy button. The system prompt asks the model to use clean Markdown and fenced code blocks.
- Each user pays for their own OpenRouter usage. Use **Change** / **Remove** in the Settings tab to replace or delete the key.
- No API key is bundled in the app. Expo Go includes `expo-secure-store`, so no development build is needed for key storage.

### Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Your OpenRouter API key is invalid or revoked` | Check the key at https://openrouter.ai/keys and update it in **Settings**. |
| `Your OpenRouter account is out of credits` | Add credits to OpenRouter or paste a key with available credits. |
| `Can't reach OpenRouter` | Check the device's internet connection and try again. |
| `Daily free-model request limit reached` | The free-model cap (50/day, or 1,000/day after buying at least 10 credits) resets at 00:00 UTC. Wait for the reset or add credits at https://openrouter.ai. |
| `Free models are limited to 20 requests per minute` | Wait the shown number of seconds, then resend. |
| `The model provider is temporarily rate-limited` | Retry shortly or pick another free model in **Settings → Chat model**. |
| `OpenRouter rate-limited the request` | Wait a moment and resend the message. |
| Key missing after reinstalling on Android / clearing browser data | Paste the key again; SecureStore data is cleared on Android uninstall. |
| `Enter a valid OpenRouter key` | Keys start with `sk-or-v1-` — copy the full key without extra spaces. |
| `Couldn't load free models` or empty model list | Check the internet connection and tap **Retry** in the model picker. **Auto (Free router)** always remains available. |
| `Your Google Gemini API key is invalid or not active yet` | Copy the key from https://aistudio.google.com/apikey without extra spaces, update it in **Settings**, and wait up to a minute for a new key to activate. |
| `Gemini daily request limit reached` | The Gemini free-tier daily quota resets at midnight Pacific time. Wait for the reset or pick another Gemini model in **Settings**. |
| `Gemini rate-limited the request` | Wait a moment and resend, or choose another Gemini model in **Settings**. |
| `That Gemini model is unavailable` | Pick another model in **Settings → Chat model** (or **Gemini Flash (latest)**). |
| `Gemini blocked this response` | Rephrase the message; safety filters blocked the reply. |
| `Can't reach Google Gemini` | Check the device's internet connection and try again. |
| `Enter a valid Google Gemini API key` | Paste the full key (legacy `AIza...` or new `AQ....`) without spaces. |
| `Couldn't load Gemini models` or empty model list | Check the internet connection and tap **Retry** in the model picker. **Gemini Flash (latest)** always remains available. |

Nexos AI chat is conversation-only. Saved memories provide context, and chat cannot modify memories or access the device, calendar, web, or accounts.

## Local data storage (SQLite)

- Memories are stored on device in a SQLite database (`mouh-ai.db`) through `expo-sqlite` (`src/services/storage/database.ts` and `repositories.ts`). Adding a memory inserts one row instead of rewriting the whole dataset.
- Schema v5 is created through `PRAGMA user_version` migrations; native builds use WAL journal mode. Tables: `memories`, `meta` for seeding state, `conversations` (`id`, `title`, `created_at`, `updated_at`), and `chat_messages` (`id`, `conversation_id`, `role`, `text`, `created_at`) with a cascading foreign key and indexes for conversation listing/message ordering.
- On first launch the database is seeded from `src/constants/defaults.ts`. If an older app version left data in the AsyncStorage blob `mouh-ai-v1`, saved memories are imported once into SQLite and the legacy key is removed; legacy tasks and goals are discarded.
- Conversations and messages persist across restarts. **New chat** starts a new unsaved conversation (nothing is persisted until the first message is sent); deleting a conversation removes its messages too. Memories persist independently.
- API keys stay in `expo-secure-store` (AsyncStorage on web) and are never written to SQLite. Small settings (provider, model, language) remain in AsyncStorage.
- **Web:** `expo-sqlite` runs on a wasm build and requires `SharedArrayBuffer`. `metro.config.js` adds `wasm` assets and sets `Cross-Origin-Embedder-Policy: credentialless` / `Cross-Origin-Opener-Policy: same-origin` headers for the dev server. A production web host must send those same headers.

## Localization (English / Arabic)

- The app UI supports **English** and **العربية**. On first launch it follows the device language (Arabic when the device locale starts with `ar`, otherwise English).
- A manual **English / العربية** toggle lives in **Settings → Language**. The choice is persisted in `AsyncStorage` under `mouh-ai-language`, and applies immediately without reloading the app.
- All UI labels, placeholders, buttons, alerts, accessibility labels, and app/service error messages are translated. **AI replies, the system prompt, seeded sample content, and dashboard scenario prompts stay in English** (AI replies may still be Arabic if the model chooses).
- Full RTL support: root layout direction flips, logical `start`/`end` spacing is used, navigation arrows/chevrons mirror, the tab bar reverses, and modals render RTL. Code blocks, code lines, and API key input stay LTR; markdown detects Arabic content and applies RTL alignment/fonts while English content remains LTR.
- Arabic UI uses **Noto Sans Arabic** (400/500/600) and **Noto Naskh Arabic** (600) for display headings via `localizeFontFamily`; Spline Sans Mono remains for code and technical LTR strings keep Commissioner and Crimson Pro.
- Direction is controlled through `LanguageProvider` (`src/i18n/LanguageProvider.tsx`) and per-view `direction` styles rather than `I18nManager.forceRTL`, so switching works immediately in Expo Go and on web (where `<html lang/dir>` is also updated).
- Translation keys live in `src/i18n/translations.ts`; use `t(key, params)` from `useLanguage()` in components and runtime `t()` from `@/i18n` in services/utilities.

## Available scripts

| Script | Command | Description |
|--------|---------|-------------|
| `start` | `expo start` | Start the dev server |
| `android` | `expo start --android` | Open on Android emulator |
| `ios` | `expo start --ios` | Open on iOS simulator |
| `web` | `expo start --web` | Open in browser |
| `lint` | `expo lint` | Run ESLint |
| `typecheck` | `tsc --noEmit` | Type-check the project |

## Native modules

`expo-secure-store`, `expo-sqlite`, `expo-clipboard`, `expo-localization`, and `react-native-svg` are included in Expo Go, so the current app runs there without a custom build. After adding any other library with native code, a development build is required:

```bash
npx expo run:android
npx expo run:ios
# or via EAS
bunx eas-cli build --profile development
```

See [AGENTS.md](../AGENTS.md) for project conventions and rules.

## Contributing

1. Follow the conventions in `AGENTS.md`.
2. Run `npm run lint` and `npx tsc --noEmit` before opening a PR.
3. Keep non-route code (components, hooks, utils) outside `src/app/`.
4. Feature code goes in `src/features/<feature>/`; shared UI in `src/components/ui/`.
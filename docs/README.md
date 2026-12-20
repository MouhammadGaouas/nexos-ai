# nexos-ai Documentation

Mobile app built with [Expo SDK 58](https://docs.expo.dev/versions/v58.0.0/) and [Expo Router](https://docs.expo.dev/router/introduction).

## Tech stack

- [Expo](https://expo.dev) ~58.1.4
- [Expo Router](https://docs.expo.dev/router/introduction) ~58.1.1
- [React Native](https://reactnative.dev) 0.88.2
- [React](https://react.dev) 19.3.0
- [TypeScript](https://www.typescriptlang.org) ~6.0.3
- [expo-secure-store](https://docs.expo.dev/versions/v58.0.0/sdk/securestore/) ~58.0.4 (stores the user's OpenRouter key)
- [Markdown](https://www.npmjs.com/package/react-native-marked) `react-native-marked` + [highlight.js](https://highlightjs.org) for chat markdown and code highlighting
- [expo-clipboard](https://docs.expo.dev/versions/v58.0.0/sdk/clipboard/) ~58.0.4 for code block Copy buttons

## Visual style

Purple glassmorphism chat UI:

- Deep purple gradient background with ambient glows and a wireframe mesh (`src/components/layout/AmbientBackground.tsx`)
- Translucent glass cards and violet gradient CTAs (`src/components/ui/GradientButton.tsx`)
- Floating glass tab bar with an active pill (`src/components/layout/TabBar.tsx`)
- Manrope typography loaded in `App.tsx`, JetBrains Mono for code blocks, icons from Ionicons
- Chat messages render GitHub-flavored markdown (headings, lists, task lists, tables, blockquotes, links, inline code) and syntax-highlighted code blocks with language labels and Copy buttons
- The Chat header has a **New chat** button that immediately resets the conversation to the welcome message and clears the draft (tasks, goals, memories, and API key are kept); it is disabled while Mouh AI is replying
- Local generated assets in `assets/images/`: `mesh-blob.png`, `orb.png`, `glow.png`, `avatar-flag.png`
- Color and font tokens live in `src/constants/mouh-theme.ts`

## Project structure

```
src/
├── app/                          # Expo Router starter (file-based routes)
│   ├── _layout.tsx
│   ├── index.tsx
│   └── explore.tsx
├── components/
│   ├── ui/                       # Shared presentational components
│   │   ├── Button.tsx
│   │   ├── Card.tsx
│   │   ├── Empty.tsx
│   │   ├── GoalCard.tsx
│   │   ├── GradientButton.tsx    # Violet gradient pill CTA with orb
│   │   ├── Input.tsx
│   │   ├── Orb.tsx               # Glossy generated orb image
│   │   ├── ProgressBar.tsx
│   │   └── TaskItem.tsx
│   └── layout/                   # Layout shells
│       ├── AmbientBackground.tsx # Gradient, glows, wireframe mesh
│       ├── ScreenContainer.tsx
│       └── TabBar.tsx
│   ├── animated-icon.tsx         # Animated splash/logo
│   ├── animated-icon.web.tsx
│   ├── external-link.tsx
│   ├── hint-row.tsx
│   ├── themed-text.tsx
│   ├── themed-view.tsx
│   └── web-badge.tsx
├── features/                     # Feature-based modules
│   ├── dashboard/
│   │   ├── screens/
│   │   │   └── DashboardScreen.tsx
│   ├── chat/
│   │   ├── components/
│   │   │   ├── ApiKeyPanel.tsx      # BYOK OpenRouter key form
│   │   │   ├── CodeBlock.tsx        # Highlighted code card + copy button
│   │   │   └── MarkdownMessage.tsx  # GFM markdown renderer for chat bubbles
│   │   ├── screens/
│   │   │   └── ChatScreen.tsx
│   │   └── utils/
│   │       └── highlightCode.ts     # highlight.js setup + task-list preprocess
│   ├── tasks/
│   │   ├── screens/
│   │   │   └── TasksScreen.tsx
│   │   └── hooks/
│   │       └── use-tasks.ts
│   ├── goals/
│   │   ├── screens/
│   │   │   └── GoalsScreen.tsx
│   │   └── hooks/
│   │       └── use-goals.ts
│   ├── memory/
│   │   ├── screens/
│   │   │   └── MemoryScreen.tsx
│   │   └── hooks/
│   │       └── use-memory.ts
│   ├── settings/
│   │   └── screens/
│   │       └── SettingsScreen.tsx   # API key + free model selector
├── constants/
│   ├── theme.ts                  # Expo starter theme
│   └── mouh-theme.ts             # Mouh AI color palette
├── hooks/
│   ├── use-color-scheme.ts
│   ├── use-color-scheme.web.ts
│   └── use-theme.ts
├── services/
│   ├── ai/
│   │   ├── aiClient.ts             # Direct OpenRouter client + prompt builder
│   │   └── models.ts               # Live free-model catalog fetch/filter
│   └── storage/
│       ├── apiKeyStorage.ts         # SecureStore wrapper (native)
│       ├── apiKeyStorage.web.ts     # AsyncStorage fallback (web)
│       ├── modelStorage.ts          # Selected chat model persistence
│       └── asyncStorage.ts         # AsyncStorage persistence service
├── types/
│   └── index.ts                    # Shared TypeScript types
├── utils/
│   ├── confirm.ts                  # Cross-platform destructive confirm
│   └── uid.ts                      # ID generation + storage key
└── global.css                      # Global styles
```

App entry point: `App.tsx` (root) — manages global state, persistence, and tab navigation.

## Routes

The Mouh AI app uses inline tab navigation (not file-based routes):

| Tab | Screen | Description |
|-----|--------|-------------|
| Home | `src/features/dashboard/screens/DashboardScreen.tsx` | Command center with progress + quick views |
| Tasks | `src/features/tasks/screens/TasksScreen.tsx` | Task creation, toggle, deletion |
| Goals | `src/features/goals/screens/GoalsScreen.tsx` | Goal progress tracking |
| Memory | `src/features/memory/screens/MemoryScreen.tsx` | Personal memory storage |
| Chat | `src/features/chat/screens/ChatScreen.tsx` | AI companion chat + New chat reset |
| Settings | `src/features/settings/screens/SettingsScreen.tsx` | OpenRouter API key management + free model selector |

Expo Router starter routes (`src/app/`):

| Route | File | Description |
|-------|------|-------------|
| `/` | `src/app/index.tsx` | Expo welcome screen |
| `/explore` | `src/app/explore.tsx` | Expo explore screen |

Layout is defined in `src/app/_layout.tsx`.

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

## AI chat setup (bring your own OpenRouter key)

The Chat tab calls the [OpenRouter](https://openrouter.ai) API directly from the app using an API key the user pastes into the Settings tab. No backend server, deployment, or build-time env var is required.

1. Create an OpenRouter API key at https://openrouter.ai/keys (set a credit limit on the key).
2. Open the Settings tab, paste the key into the **Connect OpenRouter** panel, and tap **Save key**.
3. Return to Chat and send a message.

How it works:

- The key is stored on the device with `expo-secure-store` (Android Keystore / iOS Keychain) on native and `AsyncStorage` on web.
- Requests go only to `https://openrouter.ai/api/v1/chat/completions` with the key in the `Authorization` header.
- The default model is `openrouter/free`, OpenRouter's router that automatically picks an available free model for each request. Free models have rate limits (typically 20 requests/min and 50 requests/day without credits; 1,000/day after a one-time credit purchase).
- After saving a key, Settings shows a **Chat model** selector. It loads OpenRouter's live model list (`/api/v1/models`), keeps only models with $0 prompt and completion pricing, and offers **Auto (Free router)** plus each free model in a searchable modal. The default is Auto.
- The selected model is saved on device; Chat shows its name above the composer. Removing the API key resets the selection to Auto and clears the saved model.
- The chat sends the last 20 messages plus saved tasks, goals, and memories as context.
- Tap **New chat** in the Chat header to clear the conversation back to the welcome message without confirmation; unsent draft text is cleared, while the saved API key, tasks, goals, and memories remain. The button is disabled while a reply is being generated.
- Replies render GitHub-flavored markdown with selectable text and tappable links; fenced code blocks are syntax-highlighted (highlight.js, common languages registered) with a language label, horizontal scroll, and a Copy button. The system prompt asks the model to use clean Markdown and fenced code blocks.
- Each user pays for their own OpenRouter usage. Use **Change** / **Remove** in the Settings tab to replace or delete the key.
- No API key is bundled in the app. Expo Go includes `expo-secure-store`, so no development build is needed for key storage.

### Troubleshooting

| Symptom | Fix |
|---------|-----|
| `Your OpenRouter API key is invalid or revoked` | Check the key at https://openrouter.ai/keys and update it in **Settings**. |
| `Your OpenRouter account is out of credits` | Add credits to OpenRouter or paste a key with available credits. |
| `Can't reach OpenRouter` | Check the device's internet connection and try again. |
| `OpenRouter rate-limited the request` | Wait a moment and resend the message. |
| Key missing after reinstalling on Android / clearing browser data | Paste the key again; SecureStore data is cleared on Android uninstall. |
| `Enter a valid OpenRouter key` | Keys start with `sk-or-v1-` — copy the full key without extra spaces. |
| `Couldn't load free models` or empty model list | Check the internet connection and tap **Retry** in the model picker. **Auto (Free router)** always remains available. |

AI tool actions (editing app data) are not enabled in this version.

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

`expo-secure-store`, `expo-clipboard`, and `react-native-svg` are included in Expo Go, so the current app runs there without a custom build. After adding any other library with native code, a development build is required:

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
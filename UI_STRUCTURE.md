# UI Structure Report — nexos-ai (Mouh AI)

> Analysis of the current application UI, prepared as context for redesign in Google Stitch.
> Source of truth: current workspace source code (December 2026). This document describes the existing interface only; it does not propose changes.

---

## 1. Application Overview

### 1.1 Product Snapshot

| Attribute | Current state |
|---|---|
| Project / package name | `nexos-ai` |
| In-app assistant name | **Mouh AI** (appears in chat header, AI message labels, system copy) |
| Platform | Expo SDK 58 / React Native 0.88.2 / React 19.3.0; runs on Android, iOS, and web (`react-native-web`) |
| Entry point | Root `App.tsx` (not Expo Router; see constraints) |
| Navigation model | Single-page shell with 6 in-memory tabs; no URL routes, no stack navigator, no sidebar |
| Visual style | Dark, purple glassmorphism with ambient glows, translucent cards, gradient CTAs, floating bottom tab bar |
| Theme mode | Dark only (`userInterfaceStyle: "dark"`, background `#0A0512`) |
| Orientation | Portrait-locked in `app.json` for native |
| Languages | English and Arabic, full RTL layout and Arabic typography support |
| Data ownership | Local-first; user brings their own OpenRouter or Google Gemini API key |
| Accounts / auth | None. Single local user, no sign-in, no user roles or permissions |

### 1.2 Purpose and Target Users

The app is a personal AI companion and light productivity workspace. Its UI positions Mouh AI as a conversational assistant combined with tasks, goals, and personal memory. The Home screen frames usage around conversation and role-play practice (job interview, presentation, pitching an idea).

Target user (as expressed by the UI and copy):

- An individual using their own OpenRouter or Gemini API key ("BYOK").
- Mobile-first user who wants a private, on-device record of tasks, goals, and memories.
- User who may work in English or Arabic.
- Privacy-conscious user: API keys and personal data notes state that keys and memories stay on the device and requests go directly to the AI provider.

### 1.3 Main Features

| Feature | What exists in the UI |
|---|---|
| Home dashboard | Greeting, headline, primary "Start Now" CTA, three role-play scenario shortcuts that prefill the Chat composer, and an "For extra practice" shortcut |
| AI chat | Streaming-style conversation view (non-streaming request with "thinking" indicator), markdown rendering, syntax-highlighted code blocks with Copy, task-creation confirmation chips, New chat reset, error banner, model label, disclaimer |
| Tasks | Add task form, task list with checkboxes, completion count, delete with confirmation, empty state; tasks can also be created from Chat by the AI |
| Goals | Goal cards with title, percentage pill, progress bar, and −5/+5 adjustment controls; informational note card |
| Memory | Add/remove personal memory items, privacy note, empty state; saved memories are sent as AI context |
| Settings | Language selector (English/العربية), AI provider selector (OpenRouter/Gemini), per-provider API key connection/change/removal, per-provider chat model picker in a searchable bottom sheet |
| Persistence | Tasks, goals, memories in SQLite; language, provider, model selections in AsyncStorage; API keys in SecureStore (AsyncStorage on web); chat messages in memory only |

### 1.4 Primary User Workflows

1. **Open app → Home.** App lands on the Home tab. Background ambient glows are always visible; the wireframe mesh is shown only on Home.
2. **Start a conversation.** From Home, "Start Now" opens Chat. No key is required to navigate; sending without a key shows an inline error in Chat that directs the user to Settings.
3. **Start from a scenario.** Tapping a Role-Play row fills the Chat draft with a fixed English prompt and switches to Chat. The user can edit or send.
4. **Connect AI provider.** Settings → choose OpenRouter or Gemini → paste an API key → Save key → optionally pick a model → return to Chat.
5. **Chat and create tasks.** User sends a message. AI reply renders as markdown. If the AI invokes task creation, new tasks appear as chips in the assistant bubble and in the Tasks tab. User can start a new empty chat at any time.
6. **Manage tasks.** Add via input or `＋`, toggle completion, delete via row's ellipsis button with confirmation.
7. **Track goals.** Increase or decrease progress by 5 percentage points per tap.
8. **Manage memory.** Add a memory entry, remove entries with confirmation.
9. **Switch language.** Settings → language card → English/العربية. UI translates immediately, layout flips to RTL for Arabic, and the choice persists.

### 1.5 Roles and Permissions

There are no application-level roles, accounts, or permission gates. Every screen and every setting is available to the single local user at all times. The only capability boundary is the external AI provider credential: Chat cannot send without a valid saved key for the active provider. Both provider keys and model choices are stored independently, so switching providers preserves the other provider's configuration.

---

## 2. Navigation Structure

### 2.1 Global Shell

```
App
└── SafeAreaProvider
    └── LanguageProvider
        └── AppShell
            ├── StatusBar (light)
            ├── AmbientBackground (absolute fill; mesh on Home only)
            ├── Body (paddingTop = safe-area top)
            │   └── Active screen (one of six, conditional render)
            └── TabBar (floating glass bar, bottom, above safe-area bottom)
```

- **No sidebar, no top app bar, no drawer, no hamburger menu, no stack header, no nested navigator.**
- Every screen supplies its own in-content heading block (eyebrow / title / subtitle), except Home's hero layout.
- Navigation is controlled by local state in `App.tsx`: `tab: TabName`, default `'Home'`.
- Screens are **conditionally mounted** (`tab === 'X' && <Screen />`), not kept mounted. App-level state survives tab switches, but screen-local state does not (for example, Settings' key-editing mode, open model picker, search query, and fetched model list reset after leaving Settings).
- Tab names/keys: `'Home' | 'Chat' | 'Tasks' | 'Goals' | 'Memory' | 'Settings'`.
- The app does **not** persist or restore the selected tab; it always starts on Home.

### 2.2 Bottom Tab Bar

A single floating, translucent, rounded bar fixed below the screen body. It is always visible, including over Chat composer/disclaimer area (Chat's disclaimer is inside the screen container just above the bar).

**Tab order, labels, and icons:**

| Order | Tab key | English label | Arabic label | Inactive icon | Active icon |
|---|---|---|---|---|---|
| 1 | `Home` | Home | الرئيسية | `home-outline` | `home` |
| 2 | `Chat` | Chat | المحادثة | `chatbubble-ellipses-outline` | `chatbubble-ellipses` |
| 3 | `Tasks` | Tasks | المهام | `checkmark-circle-outline` | `checkmark-circle` |
| 4 | `Goals` | Goals | الأهداف | `flag-outline` | `flag` |
| 5 | `Memory` | Memory | الذاكرة | `sparkles-outline` | `sparkles` |
| 6 | `Settings` | Settings | الإعدادات | `settings-outline` | `settings` |

**Bar structure and styling:**

- Wrapper: horizontal padding 12, top padding 6, bottom padding `max(safeArea.bottom, 12)`.
- Container: 6 equal-flex items in one row; padding 6; radius 24; 1 px border `rgba(255,255,255,0.14)`; dark purple diagonal gradient (`rgba(38,24,60,0.94)` → `rgba(16,10,26,0.97)`) plus a white top sheen; black shadow (opacity 0.45, radius 18, offset y 10) and Android elevation 14.
- Tab item: column layout, centered, icon 16 px, label below, gap 3, padding vertical 7 / horizontal 2, radius 18, transparent 1 px border.
- Active item: background `rgba(139,92,246,0.22)`, border `rgba(196,181,253,0.30)`, violet glow shadow (opacity 0.35, radius 10, y 4), filled icon, white label.
- Inactive item: `MouhTheme.mutedDim` icon/label.
- Label typography: 9 px semibold, single line, 10 px / line-height 14 in RTL; letter spacing 0.
- Accessibility: each item is a button with translated accessibility label and `accessibilityState.selected`; test IDs `tab-home`, `tab-chat`, `tab-tasks`, `tab-goals`, `tab-memory`, `tab-settings`.
- In RTL, the root direction flips and tab order mirrors; the underlying `TABS` array order remains Home → Chat → Tasks → Goals → Memory → Settings.

### 2.3 Page Relationships

- **Home → Chat**: "Start Now" and "For extra practice" switch to Chat without clearing messages or draft. Role-play rows set `draft` to a fixed English prompt and switch to Chat (overwriting any existing draft, not clearing messages).
- **Chat ↔ Tasks**: AI tool calls create tasks directly in shared App state; the Tasks tab shows them. Task creation shows "Task created(s)" chips in the assistant message. There is no button to navigate from a chip to Tasks.
- **Chat → Settings dependency**: Chat send requires a saved key for active provider. Missing-key errors route the user mentally to Settings but there is no inline link/button to open Settings.
- **Tasks / Goals / Memory → Chat**: All three datasets are sent to the AI as context on every message request. Tasks/goals are limited and normalized, memories truncated; Chat surfaces no context preview.
- **Settings → Chat**: Language applies immediately app-wide; provider, API key, and model determine which backend/model Chat uses and what model label is shown.
- **No direct links** between Tasks, Goals, Memory, or Settings; all movement goes through the TabBar.

### 2.4 Overlays and Dialogs

| Overlay | Trigger | Type | Behavior |
|---|---|---|---|
| Model picker | Settings → Chat model card | React Native `Modal` (`transparent`, `animationType="slide"`) | Bottom sheet at 78% screen height, dimmed backdrop press to close, Android back closes via `onRequestClose`, close button; contains search and list |
| Delete task confirmation | Task item ellipsis button | Native `Alert` / web `confirm()` | Cancel / Delete; only confirm removes |
| Delete memory confirmation | Memory item close button | Native `Alert` / web `confirm()` | Cancel / Delete; only confirm removes |
| Remove API key confirmation | Settings connected card trash button | Native `Alert` / web `confirm()` | Cancel / Remove; removes key and resets that provider's model to default |
| Native OS file/browser handoff | API key panel key link | `Linking.openURL` | Opens OpenRouter or Gemini key page externally |

There are no other menus, popovers, drawers, or toast components.

---

## 3. Page-by-Page Analysis

### 3.1 Home (Dashboard)

- **File:** `src/features/dashboard/screens/DashboardScreen.tsx`
- **Tab:** Home (default)
- **Purpose:** Greeting/hero screen and launcher into Chat, including role-play practice shortcuts.

**Layout and section hierarchy (top to bottom, inside a vertical `ScrollView`, horizontal padding 20, top 12, bottom 28):**

1. **Top bar** (`flexDirection: row`, space-between):
   - Left: 46 px circular avatar ring (white 10% fill, 2 px border `rgba(255,255,255,0.78)`, shadow). Inside: 40 px circular image `avatar-flag.png` (flag-themed avatar).
   - Right: 42 px circular ghost icon button with `flash` icon (18 px, `#EDE4FF`), 6% white fill, 1 px `lineStrong` border. Accessibility role button/label "Quick actions". **No `onPress` is attached**; it is currently a non-functional visual control.
2. **Greeting**: "Hi, there" — 15 px medium, `#B9B0C7`, margin-top 28.
3. **Headline**: "Let's have a chat" — 36 px Manrope bold, line-height 43, letter spacing −1.1, white, margin-top 2.
4. **Primary CTA**: `GradientButton` "Start Now" — full-width 64 px pill, margin-top 24. Outer gradient border (1.5 px), inner purple gradient, white sheen, centered white 16 px bold label, and a 50 px circular orb slot on the trailing side containing `Orb` (`orb.png`, 44 px). Pressed state: opacity 0.92 + scale 0.99. Calls `onStartChat` → switches to Chat.
5. **Role-Play card** (margin-top 28, radius 28, padding horizontal 14 / top 16 / bottom 4, dark fill `rgba(10,6,18,0.62)`, 1 px border, black shadow, clipped overflow, decorative top-end violet glow circle):
   - Header row: "Role-Play" (13.5 px medium, 56% white) and a 32 px circular button-like badge with `arrow-up` rotated 45° (mirrored −45° in RTL). The badge is non-interactive.
   - Three tappable scenario rows, each separated by a 1 px top border; row layout: emoji (20 px, width 28, centered) → title (15 px semibold white, letter spacing −0.1) + subtitle (11.5 px regular muted, line-height 16) → trailing chevron (`chevron-forward`, or `chevron-back` in RTL, 17 px, 38% white). Pressed state adds subtle 4% white background with radius 16.
     1. 🎬 **Job Interview Warm-Up** — "Practice introducing yourself and describing your experience"; prompt: `Let's do a job interview warm-up and practice my introduction.`
     2. 🎤 **Starting a Presentation** — "Practice opening a business presentation with confidence"; prompt: `Help me practice opening a business presentation confidently.`
     3. 💡 **Pitching a New Idea** — "Convince your team or manager to support your project"; prompt: `Help me practice pitching a new idea to my team or manager.`
6. **Extra practice row** (margin-top 14, padding horizontal 6 / vertical 12, row space-between): muted 13 px medium "For extra practice" + `arrow-up` 17 px rotated 45° (mirrored in RTL). Whole row is a Pressable; opens Chat (does not change draft).

**Data displayed:** Only localized static copy and scenario data. No task/goal/memory stats or progress widgets are present, despite older documentation describing the dashboard as a "command center with progress".

**States:** No loading, empty, or error state. No dynamic data. Background: `AmbientBackground showMesh` (mesh blob visible only here).

**Interactions:** Start Now → Chat; scenario row → set draft + Chat; extra practice row → Chat; flash button → no action; avatar → non-interactive.

---

### 3.2 Chat

- **File:** `src/features/chat/screens/ChatScreen.tsx`
- **Supporting components:** `MarkdownMessage.tsx`, `CodeBlock.tsx`, `Input.tsx`
- **Tab:** Chat
- **Purpose:** Conversational AI chat with markdown responses, code copy, task-creation feedback, error handling, and session reset.

**Layout hierarchy (column, flex 1):**

1. **Chat heading block** (padding horizontal 20, top 14, bottom 16):
   - Row, align start, space-between, gap 10.
   - Left (`flex: 1`): eyebrow "MOUH AI" (9 px bold uppercase violetSoft, letter-spacing 1.8), H1 "Let's talk." (34 px extra-bold, letter-spacing −1.1), subtitle "Think out loud. Plan. Reflect." (13 px regular muted, line-height 19, margin-top 6).
   - Right: **New chat** pill button (height 34, radius 17, horizontal padding 11, margin-top 6, 6% white fill, 1 px `lineStrong` border, 12 px semibold violetSoft label, `create-outline` 15 px icon). Pressed background violet tint; disabled while sending (opacity 0.45). Test ID `chat-new`.
2. **Message list** (`FlatList`, `flex: 1`, no vertical scrollbar):
   - Content padding horizontal 20, bottom 16, gap 12.
   - No `ListEmptyComponent`: with zero messages, the list area is blank.
   - **User bubble**: aligned to end, max-width 86%, radius 22, padding 15 horizontal / 12 vertical, purple gradient fill (`#7C3AED` → `#9333EA` → `#A855F7`) with clipped radius 21, 1 px white 18% border, violet shadow (opacity 0.35, radius 14, y 6, elevation 8). Role label "YOU" (translated), 9 px bold, 72% white, letter-spacing 1.2, margin-bottom 5. Content rendered through `MarkdownMessage`.
   - **AI bubble**: aligned to start, max-width 92%, radius 22 with top-start radius 8, 6% white fill, 1 px line border. Role label "MOUH AI" in violetSoft, same small uppercase style. Content rendered through `MarkdownMessage`.
   - **Created-task chips** (AI bubble only, when `createdTasks` exists): margin-top 8, gap 5; label "Task created" / "Tasks created" (9 px bold violetSoft); one chip per created task (row, gap 6, padding 9/6, radius 12, violet 16% fill, border `rgba(196,181,253,0.25)`, `checkmark-circle` 14 px, title 11.5 px semibold, max 2 lines). Whole group has accessibility label listing titles.
   - **List footer**:
     - While sending: AI-styled bubble containing role "MOUH AI", row with small `ActivityIndicator` (violetSoft) and "Mouh AI is thinking…" (13 px medium muted). Test ID `chat-typing`.
     - On error: red-tinted banner (row, align start, gap 8, margin horizontal 16 / bottom 8, padding 12/10, radius 14, 1 px red border `rgba(248,113,113,0.35)`, background `rgba(239,68,68,0.12)`), `alert-circle-outline` 16 px `#FCA5A5`, error text 12 px medium `#FCA5A5`, line-height 17. Test ID `chat-error`, role alert.
3. **Composer area** (bottom of screen body, above TabBar; top border 1 px line, background `rgba(10,5,18,0.55)`):
   - Model caption: "Model · {modelLabel}" — 10 px medium mutedDim, padding horizontal 20, top 7, bottom 1; single line. For the default OpenRouter model shows localized "Auto (Free router)"; for default Gemini shows "Gemini Flash (latest)"; otherwise raw model id.
   - Row (align flex-end, gap 10, padding horizontal 16, top 7, bottom 8):
     - Multiline `Input` (`flex: 1`, radius 20, min-height 46, max-height 112, padding 16/11, text-align-vertical center), placeholder "Message Mouh AI...".
     - 46 px circular send button: purple-magenta gradient (`#7C3AED` → `#A855F7` → `#D946EF`), white 20 px `arrow-up`, 1 px white 22% border, violet shadow (opacity 0.5, radius 12, y 5, elevation 8). Disabled when draft is blank or a reply is in flight (opacity 0.45); accessibility state disabled/busy; test IDs `chat-send` / `chat-typing` etc.
4. **Disclaimer** (outside composer, at bottom of Chat container): centered 10 px regular mutedDim, line-height 15, margin horizontal 20, bottom 8: "Mouh AI can make mistakes. Double-check important details."

**Markdown and code rendering:**

- Uses `react-native-marked` with a custom `Renderer` (`selectable: true`) and `CodeBlock` override.
- Supports GitHub-flavored markdown: headings h1–h6, paragraphs, bold, italic, strikethrough, links, inline code, code fences, blockquotes, ordered/unordered lists, task lists (preprocessed into checkbox glyphs), horizontal rules, tables, images.
- Markdown text styling: body `#F5F0FF` 14 px / 21; strong white bold; links white semibold underlined; H1 21 px extrabold, H2 18 px bold, H3 16, H4 15, H5 14 violetSoft, H6 13 muted; blockquote violet border 3 px with 10% violet fill; inline code `#E9D5FF` 12.5 px JetBrains Mono on translucent violet with 1 px border; tables bordered; images radius 12.
- Markdown auto-detects Arabic characters. If present, the message body renders RTL with Arabic font mapping; otherwise LTR with Manrope. Code spans remain LTR.
- **CodeBlock**: dark card (`rgba(7,4,13,0.86)`, 1 px violet-tinted border, radius 14, margin-vertical 8, overflow hidden, forced LTR). Header bar with language badge (violet dot + uppercase language label, 9 px bold, letter-spacing 1.1) and a Copy button (`copy-outline`/`checkmark` 14 px + "Copy"/"Copied", 10.5 px semibold). Copy uses `expo-clipboard`, shows "Copied" and green `#86EFAC` for 1.8 seconds, then resets. Body: horizontally scrolling, selectable, syntax-highlighted lines (highlight.js), 12.5 px JetBrains Mono, line-height 19, color `#E6DDF5`. Test IDs `code-block`, `code-copy`.

**Data displayed:** Messages in session state; role labels; created task titles; selected model label; error messages; thinking state. Chat history is empty on every app launch and not persisted.

**Interactions and state rules:**

- Send button enabled only when draft has non-whitespace text and `isSending` is false. Pressing sends the trimmed message; the input is cleared; user bubble appears immediately; UI enters sending state. Input remains editable while sending but sending again is blocked.
- Missing API key for active provider sets Chat error (translated OpenRouter or Gemini missing-key message) and does not add a message.
- On success, assistant message is appended, optionally with `createdTasks`; auto-scroll to end runs when the messages array changes. On failure, the user message remains in the list and a red error banner appears; no assistant bubble is added.
- "New chat" is disabled while sending. Otherwise it immediately clears all messages, draft, and error without confirmation. Tasks, goals, memories, API key, provider, model, and language are unaffected.
- Auto-scroll uses `FlatList.scrollToEnd({ animated: true })` on message changes. Keyboard should persist taps on the list.
- The Chat screen does **not** display an empty-state illustration or suggestion chips when there are no messages.

---

### 3.3 Tasks

- **File:** `src/features/tasks/screens/TasksScreen.tsx`; hook `use-tasks.ts`; item component `TaskItem.tsx`
- **Tab:** Tasks
- **Purpose:** Lightweight personal task list with add, complete, delete, and completion counts.

**Layout hierarchy (vertical `ScrollView`, padding horizontal 20, top 14, bottom 26; root has `keyboardShouldPersistTaps="handled"`):**

1. **Heading block** (shared screen pattern):
   - Eyebrow: "GET THINGS DONE" — 9 px bold uppercase violetSoft, letter-spacing 1.8, margin-bottom 6.
   - H1: "Tasks" — 34 px extra-bold, letter-spacing −1.1.
   - Subtitle: "Keep your next actions clear and manageable." — 13 px regular muted, line-height 19, margin-top 6, bottom 22.
2. **Add-task row** (row, align center, gap 10, margin-bottom 20):
   - `Input` (`flex: 1`), placeholder "Add a task...", return key "done", submits on keyboard.
   - 48 × 48 px add `Button` with gradient fill (purple gradient + sheen, radius 16, no horizontal/vertical padding), label `＋` at 22 px; accessibility label "Add task".
3. **Count label**: "{completed} COMPLETED · {left} LEFT" — 9 px bold mutedDim, letter-spacing 1.3, margin-bottom 10, margin-start 4, uppercased via translations (Arabic format provided).
4. **Task list card** (only when at least one task exists): translucent `panel` fill, 1 px line border, radius 24, padding horizontal 16 / vertical 4. Rows are `TaskItem`s with 1 px bottom dividers except the last.
   - **Row structure:** checkbox (24 × 24, radius 8, 1.5 px `rgba(255,255,255,0.22)` border, 4% white fill; checked state violet fill with `violetBright` border, 15 px white `checkmark`, violet glow shadow, elevation 4) → task title (14.5 px medium, line-height 20, flex 1; done state mutedDim + line-through) → trailing 18 px `ellipsis-horizontal` icon button in a padded 28-ish hit area (hitSlop 12) that **directly triggers delete confirmation**, not a menu. Row gap 12, vertical padding 14.
   - Test IDs: `task-toggle-{id}`, `task-delete-{id}`; checkbox accessibility role and checked state; delete accessibility label "Delete {title}".
5. **Empty state** (when zero tasks): centered `Empty` component — margin-vertical 24, horizontal 16, 13 px medium muted, line-height 19: "No tasks yet. Add one small next step."

**Data displayed:** Task titles, done state, number completed, number left. Order: newest first (stored `created_at DESC`; newly added tasks are prepended).

**Interactions and validation:**

- Add via add button or keyboard submit. Input normalizes whitespace (collapses runs of whitespace, trims) and truncates to 160 characters. Empty/whitespace-only input is ignored. Duplicate detection is case-insensitive and whitespace-insensitive; manual duplicates are silently ignored (no message). AI-created duplicates are reported in the assistant message.
- Toggle checkbox immediately updates state and persists `done`.
- Delete opens destructive confirmation ("Delete task?" / "This task will be removed from your list.") with Cancel and Delete; confirmation removes and persists. Closing the app preserves changes.

---

### 3.4 Goals

- **File:** `src/features/goals/screens/GoalsScreen.tsx`; hook `use-goals.ts`; card `GoalCard.tsx`
- **Tab:** Goals
- **Purpose:** Track and manually adjust progress on goals.

**Layout hierarchy (vertical `ScrollView`, padding horizontal 20, top 14, bottom 26):**

1. **Heading block**: eyebrow "THE BIGGER PICTURE" (9 px bold uppercase violetSoft, letter-spacing 1.8), H1 "Goals" (34 px extrabold, letter-spacing −1.1), subtitle "Progress over perfection." (13 px muted, line-height 19, margin-top 6, bottom 22).
2. **Goal cards** (one per goal, rendered in stored order; each margin-bottom 14): translucent panel, 1 px line border, radius 24, padding 18.
   - **Top row** (row, space-between, align center, gap 12, margin-bottom 14): goal title (15.5 px semibold white, line-height 21, flex 1) and percentage pill (horizontal padding 10, vertical 4, radius 12, violet 16% fill, 1 px `rgba(196,181,253,0.24)` border, 17 px extra-bold violetSoft text, e.g. `40%`).
   - **Progress bar**: track height 7, radius 8, 8% white fill, overflow hidden, margin-bottom 12; fill width = clamped goal progress percentage, purple-magenta gradient (`#7C3AED` → `#A855F7` → `#D946EF`), direction mirrored in RTL.
   - **Adjust row** (editable cards only): left label "Update progress" (11 px medium mutedDim); right row with two 30 px circular buttons gap 8, 7% white fill, 1 px line border, containing `remove` and `add` Ionicons (16 px violetSoft). Minus calls `progress − 5` clamped to 0; plus calls `progress + 5` clamped to 100. Each press updates UI immediately and persists. Test IDs `goal-decrease-{id}`, `goal-increase-{id}`; translated accessibility labels.
3. **Note card** (margin-top 2, row, align flex-start, gap 12, padding 16, panel fill, 1 px border, radius 24):
   - 36 px circular icon badge (violet 18% fill, violetSoft border, `compass-outline` 18 px).
   - Text block: "Keep it realistic" (14.5 px semibold white, margin-bottom 4) and "Choose a small action you can repeat. Update progress as you go." (12.5 px regular muted, line-height 18).

**Data displayed:** Goal title, integer progress percent (seeded sample: "Build useful portfolio projects" at 40%), static coaching note. No completion status, dates, or target values.

**Interactions and states:** Only ±5 progress adjustments. There is **no UI to add, edit title, delete, or directly type a percentage**; no empty state when goals are empty (only the note card shows). Progress persists in SQLite.

---

### 3.5 Memory

- **File:** `src/features/memory/screens/MemoryScreen.tsx`; hook `use-memory.ts`
- **Tab:** Memory
- **Purpose:** Manage personal notes that Mouh AI includes as context.

**Layout hierarchy (vertical `ScrollView`, padding horizontal 20, top 14, bottom 26; `keyboardShouldPersistTaps="handled"`):**

1. **Heading block**: eyebrow "WHAT YOUR AI CAN REMEMBER" (9 px bold uppercase violetSoft, letter-spacing 1.8), H1 "Memory" (34 px extrabold, letter-spacing −1.1), subtitle "You stay in control of your personal context." (13 px muted, line-height 19, margin-top 6, bottom 22).
2. **Add-memory row** (row, align center, gap 10, margin-bottom 20):
   - `Input` flex 1, placeholder "Add a useful memory...", return key "done", submits on keyboard.
   - 48 × 48 `Button` with `＋` 22 px gradient, radius 16, accessibility label "Add memory".
3. **Memory list card** (when non-empty): panel fill, 1 px line border, radius 24, padding horizontal 14 / vertical 4. Each memory row: row, align center, gap 11, padding vertical 13, 1 px bottom divider except last.
   - 30 × 30 rounded-square icon badge (radius 12, violet 16% fill, violetSoft border, `sparkles` 14 px violetSoft).
   - Memory text: 13.5 px medium white, line-height 19, flex 1.
   - 28 px circular remove button (5% white fill, `close` 16 px mutedDim, hitSlop 10), accessibility label "Remove {text}". Pressing opens destructive confirmation.
4. **Empty state** (when no memories): `Empty` with "No saved memories. Add information you want to keep."
5. **Privacy row** (margin-top 16, padding horizontal 4, row, align center, gap 6): `lock-closed-outline` 12 px mutedDim + "Memories are currently stored on this device only." (11 px regular mutedDim, line-height 16).

**Data displayed:** Memory texts newest first (seeded sample: "I prefer clear, step-by-step explanations."). No timestamps, categories, edit controls, or length indicator.

**Interactions and validation:** Add trims input and ignores empty; no UI character limit (AI context later truncates to 500 characters per memory and caps at 100 memories). New entries prepend. Remove asks "Delete memory?" / "Remove this saved memory?" (confirm label "Delete" on native because no override is supplied; web `confirm()` shows message only) and persists removal. Memories are included as AI chat context.

---

### 3.6 Settings

- **File:** `src/features/settings/screens/SettingsScreen.tsx`; key form `ApiKeyPanel.tsx`
- **Tab:** Settings
- **Purpose:** Control app language, AI provider, API credentials, and chat model.

**Main scroll content (vertical `ScrollView`, no horizontal content padding, bottom padding 32, `keyboardShouldPersistTaps="handled"`):**

1. **Heading block** (padding horizontal 20, top 14, bottom 16): eyebrow "PREFERENCES" (9 px bold violetSoft), H1 "Settings." (34 px extrabold, letter-spacing −1.1), subtitle "Manage how Mouh AI connects." (13 px muted, line-height 19).
2. **Section: LANGUAGE**
   - Section label "LANGUAGE": 9 px bold mutedDim, letter-spacing 1.5, margin horizontal 36, margin-bottom 8.
   - Language card (margin horizontal 20, bottom 16, padding 12, gap 10, radius 20, 1 px line border, fill `rgba(18,11,30,0.78)`):
     - Header row gap 10: 38 px circular icon badge (violet icon background, `language-outline` 18 px violetSoft), title "App language" (14 px bold white), subtitle "Choose the language used across the app." (11.5 px medium muted, margin-top 2).
     - Segmented row gap 8: two equal-flex option buttons (padding vertical 9, radius 14, 1 px line border, 4% white fill, 12.5 px semibold centered). Active: violet 22% fill, violetSoft 30% border, white text. Options ordered `[en, ar]` in LTR and `[ar, en]` in RTL. Labels "English" (LTR-forced) and "العربية" (Arabic semibold, LTR flag false). Pressing calls `setLanguage` immediately; active state has selected accessibility state. Test IDs `settings-language-selector`, `settings-language-en`, `settings-language-ar`.
3. **Section: AI PROVIDER**
   - Section label "AI PROVIDER".
   - Provider card uses the same layout as the language card (test ID `settings-provider-selector`): `swap-horizontal-outline` icon badge, title "AI provider", subtitle "Choose which API powers Mouh AI chat."; two segmented options "OpenRouter" and "Gemini" in fixed order, both rendered LTR-forced. Active option uses same violet selected style. Test IDs `settings-provider-openrouter`, `settings-provider-gemini`.
   - Selecting the inactive provider updates App provider immediately, persists it, closes key editing, closes model picker, clears search; current provider's key/model remain stored. Selecting active provider is a no-op.
4. **Section: API KEY** (label is "OPENROUTER API KEY" or "GEMINI API KEY" depending on provider)
   - **Connected state** (`apiKey` exists and not editing; test ID `settings-api-key-status`):
     - Status card (margin horizontal 20, bottom 14, padding start 12 / end 6 / vertical 10, radius 20, 1 px line border, dark fill `rgba(18,11,30,0.78)`, row, align center, gap 10).
     - 38 px circular green-tinted key badge (`key-outline` 18 px green).
     - Text block: "Connected" (14 px bold white) and masked key (11.5 px medium muted, single line, forced LTR, test ID `settings-api-key-masked`). Mask logic: first 10 chars + `…` + last 4 chars (or `••••••••` if key length ≤ 12).
     - Text button "Change" (violetSoft 12 px semibold, padding 10/6, radius 12; test ID `settings-api-key-change`).
     - 32 px circular trash icon button (`trash-outline` 15 px muted; test ID `settings-api-key-remove`); triggers removal confirmation.
   - **Connect / editing state** (`no key` or `editingKey` true): renders `ApiKeyPanel` keyed by provider, a 24-radius card margin horizontal 20 / bottom 14, padding 16, dark `rgba(18,11,30,0.78)` fill, 1 px line border, gap 12. Contents:
     - Header row: 38 px circular violet key badge + title ("Connect OpenRouter" / "Connect Gemini" when no key; "Update API key" when editing) 15 px bold + provider-specific subtitle 11.5 px regular muted.
     - External link row (self-start, row, gap 5): "Get a key at openrouter.ai/keys" or "Get a key at aistudio.google.com/apikey" in violetSoft 12 px semibold + `open-outline` 14 px; opens URL via `Linking`.
     - Key input row (centered): `Input` with masked entry (`secureTextEntry`), placeholder `sk-or-v1-...` or `AIza... or AQ...`, left-aligned LTR and forced LTR writing direction; trailing 38 px circular eye toggle (`eye-outline`/`eye-off-outline`) with translate accessibility labels. Clears inline error on change; non-editable while saving.
     - Inline error text, 11.5 px medium `#FCA5A5`, with role alert (test ID `api-key-error`).
     - Action row gap 10: primary "Save key" button flex 1 (height 44, radius 22, `#7C3AED` fill, 1 px white 18% border, 14 px bold label; shows small white ActivityIndicator while saving; disabled + opacity 0.45 when saving or input empty/whitespace); optional secondary "Cancel" button (height 44, horizontal padding 18, radius 22, transparent white 4% fill, 1 px `lineStrong` border, 13 px semibold muted) shown only when editing an existing key.
     - Note row: `shield-checkmark-outline` 13 px + provider-specific note "Stored securely on this device only. Requests go directly to OpenRouter/Google Gemini." (10.5 px regular mutedDim, line-height 15).
     - Test IDs: `api-key-panel`, `api-key-keys-link`, `api-key-input`, `api-key-save`, `api-key-cancel`, `api-key-error`.
   - While editing an existing key, the connected status card is hidden; the model section remains visible below if a key exists.
5. **Section: CHAT MODEL** (only when an API key exists)
   - Section label "CHAT MODEL".
   - Model selector card: pressable, same status-card geometry and dark fill, radius 20, row gap 10, align center (test ID `settings-model-picker`). Left: 38 px circular violet `sparkles-outline` badge. Middle: selected model name (14 px bold white, single line) + subtitle (11.5 px medium muted, single line). The default model shows "Auto (Free router)" / "Auto (Free router)" subtitle "Picks an available free model automatically" or "Gemini Flash (latest)" / "Latest Gemini Flash model from Google"; a custom model shows its display name and raw model id as subtitle (id forced LTR). Right: 32 px circular `chevron-down-outline` 17 px muted. Pressed opacity 0.75. Opens model picker modal and lazy-loads models if none are loaded.
6. **Note card** (margin horizontal 20, top 4, padding 12, radius 16, 1 px line border, 3% white fill, row align flex-start, gap 8): `shield-checkmark-outline` 14 px mutedDim + provider-specific note "Your key stays on this device. Chat requests go directly from the app to OpenRouter/Google Gemini." (11 px regular mutedDim, line-height 16).

**Model picker modal (bottom sheet):**

- Full-screen modal root, `justifyContent: flex-end`, direction follows app RTL.
- Absolute backdrop `rgba(4,2,8,0.68)` Pressable with close accessibility label. Pressing closes and clears search.
- Sheet: height `78%`, width full, top radii 28, 1 px `lineStrong` border, solid `#150D23` background, horizontal padding 16, top padding 10, bottom padding `max(safeArea.bottom, 14)`.
- Drag handle: 38 × 4 px centered bar, radius 2, 18% white, margin-bottom 10.
- Header row space-between: title "Choose a model" (18 px bold white) + subtitle "Live free models from OpenRouter" or "Live models from Google Gemini" (11.5 px regular muted, margin-top 2), and a 34 px circular close button (`close` 20 px muted, 5% white fill, 1 px line border). Test ID `settings-model-close`.
- Search input (`Input`, test ID `settings-model-search`): search placeholder "Search free models..." or "Search Gemini models...", vertical padding 10, margin-bottom 8, autoCapitalize none, autoCorrect off. Filters choices by name or id, case-insensitive, trimmed. Search text resets when modal closes.
- Loading row: small `ActivityIndicator` violetSoft + "Loading free models…" / "Loading Gemini models…" (12 px medium muted).
- Error box (test ID `settings-models-error`, role alert): row gap 8, padding 10, radius 12, red-tinted background/border, `alert-circle-outline` 15 px `#FCA5A5`, error message (11.5 px medium `#FCA5A5`), and compact "Retry" button (padding 10/6, radius 10, violet 22% fill, violetSoft border, 11.5 px semibold violetSoft; test ID `settings-models-retry`).
- Model list (`FlatList`, test ID `settings-model-list`, `flex: 1`): each option is a row gap 10, padding 10, margin-bottom 6, radius 16, 1 px transparent border. Active option has violet 16% fill and violetSoft 30% border. Left: 30 px circular icon (`sparkles-outline` for the default option, `hardware-chip-outline` for live models; violetSoft when active, else muted). Middle: name (13 px semibold white, single line) + subtitle/id (10.5 px regular muted, single line; forced LTR for non-default models). Right: active `checkmark-circle` 18 px violetSoft. Pressing an option selects it, persists it, closes modal and clears query. Test ID `settings-model-option-{id}`.
- Empty list text (when loaded, no error): "No free models match your search." / "No Gemini models match your search." if query present, otherwise "No free models are available right now." / "No Gemini models are available right now." (12 px regular muted, centered, padding-vertical 18).
- Footer hint: "Only models with free prompt and completion pricing are listed." or "Only Gemini models that support chat (generateContent) are listed." (10 px regular mutedDim, centered, line-height 14, top padding 6).

**Data displayed:** Active language; active provider; connected/masked key or key form; selected model name/subtitle; provider-specific modal copy; fetched live model list; loading, error, and empty states.

**Loading rules:** Models load automatically whenever Settings mounts / key or provider changes, via `<provider>/models` fetch with 15-second timeout. If no key, models are cleared. Opening the picker retries if the list is empty and not currently loading. Default option is always present even if remote loading fails.

---

## 4. Design System

### 4.1 Visual Direction

Dark purple glassmorphism: deep near-black violet background, ambient glow images, a wireframe mesh accent on Home, translucent white-tinted panels, luminous violet-to-magenta gradients for primary actions and progress, pill-shaped controls, rounded 20–28 px cards, subtle 1 px light borders, and colored glows/shadows on key controls. Typography is Manrope, with IBM Plex Sans Arabic for Arabic and JetBrains Mono for code/technical identifiers.

### 4.2 Color Tokens

Defined in `src/constants/mouh-theme.ts`:

| Token | Value | Typical use |
|---|---|---|
| `bg` | `#0A0512` | Root/loading background |
| `bgDeep` | `#06030B` | Ambient gradient start, bottom fade base |
| `bgPurple` | `#1B0B33` | Defined purple background (not directly referenced in current screen styles) |
| `panel` | `rgba(255,255,255,0.05)` | Cards, task/memory/list/goal/note surfaces |
| `panel2` | `rgba(255,255,255,0.08)` | Defined secondary panel (not directly referenced in current styles) |
| `panelSolid` | `#150D21` | Defined solid panel |
| `line` | `rgba(255,255,255,0.08)` | Standard 1 px borders and dividers |
| `lineStrong` | `rgba(255,255,255,0.14)` | Tab bar border, stronger controls |
| `text` | `#FFFFFF` | Primary text/icons |
| `muted` | `#A69DB3` | Secondary text, subtitles, inactive controls |
| `mutedDim` | `#7E7490` | Tertiary text, section labels, counters, disabled labels |
| `blue` | `#8B5CF6` | Violet alias |
| `cyan` | `#C4B5FD` | Light violet alias (`violetSoft`) |
| `green` | `#4ADE80` | Connected key icon |
| `orange` | `#FBBF24` | Defined accent (not directly referenced in current styles) |
| `violet` | `#8B5CF6` | Checked task fill, primary violet |
| `violetBright` | `#A855F7` | Gradients, checked border, blockquote border |
| `violetSoft` | `#C4B5FD` | Eyebrows, labels, icons, active states, goal percentages |
| `pink` | `#D946EF` | Progress/gradient end |
| `glass` | `rgba(18,11,30,0.72)` | Defined glass surface; actual cards mostly use the literal `rgba(18,11,30,0.78)` |
| `glassStrong` | `rgba(18,11,30,0.92)` | Defined stronger glass |

**Frequently used literal colors outside tokens:**

- Ambient gradient: `#06030B` → `#0A0512` → `#190A2E` → `#0E0619`; bottom fade `rgba(6,3,11,0)` → `0.55` → `0.96`.
- Greeting text `#B9B0C7`; flash icon `#EDE4FF`; role-play card `rgba(10,6,18,0.62)`; role-play glow `rgba(139,92,246,0.10)`.
- Active tab/chip/option fills `rgba(139,92,246,0.22)` / `0.16` / `0.18`; active borders `rgba(196,181,253,0.30)` / `0.24` / `0.22`.
- Settings cards `rgba(18,11,30,0.78)`; modal sheet `#150D23`; modal backdrop `rgba(4,2,8,0.68)`; composer background `rgba(10,5,18,0.55)`.
- Input background `rgba(255,255,255,0.06)`; checkbox background `rgba(255,255,255,0.04)`; adjust button `rgba(255,255,255,0.07)`.
- Error text `#FCA5A5`; error border `rgba(248,113,113,0.35)`; error fill `rgba(239,68,68,0.12)`.
- Success/copied `#86EFAC`; markdown body `#F5F0FF`; code text `#E6DDF5`; inline code `#E9D5FF`; code card `rgba(7,4,13,0.86)`.
- Button disabled fill `#2A2138` / `#241C31`.

### 4.3 Gradients

| Element | Gradient | Orientation |
|---|---|---|
| Screen background | `#06030B` → `#0A0512` → `#190A2E` → `#0E0619` at stops 0 / 0.34 / 0.68 / 1 | Vertical |
| Bottom fade (180 px tall) | transparent → `rgba(6,3,11,0.55)` (0.62) → `rgba(6,3,11,0.96)` | Vertical |
| Tab bar | `rgba(38,24,60,0.94)` → `rgba(16,10,26,0.97)` + top white sheen (10% → 0, 48% height) | Diagonal TL→BR |
| Button | Enabled `#7C3AED` → `#A855F7`; disabled `#2A2138` → `#241C31`; top white sheen (22% → 0, 55% height) | Diagonal, plus vertical sheen |
| GradientButton | Border `#D8B4FE` → `#8B5CF6` → `#C084FC`; inner `rgba(88,28,135,0.94)` → `rgba(124,58,237,0.94)` → `rgba(168,85,247,0.90)`; top sheen 22% → 0 | Diagonal, plus vertical sheen |
| Goal / ProgressBar fill | `#7C3AED` → `#A855F7` → `#D946EF` | Horizontal (reversed in RTL for GoalCard) |
| User chat bubble | `#7C3AED` → `#9333EA` → `#A855F7` | Diagonal |
| Send button | `#7C3AED` → `#A855F7` → `#D946EF` | Diagonal |

### 4.4 Typography

Loaded in `App.tsx`:

- **Manrope:** 400 Regular, 500 Medium, 600 SemiBold, 700 Bold, 800 ExtraBold.
- **JetBrains Mono:** 400 Regular.
- **IBM Plex Sans Arabic:** 400 Regular, 500 Medium, 600 SemiBold, 700 Bold.

Token mapping (`MouhFonts` / `MouhArabicFonts`): regular, medium, semibold, bold, extrabold, mono. Extrabold Arabic maps to the 700 Bold face. When the app language is Arabic, `AppText` maps Latin font families to Arabic equivalents, sets `writingDirection: rtl`, right-aligns text (center stays centered, forced-LTR stays left), and removes letter spacing. Arabic UI text uses Arabic fonts; code and forced-LTR technical strings (API keys, model ids) keep Manrope/Mono.

| Role | Family / weight | Size | Line height | Letter spacing | Color |
|---|---|---|---|---|---|
| Tab label | semibold | 9 (RTL 10) | 14 in RTL | 0 | mutedDim / white active |
| Eyebrow, section label | bold | 9 | default | 1.8 (eyebrow), 1.5 (section) | violetSoft / mutedDim |
| Dashboard title | bold | 36 | 43 | −1.1 | white |
| Dashboard greeting | medium | 15 | default | 0.1 | `#B9B0C7` |
| Screen H1 | extrabold | 34 | default | −1.1 | white |
| Screen subtitle | regular | 13 | 19 | 0 | muted |
| Card/row title | semibold | 14–15.5 | 20–21 | −0.1 to 0 | white |
| Body / task / input | medium/regular | 14–14.5 | 19–21 | 0 | white |
| Secondary body | regular/medium | 11–13 | 15–19 | 0 | muted / mutedDim |
| Small caps labels | bold | 9–10.5 | default | 1.1–1.3 | violetSoft / muted |
| Goal percentage | extrabold | 17 | default | 0 | violetSoft |
| Button label | bold | 15 | default | 0 | white / muted disabled |
| Gradient CTA label | bold | 16 | default | 0.1 | white |
| Chat markdown body | regular | 14 | 21 | 0 | `#F5F0FF` |
| Markdown H1–H6 | extrabold/bold | 21 / 18 / 16 / 15 / 14 / 13 | 27 / 24 / 22 / 21 / 20 / 19 | −0.3 (LTR H1) | white; H5 violetSoft, H6 muted |
| Inline code | mono | 12.5 | default | 0 | `#E9D5FF` |
| Code block | mono | 12.5 | 19 | 0 | `#E6DDF5` |
| Disclaimer / modal hint | regular | 10 | 14–15 | 0 | mutedDim |
| Settings modal title | bold | 18 | default | 0 | white |

### 4.5 Spacing, Layout Patterns, and Fixed Sizes

No formal spacing scale exists; styles use literal values.

- **Screen padding:** horizontal 20, top 12–14, bottom 26–32 (Home bottom 28; Settings main content only has bottom 32, with its own horizontal padding per block).
- **Common gaps:** 3, 5, 6, 8, 10, 11, 12, 14.
- **Card padding:** 18 (GoalCard/card), 16 (note/ApiKey/memory card inner), 12 (settings segmented cards, note cards), 10 (model options), 14 horizontal (role card, memory list), 16 horizontal (task list).
- **Heading rhythm:** eyebrow margin-bottom 6; H1; subtitle margin-top 6, bottom 22 on list screens (16 on Chat/Settings heading wrapper).
- **Fixed dimensions:**
  - GradientButton: height 64, inner radius 32.5, outer radius 34, inner padding-start 52 / end 8, orb slot 50, orb 44.
  - Standard Button: vertical padding 12, horizontal 18; add-task button 48 × 48, radius 16; input ~46 px tall (padding vertical 13).
  - Chat send button 46 × 46, radius 23; chat input min 46 / max 112.
  - Avatar ring 46 / image 40; flash button 42; role arrow badge 32; goal adjust buttons 30; checkbox 24; memory icon 30; settings icon badges 38; remove/close/chevron buttons 28–34.
  - Modal sheet height 78%; handle 38 × 4; bottom sheet padding 16.
  - Chat bubble max widths: user 86%, AI 92%.
  - Progress tracks 7 px tall; goal fill clipped percentage; code block scrolls horizontally.
- **Dividers:** 1 px `line` used on task rows, memory rows, role-play rows, composer top, code block header bottom.
- **Borders:** mostly 1 px. GradientButton uses a 1.5 px gradient border. Selected tab, model option, language/provider option use 1 px light-violet borders.

### 4.6 Border Radius and Shadows

**Radius inventory:** 2 (modal handle), 5 (inline code), 8 (progress track, task checkbox, role-play pressed bg), 10 (tables, retry), 12 (pills-in-cards, chips, task note, icon badge, image), 14 (code block, input option, error box, progress?), 15 (model option icon), 16 (Input, standard Button, list pressed, note card, model option), 17 (New chat pill, send? no), 18 (tab item), 20 (composer, settings status cards), 21/22 (chat bubble fill), 22 (bubble, API key pill buttons), 23 (send circle, avatar), 24 (Card, list cards, tab bar, GoalCard, note card, ApiKey card), 25 (orb slot), 28 (role-play card, modal top corners), 32.5/34 (GradientButton), 19 (status icon circles), 16/14 small circular buttons.

**Shadows / elevation:**

| Element | Shadow |
|---|---|
| Tab bar container | black, opacity 0.45, radius 18, y 10, elevation 14 |
| Active tab item | violet `#8B5CF6`, opacity 0.35, radius 10, y 4 |
| Standard Button | violet `#8B5CF6`, opacity 0.35, radius 12, y 6, elevation 8 |
| GradientButton | `#A855F7`, opacity 0.5, radius 22, y 10, elevation 12 |
| Home avatar ring | black, opacity 0.35, radius 8, y 4, elevation 6 |
| Role-Play card | black, opacity 0.35, radius 20, y 12, elevation 10 |
| Checked task checkbox | violet, opacity 0.5, radius 8, y 2, elevation 4 |
| User chat bubble | violet, opacity 0.35, radius 14, y 6, elevation 8 |
| Send button | `#A855F7`, opacity 0.5, radius 12, y 5, elevation 8 |
| Other cards (task list, goal, memory, note, settings, inputs, modal) | No shadow; rely on translucent fill + 1 px border |

### 4.7 Icons and Visual Assets

- **Icon library:** Ionicons from `@expo/vector-icons` only (16–20 px typical; 15–18 in controls).
- **Icon usage:** `home`, `chatbubble-ellipses`, `checkmark-circle`, `flag`, `sparkles`, `settings` (+ outline variants for tabs); `flash`; `arrow-up`; `chevron-forward`/`chevron-back`/`chevron-down-outline`; `checkmark`; `ellipsis-horizontal`; `remove`; `add`; `close`; `compass-outline`; `lock-closed-outline`; `create-outline`; `alert-circle-outline`; `copy-outline`; `arrow-back`/`arrow-forward` (GradientButton RTL); `key-outline`; `language-outline`; `swap-horizontal-outline`; `sparkles-outline`; `hardware-chip-outline`; `shield-checkmark-outline`; `trash-outline`; `open-outline`; `eye-outline`/`eye-off-outline`.
- **Emoji:** Role-play rows use 🎬, 🎤, 💡 as leading visual markers. Add buttons use the full-width plus glyph `＋`.
- **Images (expo-image):**
  - `assets/images/glow.png` — two large ambient glow overlays (top-end 560 × 560 at 75% opacity; bottom-start 620 × 620 at 40% opacity rotated 150°).
  - `assets/images/mesh-blob.png` — wireframe/mesh blob on Home only (380 × 285 at 36% opacity, top 64, end −138, rotated −14°).
  - `assets/images/orb.png` — glossy orb inside GradientButton (44 px default).
  - `assets/images/avatar-flag.png` — circular profile image on Home.
  - App icon, adaptive icon foreground/background/monochrome, splash icon, favicon.
- **No custom SVG illustrations** are used in screen UI.

### 4.8 Motion and Feedback

- Press feedback is implemented via Pressable style callbacks: opacity 0.75–0.92, dark-row pressed tint, GradientButton scale 0.99.
- Active tab and selected options change color + fill + border immediately.
- Model picker slides up (`animationType="slide"`).
- Copy button swaps icon/text to "Copied" and green for 1.8 s.
- Typing indicator uses a small spinner and text.
- No other animations/transitions are defined in screen code.

---

## 5. Responsive Structure

### 5.1 Breakpoints and Platform Behavior

There are **no breakpoints, media queries, `useWindowDimensions`, or width-class hooks** in the source. The layout is phone-first and fluid.

| Viewport / platform | Current behavior |
|---|---|
| Phone portrait | Canonical layout. Full-width screens with 20 px side padding; floating 6-tab bar at bottom; full-width bottom sheets; bottom safe-area padding. |
| Large phone | Same layout; cards and inputs stretch wider; chat bubbles remain capped at 86% / 92% of width. |
| Tablet / desktop web | Same single-column layout stretched to viewport width. No sidebar, nav rail, multi-column grid, centered content max-width, or wider modal treatment. Tab bar spans nearly full width minus 12 px margins; model sheet spans full width. |
| Landscape (native) | Prevented by portrait orientation lock in `app.json`. Web can resize freely with the same fluid layout. |
| Safe areas | Body top padding = safe-area top inset; TabBar bottom padding = `max(inset.bottom, 12)`; modal sheet bottom padding = `max(inset.bottom, 14)`. Status bar is light. |
| Keyboard | Android `windowSoftInputMode: adjustResize`. ScrollViews in Tasks, Memory, and Settings use `keyboardShouldPersistTaps="handled"`; Chat FlatList and model list also use it. No `KeyboardAvoidingView` is present in the screens. |

### 5.2 Navigation Behavior

- Bottom TabBar is always visible and spans the screen bottom; it is not collapsible, scrollable, or replaced at larger widths.
- All six items share space equally (`flex: 1`) with 16 px icons and 9 px labels (10 px RTL). On very narrow screens, single-line truncation (`numberOfLines={1}`) applies.
- No back navigation between tabs is provided by the app UI; Android back behavior is not handled by an app navigator (the modal intercepts back through `onRequestClose`).
- Tab content switches instantly with no transition; switching unmounts the previous screen, resetting local component state and scroll positions.

### 5.3 Responsive Component Changes

- Width-based component changes are limited to fluid sizing: inputs `flex: 1`, tab items `flex: 1`, language/provider options `flex: 1`, chat bubbles max-width percentages, goal progress fill percentage widths, and text wrapping.
- Truncation rules: tab labels 1 line; model selector name/subtitle 1 line; memory/model option ids 1 line; task-creation chips 2 lines; API-key masked value 1 line; model id in details 1 line.
- RTL is the main directional adaptation: root direction flips; row ordering/layout mirrors; chevrons and arrows swap; progress gradients reverse; modal direction flips; padding uses logical `start`/`end` in many places; text alignment/fonts switch via `AppText` and `Input`; code and key fields stay LTR.
- On web, `LanguageProvider` updates `<html lang>` and `<html dir>` (`rtl` for Arabic). Web SQLite requires cross-origin isolation headers (already configured for the dev server in `metro.config.js`; production hosting must supply them).

---

## 6. Functional Requirements

### 6.1 State, Persistence, and Data Flow

| Data | Storage | Lifetime / rules |
|---|---|---|
| Tasks | SQLite table `tasks` (id, title, done, created_at) | Persist across restarts; seeded on first launch with 3 sample tasks; new tasks prepend; order newest first |
| Goals | SQLite table `goals` (id, title, progress) | Persist; seeded with one goal ("Build useful portfolio projects", 40%) |
| Memories | SQLite table `memories` (id, text, created_at) | Persist; seeded with one memory ("I prefer clear, step-by-step explanations."); order newest first |
| Chat messages | React state in `App.tsx` | Session only; preserve across tab switches; cleared on app close/reopen and by New chat; never persisted |
| Task draft / memory draft / chat draft | React state in `App.tsx` | Survive tab switches; reset on app restart; chat draft clears on send/New chat |
| API keys | `expo-secure-store` per provider (Android Keystore / iOS Keychain); AsyncStorage fallback on web | Never in SQLite; loaded at startup; masked in UI; removal requires confirmation |
| Active provider | AsyncStorage (`mouh-ai-provider`) | Loaded at startup; defaults to OpenRouter; persists immediately on change |
| Selected models | AsyncStorage per provider (`mouh-ai-selected-model`, `mouh-ai-selected-gemini-model`) | Loaded at startup; selecting model persists; removing a key resets only that provider's model to default |
| Language | AsyncStorage (`mouh-ai-language`) | Defaults to device locale (`ar*` → Arabic, otherwise English); manual change persists and applies immediately |

- Legacy AsyncStorage blob (`mouh-ai-v1`) is migrated once into SQLite. Database schema is version 3.
- On startup, the app initializes hooks with sample defaults, then replaces with stored data. Chat history starts empty. Fonts and language storage must be ready before rendering the shell; a blank dark view with light status bar is shown meanwhile.
- Both providers can retain their own key and model simultaneously; switching provider only changes which is active.

### 6.2 Forms and Validation

| Form / control | Validation and required behavior |
|---|---|
| Task input + `＋` | Trim and collapse whitespace; truncate to 160 chars; ignore blank; ignore duplicate titles (case-insensitive, whitespace-normalized) silently; submit via keyboard "done" or button; new task is incomplete and prepended |
| Memory input + `＋` | Trim; ignore blank; no UI length cap (AI context later limits each to 500 chars); submit via keyboard or button; prepend |
| Goal −/+ buttons | Step exactly 5; clamp 0–100; persist every change |
| Chat composer | Send enabled only when trimmed draft is non-empty and not sending; missing key blocks send with translated error; empty reply from AI produces error; send failure leaves user message and shows error banner; New chat disabled while sending |
| API key form | Trim key. OpenRouter: must start with `sk-or-v1-` and have characters after prefix. Gemini: at least 10 chars and no whitespace. Invalid input shows inline error under input. Save disabled for empty or while saving; spinner during save. Errors from save shown inline. Eye toggle switches masked/plain visibility. Cancel available only when editing existing key. Link opens provider key page |
| Model search | Trim, lowercase, substring match against model name or id; live filter; no-match message differs from no-models message; cleared on close/provider switch |
| Provider / language selectors | Single active option; selecting active item is no-op; provider switch resets key editing/picker/search; language switch applies instantly and persists |
| Delete confirmations | Task: title "Delete task?", message "This task will be removed from your list.", actions Cancel/Delete. Memory: title "Delete memory?", message "Remove this saved memory?", actions Cancel/Delete. API key removal: title "Remove API key?", message "You will need to add a key again before chatting with Mouh AI.", actions Cancel/Remove. Native uses system alert; web uses browser confirm(message) (title/labels are not shown on web). |

### 6.3 AI Chat and Task Creation Requirements

- Send sends the conversation history (last 20 messages) plus system context built from tasks (first 50, titles up to 160 chars), goals (first 50, clamped progress), and memories (first 100, up to 500 chars each); each message content is capped at 4,000 chars in request normalization.
- Provider endpoints are called directly from the app with the user's key. OpenRouter default model: `openrouter/free` ("Auto (Free router)"). Gemini default model: `gemini-flash-latest` ("Gemini Flash (latest)").
- AI can call a task-creation tool only when the user explicitly asks. Up to 5 tasks per message; titles normalized/truncated to 160 chars; duplicates within the message and against existing tasks are skipped. Returned results are shown in the assistant bubble and task list. If tasks were created, assistant message includes `createdTasks` chips even if the text reply is empty; if no text and no created tasks, an empty-reply error is shown.
- When tasks are created but some skipped, the assistant message includes translated notes about existing/created tasks; failed creation without created/duplicate tasks yields a failure note.
- Error messages are localized and distinguish: missing key, invalid/revoked key, out-of-credits (OpenRouter), daily/minute/provider rate limits, bad status/upstream error, timeout, unreachable network, empty reply, Gemini key invalid/not active, Gemini model unavailable, Gemini blocked content, Gemini generic errors, and model-list load errors (key rejected, timeout, unreachable, generic, empty). Rate-limit responses follow provider-specific retry/limit explanations; UI displays the resulting message in the Chat error banner or model picker error box.
- "New chat" clears only messages, draft, and chat error; it does not clear tasks, goals, memories, keys, provider, model, or language. It is blocked while a reply is pending.
- Model catalog: OpenRouter loads `/api/v1/models`, filters to zero prompt and completion price (and zero `request`, `image`, `web_search`, and `internal_reasoning` price fields where present), deduplicates, excludes the default router id, sorts by name then id. Gemini loads `/v1beta/models?pageSize=1000`, keeps `gemini-*` models supporting `generateContent`, excludes non-chat TTS/image/audio/embedding/robotics/computer-use/deep-research/thinking and similar variants (plus `aqa`, `veo`, `lyria`, `imagen`, `native-audio`, `dialog`, `nano-banana` tokens), excludes the default, and sorts by name then id. Default option is always listed first and cannot be removed. Fetches time out after 15 seconds.

### 6.4 Important Workflows That Must Remain Functional

1. **First launch:** opens Home; seeded tasks/goals/memories load; no API key connected; Chat still reachable but sending shows missing-key guidance.
2. **Connect OpenRouter or Gemini:** Settings → select provider → enter valid key → Save → connected card shows masked key → Chat model section appears → pick default or live model (searchable, retryable on error).
3. **Chat send:** type message → enabled Send → user bubble added immediately → typing indicator → markdown reply appended or error banner shown. Draft clears on send.
4. **AI task creation:** explicit request in Chat → up to 5 tasks created → chips in AI bubble → Tasks tab reflects new tasks and counts; duplicates skipped with note.
5. **New chat:** clears session conversation and draft without confirmation; disabled during generation.
6. **Task lifecycle:** add via keyboard or button; toggle checkbox; delete with confirmation; empty state when none remain; counts update.
7. **Goal adjustment:** −5/+5 clamped; bar and percent update immediately and persist.
8. **Memory lifecycle:** add trimmed memory; remove with confirmation; privacy note remains visible.
9. **Language switch:** English/العربية changes all UI copy, layout direction, fonts, accessible labels, and persisted language without reload; AI prompts and seed data remain English.
10. **Provider switch:** preserves each provider's key and model; closes key editing and model picker.
11. **Remove key:** confirmation; removes only active provider's key and resets its model to default; returns to Connect state; model section hidden until a key is saved.
12. **Code block copy:** copies raw code to clipboard; shows temporary "Copied" state; code remains horizontally scrollable and selectable.
13. **Persistence:** tasks, goals, memories, language, provider, model selections, and keys survive restart; chat does not.

### 6.5 Accessibility and Test Hooks

- Interactive elements carry `accessibilityRole` (`button`, `checkbox`, `link`, `alert`), translated `accessibilityLabel`s, and state flags (`selected`, `checked`, `disabled`, `busy`) where applicable.
- Test IDs currently exposed:
  - Tabs: `tab-home`, `tab-chat`, `tab-tasks`, `tab-goals`, `tab-memory`, `tab-settings`.
  - Tasks/Goals: `task-toggle-{id}`, `task-delete-{id}`, `goal-decrease-{id}`, `goal-increase-{id}`.
  - Chat: `chat-new`, `chat-send`, `chat-typing`, `chat-error`, `code-block`, `code-copy`.
  - Settings: `settings-language-selector`, `settings-language-en`, `settings-language-ar`, `settings-provider-selector`, `settings-provider-openrouter`, `settings-provider-gemini`, `settings-api-key-status`, `settings-api-key-masked`, `settings-api-key-change`, `settings-api-key-remove`, `settings-model-picker`, `settings-model-close`, `settings-model-search`, `settings-models-error`, `settings-models-retry`, `settings-model-list`, `settings-model-option-{id}`.
  - API key panel: `api-key-panel`, `api-key-keys-link`, `api-key-input`, `api-key-error`, `api-key-save`, `api-key-cancel`.
- Text selection is enabled in markdown replies and code blocks. Tables and form controls use `AppText`/`Input` so Arabic alignment and fonts propagate.

---

## 7. Component Inventory

### 7.1 Layout and Shell

| Component | File | Role / props / notes |
|---|---|---|
| `App` / `AppShell` | `App.tsx` | Loads fonts, providers, global state (tab, tasks, goals, memories, chat, drafts, provider, keys, models, sending/error); renders active screen + AmbientBackground + TabBar |
| `AmbientBackground` | `src/components/layout/AmbientBackground.tsx` | Full-screen background gradient, two glow images, bottom fade; optional `showMesh` adds `mesh-blob.png` (only Home passes true); non-interactive |
| `TabBar` | `src/components/layout/TabBar.tsx` | Fixed floating 6-tab glass bar; props `activeTab`, `onTabPress`, optional style overrides; safe-area bottom; Ionicons; accessible buttons |
| `ScreenContainer` | `src/components/layout/ScreenContainer.tsx` | Simple padded View wrapper (padding 20, bottom 30 default) — **defined but not used by active screens** |

### 7.2 Shared UI Components

| Component | File | Role / notes |
|---|---|---|
| `AppText` | `src/components/ui/AppText.tsx` | RN Text wrapper; applies Arabic font mapping, RTL writing direction/alignment, forced `ltr` prop, removes letter spacing in RTL |
| `Button` | `src/components/ui/Button.tsx` | Pressable gradient button with sheen, disabled palette, title + style overrides; used for `＋` add buttons |
| `Card` | `src/components/ui/Card.tsx` | Translucent bordered rounded card (padding 18 default) — **defined but not used by active screens** |
| `Empty` | `src/components/ui/Empty.tsx` | Centered muted empty-state text with vertical margin; used by Tasks and Memory |
| `GoalCard` | `src/components/ui/GoalCard.tsx` | Goal card with title, % pill, gradient progress track, editable ± buttons; props `goal`, `editable`, `onChange`, style overrides |
| `GradientButton` | `src/components/ui/GradientButton.tsx` | Hero 64 px gradient-pill CTA with outer gradient border, sheen, optional orb slot (default) or arrow icon; press scale feedback |
| `Input` | `src/components/ui/Input.tsx` | TextInput wrapper with dark translucent fill, 16 radius, placeholder color, RTL handling; styles overridable |
| `Orb` | `src/components/ui/Orb.tsx` | `expo-image` of `orb.png` at given size (default 36) |
| `ProgressBar` | `src/components/ui/ProgressBar.tsx` | Standalone gradient progress bar component — **defined but not used by active screens** (GoalCard has its own implementation) |
| `TaskItem` | `src/components/ui/TaskItem.tsx` | Task row with checkbox press, title with done styling, ellipsis delete button; `last` removes divider; test IDs and accessibility |

### 7.3 Feature Components and Screens

| Component | File | Role / notes |
|---|---|---|
| `DashboardScreen` | `src/features/dashboard/screens/DashboardScreen.tsx` | Home hero, top bar, Start Now CTA, Role-Play scenario card, extra practice row |
| `ChatScreen` | `src/features/chat/screens/ChatScreen.tsx` | Chat header/New chat, FlatList message bubbles, typing/error footer, composer, model caption, disclaimer |
| `MarkdownMessage` | `src/features/chat/components/MarkdownMessage.tsx` | Markdown renderer (`react-native-marked` + highlight.js); custom styles; Arabic auto-RTL detection; selectable output |
| `CodeBlock` | `src/features/chat/components/CodeBlock.tsx` | Highlighted code card with language label, horizontal scroll, copy-to-clipboard button with copied state |
| `ApiKeyPanel` | `src/features/chat/components/ApiKeyPanel.tsx` | Provider-specific API key connect/update form: link, secure input, eye toggle, validation, inline errors, save spinner, optional cancel, security note |
| `TasksScreen` | `src/features/tasks/screens/TasksScreen.tsx` | Tasks header, add row, count label, list card, empty state |
| `GoalsScreen` | `src/features/goals/screens/GoalsScreen.tsx` | Goals header, goal cards, coaching note card |
| `MemoryScreen` | `src/features/memory/screens/MemoryScreen.tsx` | Memory header, add row, list card, empty state, privacy note |
| `SettingsScreen` | `src/features/settings/screens/SettingsScreen.tsx` | Language card, provider card, API key status/form, model selector, note, model picker modal (local state for key editing, fetched models, loading/error, search, picker visibility) |

### 7.4 Supporting Hooks and Utilities (UI-relevant behavior)

| Module | Role |
|---|---|
| `use-tasks.ts` | Task state, SQLite load, add/dedupe/normalize (160 chars), toggle, delete confirmation, completed count |
| `use-goals.ts` | Goal state, SQLite load, progress update persistence |
| `use-memory.ts` | Memory state, SQLite load, add-trim, delete confirmation |
| `LanguageProvider.tsx` / `i18n/index.ts` / `translations.ts` | Language detection, persistence, runtime translator, interpolation, RTL flag, web `lang/dir` update, English/Arabic strings (all UI copy lives here) |
| `confirm.ts` | Cross-platform destructive confirmation (native Alert vs web confirm) |
| `mouh-theme.ts` | Color tokens, font tokens, Arabic font mapping and `localizeFontFamily` |
| `aiClient.ts` / `geminiClient.ts` / `aiTools.ts` / `models.ts` | API requests, key/model masking/validation, task tool planning, model fetching/filtering, error normalization; produce user-facing error strings |
| Storage modules | SecureStore/AsyncStorage key storage, provider/model/language storage, SQLite DB/repositories, legacy migration |

---

## 8. Important Implementation Constraints

1. **No router / single-page architecture.** Despite `AGENTS.md` and parts of `docs/README.md` mentioning Expo Router and `src/app/`, the active app is a non-router tab switch in root `App.tsx` (`main` is `expo/AppEntry.js`; no `src/app/` directory exists in this workspace). Tabs are a typed local state `TabName`. A redesign that changes visual structure must preserve the six destinations and their navigation semantics unless the implementation itself is changed deliberately.
2. **Six always-available destinations, fixed order/keys.** Home, Chat, Tasks, Goals, Memory, Settings. Active tab is not persisted. Tab content is conditionally mounted, so screen-local state resets on switch; global state lives in `App.tsx`. Chat is the second tab, between Home and Tasks.
3. **Actual Home content differs from stale docs.** `docs/README.md` describes a "command center with progress + quick views"; the current Home screen has only greeting/CTA/role-play scenarios/extra-practice row. No progress widgets, metrics, or quick-view cards exist.
4. **Some library components are unused.** `Card`, `ProgressBar`, and `ScreenContainer` exist but are not rendered by any active screen. Do not treat them as live page structure.
5. **Global state and persistence contracts.** Must keep:
   - Tasks, goals, memories persisted in SQLite (schema v3, seeded defaults, legacy migration).
   - Chat messages session-only in React state; not persisted.
   - API keys per provider in SecureStore (AsyncStorage fallback on web), never SQLite.
   - Provider, selected model per provider, and language in AsyncStorage.
   - Both providers remember independent key + model; removing a key resets only that provider's model.
6. **BYOK chat gating and privacy.** No bundled key, no backend. Chat requires a valid saved key for active provider. Keys are masked as first 10 + `…` + last 4. Provider changes are immediate and cancel editing/picker UI. Model picker's default option is mandatory even with no network.
7. **Chat session and creation rules.** New chat clears messages/draft/error only, no confirmation, and is disabled while sending. Missing-key or API failures must surface in the Chat error banner. Markdown, selectable text, syntax-highlighted code with horizontal scroll and Copy feedback, created-task chips, typing indicator, and auto-scroll are established behaviors. AI task creation is the only available AI tool action; up to 5 tasks per message, max 160 chars, dedupe.
8. **Task/goal/memory semantics.** Task add normalizes whitespace/160 chars/ignores blank/silently skips duplicates; task delete and memory delete use destructive confirmation; goals only support ±5 clamped steps and have no create/delete UI; memory add trims and ignores blank. Empty states exist for Tasks and Memory; Goals has no empty state, only the note card.
9. **Localization and RTL are first-class.** Every UI string, placeholder, button, alert, and accessibility label is translated via translation keys; adding visible copy requires English and Arabic entries. Language switching is immediate, persists, and does not reload. RTL uses per-view direction and logical start/end (not `I18nManager.forceRTL`). Arabic maps Manrope → IBM Plex Sans Arabic; code, API keys, model ids stay forced LTR. AI prompts, seeded sample data, and scenario prompts stay English; AI replies may be Arabic and auto-detect RTL/fonts. Do not hardcode left/right assumptions or remove `ltr` overrides.
10. **Platform and technical constraints.** Expo SDK 58 / React Native 0.88.2 / React 19.3.0; TypeScript; mobile-first with web support via `react-native-web`. Native orientation is portrait; theme is dark only; StatusBar is light. Fonts must be loaded via `expo-font`; custom fonts use family names, not numeric weights. Use Expo modules (`expo-image`, `expo-linear-gradient`, `expo-clipboard`, `expo-secure-store`, `expo-sqlite`, `expo-localization`) and Ionicons. Web production hosting must send cross-origin isolation headers for SQLite. Android keyboard resize is configured, but no `KeyboardAvoidingView` is implemented.
11. **Accessibility and test hooks are part of the UI contract.** Existing roles/labels/selected/checked/disabled/busy states and test IDs (listed in §6.5) support interaction and tests; redesign should retain equivalent affordances and labels.
12. **Visual language to preserve as context.** Dark purple glass aesthetic; Manrope/IBM Plex Sans Arabic/JetBrains Mono; violet-to-magenta gradients; floating rounded tab bar; pill CTAs; translucent bordered 20–28 px radius cards; glow/mesh/orb/avatar assets. There is no light theme, no desktop-only layout, no sidebar, no nav header, and no additional routes or dialogs beyond those documented here.

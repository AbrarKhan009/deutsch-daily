# Deutsch Daily – design guide

How the app looks and how the code is built. Short on purpose: read it before you change a screen.

## 1. Principles

1. **One main action per screen.** It is a full-width button, visible without scrolling.
2. **German first.** German text is big and bold; English is smaller and muted.
3. **Article colours mean something.** Blue = *der*, red = *die*, green = *das*. Use them only for articles.
4. **Never colour alone.** Right/wrong, selected/not selected also use an icon or text (✓ ✗).
5. **Same thing, same look.** A button, a list row or a sheet looks the same on every screen.
6. **Works offline.** Everything except the account and the leaderboard works without internet.

### Home and navigation (B4)

Home has one daily action above the illustrated grid. Keep Words, Grammar, Speak, Read & listen, Games and Exam prep in that order. The star opens bookmarked words directly beside dictionary search. Show the news icon only for unread changes. Keep Smart review and Mistakes below the grid. The Hotel job row follows them and can be hidden in Settings. Daily extras appears when a learner enables at least one of the three Home preferences.

The five tabs are Home, Practice, Saved, Me and Settings. Practice opens quizzes and revision. Saved combines word bookmarks and saved questions. Me contains progress, badges and the optional leaderboard. Settings remains directly accessible. Use the existing screen stack for Back and the existing journey for each activity. Grid illustrations are inline SVG in homeArt.ts.

Run tests/test_grid.py after building to compare a disposable learner profile from the shipped web app with the local build in both themes.

## 2. Tokens (`web/app.css`)

All colours, sizes and shadows are CSS variables. Never write a hex colour in a component.

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#F3F4F7` | `#161B26` | page background |
| `--card` / `--card2` | `#FFFFFF` / `#F0F1F5` | `#1F2533` / `#283041` | cards / inset areas |
| `--line` | `#E3E5EB` | `#323A4D` | borders, dividers |
| `--text` | `#141722` | `#E7E9EF` | main text |
| `--muted` | `#5D6475` | `#9BA3B5` | secondary text (≥ 4.5:1 on cards) |
| `--gold` | `#F2B705` | `#F3C64A` | points, streak, highlights (fills only) |
| `--goldText` | `#8A6500` | `#F3C64A` | gold **text** (points, levels); `--gold` is for fills only |
| `--der` / `--die` / `--das` | blue / red / green | lighter tints | article colours |
| `--dat` / `--akk` | violet / orange | lighter tints | Dativ and Akkusativ in the game *Den oder dem?*, always with the name of the case |
| `--ok` / `--bad` | green / red | lighter tints | right / wrong |
| `--btn` / `--btnText` | `#1C2132` / white | gold / dark | the primary button |
| `--r` | `18px` | | card corner radius |
| `--appW`, `--scale` | 560px, 1 | | content width and text scale; grow on tablets (600px+, 900px+) |

Contrast rule: text ≥ 4.5:1, large text and icons ≥ 3:1. Check both themes.

## 3. Components

| Component | Class | Rule |
|---|---|---|
| Primary button | `.btn` | One per screen. Full width. Uses `--btn`. |
| Secondary button | `.btn.ghost` | Outline. For "Later", "Skip", "Back". |
| Gold button | `.btn.gold` | Only for "finish and get points". |
| Danger button | `.btn.danger` | Red text. Delete, sign out. Always asks first. |
| Card | `.card` | White box, radius `--r`, shadow `--shadow`. |
| List row | `.row` | Icon, title, sub text, chevron `›`. Whole row is the tap target. |
| Word card | `.wcard` | Article + word, plural, English, example, 🔊, ☆. |
| Bottom sheet | `openSheet()` | All pop-ups (confirm, share, update, feedback). No centred dialogs. |
| Toast | `toast()` | Short confirmation, 2 s. Never for errors that need action. |
| Quiz option | `.opt` | Right = green + ✓, wrong = red + ✗. |

Tap targets: at least **44 × 44 px**. Spacing: multiples of 4 px.

## 4. Screen patterns

- **Header**: back arrow (left), title, optional action (right). Same height everywhere.
- **Hub screen** (Words, Grammar, Reading, Quiz): progress at the top, then a list of rows.
- **Lesson screen**: explanation → examples → "Mark as learned" (one button, at the end).
- **Quiz screen**: question, options, feedback, "Next". Result screen shows score and points.
- **Chat screen** (Sprich mit Lena): situation card, bubbles (Lena on the left with 🔊, the learner on the right), then the answer box (hint, ideas to tap, input, send) in the page flow, never pinned over the messages. After each message the page scrolls to the newest one; the summary replaces the box.
- **Empty state**: one sentence + one button that fixes it ("No saved words yet – Browse words").

## 5. Accessibility

- Text uses `rem`, so it grows with the phone's font size (Android: system font scale, up to 130 %).
- Every icon-only button has `aria-label`.
- Theme follows the phone (light/dark) unless the user picks one.
- Speech: every German word can be read aloud (🔊).

## 6. Code structure (`web/src`)

```
main.ts        start-up: load state, register hooks, first render
app.ts         screen switch (renderScreen) and the Android back button
types.ts       shared types: Word, State, Quiz, Session …
core/          no feature imports: state, router, dom, ui, speech, sound, theme, points, streak, config
cloud/         Firebase: session, sync, account, leaderboard, admin
features/      one file per screen or area: home, words, grammar, reading, quiz/, games/, exam, talk, whatsnew, settings …
content/       data only: words, lessons, stories, talk chats (German content)
```

Rules:

1. **Layers.** `core` never imports `cloud` or `features`. `content` imports nothing but types and `core/bridge`.
2. **Inversion.** `core/router.render()` calls the renderer that `main.ts` registers. `core/state.save()` runs hooks that `main.ts` registers (cloud sync, reminders).
3. **Shared state** lives in one module and is changed through a setter (`setSES`, `setSTACK` …), never assigned from outside.
4. **`window` bridge** (`core/bridge.ts`). Only names called by buttons (`act("click", ["name", …])` in `core/act.ts`: the CSP blocks inline `onclick="…"` code), by the Android app (`showUpdateBanner`, `appBack`, `onGoogleToken` …) and by tests are put on `window`, with `expose({...})`.
5. **No unused exports** (knip), **strict TypeScript**, **ESLint**. `any` is a warning: new code should not add more (CI fails if the count grows).

## 7. Build and checks

| Command | What it does |
|---|---|
| `npm run build` | bundles `web/src` + CSS + fonts into one file `build/index.html` (+ `build/dict`) |
| `npm run check` | tsc, ESLint, knip, content rules, button call check (no inline handlers, every called name on window) |
| `python tests/test_*.py` | browser tests in Chrome (Playwright) |
| `python tests/smoke_live.py` | checks the live site after a deploy |

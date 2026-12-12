<p align="center">
  <img src="docs/img/icon.png" width="110" alt="Deutsch Daily logo">
</p>

<h1 align="center">Deutsch Daily</h1>

<p align="center">
  <b>Learn German from A1 to B1 — explained in simple English.</b><br>
  A free, offline Android app with vocabulary, grammar lessons and quizzes that explain every answer.
</p>

<p align="center">
  <a href="https://abrarkhan009.github.io/deutsch-daily/download/DeutschDaily.apk"><img alt="Download APK" src="https://img.shields.io/badge/Download-Android%20APK-1C2132?style=for-the-badge&logo=android&logoColor=white"></a>
  <a href="https://abrarkhan009.github.io/deutsch-daily/app/"><img alt="Try in browser" src="https://img.shields.io/badge/Try%20it-in%20your%20browser-F2B705?style=for-the-badge"></a>
  <a href="https://abrarkhan009.github.io/deutsch-daily/"><img alt="Website" src="https://img.shields.io/badge/Website-GitHub%20Pages-2563EB?style=for-the-badge"></a>
</p>

<p align="center">
  <img src="docs/img/home.jpg" width="200" alt="Home screen">&nbsp;
  <img src="docs/img/words.jpg" width="200" alt="Word cards">&nbsp;
  <img src="docs/img/quiz.jpg" width="200" alt="Quiz with explanation">&nbsp;
  <img src="docs/img/dark.jpg" width="200" alt="Dark mode">
</p>

---

## ✨ Features

| | |
|---|---|
| 🎨 **der · die · das colours** | Every noun is colour-coded by gender (der = blue, die = red, das = green) everywhere in the app |
| 📚 **Vocabulary** | 4,435 words in 47 categories (Daily Life, Food, Shopping, Computer & Internet, Offices & Insurance, Character …) with article, plural, example sentence and translation |
| 🎯 **Today's words** | Daily goal (5–20 words), cards slide away when learned, streak counter, learned list with undo, search |
| 🧩 **Grammar lessons** | "When to use", forms table, examples, a *Remember* tip and the most common mistake — then a 5-question quiz |
| 🔤 **Verb forms** | Tapping a verb in a story explains the form (person, tense, separable prefix, Perfekt/Partizip, Konjunktiv II) and shows all forms (`web/src/conj.js`) |
| 📦 **Präpositionen mit Bildern** | Picture cards (Wo ist die Katze?), Wo/Wohin, always Dativ/Akkusativ, time, verbs with prepositions, 31 practice sentences and a picture quiz |
| 💡 **Tricks & Tipps** | 23 short tricks (der/die/das endings, verb position, im/ins, verb families, easy-to-mix-up words) with swipe cards, a daily tip and quizzes incl. a sentence builder |
| ✅ **Quizzes that teach** | Article quiz, meanings DE↔EN, opposites, fill-the-gap, conjugation, grammar — each answer shows *your answer / correct answer / why* |
| ⭐ **Saved & Wrong lists** | Star any question; wrong answers are collected for practice and removed once you get them right |
| 🌙 **Comfortable design** | Light and soft dark mode, three text sizes, sounds made with Web Audio (no audio files) |
| ☁️ **Accounts & online progress** | Sign in with Google, email or just a username — progress saves online automatically and merges on a new phone |
| 🔊 **Sound styles & timer** | Four sound styles (Classic bells, Soft marimba, Arcade 8-bit, Game show) and an adjustable 5–30 s question timer |
| 🔄 **Self-updating** | New content arrives over the air from GitHub Pages — no Play Store needed |
| 🔒 **Private** | Works without an account; with an account only the learner and the developer can see the progress |

## 🔄 How updates work

```mermaid
flowchart LR
    A[App starts] --> B{Fetch version.json<br/>no-cache}
    B -->|content.version newer<br/>and minApk ≤ installed| C[Download app/index.html]
    C --> D{Valid?<br/>version tag · size · &lt;/html&gt;}
    D -->|yes| E[Save to private storage]
    E --> F[Banner: New update ready → Restart]
    D -->|no| G[Keep bundled content]
    B -->|apk.code newer| H[Banner: New app version → Download]
    B -->|offline / error| G
```

- **Content-only changes** (new words, lessons, fixes) → published to `docs/` and every phone updates automatically.
- **App changes** (Java shell, icon) → new APK with a higher `versionCode`, same package name and signing key.
- Progress lives in `localStorage` under a fixed base URL (`file:///android_asset/index.html`), so it survives every update.

## ☁️ Accounts and online progress

- **Firebase Auth + Firestore over REST** straight from the WebView — no Firebase SDK, no Gradle.
- Sign in with **Google** (Chrome Custom Tab → `firebase/hosting/public/auth/` → `deutschdaily://auth` back into the app), **email**, or a **username** (stored as a hidden `name@users.deutsch-daily-525aa.web.app` address).
- Progress is saved **automatically**: a few seconds after each change, when the app is minimised or closed, and on app open. On a new phone, cloud and local progress are **merged**.
- One document per learner at `users/{uid}` (summary fields + full progress as JSON). [Security rules](firebase/firestore.rules): learners can only read/write their own document; the developer's verified emails can read all.
- **Two accounts on one phone** (content v43): the phone remembers whose progress it holds (`dd_owner_v1`, not synced). Progress made without an account goes to the first account that signs in; when a different account signs in, it starts empty (settings stay) and gets only its own online progress. Nothing is saved online until the online progress was read once after signing in, so an offline sign-in can't overwrite it. Since content v44 the greeting name (`ST.profile`) and the leaderboard choice (`lbShow`, newest `lbShowAt` wins) are saved with the account; an account that hid itself before v44 is recognised from its hidden leaderboard entry. Reset progress can also delete bookmarks. Test: `scripts/test_switch.py`.
- A **Learner progress** page (developer only) shows every account with words learned, quizzes, average score, streak and last activity.

```mermaid
flowchart LR
    A[App] -- email / username --> B[Firebase Auth REST]
    A -- Google --> C[Custom Tab: Google OAuth] --> D[web.app/auth page] -- deutschdaily://auth --> A
    A -- id_token --> B
    B -- ID token --> A
    A -- auto-save / merge --> E[(Firestore users/uid)]
    F[Developer: Learner progress] -- developer's account ID --> E
```

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| App | Single-page app in plain **HTML, CSS and JavaScript** (no framework), assembled into one `index.html` |
| Android | **Java WebView** shell with a JS bridge (`window.AndroidApp`), built **without Gradle** using `aapt`, `javac`, `dx`, `zipalign`, `apksigner` |
| Target | `minSdk 21` (Android 5.0) · `targetSdk 34` · adaptive launcher icon |
| Sound | **Web Audio API** through a compressor — bells, pops and a celebration jingle generated live |
| Hosting | **GitHub Pages** (`docs/`) for the website, the web version, the APK and `version.json` |
| Accounts | **Firebase Auth + Firestore** via REST (`identitytoolkit`, `securetoken`, `firestore.googleapis.com`) |
| Feedback | **Web3Forms** with an e-mail fallback |
| Analytics | **GoatCounter** — anonymous, cookie-free, opt-out in Settings |
| Font | Plus Jakarta Sans (embedded) |

## 📁 Project structure

```
deutsch-daily/
├── web/
│   ├── src/
│   │   ├── content/words.js     # vocabulary (pipe-separated, one word per line)
│   │   ├── content/grammar.js   # grammar groups, lessons and lesson quizzes
│   │   ├── cloud.js             # accounts, online progress, admin page (Firebase REST)
│   │   ├── app.js               # navigation, quiz engine, settings, sounds, OTA hooks
│   │   └── style.css            # light & dark themes
│   └── template.html
├── android/
│   ├── AndroidManifest.xml
│   ├── res/                     # adaptive icon, theme
│   ├── src/com/abrar/deutschdaily/MainActivity.java
│   └── build.sh                 # Gradle-free APK build
├── scripts/
│   ├── build_web.py             # assembles web/src → build/index.html
│   ├── check_content.js         # duplicate / missing-field / quiz checks
│   ├── test_app.py              # headless test of every quiz type
│   └── test_cloud.py            # accounts test against a mocked Firebase
├── docs/                        # GitHub Pages: landing page, app/, auth/, download/, version.json
├── firebase/firestore.rules     # Firestore security rules
├── design/                      # logo sources and icon renders
└── release.json                 # apk code/name/notes · content version/date/minApk
```

## 🚀 How to release

```bash
# 1. Edit content in web/src, then check it
node scripts/check_content.js

# 2a. Content-only update: bump "content.version" in release.json
python3 scripts/build_web.py
cp build/index.html docs/app/index.html          # + update docs/version.json
python3 scripts/sign_content.py                  # → docs/app/index.html.sig (app 1.4.0+ only take signed updates)
cp android/assets/dict/* docs/app/dict/          # only if the dictionary changed (browser version)

# 2b. App update: bump "apk.code" and "apk.name" in release.json
DD_KEYSTORE=/path/outside/repo/deutschdaily.jks ./android/build.sh   # DD_KS_PASS in the environment, never on the command line
cp android/build/DeutschDaily.apk docs/download/

# 3. Commit and push — GitHub Pages publishes it, phones update on next start
#    (GitHub Actions then runs every test: .github/workflows/tests.yml)

# 4. Database rules changed? Paste firebase/firestore.rules into Firebase console → Firestore → Rules → Publish,
#    then compare the live rules with the file (they are not deployed automatically).
```

> The APK keystore and the content-signing key (`~/.deutschdaily/content-sign-key.pem`, or `DD_CONTENT_KEY`) are **never** stored in this repository. Keep an offline backup of both.

## 👤 Author

**Muhammad Abrar Khan** — MSc Embedded Systems, TU Chemnitz

[![LinkedIn](https://img.shields.io/badge/LinkedIn-abrar--khan-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/abrar-khan-35b456b0)
[![GitHub](https://img.shields.io/badge/GitHub-AbrarKhan009-181717?logo=github)](https://github.com/AbrarKhan009)
[![Email](https://img.shields.io/badge/Email-engr.abrar096%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:engr.abrar096@gmail.com)

Also by me: **Bolo English** — my English-learning app.

---

<sub>German content is checked carefully, but if you spot a mistake please use **Settings → Write feedback** in the app.</sub>

## Leaderboard
Signed-in learners earn points (correct quiz answer +10, finished quiz +20, perfect quiz +30 bonus, learned word +10) and see a weekly and an all-time ranking.
Each learner writes only their own entry in the Firestore collection `leaderboard/{uid}` (name, points, words, streak — no email).
Since content v47 a learner appears only after saying yes to the one-time question (they can change it in Settings → Account). The rules are in `firebase/firestore.rules`.

Anti-cheat (content v40): entries are written with `documents:commit` and a server timestamp (`updated` = REQUEST_TIME). The rules refuse points that grow faster than 5 per second since the last save (+1000 when the last save is at least a minute old, v47), impossible numbers, and deleting other learners' entries; hiding sets `hidden: true` and an empty name. Only the developer can delete entries or block a learner (`lbban/{uid}`, from the learner's profile card on the leaderboard). The rules were tested in the Firestore emulator. Since content v41 the `users` rules also type-check every known field (and the email must match the account), and the app turns every number read from someone else's record into a real number before showing it, so a record can't carry code into the developer's Learner progress page.
Since content v34 learners can choose the name shown on the leaderboard: their real name or a nickname (2–20 characters, no email or web address). The choice is stored in `ST.lbNick` and synced with the progress, so it follows them to another phone.

## Pronunciation (app 1.3.0+)

Every word card has 🔊 for the word (nouns with their article) and for the example sentence. Settings → Pronunciation lists the phone's German text-to-speech voices (`AndroidApp.ttsVoices()`) with a ▶ sample each; the chosen voice and speed are passed with every `AndroidApp.speakWith(text, voice, rate)`. Android does not expose a voice's gender, so the learner picks by listening. Older apps fall back to `speak(text)`.

## Offline dictionary (app 1.2.0+)
A search bar on Home ("Dictionary: search any word…") opens a German ⇄ English dictionary that works without internet.
- About 42,000 German entries with English meanings and word types; nouns show der/die/das and the plural (e.g. *der Leiter* · *die Leiter*).
- Inflected forms find the base word: *ging* → gehen, *Häuser* → Haus, *bin* → sein. ä/ö/ü/ß can be typed as ae/oe/ue/ss. English words find German words.
- The app's own words come first, with **Mark as learned / Learned ✓**; examples are shown for those. 🔊 reads a word with the phone's German text-to-speech voice.
- Data: one JSON file per letter in `android/assets/dict/` (de-a.json … en-z.json, about 8 MB, about 2.4 MB inside the APK), loaded only when needed via `AndroidApp.dictLoad(name)`. Built with `scripts/dict/build_dict.py`; test with `scripts/test_dict.py`.
- **Licence and attribution:** the dictionary data is CC BY-SA 4.0. It comes from English Wiktionary (German entries) via wiktextract/kaikki.org (packaged as @langle/de-en and @langle/de), German Wiktionary nouns via *german-nouns* by Gregor Weichbrodt, and the Wiktionary German frequency list (CC BY-SA 3.0, ordering only). By the contributors to Wiktionary. See `android/assets/dict/LICENSE.txt`. The app shows this under Settings → About → Dictionary data.

## Reading (content v20+)
Home → **Reading** opens 72 original stories written for Deutsch Daily: 12 general stories (`web/src/content/reading.js`) and 12 A1/A2 exam-practice texts (`web/src/content/reading_exam.js`: email, ads, form, signs, phone message, introducing yourself, formal email, notice, course list, phone appointment, directions, weekend in the Perfekt) with an exam tip and Richtig/Falsch questions. 36 more are harder exam training (`reading_train.js`, `reading_a2.js`, `reading_b1.js`): one-page A2/B1 texts with 6 questions in German whose answers use synonyms, like the real exam. 12 conversation stories (`reading_more.js`, `reading_talk.js`: two friends, four friends in a restaurant, a phone call, a group chat, a job interview and a radio-style interview) use the same format. Any story word can be saved to Bookmarks with its meaning and sentence.
- Tap any word: the sheet shows the story's own note first (separable verbs like *stehe … auf* → aufstehen, idioms like *Stimmt so*), then the app word with **Mark as learned**, then the offline dictionary. Common words (articles, sein/haben, his/her) have notes in `READING_COMMON`; names and places in `READING_NAMES`.
- 🔊 reads a sentence or the whole story; **EN** shows the English translation of a sentence.
- 7–8 questions per story (6–8 in the exam-training stories); when new questions are added to a story you already read, you get points for the new ones; finishing a story the first time gives points (+20, +10 per correct answer). Read stories are saved online with the rest of the progress.
- Test: `scripts/test_reading.py` checks that every word in every story finds a meaning.
- Dictionary safety: the source data lost Wiktionary's "offensive" labels, so `build_dict.py` marks a list of known slurs with a warning (and keeps them out of English search) and drops two entries.

## Exam preparation (content v21+)
Home → **Exam preparation** (also on the Quiz tab) with levels **A1 · A2 · B1**. Each level has:
- **The exam**: parts, time and pass mark of the Goethe-Zertifikat (from goethe.de, checked Dec 2026), the integration-course DTZ (A2), and a link to the official free practice tests.
- **Lesen**: exam-style reading sets (messages, ads, signs, articles, directories, blog, opinions) with Richtig/Falsch or a/b/c answers and explanations; tap any word for its meaning.
- **Hören**: dialogues, phone messages, announcements, radio — read aloud by the phone's German voice; the transcript appears after answering.
- **Schreiben**: a form to fill in (checked automatically) and email/SMS/forum tasks with a word counter, model answer, translation and self-check list. Texts are saved on the phone only.
- **Sprechen**: exam-style cards (introduce yourself, ask questions, plan together, presentation) with example answers and 🔊.
- 36 exercises in `web/src/content/exam.js` (all original); screens in `web/src/exam.js`; progress `ST.exam` is synced online. Test: `scripts/test_exam.py`.

## Picture quiz (content v22+)
Quiz → **Picture quiz**: picture → word, word → picture, listen → picture, or a mix of all three.
- 165 nouns from the app's vocabulary, each matched by hand with an emoji in `web/src/content/pics.js`. Words with the same `#group` are never options in the same question, because their pictures could be confused.
- Emoji the phone can't display are left out automatically. Listening uses the phone's German voice and is hidden if the phone has no speech.
- Screens and questions in `web/src/pics.js`. Test: `scripts/test_pics.py`.

## Streak and conversations (content v34+)
- Tap the 🔥 streak (home screen, or Settings → My progress) to see the last 4 weeks, the best streak and the progress to the next bonus. A day counts when the app is opened. Every 7 days in a row (day 7, 14, 21 …) gives +1000 points once (`ST.bonus`, synced).
- Conversations get one voice per person: exam listening texts (turns separated by " – ") and conversation stories ("Name: text"). In the app this uses different German voices of the phone (`speakWith`); the app can't report the end of a sentence, so the next one starts after an estimated time. In browsers the pitch differs too.
- Sounds: the audio starts on the very first touch, so the first sound of a session is not lost.
- Test: `scripts/test_streak_voices.py`.

## Motivation (content v34+)
Code in `web/src/fun.js`, test `scripts/test_fun.py`.
- **Levels** by points: A1 Pro 10,000 · A2 Pro 20,000 · B1 Pro 50,000 · German Star 100,000 (content v35). Not an official exam level.
- **Points per word** by level (v35): A1 10, A2 15, B1 20 (`wordXP`); words learned before v35 count 10 when unlearned.
- **Badges** (20): words, streaks, quizzes, stories, exam, weekly challenge, levels (`ST.badges`, synced). On the first start with v34, badges and level for old progress are given silently.
- **Daily goal**: learning all of today's words gives +50 once a day. **Weekly challenge**: a different task every Monday (quizzes, words, stories, days, perfect quizzes, exam exercises), +300 once (`ST.wk`).
- **Streak freeze**: when the app is opened after missing exactly one day (streak of 2+), the learner can save the streak for 500 points. Spent points (`ST.spent`) are taken off the all-time total only.
- **Word of the day** on the home screen; level A1/A2/B1 in Settings or on the card (`S().wotdLv`). A reminder notification needs a new APK.
- Popups (level up, badge, challenge, freeze) appear only on calm screens (home, lists, settings …), never during a quiz, story or exam exercise.

## Voices in listening texts (content v35+)
Code in `web/src/dict.js` (`playTurns`, `voiceFor`, `nameTurns`), test `scripts/test_listen.py`.
- Every speaker has a tag: `f1`, `f2` … (women), `m1` … (men), `n` (narrator). Exam dialogues set it with `sp:[…]` on the item; stories by the speaker's name (`NAMES_F`, `NAMES_M`).
- Android doesn't say which voice is a man's: the learner picks one once (Settings → Voice → Man's voice, `S().voiceM`), and the Hören screen shows a hint until then. With one German voice only, men speak more slowly.
- Abspielen becomes Pause / Weiter / ↺. App 1.3.0 can't pause: Pause stops the voice by speaking an invisible character (`HUSH`), Weiter starts that sentence again. The voice also stops when leaving the screen or closing the app.
- Today's words card is hidden once all of today's words are learned.

## Home screen cards (content v36+)
Settings → Home screen switches `hWotd`, `hTip`, `hExam` (word of the day, Tipp des Tages, exam preparation). New learners start with all three off and can tick them on the Create account form; people who used the app before v36 keep them on (`load()`). The word of the day card disappears once learned, the weekly challenge once done. Test: `scripts/test_home.py`.

## Share this app (content v37+)
Settings → Share this app (`shareSheet()` in `web/src/share_qr.js`): a QR code for the download page, Copy link, and buttons that open WhatsApp, Gmail/Email, Messenger, Telegram and SMS with a ready message (app 1.3.0 can't open Android's share menu, so each app is opened directly). The QR code is made by `scripts/make_share_qr.py` (needs `segno`); `scripts/test_share.py` scans it with OpenCV (`opencv-python-headless`).

## Welcome screen and level test (content v38+)
`web/src/welcome.js`, test `scripts/test_welcome.py`. Shown once to people with no progress who aren't signed in: 1) Google / create account / sign in / skip, 2) name, level A1/A2/B1 or a 20-question level test, new words per day, 3) home screen cards. An account with progress signed in here goes straight to the app.
- Level test: 7 A1, 7 A2, 6 B1 questions — grammar from the lesson quizzes (`LT_TOPICS`) and word meanings from the app. Suggested level = the first level with under 60 % right; all passed → B1.
- `S().myLv` (Settings → My level): today's words start at this level. The name appears in the greeting (`ST.profile`).
- Other tests set `window.__noWelcome` to skip the screen.


## Smart review and daily reminder (content v45, app 1.4.0)
Code in `web/src/review.js`, Android part in `android/src/com/abrar/deutschdaily/Reminder.java`, test `scripts/test_review.py`.
- **Smart review**: every learned word comes back after 1, 3, 7, 30 and 90 days (`ST.srs[id] = "step|yymmdd|time"`, synced; the newer answer wins on merge). Right → next step, wrong → tomorrow (and into the Wrong list). Rounds of up to 20 words from Home ("Smart review · N words due") or the Quiz tab; normal quiz points. Words learned before v45 are spread over the next 90 days (at least 20 a day) at step 2.
- **Daily reminder** (app 1.4.0): Settings → Daily reminder (on/off, 8:00 / 12:00 / 17:00 / 19:00 / 21:00, Send test) and a one-time question on Home. The web app passes the time, the last active day, the streak, review counts for the next days and the texts with `AndroidApp.setReminder(json)`; `Reminder` (AlarmManager, inexact) shows one notification only if the app wasn't opened that day: streak in danger → words to review → a general reminder. Android 13+ asks for the notification permission (`notifAsk` → `onNotifPerm`). The alarm is set again after a phone restart, an app update or a clock change. Older APKs see a note that the reminder needs 1.4.0.

## Every screen size (content v46)
`web/src/style.css` sets `--appW` (layout width) and `--scale` (text size; all sizes are in rem): phones 560 px / ×1, very small phones (≤ 340 px) ×0.94, tablets (≥ 600 × 600) 720 px / ×1.12 with 3 columns, big tablets (≥ 900 × 700) 860 px / ×1.22 with 4 columns, phones turned sideways 720 px / ×1. The text size setting (small / medium / large) multiplies on top. Test: `scripts/test_sizes.py` opens 26 screens at 10 sizes and fails if anything is wider than the screen or cut off.

## Security fixes from the audit (content v47, app 1.4.0)
Tests: `scripts/test_security.py` (web), `scripts/test_android_safety.py` (Android checks, needs a JDK), Firestore rules in the emulator (50 checks).
- **Signed updates (app 1.4.0):** a downloaded `app/index.html` is used only with a valid `app/index.html.sig` (ECDSA P-256 / SHA-256, public key in `Safety.java`, private key outside the repo, `scripts/sign_content.py`). Max 12 MB, version jump ≤ 1000. Updates saved by older app versions (no signature) are ignored; the bundled content is used until a signed update arrives.
- **Google sign-in:** the app (1.4.0) accepts a token only when this phone started the sign-in (state saved), the state matches and the token has this phone's nonce; client id and return page are fixed in the app. Content v47 also protects 1.3.0: a token is accepted only within 10 minutes after "Continue with Google" was tapped, and only once (`dd_gstart`).
- **Links (app 1.4.0):** only the app's own page loads inside the app (where the bridge is); `https:`, `mailto:`, `sms:`, `tel:`, Messenger/WhatsApp/Play links open in other apps; everything else (`intent:`, `file:`, `content:`, `javascript:` …) is blocked. The page has a Content-Security-Policy: only the app's own servers, no frames.
- **Leaderboard rules:** `updated` must be the server time; points may grow 5 per second since the last save, plus 1000 only when the last save is at least a minute old (a refused save is tried again after 65 s); `week` is a short string; only the developer can read `lbban`. Admin = the developer's two Firebase user IDs (not emails).
- **Privacy (GDPR):** the leaderboard asks once and shows a learner only after "yes" (`ST.lbShowAt`, synced); Settings → Account has **Download my data** (JSON; app 1.4.0 saves it as a file through Android's share menu, `ExportFile`) and **Delete account** (deletes the leaderboard entry, the online progress and the Firebase account; needs a sign-in in the last 4 minutes). Privacy page updated; the website hosts its font itself.
- **Username accounts** use `name@users.deutsch-daily-525aa.web.app`, an address that can't receive mail, so nobody can reset their password (`deutschdaily.app` belongs to someone else; no account used it).
- **Other:** phone backups don't include the app's data (`allowBackup="false"`, keeps sign-in tokens out of backups); "Update now" always opens the official APK link; `esc()` escapes `'` and `onclick` text uses `jsq()`; the keystore password comes from the environment; GitHub Actions are pinned to exact commits with a read-only token; font licence in `web/src/OFL.txt`.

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
| 📚 **Vocabulary** | 5,348 words in 48 categories (one of them, 🏨 Hotel & Reception, also lists the hotel words of the other sections) (Daily Life, Food, Shopping, Computer & Internet, Offices & Insurance, Character …) with article, plural, example sentence and translation |
| 🎯 **Today's words** | Daily goal (5–20 words), cards slide away when learned, streak counter, learned list with undo, search |
| 🧩 **Grammar lessons** | "When to use", forms table, examples, a *Remember* tip and the most common mistake — then a 5-question quiz |
| 🔤 **Verb forms** | Tapping a verb in a story explains the form (person, tense, separable prefix, Perfekt/Partizip, Konjunktiv II) and shows all forms (`web/src/conj.js`) |
| 📦 **Präpositionen mit Bildern** | Picture cards (Wo ist die Katze?), Wo/Wohin, always Dativ/Akkusativ, time, verbs with prepositions, 31 practice sentences and a picture quiz |
| 💡 **Tricks & Tipps** | 23 short tricks (der/die/das endings, verb position, im/ins, verb families, easy-to-mix-up words) with swipe cards, a daily tip and quizzes incl. a sentence builder |
| ✅ **Quizzes that teach** | Article quiz, meanings DE↔EN, opposites, fill-the-gap, conjugation, grammar — each answer shows *your answer / correct answer / why* |
| 🎮 **Games** | *Artikel-Regen* (tap der, die or das before the noun lands), *Bilderpaare* (find picture + word) and *Worträtsel* (one hidden word a day, the same for everyone) — missed words go to the wrong answers. Artikel-Regen has Easy (10 lives), Medium (6) and Hard (3). *Satz-Zug* (couple the word wagons in the right order, 126 sentences on nine lines from verb position to B1), *Wortfabrik* (build 271 long words from two short ones, the last word gives the article), *Halb acht?* (hear the time and tap the clock, or read a clock and choose the words; from *halb* and *Viertel* to 24 hours) and *Wo ist die Katze?* (56 places, each as Wo? + Dativ and Wohin? + Akkusativ). *Den oder dem?* covers Dativ and Akkusativ in eight stations: the articles, words that decide the case (two baskets), presents with both cases in one sentence, Wo?/Wohin?, pronouns, ein/mein/kein and an exam with all of it. *Volle Lobby* is on the Hotel job page: 15 guests queue at the reception, choose the polite answer that fits. Content: `web/src/content/games_*.ts`; the round of ten questions is `features/games/round.ts` |
| 🗣️ **Speaking** | *Sprich mit Lena*: 44 talk-back chats in three levels. A1: about yourself, the day, appointments, shopping, asking the way. A2: past tense, plans, reasons with weil. B1: opinions, a job interview, complaints, a presentation. Each level also has chats at a hotel reception. The learner answers in German (spoken, typed or tapped); short answers get a follow-up question, ideas stay hidden until asked for, and simple rules understand the learner's own answers; a summary with sample answers and tips at the end. Speaking needs app 1.5.0 (Android's speech recognizer, German): the app asks for the microphone on the first tap and keeps no recordings. Content: `web/src/content/talk*.ts`, format in `talk_base.ts` |
| 🛎️ **Hotel job** | Everything for work at a hotel reception on one page: 260 words, a listening trainer (a guest says a name, date, room number, price, phone number or a whole booking, the learner writes it down; new numbers every round), 21 reception scenarios, 23 stories, 10 writing tasks with a text check, and the German spelling table. Difficult situations (overbooked hotel, theft, emergency call, rude guest …) come as a pair: read the story, then act it out |
| ✨ **What's new** | After an update a card on Home opens the list of changes, each with a "Show me" button to that part of the app (also in Settings) |
| ⭐ **Saved & Wrong lists** | Star any question; wrong answers from quizzes, games, stories, the exam and the chats are counted (✗ 3×), the most frequent first, and collected for practice and removed once you get them right |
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
- One document per learner at `users/{uid}` (summary fields + full progress as JSON). [Security rules](firebase/firestore.rules): learners can only read/write their own document; only the developer's own account IDs (fixed in the rules) can read all.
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

| Part | Technology |
|---|---|
| App | **TypeScript** (strict) in ES modules, no framework. **esbuild** bundles it with the CSS and fonts into one `index.html` |
| Android | **Java WebView** shell with a JS bridge (`window.AndroidApp`), built **without Gradle** (`aapt`, `javac`, `d8`, `zipalign`, `apksigner`) |
| Target | `minSdk 21` (Android 5.0) · `targetSdk 34` |
| Hosting | **GitHub Pages** (`docs/`): website, web version, APK, `version.json`, signed app updates |
| Accounts | **Firebase Auth + Firestore** over REST |
| Checks | `tsc`, **ESLint**, **knip**, content rules, **ruff**, **Trivy**, Playwright browser tests |

## 📁 Project structure

```
web/            the app
  index.html      page template
  app.css         all styles (design tokens at the top)
  assets/         fonts, logo
  src/            TypeScript: core/ · cloud/ · features/ · content/  (see DESIGN.md)
android/        Java WebView shell and build.sh
docs/           GitHub Pages site (published files: app/, download/, privacy/, version.json)
firebase/       Firestore rules, sign-in return page
tools/          build, content checks, signing, dictionary builder
tests/          browser tests (Playwright), Android safety test, live smoke test
release.json    version numbers and changelog
```

How screens, colours and code layers fit together: **[DESIGN.md](DESIGN.md)**.

## Optional offline German speech on Android

With the voice pack, Settings → Voice offers only Kerstin and Thorsten. The chosen voice reads words, examples and neutral texts. Stories, quotes, conversations, exam listening texts and chats pick the voice by themselves: women speak with Kerstin, men with Thorsten. A new story needs its speakers in `web/src/content/story_voices.ts` (`tests/test_auto_voices.py` checks this). A phone voice saved earlier is kept but not used. Apps without the pack keep the phone's voices. The pack requires an APK update.

The voices read by letter rules, so they get some words wrong (Chemnitz, Hotel, Handtuch) and don't know that *am 13. März* is *am dreizehnten März*. `web/src/core/spoken.ts` writes a text the way it sounds before the voice gets it; the screen always shows the normal text. If a word sounds wrong, try spellings with `tools/voice_sounds.py` and add the best one to `web/src/content/spoken_words.ts`.

For a local unsigned build, use the Android SDK with D8 and leave DD_KEYSTORE unset. In a separate Python environment run (once for the voices):

```sh
python -m pip install onnx==1.24.0 piper-tts==1.9.2
python tools/prepare_voices.py
bash android/build.sh
```

`prepare_voices.py` downloads the two Piper voices, the engine (sherpa-onnx) and the Kotlin library once, checks them against fixed checksums and stores the voices in 8-bit steps: 8 MB per voice in the APK instead of 60. The same input always gives the same files. The result is `build/offline/pack-small`. The APK (`android/build/aligned.apk`) contains both voices; on first use a voice is copied to private storage without backup (17 MB each). Nothing is downloaded at runtime. `DD_VOICES=0` builds an app without the voices.

The engine is only included for 64-bit ARM phones. On 32-bit phones and other processors the app installs too (`android/voices/pack_libs.py` adds an empty library) and speaks with the phone's own German voice.

Sources and licences of every part: [android/voices/NOTICE.txt](android/voices/NOTICE.txt). The engine contains eSpeak NG (GPL-3.0-or-later).

## ✅ Checks

```bash
npm ci                                   # once
npm run check                            # types, lint, unused code, content rules
npm run build                            # → build/index.html
pip install -r tests/requirements.txt    # once
python tests/test_app.py                 # one browser test (all: tests/test_*.py)
```

GitHub Actions (`.github/workflows/`):

1. **ci.yml** – on every push: static checks + Trivy security scan → build + all browser tests.
2. **smoke.yml** – after every GitHub Pages deploy and daily: checks the live site and the signed update.
3. **firebase-hosting.yml** – deploys the Google sign-in return page. No stored key: GitHub signs in to Google as `github-hosting-deploy`, which can only publish Hosting.

## 🚀 How to release

```bash
# 1. Content-only update: bump "content.version" in release.json and add a changelog entry.
#    "go" (optional) gives one screen per note for the "Show me" buttons on the What's new page, e.g. ["talk", "rain", "wrong", null]
npm run check && npm run build
cp build/index.html docs/app/index.html     # + copy the "content" block of release.json into docs/version.json
python tools/sign_content.py                # → docs/app/index.html.sig (the app only accepts signed updates)

# 2. App update: bump "apk.code" and "apk.name" in release.json
DD_KEYSTORE=/path/outside/repo/deutschdaily.jks ./android/build.sh   # DD_KS_PASS comes from the environment, never the command line
#    (without DD_KEYSTORE build.sh stops with an unsigned android/build/aligned.apk, for signing outside the repo)
cp android/build/DeutschDaily.apk docs/download/

# 3. Commit and push. GitHub Pages publishes it; phones update on next start.

# 4. Firestore rules changed? Test them (tests/rules_emulator.py, also in CI), then paste
#    firebase/firestore.rules into Firebase console → Firestore → Rules → Publish.
```

> The APK keystore and the content-signing key (`~/.deutschdaily/content-sign-key.pem`, or `DD_CONTENT_KEY`) are **never** stored in this repository. Keep an offline backup of both.

## ⚖️ Licence

Copyright © 2026 Muhammad Abrar Khan. Deutsch Daily is free software under the **[GNU General Public License, version 3](LICENSE)** (GPL-3.0): you may use, study, change and share it, also changed versions, as long as they stay under the same licence and come with their source code. There is no warranty.

These parts belong to other people and keep their own licences:

| Part | Licence |
|---|---|
| Dictionary data (`docs/app/dict`), from Wiktionary | [CC BY-SA 4.0](docs/app/dict/LICENSE.txt) |
| Font Plus Jakarta Sans (`web/assets/fonts`, `docs/fonts`) | [SIL Open Font License 1.1](web/assets/fonts/OFL.txt) |
| Offline voices and voice engine in the Android app | [NOTICE](android/voices/NOTICE.txt) |

The logos of GitHub and LinkedIn are trademarks of their owners.

## 👤 Author

**Muhammad Abrar Khan** — MSc Embedded Systems, TU Chemnitz

[![LinkedIn](https://img.shields.io/badge/LinkedIn-abrar--khan-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/abrar-khan-35b456b0)
[![GitHub](https://img.shields.io/badge/GitHub-AbrarKhan009-181717?logo=github)](https://github.com/AbrarKhan009)
[![Email](https://img.shields.io/badge/Email-engr.abrar096%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:engr.abrar096@gmail.com)

Also by me: **Bolo English** — my English-learning app.

---

<sub>German content is checked carefully, but if you spot a mistake please use **Settings → Write feedback** in the app.</sub>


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
| 📚 **Vocabulary** | Everyday words in categories (Daily Life, Food, Shopping, Bureaucracy/Behörde …) with article, plural, example sentence and translation |
| 🎯 **Today's words** | Daily goal (5–20 words), cards slide away when learned, streak counter, learned list with undo, search |
| 🧩 **Grammar lessons** | "When to use", forms table, examples, a *Remember* tip and the most common mistake — then a 5-question quiz |
| ✅ **Quizzes that teach** | Article quiz, meanings DE↔EN, opposites, fill-the-gap, conjugation, grammar — each answer shows *your answer / correct answer / why* |
| ⭐ **Saved & Wrong lists** | Star any question; wrong answers are collected for practice and removed once you get them right |
| 🌙 **Comfortable design** | Light and soft dark mode, three text sizes, sounds made with Web Audio (no audio files) |
| 🔄 **Self-updating** | New content arrives over the air from GitHub Pages — no Play Store needed |
| 🔒 **Private** | No account, progress stays on the device, optional anonymous counts (no cookies) |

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

## 🛠 Tech stack

| Layer | Technology |
|---|---|
| App | Single-page app in plain **HTML, CSS and JavaScript** (no framework), assembled into one `index.html` |
| Android | **Java WebView** shell with a JS bridge (`window.AndroidApp`), built **without Gradle** using `aapt`, `javac`, `dx`, `zipalign`, `apksigner` |
| Target | `minSdk 21` (Android 5.0) · `targetSdk 34` · adaptive launcher icon |
| Sound | **Web Audio API** through a compressor — bells, pops and a celebration jingle generated live |
| Hosting | **GitHub Pages** (`docs/`) for the website, the web version, the APK and `version.json` |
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
│   └── check_content.js         # duplicate / missing-field / quiz checks
├── docs/                        # GitHub Pages: landing page, app/, download/, version.json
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

# 2b. App update: bump "apk.code" and "apk.name" in release.json
DD_KEYSTORE=/path/outside/repo/deutschdaily.jks DD_KS_PASS=*** ./android/build.sh
cp android/build/DeutschDaily.apk docs/download/

# 3. Commit and push — GitHub Pages publishes it, phones update on next start
```

> The signing keystore is **never** stored in this repository.

## 👤 Author

**Muhammad Abrar Khan** — MSc Embedded Systems, TU Chemnitz

[![LinkedIn](https://img.shields.io/badge/LinkedIn-abrar--khan-0A66C2?logo=linkedin&logoColor=white)](https://www.linkedin.com/in/abrar-khan-35b456b0)
[![GitHub](https://img.shields.io/badge/GitHub-AbrarKhan009-181717?logo=github)](https://github.com/AbrarKhan009)
[![Email](https://img.shields.io/badge/Email-engr.abrar096%40gmail.com-EA4335?logo=gmail&logoColor=white)](mailto:engr.abrar096@gmail.com)

Also by me: **Bolo English** — my English-learning app.

---

<sub>German content is checked carefully, but if you spot a mistake please use **Settings → Write feedback** in the app.</sub>

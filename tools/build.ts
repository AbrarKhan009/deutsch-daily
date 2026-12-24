// Builds the app into one self-contained file: build/index.html (scripts, styles and fonts inline).
// The Android app ships this file and downloads newer copies of it (signed) from GitHub Pages.
import { build } from "esbuild";
import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const WEB = join(ROOT, "web");
const read = (path: string): string => readFileSync(path, "utf8");

interface Release { content: { version: number; date: string; changelog: { version: number; notes: string[]; go?: (string | null)[] }[] } }
const release = JSON.parse(read(join(ROOT, "release.json"))) as Release;

const bundle = await build({
  absWorkingDir: ROOT,   // same bytes from any folder (android/build.sh runs it from android/)
  entryPoints: [join(WEB, "src", "main.ts")],
  bundle: true,
  format: "iife",
  target: "es2020",
  charset: "utf8",
  write: false,
  loader: { ".part": "text" },
  define: {
    __CONTENT_VERSION__: String(release.content.version),
    __CONTENT_DATE__: JSON.stringify(release.content.date),
    __CHANGELOG__: JSON.stringify(release.content.changelog.slice(0, 6)),
  },
  logLevel: "warning",
});
const js = bundle.outputFiles[0]?.text ?? "";
if (/<\/script/i.test(js)) throw new Error("the script contains </script and would break the page");

const fonts = [400, 600, 700, 800].map(weight => {
  const data = readFileSync(join(WEB, "assets", "fonts", `plus-jakarta-sans-latin-${weight}-normal.woff2`)).toString("base64");
  return `@font-face{font-family:'Plus Jakarta Sans';font-weight:${weight};font-style:normal;font-display:swap;src:url(data:font/woff2;base64,${data}) format('woff2')}`;
}).join("\n");

const page = read(join(WEB, "index.html"))
  .replace("{{FONTS}}", () => fonts)
  .replace("{{CSS}}", () => read(join(WEB, "app.css")))
  .replace("{{JS}}", () => js)
  .replace("{{CONTENT_VERSION}}", String(release.content.version));
// The CSP allows only these scripts, by hash: the app itself, and the one line the Android app adds (light or dark phone).
const sha = (code: string): string => `'sha256-${createHash("sha256").update(code, "utf8").digest("base64")}'`;
const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1] ?? "");
if (scripts.length !== 1) throw new Error("expected exactly one <script> in web/index.html");
const html = page.replace("{{SCRIPT_HASHES}}", () => [...scripts, "window.__systemDark=true;", "window.__systemDark=false;"].map(sha).join(" "));

mkdirSync(join(ROOT, "build"), { recursive: true });
writeFileSync(join(ROOT, "build", "index.html"), html);
// the offline dictionary sits next to the app, as on GitHub Pages (docs/app/dict)
cpSync(join(ROOT, "docs", "app", "dict"), join(ROOT, "build", "dict"), { recursive: true });
console.log(`built build/index.html (${Math.round(html.length / 1024)} KB), content v${release.content.version}`);

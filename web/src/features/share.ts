import { esc } from "../core/dom";
import { native } from "../core/native";
import { openSheet, toast } from "../core/ui";
import { expose } from "../core/bridge";
import { act } from "../core/act";

/* QR code (made outside the repo, design-assets/make_share_qr.py) for https://abrarkhan009.github.io/deutsch-daily/ */
const SHARE_URL = 'https://abrarkhan009.github.io/deutsch-daily/';
const SHARE_QR = '<svg shape-rendering="crispEdges" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 37 37" class="segno"><path fill="#fff" d="M0 0h37v37h-37z"/><path class="qrline" stroke="#1c2132" d="M2 2.5h7m3 0h3m1 0h2m1 0h5m1 0h1m2 0h7m-33 1h1m5 0h1m1 0h2m3 0h1m1 0h2m1 0h1m1 0h2m1 0h1m2 0h1m5 0h1m-33 1h1m1 0h3m1 0h1m1 0h4m3 0h2m1 0h1m1 0h1m2 0h1m2 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m3 0h1m1 0h1m1 0h1m3 0h2m2 0h1m1 0h1m1 0h1m1 0h3m1 0h1m-33 1h1m1 0h3m1 0h1m3 0h1m2 0h1m1 0h1m1 0h1m1 0h3m2 0h1m1 0h1m1 0h3m1 0h1m-33 1h1m5 0h1m2 0h3m1 0h1m3 0h6m1 0h1m1 0h1m5 0h1m-33 1h7m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h1m1 0h7m-24 1h1m3 0h2m2 0h2m1 0h1m1 0h1m-22 1h3m1 0h2m2 0h2m1 0h1m1 0h1m2 0h2m2 0h1m2 0h1m5 0h2m-31 1h1m1 0h1m4 0h4m2 0h3m1 0h2m3 0h1m2 0h2m1 0h4m-30 1h1m2 0h3m1 0h1m1 0h6m5 0h3m1 0h3m1 0h2m-33 1h1m2 0h2m2 0h1m1 0h1m2 0h1m6 0h1m2 0h1m3 0h2m1 0h1m1 0h1m-32 1h2m1 0h2m1 0h2m1 0h5m4 0h3m4 0h1m1 0h3m2 0h1m-33 1h1m4 0h1m1 0h2m1 0h2m1 0h5m1 0h1m1 0h1m2 0h1m6 0h1m-30 1h10m3 0h1m2 0h2m2 0h1m3 0h2m1 0h1m-30 1h1m1 0h2m1 0h1m1 0h2m3 0h1m1 0h2m4 0h2m3 0h2m1 0h3m-31 1h4m2 0h1m1 0h2m2 0h1m1 0h2m2 0h2m1 0h3m1 0h2m1 0h3m-30 1h1m1 0h1m4 0h2m1 0h4m2 0h1m3 0h6m1 0h2m1 0h2m-31 1h2m1 0h3m1 0h1m2 0h4m1 0h2m2 0h2m1 0h2m1 0h2m1 0h2m-30 1h1m1 0h1m2 0h1m6 0h2m1 0h1m2 0h1m1 0h1m3 0h1m1 0h1m3 0h1m-29 1h1m1 0h2m2 0h3m2 0h1m2 0h2m1 0h1m2 0h1m4 0h2m-31 1h1m1 0h1m1 0h1m2 0h10m2 0h3m1 0h1m2 0h1m3 0h1m1 0h1m-31 1h1m3 0h1m1 0h1m3 0h1m1 0h3m6 0h2m1 0h2m1 0h4m-32 1h4m2 0h4m2 0h1m2 0h1m1 0h2m4 0h1m-25 1h1m4 0h6m1 0h1m1 0h2m1 0h1m1 0h2m1 0h1m1 0h5m2 0h2m-25 1h1m3 0h1m6 0h2m3 0h1m3 0h2m1 0h1m-32 1h7m2 0h1m4 0h2m2 0h2m3 0h2m1 0h1m1 0h1m-29 1h1m5 0h1m1 0h2m1 0h1m3 0h3m3 0h1m1 0h2m3 0h4m-32 1h1m1 0h3m1 0h1m7 0h2m1 0h2m1 0h9m1 0h1m-31 1h1m1 0h3m1 0h1m1 0h1m2 0h1m1 0h3m1 0h1m2 0h3m1 0h1m2 0h1m1 0h4m-33 1h1m1 0h3m1 0h1m1 0h3m1 0h1m4 0h2m1 0h1m1 0h1m1 0h1m1 0h2m-28 1h1m5 0h1m1 0h3m1 0h2m2 0h1m1 0h1m1 0h1m3 0h5m3 0h1m-33 1h7m2 0h1m2 0h1m1 0h2m1 0h1m1 0h5m4 0h1m1 0h1"/></svg>';
/* ---------- Settings → Share this app ----------
   App 1.3.0 can't open Android's share menu, so each button opens that app directly (openUrl). */
const SHARE_TEXT = "I'm learning German with Deutsch Daily 🇩🇪 — a free Android app: 4,000+ words, quizzes, stories and Goethe/telc exam practice (A1–B1). Download it here: " + SHARE_URL;
const SHARE_APPS = [
  ["WhatsApp", "💬", () => "https://wa.me/?text=" + encodeURIComponent(SHARE_TEXT)],
  ["Gmail / Email", "✉️", () => "mailto:?subject=" + encodeURIComponent("Learn German with Deutsch Daily") + "&body=" + encodeURIComponent(SHARE_TEXT)],
  ["Messenger", "💭", () => "fb-messenger://share/?link=" + encodeURIComponent(SHARE_URL)],
  ["Telegram", "✈️", () => "https://t.me/share/url?url=" + encodeURIComponent(SHARE_URL) + "&text=" + encodeURIComponent(SHARE_TEXT.replace(" " + SHARE_URL, ""))],
  ["SMS", "📱", () => "sms:?body=" + encodeURIComponent(SHARE_TEXT)]];
function shareSheet(){
  openSheet(`<h3>📤 Share Deutsch Daily</h3><p class="sub">Friends can scan this code with their phone camera, or you send them the link.</p>
    <div class="shQr">${SHARE_QR}<span>Scan to download the app</span></div>
    <div class="shLink"><span>${esc(SHARE_URL)}</span><button class="btn small" ${act("click", ["shareCopy"])}>Copy</button></div>
    <div class="shApps">${SHARE_APPS.map(([n, ico], i) => `<button class="shApp" ${act("click", ["shareTo", (i)])}><span>${ico}</span>${n}</button>`).join("")}</div>`); }
function shareTo(i: any){ const url = (SHARE_APPS[i]![2] as () => string)(); if (native && native.openUrl) native.openUrl(url); else window.open(url, "_blank"); }
function shareCopy(){ const done = () => toast("Link copied — paste it anywhere");
  const old = () => { const t = document.createElement("textarea"); t.value = SHARE_TEXT; t.style.position = "fixed"; t.style.opacity = "0"; document.body.append(t); t.select();
    try { document.execCommand("copy"); done(); } catch (e) { toast("Couldn't copy — hold the link to copy it"); } t.remove(); };
  if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(SHARE_TEXT).then(done, old); else old(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ SHARE_TEXT, shareSheet, shareTo, shareCopy });

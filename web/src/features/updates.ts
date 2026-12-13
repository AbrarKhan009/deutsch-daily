import { APK_URL, APP, LOGO_SVG } from "../core/config";
import { esc } from "../core/dom";
import { native, openUrl } from "../core/native";
import { cur } from "../core/router";
import { closeSheet, openSheet } from "../core/ui";

/* ---------- update banner (called from Android) ---------- */
// Called from Android on every app open/resume when an update exists.
// kind "content": new lessons/words are downloaded -> restart to apply.
// kind "apk": a new app version must be installed.
let UPD_PENDING: any = [];
const UPD_LATER: any = {};
window.showUpdateBanner = function(kind: any, info: any, url: any, version: any, manual: any, notes: any){
  if (!manual && UPD_LATER[kind + version]) return;
  if (cur().s === "quiz"){ UPD_PENDING.push([kind, info, url, version, true, notes]); return; }   // don't interrupt a quiz
  if (kind === "apk") return showApkUpdate(info, url, version, notes);
  if (UPD_SHOWING === "apk") return;   // the app update is more important; new content comes with it anyway
  UPD_SHOWING = "content";
  const sh = updateModal(`<div class="updIcon">✨</div>
      <h2>New update available</h2>
      <p>New lessons, words and fixes are ready. Tap <b>Update now</b> — it only takes a second.</p>
    <div class="tip updNotes" id="updNotes" style="display:none"></div>
    <button class="btn gold full big" id="uYes">Update now</button>
    <button class="btn ghost full big" id="uNo">Later</button>`);
  sh.querySelector<HTMLElement>("#uYes")!.onclick = () => { UPD_SHOWING = ""; closeSheet(); if (native && native.reloadApp) native.reloadApp(); };
  loadWhatsNew(sh.querySelector<HTMLElement>("#updNotes"));
  sh.querySelector<HTMLElement>("#uNo")!.onclick = () => { UPD_SHOWING = ""; closeSheet(); UPD_LATER[kind + version] = 1; };
};
let UPD_SHOWING = "";
// "What's new": read the changelog from version.json and list every change newer than the content on this phone
function loadWhatsNew(box: any){ if (!box) return;
  fetch("https://abrarkhan009.github.io/deutsch-daily/version.json?t=" + Date.now(), {cache:"no-store"}).then(r => r.json()).then(v => {
    const items = ((v.content && v.content.changelog) || []).filter((c: any) => c.version > APP.contentVersion).slice(0, 4).flatMap((c: any) => c.notes || []);
    if (!items.length) return;
    box.innerHTML = `<b>What's new</b><ul>${items.slice(0, 6).map((n: any) => `<li>${esc(n)}</li>`).join("")}</ul>`; box.style.display = "";
  }).catch(() => undefined); }
function updateModal(html: any){ const sh = openSheet(html); sh.classList.add("upd"); return sh; }
function showApkUpdate(info: any, _url: any, version: any, notes: any){
  const name = /^\d/.test(info || "") ? info : ((info || "").match(/\d+(\.\d+)+/) || [""])[0];
  UPD_SHOWING = "apk";
  const sh = updateModal(`<svg class="logo updLogo" viewBox="28 26 146 160">${LOGO_SVG.replace(/font-family="J"/g,'font-family="Plus Jakarta Sans"')}</svg>
      <h2>Update available</h2>
      <p>Deutsch Daily <b>${esc(name)}</b> is ready. Please update the app to get the newest features and fixes.</p>
    ${notes ? `<div class="tip updNotes"><b>What's new</b>${esc(notes)}</div>` : ""}
    <p class="updSmall">✅ Your progress is kept. After the download, open the file and tap <b>Install</b>.</p>
    <button class="btn gold full big" id="uYes">Update now</button>
    <button class="btn ghost full big" id="uNo">Later</button>`);
  sh.querySelector<HTMLElement>("#uYes")!.onclick = () => { UPD_SHOWING = ""; closeSheet(); openUrl(APK_URL); };   // always the official download page, never a link from version.json
  sh.querySelector<HTMLElement>("#uNo")!.onclick = () => { UPD_SHOWING = ""; closeSheet(); UPD_LATER["apk" + version] = 1; };
}
export function flushUpdates(){ if (!UPD_PENDING.length || cur().s === "quiz") return;
  const list: any = UPD_PENDING; UPD_PENDING = []; setTimeout(() => list.forEach((a: any) => window.showUpdateBanner?.(...(a as [string, string, string?]))), 600); }

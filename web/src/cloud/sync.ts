import { lbPush } from "./leaderboard";
import { CLOUD, FIREBASE, SES, USERNAME_DOMAIN, cloudOn, jwtBody, refreshUser, sesLoad, token } from "./session";
import { APP, KEY } from "../core/config";
import { esc } from "../core/dom";
import { learnedCount } from "../core/lexicon";
import { appInfo } from "../core/native";
import { xpTotal, xpWeek } from "../core/points";
import { render } from "../core/router";
import { S, ST, weekStart } from "../core/state";
import { cnt, streak } from "../core/streak";
import { wkState } from "../features/progress";
import { gamesMerge } from "../features/games/shared";
import { srsMerge } from "../features/review";
import { expose } from "../core/bridge";

/* ---------- Firestore ---------- */
export const docUrl = (uid: any) => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/users/${uid}`;
export function fsVal(v: any){ if (v instanceof Date) return {timestampValue: v.toISOString()};
  if (typeof v === "number") return Number.isInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (typeof v === "boolean") return {booleanValue: v}; return {stringValue: String(v == null ? "" : v)}; }
export function fsRead(f: any){ if (!f) return null; if ("stringValue" in f) return f.stringValue; if ("integerValue" in f) return parseInt(f.integerValue, 10);
  if ("doubleValue" in f) return f.doubleValue; if ("booleanValue" in f) return f.booleanValue; if ("timestampValue" in f) return new Date(f.timestampValue).getTime(); return null; }
// Data from other people's records is never trusted: numbers become numbers, text stays text (then esc() when shown),
// and only normal Firebase ids are kept, so nothing written into a record can run as code in the app.
export const SAFE_ID = /^[A-Za-z0-9_-]{1,128}$/;
export function cleanDoc(o: any, nums: any, strs: any){ const c: any = {uid: o.uid};
  nums.forEach((k: any) => { if (o[k] != null){ const n = Number(o[k]); c[k] = Number.isFinite(n) ? n : 0; } });
  strs.forEach((k: any) => { if (o[k] != null) c[k] = String(o[k]).slice(0, 200); });
  if (o.hidden != null) c.hidden = o.hidden === true; return c; }
// A real email is saved only once it is verified (firestore.rules), so nobody can claim someone else's address.
// Username accounts have an address under the app's own domain that can't receive mail.
const savedEmail = () => { const e = SES!.email || "";
  return e.endsWith("@" + USERNAME_DOMAIN) || jwtBody(SES!.idToken).email_verified === true ? e : ""; };
function summary(){ const avg = ST.quiz.taken ? Math.round(ST.quiz.pctSum / ST.quiz.taken) : 0; const ai = appInfo();
  return {name: SES!.name || "", email: savedEmail(), words: learnedCount(), quizzes: ST.quiz.taken, avg, best: ST.quiz.best || 0,
    streak: streak(), days: ST.days.length, xp: xpTotal(), weekXp: xpWeek(), last: new Date(), app: (ai ? ai.versionName : "web") + " · content v" + APP.contentVersion,
    data: JSON.stringify({learned: ST.learned, bookmarks: ST.bookmarks, saved: ST.saved, wrong: ST.wrong, quiz: ST.quiz, days: ST.days, xp: ST.xp, read: ST.read, exam: ST.exam, picOk: ST.picOk, storyWords: ST.storyWords, miss: ST.miss, talk: ST.talk, tricks: ST.tricks, lsDone: ST.lsDone, paid: ST.paid, srs: ST.srs, lbNick: ST.lbNick, profile: ST.profile, lbShow: !!S().lbShow, lbShowAt: ST.lbShowAt || 0, bonus: ST.bonus, badges: ST.badges, spent: ST.spent, freezes: ST.freezes, wk: ST.wk, cnt: ST.cnt, games: ST.games})}; }
export async function cloudPush(keepalive?: any){ if (!cloudOn() || !SES) return; if (!CLOUD.pulled){ CLOUD.dirty = true; return; }
  CLOUD.saving = true; CLOUD.dirty = false; updateSavedLine();
  try{ const f: any = {}; const s: any = summary(); for (const k in s) f[k] = fsVal(s[k]);
    const r = await fetch(docUrl(SES.uid), {method:"PATCH", keepalive: !!keepalive, headers:{"Content-Type":"application/json", Authorization:"Bearer " + await token()}, body:JSON.stringify({fields:f})});
    if (!r.ok){ const j = await r.json().catch(() => ({})); throw new Error(j.error && j.error.message || "HTTP " + r.status); }
    CLOUD.lastSaved = Date.now(); CLOUD.error = ""; lbPush(keepalive);
  }catch(e: any){ CLOUD.error = e.message || "Could not save"; CLOUD.dirty = true; }
  CLOUD.saving = false; updateSavedLine(); }
async function cloudPull(){ const r = await fetch(docUrl(SES!.uid), {headers:{Authorization:"Bearer " + await token()}});
  if (r.status === 404) return null;
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error && j.error.message || "HTTP " + r.status);
  const data = fsRead(j.fields && j.fields.data); try{ return data ? JSON.parse(data) : null; }catch(e){ return null; } }
/* ---------- merge (new phone / two phones) ---------- */
// Cloud data is not trusted: anyone with the account's password could write it. Before merging,
// drop odd keys, keep numbers finite and turn every HTML tag except b/i/u/em/strong/br into plain text.
const BAD_KEY = /[<>"'`&\\]|^(__proto__|constructor|prototype)$/;
const BAD_TAG = /<(?!\/?(?:b|i|u|em|strong|br)>)/gi;
function cleanCloud(v: unknown, depth = 0): unknown {
  if (depth > 6) return undefined;
  if (typeof v === "string") return v.slice(0, 4000).replace(BAD_TAG, "&lt;");
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "boolean" || v === null) return v;
  if (Array.isArray(v)) return v.slice(0, 5000).map(x => cleanCloud(x, depth + 1));
  if (typeof v === "object"){ const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) if (k.length <= 120 && !BAD_KEY.test(k)) out[k] = cleanCloud(x, depth + 1);
    return out; }
  return undefined; }
function mergeCloud(raw: unknown){ const c: any = cleanCloud(raw); if (!c || typeof c !== "object") return false; let changed = false;
  for (const [k, v] of Object.entries(c.learned || {})) if (!ST.learned[k] || (v as any) < ST.learned[k]){ (ST.learned[k] as any) = v; changed = true; }
  ST.bookmarks = ST.bookmarks || {};
  for (const [k, v] of Object.entries(c.bookmarks || {})) if (!ST.bookmarks[k]){ (ST.bookmarks[k] as any) = v; changed = true; }
  for (const list of ["saved", "wrong"]) for (const q of (c[list] || [])) if (q && q.key && !(ST as any)[list].some((x: any) => x.key === q.key)){ (ST as any)[list].push(q); changed = true; }
  if (c.quiz && (c.quiz.taken || 0) > (ST.quiz.taken || 0)){ ST.quiz = Object.assign({}, c.quiz); changed = true; }
  if (c.quiz && (c.quiz.best || 0) > (ST.quiz.best || 0)){ ST.quiz.best = c.quiz.best; changed = true; }
  for (const d of (c.days || [])) if (!ST.days.includes(d)){ ST.days.push(d); changed = true; }
  ST.read = ST.read || {};
  for (const [k, v] of Object.entries(c.read || {})) if (!ST.read[k]){ (ST.read[k] as any) = v; changed = true; }
  ST.exam = ST.exam || {};
  for (const [k, v] of Object.entries(c.exam || {})) if (!ST.exam[k]){ (ST.exam[k] as any) = v; changed = true; }
  ST.storyWords = ST.storyWords || {};
  for (const [k, v] of Object.entries(c.storyWords || {})) if (!ST.storyWords[k]){ (ST.storyWords[k] as any) = v; changed = true; }
  ST.tricks = ST.tricks || {};
  for (const [k, v] of Object.entries(c.tricks || {})) if (!(ST.tricks[k] >= (v as any))){ (ST.tricks[k] as any) = v; changed = true; }
  ST.talk = ST.talk || {};
  for (const [k, v] of Object.entries(c.talk || {})){ const x = v as { at?: unknown; ok?: unknown; of?: unknown; day?: unknown };   // the newer result of a chat counts; values are checked
    if (/^[a-z0-9-]{1,30}$/.test(k) && x && typeof x.at === "number" && typeof x.ok === "number" && typeof x.of === "number" && x.ok >= 0 && x.ok <= x.of && x.of <= 50 && typeof x.day === "string" && x.day.length <= 10
      && !(ST.talk[k] && ST.talk[k]!.at >= x.at)){ ST.talk[k] = { at: x.at, ok: x.ok, of: x.of, day: x.day }; changed = true; } }
  ST.miss = ST.miss || {};
  for (const [k, v] of Object.entries(c.miss || {})) if (k.length <= 200 && typeof v === "number" && Number.isInteger(v) && v > 0 && v <= 9999 && v > (ST.miss[k] || 0)){ ST.miss[k] = v; changed = true; }
  ST.picOk = ST.picOk || {};
  for (const [k, v] of Object.entries(c.picOk || {})) if (!ST.picOk[k]){ (ST.picOk[k] as any) = v; changed = true; }
  ST.bonus = ST.bonus || {};
  for (const key of ["badges", "freezes", "lsDone", "paid"]) if (c[key]){ (ST as any)[key] = (ST as any)[key] || {}; for (const [k, v] of Object.entries(c[key])) if (!(ST as any)[key][k]){ (ST as any)[key][k] = v; changed = true; } }
  if (c.spent){ ST.spent = ST.spent || {}; for (const [k, v] of Object.entries(c.spent)) if ((v as any) > (ST.spent[k] || 0)){ (ST.spent[k] as any) = v; changed = true; } }
  if (c.wk && c.wk.w === weekStart()){ const s: any = wkState(); for (const k of ["quiz", "perfect"]) if ((c.wk[k] || 0) > s[k]){ s[k] = c.wk[k]; changed = true; } if (c.wk.done && !s.done){ s.done = c.wk.done; changed = true; } }
  if (c.cnt){ const m: any = cnt(); for (const [k, v] of Object.entries(c.cnt)) if (k === "since" ? v && (!m.since || v < m.since) : (+(v as any) || 0) > (+m[k] || 0)){ m[k] = v; changed = true; } }
  for (const [k, v] of Object.entries(c.bonus || {})) if (!ST.bonus[k]){ (ST.bonus[k] as any) = v; changed = true; }
  if (c.srs && srsMerge(c.srs)) changed = true;
  if (gamesMerge(c.games)) changed = true;
  if (c.profile && c.profile.name && !(ST.profile && ST.profile.name)){ ST.profile = Object.assign({}, c.profile); changed = true; }
  // "Show me on the leaderboard" belongs to the account: the newer choice wins (a fresh phone takes the account's choice)
  if (typeof c.lbShow === "boolean" && (ST.lbShowAt == null || (c.lbShowAt || 0) > ST.lbShowAt)){ S().lbShow = c.lbShow; ST.lbShowAt = c.lbShowAt || 0; changed = true; }
  if (c.lbNick && (c.lbNick.at || 0) > ((ST.lbNick && ST.lbNick.at) || 0)){ ST.lbNick = Object.assign({}, c.lbNick); changed = true; }
  if (c.xp){ if ((c.xp.base || 0) > (ST.xp.base || 0)){ ST.xp.base = c.xp.base; changed = true; }
    for (const [d, n] of Object.entries(c.xp.days || {})) if ((n as any) > (ST.xp.days[d] || 0)){ (ST.xp.days[d] as any) = n; changed = true; } }
  if (changed){ ST.days.sort(); try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} }
  return changed; }
export async function syncNow(){ if (!cloudOn() || !SES) return;
  try{ const c = await cloudPull();
    if (c && typeof c.lbShow !== "boolean" && ST.lbShowAt == null){ const r = await fetch(docUrl(SES.uid).replace("/users/", "/leaderboard/"), {headers:{Authorization:"Bearer " + await token()}});
      if (r.ok){ const j = await r.json().catch(() => ({})); if (j.fields && fsRead(j.fields.hidden) === true) S().lbShow = false; }
      else if (r.status !== 404) throw new Error("HTTP " + r.status); }
    CLOUD.pulled = true; if (mergeCloud(c)) render(); await cloudPush(); }
  catch(e: any){ CLOUD.error = e.message; updateSavedLine(); } }
/* ---------- automatic saving ---------- */
export function cloudDirty(){ if (!cloudOn() || !SES) return; CLOUD.dirty = true; clearTimeout(CLOUD.timer); CLOUD.timer = setTimeout(() => cloudPush(), 4000); }
document.addEventListener("visibilitychange", () => { if (document.hidden && CLOUD.dirty){ clearTimeout(CLOUD.timer); cloudPush(true); }
  else if (!document.hidden && SES && cloudOn() && Date.now() - (CLOUD.lastSync || 0) > 60000){ CLOUD.lastSync = Date.now(); syncNow(); } });
window.addEventListener("pagehide", () => { if (CLOUD.dirty) cloudPush(true); });
export function ago(ms: any){ const s = Math.round((Date.now() - ms) / 1000); if (s < 45) return "just now"; const m = Math.round(s / 60); if (m < 60) return m + " min ago";
  const h = Math.round(m / 60); if (h < 24) return h + " h ago"; return Math.round(h / 24) + " days ago"; }
export function savedLineText(){ if (CLOUD.saving) return "☁️ Saving…"; if (CLOUD.error) return "⚠️ Not saved yet — will retry (" + esc(CLOUD.error) + ")";
  if (CLOUD.lastSaved) return "☁️ Progress saved online · " + ago(CLOUD.lastSaved); return "☁️ Progress will be saved online automatically"; }
function updateSavedLine(){ const el = document.getElementById("savedLine"); if (el) el.innerHTML = savedLineText(); }
setInterval(updateSavedLine, 30000);
export async function fsGetFields(url: any, h: any){ const r = await fetch(url, {headers: h}); if (r.status === 404) return null; if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json().catch(() => ({})), o: any = {}; for (const k in (j.fields || {})) o[k] = fsRead(j.fields[k]); return o; }
/* Writing the leaderboard entry (content v40): "updated" is set by the server (REQUEST_TIME), so the database rules can check
   that points don't grow faster than learning allows. Hiding keeps the entry but empties the name (learners can't delete entries). */
export const docName = (path: any) => `projects/${FIREBASE.projectId}/databases/(default)/documents/${path}`;
const commitUrl = () => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents:commit`;
export function fsCommit(writes: any, h: any, keepalive?: any){ return fetch(commitUrl(), {method: "POST", keepalive: !!keepalive, headers: h, body: JSON.stringify({writes})}); }
/* ---------- start ---------- */
export function cloudInit(){ sesLoad(); if (!cloudOn() || !SES) return; CLOUD.lastSync = Date.now();
  token().then(() => SES!.provider !== "google" && !SES!.verified ? refreshUser() : null).catch(() => undefined).then(syncNow); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ cleanDoc, summary, mergeCloud, syncNow, ago });

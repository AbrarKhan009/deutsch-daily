import { W } from "../core/lexicon";
import { native } from "../core/native";
import { render } from "../core/router";
import { S, ST, save, todayStr } from "../core/state";
import { streak } from "../core/streak";
import { closeSheet, openSheet, toast } from "../core/ui";
import { vocabQs } from "./quiz/questions";
import { expose } from "../core/bridge";
import { act } from "../core/act";

/* ---------- smart review (spaced repetition) ----------
   Every learned word comes back in a short review after 1, 3, 7, 30 and 90 days. Right → the next, longer step; wrong → back to 1 day.
   ST.srs[id] = "stage|yymmdd|seconds36" (short, because it is saved online with the rest of the progress). */
const SRS_DAYS = [1, 3, 7, 30, 90];
const REV_MAX = 20;
   // words per review round
function dayPlus(n: any){ const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function srsGet(id: any){ const v = ST.srs && ST.srs[id]; if (typeof v !== "string") return null; const [s, d, t] = v.split("|");
  if (!/^\d{6}$/.test(d || "")) return null; return {s: +s || 0, due: "20" + d.slice(0, 2) + "-" + d.slice(2, 4) + "-" + d.slice(4), at: parseInt(t || "0", 36) || 0}; }
function srsPut(id: any, s: any, due: any, at: any){ ST.srs = ST.srs || {}; ST.srs[id] = s + "|" + due.replace(/-/g, "").slice(2) + "|" + (at || 0).toString(36); }
export function srsSet(id: any, s: any){ s = Math.max(0, Math.min(s, SRS_DAYS.length - 1)); srsPut(id, s, dayPlus(SRS_DAYS[s]), Math.floor(Date.now() / 1000)); }
// learned words without a review date (learned before v45, or on another phone): spread over the next 90 days, oldest first,
// at least 20 a day; they count as known for a while already (step 2: a right answer sends them 30 days ahead)
export function srsFill(){ ST.srs = ST.srs || {}; const miss = Object.keys(ST.learned).filter(id => W[id] && !srsGet(id)).sort((a, b) => ST.learned[a] - ST.learned[b]);
  if (!miss.length) return false; const per = Math.max(REV_MAX, Math.ceil(miss.length / 90));
  miss.forEach((id, i) => srsPut(id, 2, dayPlus(1 + Math.floor(i / per)), 0)); return true; }
export function srsDue(day?: any){ const t = day || todayStr(); return Object.keys(ST.srs || {}).filter(id => ST.learned[id] && W[id]).map(id => [id, srsGet(id)])
  .filter(([, r]) => r && (r as any).due <= t).sort((a, b) => (a[1]! as any).due < (b[1]! as any).due ? -1 : (a[1]! as any).due > (b[1]! as any).due ? 1 : (a[1]! as any).s - (b[1]! as any).s).map(([id]) => id); }
export function srsAnswer(id: any, ok: any){ const r = srsGet(id); if (!r && !ST.learned[id]) return; srsSet(id, ok ? (r ? r.s : 0) + 1 : 0); }
const srsMastered = () => Object.keys(ST.srs || {}).filter(id => ST.learned[id] && (srsGet(id) || {}).s! >= SRS_DAYS.length - 1).length;
// the newer entry wins (merging two phones)
export function srsMerge(c: any){ let changed = false; ST.srs = ST.srs || {};
  for (const [id, v] of Object.entries(c || {})){ if (typeof v !== "string" || v.length > 40) continue; const mine = srsGet(id), [, , t] = v.split("|");
    if (!mine || (parseInt(t || "0", 36) || 0) > mine.at){ ST.srs[id] = v; changed = true; } }
  return changed; }
export function reviewCard(){ srsFill(); const due = srsDue(), n = due.length;
  if (!n){ if (ST.revDay !== todayStr()) return ""; const next = srsDue(dayPlus(1)).length;
    return `<div class="card revCard done"><div class="row"><div class="ico">🧠</div><div class="grow"><div style="font-weight:800">Review done for today ✓</div>
      <div class="sub">${next ? `${next} word${next === 1 ? "" : "s"} come${next === 1 ? "s" : ""} back tomorrow` : "Learn new words and they come back here"} · ${srsMastered()} words mastered</div></div></div></div>`; }
  return `<div class="card revCard" ${act("click", ["startQuiz", "review"])}><div class="row"><div class="ico">🧠</div><div class="grow"><div style="font-weight:800">Smart review · ${n} word${n === 1 ? "" : "s"} due</div>
    <div class="sub">Learned words come back after 1, 3, 7, 30 and 90 days, so you don't forget them${n > REV_MAX ? ` · ${REV_MAX} per round` : ""}</div></div><span class="chev">›</span></div></div>`; }
export function reviewQs(){ const ids = srsDue().slice(0, REV_MAX); return vocabQs(ids.map((i: any) => W[i]), ids.length); }
/* ---------- daily reminder (Android app 1.4.0+) ----------
   The app hands the phone its reminder time and ready texts; the phone shows the notification at that time
   only if the app wasn't opened that day. */
const REM_TIMES = [8, 12, 17, 19, 21];
const remOK = () => !!(native && native.setReminder);
function remData(){ const due: any = {}; for (let i = 0; i < 8; i++){ const d = dayPlus(i); due[d] = srsDue(d).length; }
  const last = ST.days.length ? ST.days.slice().sort().pop() : "";
  return {on: !!S().remOn, h: +S().remH || 19, m: 0, active: last, streak: streak(), due,
    msg: {streakT: "🔥 Your {n}-day streak ends tonight!", streakX: "Open Deutsch Daily and learn a few words to keep it going.",
      revT: "🧠 {n} words are waiting for review", revX: "A quick review now helps you keep them for good.",
      genT: "📚 Time for German!", genX: "Just 5 minutes today: learn new words or take a quick quiz."}}; }
let REM_T: any = null;
export function remSync(){ if (!remOK()) return; clearTimeout(REM_T); REM_T = setTimeout(() => { try{ native?.setReminder?.(JSON.stringify(remData())); }catch(e){} }, 300); }
function remAllowed(){ try{ return !native!.notifAllowed || native!.notifAllowed(); }catch(e){ return true; } }
function remTurnOn(h?: any){ ST.flags.remAsked = 1; if (h) S().remH = h;
  if (remAllowed()){ S().remOn = true; save(); remSync(); closeSheet(); toast(`🔔 Daily reminder at ${S().remH}:00`); render(); return; }
  REM_WAIT = true; try{ native?.notifAsk?.(); }catch(e){ REM_WAIT = false; } }
let REM_WAIT = false;
window.onNotifPerm = function(ok: any){ if (!REM_WAIT) return; REM_WAIT = false;
  if (ok){ S().remOn = true; save(); remSync(); closeSheet(); toast(`🔔 Daily reminder at ${S().remH}:00`); render(); }
  else openSheet(`<h3>Notifications are off</h3><p class="sub">Android blocks notifications for Deutsch Daily. Allow them in the phone settings, then turn the reminder on again.</p>
    <button class="btn full" style="margin-top:16px" ${act("click", ["closeSheet"], ["openNotifSettings"])}>Open phone settings</button>
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["closeSheet"])}>Not now</button>`); };
function remSet(k: any, v: any){ if (k === "remOn" && v) return remTurnOn(); S()[k] = v; save(); remSync(); render(); }
function remTest(){ try{ native?.testReminder?.(); toast("Test reminder sent 🔔"); }catch(e){ toast("Could not send the test reminder"); } }
export function remSection(){
  if (!remOK()) return `<div class="sec">Daily reminder</div><div class="card"><p class="sub" style="margin:0">🔔 A daily reminder needs the new app version (1.4.0). Download it from the update banner or the website, then turn it on here.</p></div>`;
  return `<div class="sec">Daily reminder</div><div class="card" style="padding:4px 16px">
    <div class="set"><div class="l"><b>🔔 Remind me every day</b><span>Only if you haven't opened the app that day · tells you about your streak and words to review</span></div><button class="sw ${S().remOn ? "on" : ""}" ${act("click", ["remToggle"])} aria-label="Daily reminder"></button></div>
    ${S().remOn ? `<div class="setBlock"><b>Time</b><div class="seg">${REM_TIMES.map(h => `<button class="${+S().remH === h ? "on" : ""}" ${act("click", ["remSet", "remH", (h)])}>${h}:00</button>`).join("")}</div></div>
    <div class="set"><div class="l"><b>Test it</b><span>Shows the reminder now</span></div><span class="link" ${act("click", ["remTest"])}>Send test</span></div>` : ""}</div>`; }
// asked once on the home screen (new app only)
export function remCard(){ if (!remOK() || S().remOn || ST.flags.remAsked || !ST.days.length) return "";
  return `<div class="card remAsk"><div class="row"><div class="ico">🔔</div><div class="grow"><div style="font-weight:800">Daily reminder</div><div class="sub">Get one short reminder a day so you never lose your 🔥 streak.</div></div></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn small grow" ${act("click", ["remTurnOn"])}>Turn on (${+S().remH || 19}:00)</button><button class="btn ghost small" ${act("click", ["remLater"])}>Not now</button></div></div>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const openNotifSettings = () => { try{ native?.notifSettings?.(); }catch(e){ /* older app */ } };
const remToggle = () => remSet("remOn", !S().remOn);
const remLater = () => { ST.flags.remAsked = 1; save(); render(); };
expose({ openNotifSettings, remToggle, remLater, dayPlus, srsGet, srsPut, srsSet, srsFill, srsDue, srsAnswer, srsMerge, remTurnOn, remSet, remTest });

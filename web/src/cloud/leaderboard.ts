import { CLOUD, FIREBASE, SES, cloudOn, isAdminUser, isUsernameEmail, token } from "./session";
import { SAFE_ID, cleanDoc, cloudPush, docName, fsCommit, fsRead, fsVal } from "./sync";
import { KEY } from "../core/config";
import { $, esc } from "../core/dom";
import { learnedCount } from "../core/lexicon";
import { native } from "../core/native";
import { WORD_XP, quizFull, xpTotal, xpWeek } from "../core/points";
import { cur, render } from "../core/router";
import { S, ST, save, setS, todayStr, weekStart } from "../core/state";
import { STREAK_BONUS, cnt, streak } from "../core/streak";
import { closeSheet, header, openSheet, toast } from "../core/ui";
import { BADGE, CHALLENGE_BONUS, GOAL_BONUS, levelInfo, perfN, readN } from "../features/progress";
import { expose, exposeVar } from "../core/bridge";
import { act } from "../core/act";

/* ---------- Leaderboard (all signed-in learners) ---------- */
export const lbUrl = (uid?: string) => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/leaderboard${uid ? "/" + uid : ""}`;
const realLbName = () => (SES!.name || "").trim().slice(0, 40) || (isUsernameEmail(SES!.email) ? "@" + SES!.email.split("@")[0] : "Learner");
export const lbName = () => ST.lbNick && ST.lbNick.on && ST.lbNick.nick ? ST.lbNick.nick : realLbName();
// Leaderboard name: the real name or a nickname the learner types (synced to their other phones in ST.lbNick)
function nickError(s: any){ if (s.length < 2) return "Please use at least 2 characters.";
  if (/@|https?:|www\.|\.(com|net|org|de)\b/i.test(s)) return "Please don't use an email or web address.";
  if (!/^[\p{L}\p{N} ._'-]+$/u.test(s)) return "Please use only letters, numbers, spaces and . _ ' -";
  return ""; }
let NICK_ON = false;
function lbNameSheet(){ ST.flags.lbNameSeen = 1; save(); NICK_ON = !!(ST.lbNick && ST.lbNick.on && ST.lbNick.nick);
  const real = realLbName(), nick = (ST.lbNick && ST.lbNick.nick) || "";
  openSheet(`<h3>Name on the leaderboard</h3><p class="sub">Other learners see this name. Your account and your progress stay the same.</p>
    <div class="packs" id="nickPacks">
      <div class="pack ${NICK_ON ? "" : "on"}" data-m="0" ${act("click", ["pickNick", false])}><span class="radio"></span><div class="grow"><b>My name</b><span>${esc(real)}</span></div></div>
      <div class="pack ${NICK_ON ? "on" : ""}" data-m="1" ${act("click", ["pickNick", true])}><span class="radio"></span><div class="grow"><b>A nickname</b><span>Hide your real name</span></div></div></div>
    <input class="inp" id="nickInp" maxlength="20" placeholder="Your nickname (2–20 characters)" value="${esc(nick)}" style="margin-top:10px;${NICK_ON ? "" : "display:none"}" autocomplete="off" ${act("input", ["nickErrClear"])}>
    <div id="nickErr" style="color:var(--bad);font-size:.85rem;min-height:1.2em;margin-top:4px"></div>
    <button class="btn full" style="margin-top:6px" ${act("click", ["saveNick"])}>Save</button>`); }
function pickNick(on: any){ NICK_ON = on; document.querySelectorAll<HTMLElement>("#nickPacks .pack").forEach(p => p.classList.toggle("on", (p.dataset.m === "1") === on));
  const i = $("#nickInp"); i.style.display = on ? "" : "none"; $("#nickErr").textContent = ""; if (on) i.focus(); }
function saveNick(){ let nick = ($<HTMLInputElement>("#nickInp").value || "").replace(/\s+/g, " ").trim();
  if (NICK_ON){ const e = nickError(nick); if (e){ $("#nickErr").textContent = e; return; } }
  else nick = (ST.lbNick && ST.lbNick.nick) || "";
  ST.lbNick = {on: NICK_ON, nick, at: Date.now()}; save(); closeSheet();
  if (LB.list){ const me = LB.list.find((u: any) => u.uid === SES!.uid); if (me) me.name = lbName(); }
  lbPush(); render(); toast(NICK_ON ? "You now appear as " + nick : "You now appear with your name"); }
function lbWrite(d: any, h: any, keepalive: any){ const f: any = {}; for (const k in d) f[k] = fsVal(d[k]);
  return fsCommit([{update: {name: docName("leaderboard/" + SES!.uid), fields: f}, updateTransforms: [{fieldPath: "updated", setToServerValue: "REQUEST_TIME"}]}], h, keepalive); }
function lbShowSet(on: any){ ST.lbShowAt = Date.now(); setS('lbShow', on); }
const lbShowToggle = () => lbShowSet(!S().lbShow);
const nickErrClear = () => { $("#nickErr").textContent = ""; };
// The leaderboard shows a learner only after they said yes (asked once per account; the answer is saved online).
const lbAskNeeded = () => !!(cloudOn() && SES && CLOUD.pulled && !ST.lbShowAt);
export function lbAskCard(){ if (!lbAskNeeded()) return "";
  return `<div class="card remAsk lbAsk"><div class="row"><div class="ico">🏆</div><div class="grow"><div style="font-weight:800">Join the leaderboard?</div><div class="sub">Other learners would see your name (or a nickname) and your learning numbers: points, words, streak, quizzes (count, perfect ones, average score), stories, badges, when you started and when you were last active. You can change this any time in Settings → Account.</div></div></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn small grow" ${act("click", ["lbAnswer", true])}>Yes, show me</button><button class="btn ghost small" ${act("click", ["lbAnswer", false])}>No, stay hidden</button></div></div>`; }
function lbAnswer(on: any){ lbShowSet(on); if (on) lbNameSheet(); }
export let LB_RETRY: any = null;
let LB_BUSY = 0;   // saves on their way (account deletion waits for them)
export const lbBusy = () => LB_BUSY > 0;
export async function lbPush(keepalive?: any){ if (!SES || !CLOUD.pulled) return; LB_BUSY++;
  try{ const h = {"Content-Type":"application/json", Authorization:"Bearer " + await token()};
    // hidden learners have no entry at all (until content v48 a nameless "hidden" entry with the points stayed readable)
    if (!S().lbShow){ if (!ST.flags.lbGone){ const r = await fsCommit([{delete: docName("leaderboard/" + SES.uid)}], h, keepalive);
        if (r.ok){ ST.flags.lbGone = 1; try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} } } return; }
    ST.flags.lbGone = 0;
    const base = {name: lbName(), xp: xpTotal(), weekXp: xpWeek(), week: weekStart(), words: learnedCount(), streak: streak()};
    let r = await lbWrite(Object.assign({}, base, lbMore()), h, keepalive);
    if (r.status === 403) r = await lbWrite(base, h, keepalive);   // older database rules don't take the extra numbers: keep the normal entry working
    // points grow at most 1 per 5 seconds on the server (firestore.rules): after a long session the entry catches up later
    if (!r.ok && !LB_RETRY) LB_RETRY = setTimeout(() => { LB_RETRY = null; lbPush(); }, 65000);
  }catch(e){}finally{ LB_BUSY--; } }
/* developer only: remove a learner from the leaderboard and block them from coming back (the rules allow this only for the developer) */
let LB_BAN = "";
async function lbBan(uid: any){ if (!isAdminUser()) return; if (LB_BAN !== uid){ LB_BAN = uid; const b = $("#lbBanBtn"); if (b) b.textContent = "Tap again to remove and block"; return; }
  LB_BAN = "";
  try{ const h = {"Content-Type":"application/json", Authorization:"Bearer " + await token()};
    const r = await fsCommit([{update: {name: docName("lbban/" + uid), fields: {at: fsVal(new Date())}}}, {delete: docName("leaderboard/" + uid)}], h);
    if (!r.ok) throw new Error("HTTP " + r.status);
    LB.list = (LB.list || []).filter((x: any) => x.uid !== uid); closeSheet(); render(); toast("Removed and blocked from the leaderboard");
  }catch(e: any){ toast("Could not remove: " + e.message); } }
// more about each learner on the leaderboard (content v40): only learning numbers, never the email
function lbMore(){ const got = Object.entries(ST.badges || {}).filter(([id]) => BADGE[id]).sort((a, b) => b[1].localeCompare(a[1]));
  return {quizzes: ST.quiz.taken || 0, avg: ST.quiz.taken ? Math.round(ST.quiz.pctSum / ST.quiz.taken) : 0, perfect: perfN(), stories: readN(),
    badges: got.length, top: got.slice(0, 4).map(([id]) => id).join(","), since: cnt().since || todayStr()}; }
export let LB: any = {list: null, error: "", loading: false, tab: "week"};
async function loadBoard(){ if (!SES) return; LB.loading = true; LB.error = ""; if (cur().s === "leaderboard") render();
  try{ if (CLOUD.dirty) await cloudPush(); else await lbPush();
    const list: any[] = []; let page = "";
    do { const r = await fetch(lbUrl() + "?pageSize=300" + (page ? "&pageToken=" + encodeURIComponent(page) : ""), {headers:{Authorization:"Bearer " + await token()}});
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 403 ? "The leaderboard isn't switched on yet. Please try again later." : (j.error && j.error.message || "HTTP " + r.status));
      (j.documents || []).forEach((d: any) => { const o: any = {uid: d.name.split("/").pop()}; for (const k in (d.fields || {})) o[k] = fsRead(d.fields[k]);
        if (SAFE_ID.test(o.uid)) list.push(cleanDoc(o, ["xp","weekXp","words","streak","quizzes","avg","perfect","stories","badges","updated"], ["name","week","top","since"])); });
      page = j.nextPageToken || ""; } while (page);
    LB.list = list; LB.at = Date.now();
    // developer: remove nameless "hidden" entries left by app versions before content v49 (their owners chose to be hidden)
    const old = isAdminUser() ? list.filter(u => u.hidden && u.uid !== SES!.uid).slice(0, 400) : [];
    if (old.length) fsCommit(old.map(u => ({delete: docName("leaderboard/" + u.uid)})), {"Content-Type":"application/json", Authorization:"Bearer " + await token()}).catch(() => undefined);
  }catch(e: any){ LB.error = e.message; }
  LB.loading = false; if (cur().s === "leaderboard") render(); }
const lvShort = (xp: any) => { const n = levelInfo(xp || 0).name; return (n as any).startsWith("German") ? "⭐" : (n as any).slice(0, 2); };
function lbAgo(t: any){ if (!t) return ""; const d = Math.round(((new Date(todayStr() + "T12:00:00") as any) - (new Date(new Date(t).toDateString() + " 12:00") as any)) / 864e5);
  return d <= 0 ? "active today" : d === 1 ? "active yesterday" : d < 30 ? `active ${d} days ago` : "not active for a while"; }
function lbProfile(uid: any){ const u = lbRows().find((x: any) => x.uid === uid); if (!u) return;
  const L = levelInfo(u.xp || 0), num = (v: any) => v == null ? "—" : Number(v).toLocaleString("en"), old = u.quizzes == null;
  const since = u.since ? new Date(u.since + "T12:00:00").toLocaleDateString("en", {month: "long", year: "numeric"}) : "";
  const top = String(u.top || "").split(",").filter(id => BADGE[id]);
  const box = (v: any, t: any) => `<div><b>${v}</b><span>${t}</span></div>`;
  openSheet(`<div class="pfHead"><div class="avatar">${esc((u.name || "?").trim().charAt(0).toUpperCase() || "?")}</div><h3 style="margin:0">${esc(u.name || "Learner")}${u.uid === (SES && SES.uid) ? ` <span class="you">You</span>` : ""}</h3>
      <div class="sub">${esc(L.name)}${since ? " · learning since " + since : ""}${u.updated ? " · " + lbAgo(u.updated) : ""}</div></div>
    <div class="pfGrid">${box(num(u.week === weekStart() ? u.weekXp || 0 : 0), "points this week")}${box(num(u.xp || 0), "points in all")}${box("🔥 " + num(u.streak || 0), "day streak")}
      ${box(num(u.words || 0), "words")}${box(num(u.quizzes), "quizzes")}${box(u.avg == null || !u.quizzes ? "—" : u.avg + "%", "average quiz")}
      ${box(num(u.stories), "stories")}${box(num(u.perfect), "perfect quizzes")}${box(num(u.badges), "badges")}</div>
    ${top.length ? `<div class="sub" style="text-align:center;margin-top:14px;font-weight:700">Latest badges</div><div class="pfBadges">${top.map(id => `<span title="${esc(BADGE[id].name)}">${BADGE[id].ico}</span>`).join("")}</div>` : ""}
    ${old ? `<p class="sub" style="text-align:center;font-size:.8rem;margin-top:12px">More numbers appear when ${esc(u.name || "this learner")} updates the app.</p>` : ""}
    <button class="btn full" style="margin-top:14px" ${act("click", ["closeSheet"])}>Close</button>
    ${isAdminUser() && u.uid !== SES!.uid ? `<button class="btn ghost full warn" id="lbBanBtn" style="margin-top:8px" ${act("click", ["lbBan", String(u.uid)])}>🚫 Remove from leaderboard (developer)</button>` : ""}`); LB_BAN = ""; }
function lbRows(){ const w = weekStart();
  const rows = (LB.list || []).filter((u: any) => !u.hidden && (u.name || u.uid === (SES && SES.uid))).map((u: any) => Object.assign({}, u, {pts: LB.tab === "week" ? (u.week === w ? u.weekXp || 0 : 0) : (u.xp || 0)}));
  if (SES && S().lbShow){ const me = rows.find((u: any) => u.uid === SES!.uid);   // always show my latest numbers
    const mine: any = Object.assign({uid: SES.uid, name: lbName(), xp: xpTotal(), weekXp: xpWeek(), week: w, words: learnedCount(), streak: streak(), updated: Date.now()}, lbMore());
    mine.pts = LB.tab === "week" ? mine.weekXp : mine.xp; if (me) Object.assign(me, mine); else if (LB.list) rows.push(mine); }
  rows.sort((a: any, b: any) => b.pts - a.pts || (b.streak || 0) - (a.streak || 0) || String(a.name).localeCompare(String(b.name)));
  let rank = 0, prev: any = null; rows.forEach((u: any, i: any) => { if (u.pts !== prev){ rank = i + 1; prev = u.pts; } u.rank = rank; });
  return rows; }
export function lbCard(){ if (!cloudOn()) return "";
  let line = "Compete with other learners · earn points every day";
  if (SES && LB.list && S().lbShow){ const me = lbRows().find((u: any) => u.uid === SES!.uid); if (me && me.pts) line = `You're <b>#${me.rank}</b> ${LB.tab === "week" ? "this week" : "overall"} · ${me.pts} points`; }
  else if (SES && !LB.list && !LB.loading) setTimeout(loadBoard, 0);
  return `<div class="card lbEntry" ${act("click", ["go", "leaderboard"])} style="margin-top:12px"><div class="row"><div class="ico">🏆</div><div class="grow"><div style="font-weight:800">Leaderboard</div><div class="sub">${line}</div></div><span class="chev">›</span></div></div>`; }
function shareApp(){ const t = "Let's learn German together! 🇩🇪 Join me on the Deutsch Daily leaderboard: https://abrarkhan009.github.io/deutsch-daily/";
  const u = "https://wa.me/?text=" + encodeURIComponent(t);
  if (native && native.openUrl) native.openUrl(u); else if (navigator.share) navigator.share({text: t}).catch(() => undefined); else window.open(u, "_blank"); }
function setLbTab(t: any){ LB.tab = t; render(); }
export function vLeaderboard(){
  const head = header("🏆 Leaderboard", LB.tab === "week" ? "This week · starts again every Monday" : "All-time points");
  const how = `<div class="tip"><b>How to earn points</b>Quiz with all answers right and the 30 s timer: 5 questions +${quizFull(5)}, 10 questions +${quizFull(10)}, 20 questions +${quizFull(20)} (fewer right: that share; shorter timer up to ×2, no timer ×0.6) · grammar and trick quizzes: once per question · learn a word: A1 +${WORD_XP.A1}, A2 +${WORD_XP.A2}, B1 +${WORD_XP.B1} · every 7-day streak: +${STREAK_BONUS} bonus · daily goal: +${GOAL_BONUS} · weekly challenge: +${CHALLENGE_BONUS} · new badge: +50 to +3000</div>`;
  if (!cloudOn()) return head + `<div class="wrap"><div class="empty"><div class="e">🏆</div>The leaderboard is available in the Android app.</div></div>`;
  if (!SES) return head + `<div class="wrap"><div class="empty"><div class="e">🏆</div>Sign in to join the leaderboard and compete with other learners.</div>
    <button class="btn full" ${act("click", ["authSheet", "in"])}>Sign in</button><button class="btn ghost full" style="margin-top:8px" ${act("click", ["authSheet", "up"])}>Create account</button>${how}</div>`;
  if (!LB.list && !LB.loading && !LB.error) setTimeout(loadBoard, 0);
  const rows = lbRows(), medal = ["🥇","🥈","🥉"], me = SES.uid;
  const ini = (u: any) => esc((u.name || "?").trim().charAt(0).toUpperCase() || "?");
  const top = rows.slice(0, 3);
  const podium = top.length && top[0].pts ? `<div class="podium">${[1, 0, 2].map(i => { const u = top[i]; if (!u) return `<div class="pod empty"></div>`;
      return `<div class="pod p${i + 1} ${u.uid === me ? "me" : ""}" ${act("click", ["lbProfile", String(u.uid)])} style="cursor:pointer"><div class="pm">${medal[u.rank - 1] || ""}</div><div class="avatar">${ini(u)}</div>
        <div class="pn">${esc(u.name || "Learner")}</div><div class="pp">${u.pts} pts</div><div class="pb">${u.rank}</div></div>`; }).join("")}</div>` : "";
  const list = rows.map((u: any) => `<div class="lbRow ${u.uid === me ? "me" : ""}" ${act("click", ["lbProfile", String(u.uid)])}><div class="lbRank">${u.rank <= 3 && u.pts ? medal[u.rank - 1] : u.rank}</div><div class="avatar sm">${ini(u)}</div>
      <div class="grow"><div class="lbName">${esc(u.name || "Learner")}<span class="lvChip">${lvShort(u.xp)}</span>${u.uid === me ? ` <span class="you">You</span>` : ""}</div><div class="sub">🔥 ${u.streak || 0} · ${u.words || 0} words${u.quizzes != null ? ` · ${u.quizzes} quizzes` : ""}</div></div>
      <div class="lbPts">${u.pts}<small>pts</small></div></div>`).join("");
  return head + `<div class="wrap">
    <div class="seg" style="margin:0 0 14px"><button class="${LB.tab === "week" ? "on" : ""}" ${act("click", ["setLbTab", "week"])}>This week</button><button class="${LB.tab === "all" ? "on" : ""}" ${act("click", ["setLbTab", "all"])}>All time</button></div>
    ${S().lbShow && !ST.flags.lbNameSeen ? `<div class="tip"><b>New: choose your leaderboard name</b>Use your real name or a nickname. <span class="link" ${act("click", ["lbNameSheet"])}>Choose name</span></div>` : ""}
    ${S().lbShow ? `<div class="sub" style="margin:-4px 0 12px;text-align:center">You appear as <b>${esc(lbName())}</b> · <span class="link" ${act("click", ["lbNameSheet"])}>Change</span></div>` : ""}
    ${lbAskNeeded() ? lbAskCard() : !S().lbShow ? `<div class="tip"><b>You are hidden</b>Turn on "Show me on the leaderboard" in Settings → Account to compete.</div>` : ""}
    ${LB.error ? `<div class="err">${esc(LB.error)}</div>` : ""}
    ${LB.loading && !LB.list ? `<div class="empty">Loading…</div>` : podium + (rows.length ? `<div class="card lbList">${list}</div>` : `<div class="empty">No one is here yet. Be the first!</div>`)}
    ${rows.length === 1 && rows[0].uid === me ? `<div class="tip"><b>Invite friends</b>Share the app so you have someone to compete with. <span class="link" ${act("click", ["shareApp"])}>Share app</span></div>` : ""}
    ${rows.length ? `<p class="sub" style="text-align:center;font-size:.8rem;margin:-4px 0 10px">Tap a learner to see more</p>` : ""}
    <button class="btn ghost full" style="margin-top:4px" ${act("click", ["loadBoard"])} ${LB.loading ? "disabled" : ""}>${LB.loading ? "Loading…" : "↻ Refresh"}</button>
    ${how}</div>`; }
export function setLB_RETRY(v: any) { LB_RETRY = v; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ lbName, lbNameSheet, pickNick, saveNick, lbShowSet, lbShowToggle, nickErrClear, lbAskNeeded, lbAnswer, lbPush, lbBan, loadBoard, lbProfile, lbRows, shareApp, setLbTab });
exposeVar("LB_RETRY", () => LB_RETRY, (v: any) => { LB_RETRY = v; });
exposeVar("LB", () => LB, (v: any) => { LB = v; });

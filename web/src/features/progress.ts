import { WORDS } from "../content/parse";
import { READING } from "../content/reading";
import { esc } from "../core/dom";
import { W, isLearned, label, learnedCount, todayWords } from "../core/lexicon";
import { addXP, wordXP, xpTotal } from "../core/points";
import { cur, render } from "../core/router";
import { SFX } from "../core/sound";
import { S, ST, dayKey, save, todayStr, weekStart } from "../core/state";
import { bestStreak, checkStreakBonus, cnt, markDay, streak } from "../core/streak";
import { closeSheet, confetti, header, openSheet, sheetOpen, toast } from "../core/ui";
import { bmBtn } from "./bookmarks";
import { pics } from "./pictures";
import { expose } from "../core/bridge";
import { act } from "../core/act";

/* ---------- Motivation: levels, badges, daily goal, weekly challenge, streak freeze, word of the day (content v34) ----------
   State (synced): ST.badges {id: date}, ST.spent {date: points spent}, ST.freezes {date: 1}, ST.wk {w, quiz, perfect, done}.
   Popups are shown after a screen is drawn (never in the middle of a quiz): funCheck() is called from render(). */

/* --- levels (by points, not an official exam level) --- */
const LEVELS = [[0,"A1 Beginner"],[4000,"A1 Learner"],[10000,"A1 Pro"],[13000,"A2 Beginner"],[16000,"A2 Learner"],[20000,"A2 Pro"],
  [28000,"B1 Beginner"],[38000,"B1 Learner"],[50000,"B1 Pro"],[100000,"German Star ⭐"]];
export function levelInfo(xp: any){ let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
  const from = LEVELS[i][0], to = LEVELS[i + 1] ? LEVELS[i + 1][0] : null;
  return {i, n: i + 1, name: LEVELS[i][1], next: to, need: to ? (to as any) - xp : 0, p: to ? Math.round((xp - (from as any)) * 100 / ((to as any) - (from as any))) : 100}; }
/* --- badges ---
   Each badge: id, icon, name, how to get it, group, value() and goal: earned when value() >= goal; the next one in a group shows a progress bar.
   Points: harder badges give more (content v39). Badges earned before v39 gave none; the badges new in v40 that a learner had
   already reached when v40 arrived are given silently too (ST.flags.bg40), so nobody jumps up the leaderboard at once. */
const wkStartMs = () => new Date(weekStart() + "T00:00:00").getTime();
   // counters (synced): perfect quizzes, daily goals, weekly challenges, night, early, comeback, since
const lvWords = (lv: any) => Object.keys(ST.learned).filter(id => W[id] && W[id].lvl === lv).length;
const lvAll = (lv: any) => WORDS.filter(w => w.lvl === lv).length;
const BADGE_GROUPS = [["words", "📚 Words"], ["streak", "🔥 Streaks"], ["quiz", "🎯 Quizzes"], ["more", "🖼️ Pictures, stories & exam"], ["level", "⬆️ Levels"], ["fun", "🌙 Fun"]];
const BG = (id: any, ico: any, name: any, how: any, group: any, val: any, goal: any, pts: any) => { const b = {id, ico, name, how, group, val, pts};
  Object.defineProperty(b, "goal", {get: () => typeof goal === "function" ? goal() : goal}); return b; };
   // goals like "all A1 words" are counted when needed
const wordN = () => learnedCount(), streakN = () => bestStreak(), xpN = () => xpTotal();
   // app.js loads later: call these only when needed
const quizN = () => ST.quiz.taken, perfN = () => cnt().perfect || 0, picN = () => Object.keys(ST.picOk || {}).length,
  readN = () => Object.keys(ST.read || {}).length, examN = () => Object.keys(ST.exam || {}).length;
export { perfN, readN };
const BADGES: any[] = [
  BG("w1", "🌱", "First word", "Learn your first word", "words", wordN, 1, 50),
  BG("w50", "📗", "50 words", "Learn 50 words", "words", wordN, 50, 200),
  BG("w100", "📘", "100 words", "Learn 100 words", "words", wordN, 100, 300),
  BG("w250", "📙", "250 words", "Learn 250 words", "words", wordN, 250, 500),
  BG("w500", "📚", "500 words", "Learn 500 words", "words", wordN, 500, 1000),
  BG("w1000", "🏛️", "1000 words", "Learn 1000 words", "words", wordN, 1000, 2000),
  BG("w2000", "🏅", "2000 words", "Learn 2000 words", "words", wordN, 2000, 3000),
  BG("w3000", "🎖️", "3000 words", "Learn 3000 words", "words", wordN, 3000, 4000),
  BG("allA1", "🥉", "All A1 words", "Learn every A1 word", "words", () => lvWords("A1"), () => lvAll("A1"), 1500),
  BG("allA2", "🥈", "All A2 words", "Learn every A2 word", "words", () => lvWords("A2"), () => lvAll("A2"), 2500),
  BG("allB1", "🥇", "All B1 words", "Learn every B1 word", "words", () => lvWords("B1"), () => lvAll("B1"), 4000),
  BG("s3", "🔥", "3-day streak", "Learn 3 days in a row", "streak", streakN, 3, 100),
  BG("s7", "🔥", "7-day streak", "Learn 7 days in a row", "streak", streakN, 7, 300),
  BG("s14", "⚡", "14-day streak", "Learn 14 days in a row", "streak", streakN, 14, 500),
  BG("s30", "🌟", "30-day streak", "Learn 30 days in a row", "streak", streakN, 30, 1000),
  BG("s60", "🗓️", "60-day streak", "Learn 60 days in a row", "streak", streakN, 60, 2000),
  BG("s100", "👑", "100-day streak", "Learn 100 days in a row", "streak", streakN, 100, 3000),
  BG("s365", "💎", "365-day streak", "Learn every day for a whole year", "streak", streakN, 365, 10000),
  BG("q1", "✅", "First quiz", "Finish your first quiz", "quiz", quizN, 1, 50),
  BG("q10", "🎯", "10 quizzes", "Finish 10 quizzes", "quiz", quizN, 10, 200),
  BG("q50", "🏹", "50 quizzes", "Finish 50 quizzes", "quiz", quizN, 50, 750),
  BG("q100", "🚀", "100 quizzes", "Finish 100 quizzes", "quiz", quizN, 100, 1500),
  BG("perfect", "💯", "Perfect!", "Get every answer right in a quiz", "quiz", () => (ST.quiz.best || 0) >= 100 ? 1 : 0, 1, 200),
  BG("p5", "✨", "5 perfect quizzes", "Get every answer right in 5 quizzes", "quiz", perfN, 5, 400),
  BG("p25", "🏆", "25 perfect quizzes", "Get every answer right in 25 quizzes", "quiz", perfN, 25, 1500),
  BG("pic50", "🖼️", "Picture fan", "Get 50 pictures right", "more", picN, 50, 300),
  BG("picAll", "🎨", "Picture master", "Get every picture right", "more", picN, () => pics().length, 1500),
  BG("read1", "📰", "First story", "Read a story and answer its questions", "more", readN, 1, 50),
  BG("read10", "📖", "Bookworm", "Read 10 stories", "more", readN, 10, 400),
  BG("read25", "📚", "Story lover", "Read 25 stories", "more", readN, 25, 800),
  BG("readAll", "🗞️", "Every story", "Read every story", "more", () => Object.keys(ST.read || {}).filter(id => READING.some(r => r.id === id)).length, () => READING.length, 2500),
  BG("exam1", "🎓", "Exam practice", "Do your first exam exercise", "more", examN, 1, 100),
  BG("exam10", "📝", "Exam ready", "Do 10 exam exercises", "more", examN, 10, 600),
  BG("lvA2", "🥈", "A2 Beginner", "Reach the level A2 Beginner", "level", xpN, 13000, 1000),
  BG("lvA2p", "💪", "A2 Pro", "Reach the level A2 Pro", "level", xpN, 20000, 1500),
  BG("lvB1", "🥇", "B1 Beginner", "Reach the level B1 Beginner", "level", xpN, 28000, 2000),
  BG("lvB1p", "🧠", "B1 Pro", "Reach the level B1 Pro", "level", xpN, 50000, 3000),
  BG("lvStar", "⭐", "German Star", "Reach 100,000 points", "level", xpN, 100000, 5000),
  BG("night", "🦉", "Night owl", "Learn after 10 pm", "fun", () => cnt().night ? 1 : 0, 1, 100),
  BG("early", "🌅", "Early bird", "Learn before 7 am", "fun", () => cnt().early ? 1 : 0, 1, 100),
  BG("comeback", "↩️", "Comeback", "Come back after 7 days or more away", "fun", () => cnt().comeback ? 1 : 0, 1, 200),
  BG("goal10", "🎯", "Goal getter", "Reach your daily goal 10 times", "fun", () => cnt().goals || 0, 10, 500),
  BG("wk1", "🏆", "Challenge done", "Complete a weekly challenge", "fun", () => Object.keys(ST.badges || {}).includes("wk1") || (ST.wk && ST.wk.done === weekStart()) ? 1 : 0, 1, 100),
  BG("wk4", "🏅", "Challenge champion", "Complete 4 weekly challenges", "fun", () => cnt().wks || 0, 4, 800)];
const BADGES_V40 = ["w2000", "w3000", "allA1", "allA2", "allB1", "s14", "s60", "s365", "q100", "p5", "p25", "pic50", "picAll", "read25", "readAll", "exam10", "lvA2p", "lvB1p", "lvStar", "night", "early", "comeback", "goal10", "wk4"];
export const BADGE = Object.fromEntries(BADGES.map(b => [b.id, b]));
const badgePts = (id: any) => BADGE[id] ? BADGE[id].pts : 0;
const bgVal = (b: any) => { try { return +b.val() || 0; } catch (e) { return 0; } };
const bgReached = (b: any) => b.goal > 0 && bgVal(b) >= b.goal;
export function vBadges(){ const got = ST.badges || {};
  const n = BADGES.filter(b => got[b.id]).length;
  const item = (b: any) => { const on = got[b.id], v = bgVal(b);
    const next = !on && b.goal > 1 && BADGES.filter(x => x.group === b.group && !got[x.id] && x.goal > 1 && x.val === b.val)[0] === b;   // first locked one of its kind: show progress
    return `<div class="bgItem ${on ? "on" : next ? "next" : ""}" data-bg="${b.id}"><div class="bgIco">${on || next ? b.ico : "🔒"}</div><b>${b.name}</b>
      <span>${on ? "Earned " + on.split("-").reverse().join(".") : next ? `${Math.min(v, b.goal).toLocaleString("en")} of ${b.goal.toLocaleString("en")}` : b.how}</span>
      ${next ? `<div class="bgProg"><i style="width:${Math.min(100, v * 100 / b.goal)}%"></i></div>` : ""}${on ? "" : `<em class="bgPts">🎁 +${b.pts.toLocaleString("en")} points</em>`}</div>`; };
  return header("🏅 Badges", `${n} of ${BADGES.length} earned`) + `<div class="wrap">
    <p class="sub" style="text-align:center;font-size:.85rem;margin:0 0 4px">Unlock a badge to get its points. Harder badges give more.</p>
    ${BADGE_GROUPS.map(([g, t]) => `<div class="bgCat">${t}</div><div class="bgGrid">${BADGES.filter(b => b.group === g).map(item).join("")}</div>`).join("")}
    <div class="card" style="margin-top:14px"><div class="typ">Levels</div><div class="sub" style="margin-top:6px">${LEVELS.map(([p, n], i) => `${i + 1}. ${n} — ${p} points`).join("<br>")}</div>
    <p class="sub" style="font-size:.8rem;margin-top:8px">Levels are based on your points in the app. They are not an official exam level.</p></div></div>`; }
/* --- weekly challenge (a different one every Monday) --- */
const CHALLENGES: [string, number, string, string][] = [
  ["quiz", 5, "Finish 5 quizzes", "🎯"], ["words", 30, "Learn 30 new words", "📚"], ["stories", 3, "Read 3 stories", "📰"],
  ["days", 5, "Practise on 5 different days", "📅"], ["perfect", 2, "Get all answers right in 2 quizzes", "💯"], ["exam", 2, "Do 2 exam exercises", "🎓"]];
export const CHALLENGE_BONUS = 300, GOAL_BONUS = 50;
const FREEZE_COST = 500;
export function wkState(){ const w = weekStart(); if (!ST.wk || ST.wk.w !== w) ST.wk = {w, quiz: 0, perfect: 0, done: ""}; return ST.wk; }
function challenge(){ const w = weekStart(), k = Math.round(new Date(w + "T12:00:00").getTime() / 6048e5) % CHALLENGES.length;
  const [id, goal, text, ico] = CHALLENGES[k], s = wkState(), from = wkStartMs();
  const val: any = {quiz: s.quiz, perfect: s.perfect,
    words: Object.values(ST.learned).filter(t => t >= from).length,
    stories: Object.values(ST.read || {}).filter(r => r.at >= from).length,
    exam: Object.values(ST.exam || {}).filter(r => r.at >= from).length,
    days: ST.days.filter(d => d >= w).length}[id];
  return {id, goal, text, ico, val: Math.min(val, goal), done: s.done === w}; }
export function funQuiz(pct: any){ const s = wkState(); s.quiz++; if (pct >= 100) s.perfect++; }
/* --- streak freeze: offered when the app is opened after missing exactly one day --- */
let FREEZE_OFFER: any = null;
function streakUntil(day: any){ const set = new Set(ST.days); let n = 0; const d = new Date(day + "T12:00:00");
  while (set.has(dayKey(d))){ n++; d.setDate(d.getDate() - 1); } return n; }
export function checkFreeze(){ const d = new Date(); const today = dayKey(d); d.setDate(d.getDate() - 1); const y = dayKey(d); d.setDate(d.getDate() - 1); const y2 = dayKey(d);
  if (ST.days.includes(today) || ST.days.includes(y) || !ST.days.includes(y2) || ST.flags.freezeAsked === today) return;
  const n = streakUntil(y2); if (n >= 2) FREEZE_OFFER = {n, day: y}; }
function freezeSheet(){ const o: any = FREEZE_OFFER; FREEZE_OFFER = null; ST.flags.freezeAsked = todayStr(); save();
  const can = xpTotal() >= FREEZE_COST;
  openSheet(`<div style="text-align:center"><div style="font-size:3.2rem">🥶</div><h3>You missed yesterday</h3>
    <p class="sub">Your ${o.n}-day streak is about to end.${can ? ` Save it with a streak freeze for ${FREEZE_COST} points?` : ` A streak freeze costs ${FREEZE_COST} points — you have ${xpTotal()}.`}</p>
    ${can ? `<button class="btn gold full" style="margin-top:12px" ${act("click", ["useFreeze", String(o.day)])}>❄️ Save my streak (−${FREEZE_COST} points)</button>` : ""}
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["closeSheet"])}>${can ? "No, start again" : "OK"}</button></div>`); }
function useFreeze(day: any){ if (xpTotal() < FREEZE_COST || ST.days.includes(day)) return closeSheet();
  ST.days.push(day); ST.days.sort(); ST.freezes = ST.freezes || {}; ST.freezes[day] = 1;
  ST.spent = ST.spent || {}; ST.spent[todayStr()] = (ST.spent[todayStr()] || 0) + FREEZE_COST;
  save(); closeSheet(); toast(`❄️ Streak saved: ${streak()} days`); checkStreakBonus(); render(); }
/* --- word of the day (level chosen in Settings or on the card) --- */
function wotd(){ const lv = S().wotdLv || "A1", list = WORDS.filter(w => w.lvl === lv && w.type !== "p"), k = todayStr() + lv;
  let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list[h % list.length]; }
export function wotdCard(){ const w = wotd(); if (!w || isLearned(w.id)) return ""; const lv = S().wotdLv || "A1", done = false;   // learned: the card goes away until tomorrow
  const art = w.type === "n" && S().colors ? `<span class="c-${w.art}">${w.art}</span> ` : w.type === "n" ? w.art + " " : "";
  return `<div class="card wotd"><div class="row"><div class="grow"><div class="typ">⭐ Word of the day · <span class="link" ${act("click", ["wotdLevel"])}>${lv} ▾</span></div>
      <div class="wotdW">${art}${esc(w.de)}</div><div class="sub">${esc(w.en)}</div></div>
      <div class="wotdBtns">${bmBtn(w.id)}<button class="spk" ${act("click", ["speakDe", String(label(w))])} aria-label="Listen">🔊</button></div></div>
    <div class="wotdEx">${esc(w.ex)}<span>${esc(w.exEn)}</span></div>
    <button class="btn ${done ? "ghost" : ""} small full" style="margin-top:10px" ${act("click", ["wotdLearn"])} ${done ? "disabled" : ""}>${done ? "✓ Learned" : "✓ Mark as learned"}</button></div>`; }
function wotdLearn(){ const w = wotd(); if (!w || isLearned(w.id)) return; addXP(wordXP(w.id)); ST.learned[w.id] = Date.now(); markDay(); save(); SFX.pop(); toast(`✓ ${w.de} learned · new word tomorrow`); render(); }
function wotdLevel(){ const row = (lv: any, d: any) => `<div class="pack ${S().wotdLv === lv ? "on" : ""}" ${act("click", ["setS", "wotdLv", String(lv)], ["closeSheet"])}><span class="radio"></span><div class="grow"><b>${lv}</b><span>${d}</span></div></div>`;
  openSheet(`<h3>⭐ Word of the day</h3><p class="sub">Which level should your word of the day be?</p><div class="packs">
    ${row("A1", "Beginner — everyday basics")}${row("A2", "Elementary — more everyday topics")}${row("B1", "Intermediate — work, society, opinions")}</div>`); }
/* --- the motivation card in Me --- */
export function funCard(){ const xp = xpTotal(), L = levelInfo(xp), c = challenge(), nb = Object.keys(ST.badges || {}).length;
  return `<div class="card funCard">
    <div class="row" ${act("click", ["go", "badges"])} style="cursor:pointer"><div class="lvBadge">${L.n}</div><div class="grow"><div style="font-weight:800">${L.name}</div>
      <div class="bar" style="margin-top:6px"><i style="width:${L.p}%"></i></div><div class="sub" style="font-size:.78rem;margin-top:4px">${L.next ? `${L.need} points to ${LEVELS[L.i + 1][1]}` : "Top level reached!"} · 🏅 ${nb} badge${nb === 1 ? "" : "s"} ›</div></div></div>
    ${c.done ? "" : `<div class="wkCh"><div class="row"><span style="font-size:1.3rem">${c.done ? "🏆" : c.ico}</span><div class="grow"><div style="font-weight:700;font-size:.9rem">Weekly challenge: ${c.text}</div>
      <div class="sub" style="font-size:.78rem">${c.done ? `Done! +${CHALLENGE_BONUS} points` : `${c.val} of ${c.goal} · +${CHALLENGE_BONUS} points · new challenge every Monday`}</div></div></div>
      <div class="bar" style="margin-top:6px"><i style="width:${c.val * 100 / (c.goal as any)}%"></i></div></div>`}</div>`; }
/* --- check for new levels, badges, goals; one popup at a time --- */
export const FUN_SCREENS = ["home", "extras", "practice", "games", "saved", "me", "review", "wrong", "words", "category", "today", "learned", "bookmarks", "grammar", "quizhub", "settings", "badges", "leaderboard", "reading", "exam", "hotel", "hotelpart", "hearlist"];
export function funCheck(){ if (typeof cur !== "function" || !FUN_SCREENS.includes(cur().s) || sheetOpen || window.__noFun) return;   // __noFun: set by tests of other features
  if (FREEZE_OFFER) return freezeSheet();
  const d = todayStr(), xp = xpTotal(), L = levelInfo(xp);
  const first = !ST.badges; ST.badges = ST.badges || {};
  let fresh = BADGES.filter(b => !ST.badges![b.id] && bgReached(b));
  fresh.forEach(b => ST.badges![b.id] = d);
  if (!ST.flags.bg40){ ST.flags.bg40 = 1; const c0: any = cnt();   // counters start with what we already know
    if ((ST.quiz.best || 0) >= 100) c0.perfect = Math.max(c0.perfect || 0, 1); if (ST.badges.wk1) c0.wks = Math.max(c0.wks || 0, 1);
    if (!c0.since && ST.days.length) c0.since = [...ST.days].sort()[0]; if (!first){ fresh = fresh.filter(b => !BADGES_V40.includes(b.id)); save(); } }   // v40 badges already reached: given silently
  const freshPts = fresh.reduce((a, b) => a + b.pts, 0);
  if (!first && freshPts) addXP(freshPts);
  if (first || ST.flags.lvl === undefined){ ST.flags.lvl = L.i; save(); render(); return; }   // first start with this version: no flood of popups
  const ids = todayWords(), done = ids.filter(isLearned).length;
  if (ids.length && done >= ids.length && ST.flags.goalDay !== d){ ST.flags.goalDay = d; cnt().goals = (cnt().goals || 0) + 1; addXP(GOAL_BONUS); save(); SFX.celebrate();
    return toast(`🎯 Daily goal reached! +${GOAL_BONUS} points`); }
  const c = challenge(); if (c.val >= c.goal && !c.done){ wkState().done = weekStart(); cnt().wks = (cnt().wks || 0) + 1; const newBg = !ST.badges.wk1; addXP(CHALLENGE_BONUS + (newBg ? badgePts("wk1") : 0)); ST.badges.wk1 = ST.badges.wk1 || d; save();
    return celebrateSheet("🏆", "Weekly challenge done!", c.text + (newBg ? ` · New badge: <b>Challenge done</b> (+${badgePts("wk1")})` : ""), `+${CHALLENGE_BONUS + (newBg ? badgePts("wk1") : 0)} points`); }
  if (L.i > ST.flags.lvl){ ST.flags.lvl = L.i; save(); return celebrateSheet("⬆️", "Level up!", `You are now <b>${L.name}</b>.`, `Level ${L.n}`); }
  if (L.i < ST.flags.lvl) ST.flags.lvl = L.i;
  if (fresh.length){ save(); const b = fresh[0];
    return celebrateSheet(b.ico, "New badge!", `<b>${b.name}</b> — ${b.how}.${fresh.length > 1 ? ` And ${fresh.length - 1} more.` : ""}`, `+${freshPts} points<div><span class="link" style="font-size:.9rem" ${act("click", ["closeSheet"], ["go", "badges"])}>See all badges ›</span></div>`); } }
function celebrateSheet(ico: any, title: any, text: any, big: any){ SFX.celebrate(); confetti();
  openSheet(`<div style="text-align:center"><div style="font-size:3.4rem">${ico}</div><h3>${title}</h3><p class="sub">${text}</p><div class="skBonus" style="font-size:1.5rem">${big}</div>
    <button class="btn full" style="margin-top:14px" ${act("click", ["closeSheet"])}>Great!</button></div>`); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ levelInfo, BADGE_GROUPS, BADGES, BADGES_V40, BADGE, badgePts, wkState, challenge, useFreeze, wotd, wotdLearn, wotdLevel });

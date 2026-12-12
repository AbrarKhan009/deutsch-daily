/* ---------- Motivation: levels, badges, daily goal, weekly challenge, streak freeze, word of the day (content v34) ----------
   State (synced): ST.badges {id: date}, ST.spent {date: points spent}, ST.freezes {date: 1}, ST.wk {w, quiz, perfect, done}.
   Popups are shown after a screen is drawn (never in the middle of a quiz): funCheck() is called from render(). */

/* --- levels (by points, not an official exam level) --- */
const LEVELS = [[0,"A1 Beginner"],[4000,"A1 Learner"],[10000,"A1 Pro"],[13000,"A2 Beginner"],[16000,"A2 Learner"],[20000,"A2 Pro"],
  [28000,"B1 Beginner"],[38000,"B1 Learner"],[50000,"B1 Pro"],[100000,"German Star ⭐"]];
function levelInfo(xp){ let i = 0; while (i + 1 < LEVELS.length && xp >= LEVELS[i + 1][0]) i++;
  const from = LEVELS[i][0], to = LEVELS[i + 1] ? LEVELS[i + 1][0] : null;
  return {i, n: i + 1, name: LEVELS[i][1], next: to, need: to ? to - xp : 0, p: to ? Math.round((xp - from) * 100 / (to - from)) : 100}; }

/* --- badges --- */
const wkStartMs = () => new Date(weekStart() + "T00:00:00").getTime();
const BADGES = [
  ["w1","🌱","First word","Learn your first word", () => learnedCount() >= 1],
  ["w50","📗","50 words","Learn 50 words", () => learnedCount() >= 50],
  ["w100","📘","100 words","Learn 100 words", () => learnedCount() >= 100],
  ["w250","📙","250 words","Learn 250 words", () => learnedCount() >= 250],
  ["w500","📚","500 words","Learn 500 words", () => learnedCount() >= 500],
  ["w1000","🏛️","1000 words","Learn 1000 words", () => learnedCount() >= 1000],
  ["s3","🔥","3-day streak","Learn 3 days in a row", () => bestStreak() >= 3],
  ["s7","🔥","7-day streak","Learn 7 days in a row", () => bestStreak() >= 7],
  ["s30","🌟","30-day streak","Learn 30 days in a row", () => bestStreak() >= 30],
  ["s100","👑","100-day streak","Learn 100 days in a row", () => bestStreak() >= 100],
  ["q1","✅","First quiz","Finish your first quiz", () => ST.quiz.taken >= 1],
  ["q10","🎯","10 quizzes","Finish 10 quizzes", () => ST.quiz.taken >= 10],
  ["q50","🏹","50 quizzes","Finish 50 quizzes", () => ST.quiz.taken >= 50],
  ["perfect","💯","Perfect!","Get every answer right in a quiz", () => (ST.quiz.best || 0) >= 100],
  ["read1","📰","First story","Read a story and answer its questions", () => Object.keys(ST.read || {}).length >= 1],
  ["read10","📖","Bookworm","Read 10 stories", () => Object.keys(ST.read || {}).length >= 10],
  ["exam1","🎓","Exam practice","Do your first exam exercise", () => Object.keys(ST.exam || {}).length >= 1],
  ["wk1","🏆","Challenge done","Complete a weekly challenge", () => Object.keys(ST.badges || {}).includes("wk1") || (ST.wk && ST.wk.done === weekStart())],
  ["lvA2","🥈","A2 Beginner","Reach the level A2 Beginner", () => xpTotal() >= 13000],
  ["lvB1","🥇","B1 Beginner","Reach the level B1 Beginner", () => xpTotal() >= 28000]];
// points for unlocking a badge: harder badges give more (content v39). Badges earned before v39 gave none.
const BADGE_PTS = {w1: 50, w50: 200, w100: 300, w250: 500, w500: 1000, w1000: 2000, s3: 100, s7: 300, s30: 1000, s100: 3000,
  q1: 50, q10: 200, q50: 750, perfect: 200, read1: 50, read10: 400, exam1: 100, wk1: 100, lvA2: 1000, lvB1: 2000};
const badgePts = id => BADGE_PTS[id] || 0;
function vBadges(){ const got = ST.badges || {};
  const n = BADGES.filter(b => got[b[0]]).length;
  return header("🏅 Badges", `${n} of ${BADGES.length} earned`) + `<div class="wrap"><div class="bgGrid">${BADGES.map(([id, ico, name, how]) =>
    `<div class="bgItem ${got[id] ? "on" : ""}"><div class="bgIco">${got[id] ? ico : "🔒"}</div><b>${name}</b><span>${got[id] ? "Earned " + got[id].split("-").reverse().join(".") : how}</span>${got[id] ? "" : `<em class="bgPts">🎁 +${badgePts(id)} points</em>`}</div>`).join("")}</div>
    <p class="sub" style="text-align:center;font-size:.8rem;margin-top:10px">Unlock a badge to get its points. Harder badges give more.</p>
    <div class="card" style="margin-top:14px"><div class="typ">Levels</div><div class="sub" style="margin-top:6px">${LEVELS.map(([p, n], i) => `${i + 1}. ${n} — ${p} points`).join("<br>")}</div>
    <p class="sub" style="font-size:.8rem;margin-top:8px">Levels are based on your points in the app. They are not an official exam level.</p></div></div>`; }

/* --- weekly challenge (a different one every Monday) --- */
const CHALLENGES = [
  ["quiz", 5, "Finish 5 quizzes", "🎯"], ["words", 30, "Learn 30 new words", "📚"], ["stories", 3, "Read 3 stories", "📰"],
  ["days", 5, "Practise on 5 different days", "📅"], ["perfect", 2, "Get all answers right in 2 quizzes", "💯"], ["exam", 2, "Do 2 exam exercises", "🎓"]];
const CHALLENGE_BONUS = 300, GOAL_BONUS = 50, FREEZE_COST = 500;
function wkState(){ const w = weekStart(); if (!ST.wk || ST.wk.w !== w) ST.wk = {w, quiz: 0, perfect: 0, done: ""}; return ST.wk; }
function challenge(){ const w = weekStart(), k = Math.round(new Date(w + "T12:00:00").getTime() / 6048e5) % CHALLENGES.length;
  const [id, goal, text, ico] = CHALLENGES[k], s = wkState(), from = wkStartMs();
  const val = {quiz: s.quiz, perfect: s.perfect,
    words: Object.values(ST.learned).filter(t => t >= from).length,
    stories: Object.values(ST.read || {}).filter(r => r.at >= from).length,
    exam: Object.values(ST.exam || {}).filter(r => r.at >= from).length,
    days: ST.days.filter(d => d >= w).length}[id];
  return {id, goal, text, ico, val: Math.min(val, goal), done: s.done === w}; }
function funQuiz(pct){ const s = wkState(); s.quiz++; if (pct >= 100) s.perfect++; }   // called when a quiz is finished

/* --- spending points (streak freeze); spent points are taken off the all-time total, not the week --- */
const spentTotal = () => Object.values(ST.spent || {}).reduce((a, b) => a + b, 0);

/* --- streak freeze: offered when the app is opened after missing exactly one day --- */
let FREEZE_OFFER = null;
function streakUntil(day){ const set = new Set(ST.days); let n = 0; const d = new Date(day + "T12:00:00");
  while (set.has(dayKey(d))){ n++; d.setDate(d.getDate() - 1); } return n; }
function checkFreeze(){ const d = new Date(); const today = dayKey(d); d.setDate(d.getDate() - 1); const y = dayKey(d); d.setDate(d.getDate() - 1); const y2 = dayKey(d);
  if (ST.days.includes(today) || ST.days.includes(y) || !ST.days.includes(y2) || ST.flags.freezeAsked === today) return;
  const n = streakUntil(y2); if (n >= 2) FREEZE_OFFER = {n, day: y}; }
function freezeSheet(){ const o = FREEZE_OFFER; FREEZE_OFFER = null; ST.flags.freezeAsked = todayStr(); save();
  const can = xpTotal() >= FREEZE_COST;
  openSheet(`<div style="text-align:center"><div style="font-size:3.2rem">🥶</div><h3>You missed yesterday</h3>
    <p class="sub">Your ${o.n}-day streak is about to end.${can ? ` Save it with a streak freeze for ${FREEZE_COST} points?` : ` A streak freeze costs ${FREEZE_COST} points — you have ${xpTotal()}.`}</p>
    ${can ? `<button class="btn gold full" style="margin-top:12px" onclick="useFreeze('${o.day}')">❄️ Save my streak (−${FREEZE_COST} points)</button>` : ""}
    <button class="btn ghost full" style="margin-top:8px" onclick="closeSheet()">${can ? "No, start again" : "OK"}</button></div>`); }
function useFreeze(day){ if (xpTotal() < FREEZE_COST || ST.days.includes(day)) return closeSheet();
  ST.days.push(day); ST.days.sort(); ST.freezes = ST.freezes || {}; ST.freezes[day] = 1;
  ST.spent = ST.spent || {}; ST.spent[todayStr()] = (ST.spent[todayStr()] || 0) + FREEZE_COST;
  save(); closeSheet(); toast(`❄️ Streak saved: ${streak()} days`); checkStreakBonus(); render(); }

/* --- word of the day (level chosen in Settings or on the card) --- */
function wotd(){ const lv = S().wotdLv || "A1", list = WORDS.filter(w => w.lvl === lv && w.type !== "p"), k = todayStr() + lv;
  let h = 0; for (const c of k) h = (h * 31 + c.charCodeAt(0)) >>> 0; return list[h % list.length]; }
const HOME_CARDS = ["hWotd", "hTip", "hExam"];
function wotdCard(){ const w = wotd(); if (!w || isLearned(w.id)) return ""; const lv = S().wotdLv || "A1", done = false;   // learned: the card goes away until tomorrow
  const art = w.type === "n" && S().colors ? `<span class="c-${w.art}">${w.art}</span> ` : w.type === "n" ? w.art + " " : "";
  return `<div class="card wotd"><div class="row"><div class="grow"><div class="typ">⭐ Word of the day · <span class="link" onclick="wotdLevel()">${lv} ▾</span></div>
      <div class="wotdW">${art}${esc(w.de)}</div><div class="sub">${esc(w.en)}</div></div>
      <div class="wotdBtns">${bmBtn(w.id)}<button class="spk" onclick="speakDe(${esc(JSON.stringify(label(w)))})" aria-label="Listen">🔊</button></div></div>
    <div class="wotdEx">${esc(w.ex)}<span>${esc(w.exEn)}</span></div>
    <button class="btn ${done ? "ghost" : ""} small full" style="margin-top:10px" onclick="wotdLearn()" ${done ? "disabled" : ""}>${done ? "✓ Learned" : "✓ Mark as learned"}</button></div>`; }
function wotdLearn(){ const w = wotd(); if (!w || isLearned(w.id)) return; addXP(wordXP(w.id)); ST.learned[w.id] = Date.now(); markDay(); save(); SFX.pop(); toast(`✓ ${w.de} learned · new word tomorrow`); render(); }
function wotdLevel(){ const row = (lv, d) => `<div class="pack ${S().wotdLv === lv ? "on" : ""}" onclick="setS('wotdLv','${lv}');closeSheet()"><span class="radio"></span><div class="grow"><b>${lv}</b><span>${d}</span></div></div>`;
  openSheet(`<h3>⭐ Word of the day</h3><p class="sub">Which level should your word of the day be?</p><div class="packs">
    ${row("A1", "Beginner — everyday basics")}${row("A2", "Elementary — more everyday topics")}${row("B1", "Intermediate — work, society, opinions")}</div>`); }

/* --- the motivation card on the home screen --- */
function funCard(){ const xp = xpTotal(), L = levelInfo(xp), c = challenge(), nb = Object.keys(ST.badges || {}).length;
  return `<div class="card funCard">
    <div class="row" onclick="go('badges')" style="cursor:pointer"><div class="lvBadge">${L.n}</div><div class="grow"><div style="font-weight:800">${L.name}</div>
      <div class="bar" style="margin-top:6px"><i style="width:${L.p}%"></i></div><div class="sub" style="font-size:.78rem;margin-top:4px">${L.next ? `${L.need} points to ${LEVELS[L.i + 1][1]}` : "Top level reached!"} · 🏅 ${nb} badge${nb === 1 ? "" : "s"} ›</div></div></div>
    ${c.done ? "" : `<div class="wkCh"><div class="row"><span style="font-size:1.3rem">${c.done ? "🏆" : c.ico}</span><div class="grow"><div style="font-weight:700;font-size:.9rem">Weekly challenge: ${c.text}</div>
      <div class="sub" style="font-size:.78rem">${c.done ? `Done! +${CHALLENGE_BONUS} points` : `${c.val} of ${c.goal} · +${CHALLENGE_BONUS} points · new challenge every Monday`}</div></div></div>
      <div class="bar" style="margin-top:6px"><i style="width:${c.val * 100 / c.goal}%"></i></div></div>`}</div>`; }

/* --- check for new levels, badges, goals; one popup at a time --- */
const FUN_SCREENS = ["home", "words", "category", "today", "learned", "bookmarks", "grammar", "quizhub", "settings", "badges", "leaderboard", "reading", "exam"];
function funCheck(){ if (typeof cur !== "function" || !FUN_SCREENS.includes(cur().s) || sheetOpen || window.__noFun) return;   // __noFun: set by tests of other features
  if (FREEZE_OFFER) return freezeSheet();
  const d = todayStr(), xp = xpTotal(), L = levelInfo(xp);
  const first = !ST.badges; ST.badges = ST.badges || {};
  const fresh = BADGES.filter(b => !ST.badges[b[0]] && (() => { try { return b[4](); } catch (e) { return false; } })());
  fresh.forEach(b => ST.badges[b[0]] = d);
  const freshPts = fresh.reduce((a, b) => a + badgePts(b[0]), 0);
  if (!first && freshPts) addXP(freshPts);
  if (first || ST.flags.lvl === undefined){ ST.flags.lvl = L.i; save(); render(); return; }   // first start with this version: no flood of popups
  const ids = todayWords(), done = ids.filter(isLearned).length;
  if (ids.length && done >= ids.length && ST.flags.goalDay !== d){ ST.flags.goalDay = d; addXP(GOAL_BONUS); save(); SFX.celebrate();
    return toast(`🎯 Daily goal reached! +${GOAL_BONUS} points`); }
  const c = challenge(); if (c.val >= c.goal && !c.done){ wkState().done = weekStart(); const newBg = !ST.badges.wk1; addXP(CHALLENGE_BONUS + (newBg ? badgePts("wk1") : 0)); ST.badges.wk1 = ST.badges.wk1 || d; save();
    return celebrateSheet("🏆", "Weekly challenge done!", c.text + (newBg ? ` · New badge: <b>Challenge done</b> (+${badgePts("wk1")})` : ""), `+${CHALLENGE_BONUS + (newBg ? badgePts("wk1") : 0)} points`); }
  if (L.i > ST.flags.lvl){ ST.flags.lvl = L.i; save(); return celebrateSheet("⬆️", "Level up!", `You are now <b>${L.name}</b>.`, `Level ${L.n}`); }
  if (L.i < ST.flags.lvl) ST.flags.lvl = L.i;
  if (fresh.length){ save(); const b = fresh[0];
    return celebrateSheet(b[1], "New badge!", `<b>${b[2]}</b> — ${b[3]}.${fresh.length > 1 ? ` And ${fresh.length - 1} more.` : ""}`, `+${freshPts} points<div><span class="link" style="font-size:.9rem" onclick="closeSheet();go('badges')">See all badges ›</span></div>`); } }
function celebrateSheet(ico, title, text, big){ SFX.celebrate(); confetti();
  openSheet(`<div style="text-align:center"><div style="font-size:3.4rem">${ico}</div><h3>${title}</h3><p class="sub">${text}</p><div class="skBonus" style="font-size:1.5rem">${big}</div>
    <button class="btn full" style="margin-top:14px" onclick="closeSheet()">Great!</button></div>`); }

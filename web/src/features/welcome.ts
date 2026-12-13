import { GOOGLE_G } from "../cloud/account";
import { FIREBASE, SES, cloudOn } from "../cloud/session";
import { LESSONS } from "../content/grammar";
import { WORDS } from "../content/parse";
import { READING } from "../content/reading";
import { LOGO_SVG } from "../core/config";
import { $, esc, shuffle } from "../core/dom";
import { learnedCount } from "../core/lexicon";
import { native } from "../core/native";
import { xpTotal } from "../core/points";
import { STACK, cur, render, setSTACK } from "../core/router";
import { SFX } from "../core/sound";
import { S, ST, save } from "../core/state";
import { ICON, toast } from "../core/ui";
import { expose, exposeVar } from "../core/bridge";
import { VALUE, act } from "../core/act";

/* ---------- Welcome screen for new learners (content v38) ----------
   Shown once, the first time someone with no progress opens the app: 1) sign in / create account / skip,
   2) name, German level (or a 20-question level test), new words per day, 3) home screen cards.
   ST.profile = {name, lv}; S().myLv = the learner's level (today's words start there). ST.flags.welcomed = done. */
const LV_NAMES: any = {A1: ["A1 · Beginner", "I'm just starting with German"], A2: ["A2 · Elementary", "I know the basics and simple sentences"],
  B1: ["B1 · Intermediate", "I can talk about everyday things"]};
let WD: any = null;
   // the answers while the welcome screen is open
function needsWelcome(){ return !window.__noWelcome && !ST.flags.welcomed && !learnedCount() && !ST.quiz.taken && !xpTotal() && !(typeof SES !== "undefined" && SES); }
export function welcomeCheck(){ if (needsWelcome()) setSTACK([{s: "welcome", step: 1}]); }
function wdInit(){ if (!WD) WD = {name: (ST.profile && ST.profile.name) || "", lv: (ST.profile && ST.profile.lv) || "", daily: S().daily || 10}; return WD; }
export function vWelcome(c: any){ const d = wdInit();
  if (c.step === 1 && typeof SES !== "undefined" && SES){   // signed in from the welcome screen
    if (learnedCount() || xpTotal()) { welcomeDone(true); return ""; }   // an account with progress: straight to the app
    c.step = 2; if (!d.name && SES.name) d.name = SES.name; }
  const dots = `<div class="wDots">${[1, 2, 3].map(i => `<i class="${i === c.step ? "on" : ""}"></i>`).join("")}</div>`;
  if (c.step === 1){ const google = native && native.googleSignIn && typeof cloudOn === "function" && cloudOn() && FIREBASE.webClientId;
    return `<div class="welcome">${dots}<svg class="wLogo" viewBox="28 26 146 160">${LOGO_SVG.replace(/font-family="J"/g, 'font-family="Plus Jakarta Sans"')}</svg>
      <h1>Willkommen! 👋</h1><p class="sub">Learn German in simple English, from A1 to B1. Free, and most of it works offline.</p>
      <div class="wBtns">${google ? `<button class="btn full gbtn" ${act("click", ["googleStart"])}>${GOOGLE_G}Continue with Google</button>` : ""}
        ${typeof cloudOn === "function" && cloudOn() ? `<button class="btn full ${google ? "ghost" : ""}" ${act("click", ["authSheet", "up"])}>Create account with email</button>
        <p class="sub" style="text-align:center;margin:10px 0 0">Already have an account? <span class="link" ${act("click", ["authSheet", "in"])}>Sign in</span></p>` : ""}
        <button class="btn ghost full" style="margin-top:14px" ${act("click", ["wStep", 2])}>Skip for now</button>
        <p class="sub" style="text-align:center;font-size:.8rem;margin-top:8px">An account keeps your progress safe online. You can also create one later in Settings.</p></div>
      ${wFeatures()}</div>`; }
  if (c.step === 2){ const lvRow = (lv: any) => `<div class="pack ${d.lv === lv ? "on" : ""}" ${act("click", ["wLv", String(lv)])}><span class="radio"></span><div class="grow"><b>${LV_NAMES[lv][0]}</b><span>${LV_NAMES[lv][1]}</span></div></div>`;
    return `<div class="welcome">${dots}<h2>About you</h2>
      <label class="wLab">What should we call you?</label><input class="inp" id="wName" maxlength="30" placeholder="Your first name (optional)" value="${esc(d.name)}" ${act("input", ["wdName", VALUE])}>
      <label class="wLab">Your German level</label><div class="packs">${["A1", "A2", "B1"].map(lvRow).join("")}</div>
      <button class="wTest" ${act("click", ["ltStart"])}><span>🤔</span><span class="grow"><b>Not sure? Take a short test</b><span>20 grammar questions, 20 seconds each. We suggest your level.</span></span><span class="chev">›</span></button>
      <label class="wLab">New words per day</label><div class="seg">${[5, 10, 15, 20].map(n => `<button class="${d.daily === n ? "on" : ""}" ${act("click", ["wdDaily", n])}>${n}</button>`).join("")}</div>
      <div id="wErr"></div>
      <button class="btn full" style="margin-top:18px" ${act("click", ["wNext2"])}>Next</button>
      <button class="btn ghost full" style="margin-top:8px" ${act("click", ["wStep", 1])}>Back</button></div>`; }
  return `<div class="welcome">${dots}<h2>Your home screen</h2><p class="sub">What would you like to see every day? You can change this any time in Settings → Home screen.</p>
    <div class="hpick" style="margin-top:14px">${[["hWotd", "⭐ Word of the day", "One new word every day"], ["hTip", "💡 Tipp des Tages", "A short German tip every day"], ["hExam", "🎓 Exam preparation", "Goethe and telc practice"]]
      .map(([k, l, s]) => `<label><input type="checkbox" data-home="${k}" ${S()[k] ? "checked" : ""}><span class="grow">${l}<small>${s}</small></span></label>`).join("")}</div>
    <button class="btn gold full" style="margin-top:18px" ${act("click", ["welcomeDone"])}>Start learning 🚀</button>
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["wStep", 2])}>Back</button></div>`; }
// what the app has (the numbers come from the app's own content)
function wFeatures(){ const round = (n: any) => n >= 1000 ? (Math.floor(n / 100) * 100).toLocaleString("en") + "+" : n >= 50 ? Math.floor(n / 10) * 10 + "+" : String(n);
  const f = [["📚", round(WORDS.length) + " words", "with articles, plurals, examples and sound"], ["📝", round(Object.keys(LESSONS).length) + " grammar lessons", "explained in simple English"],
    ["🎯", "Quizzes", "articles, words, grammar and a picture quiz"], ["📖", round(READING.length) + " stories", "with questions and read aloud"],
    ["🎓", "Exam practice", "Goethe and telc A1–B1: Lesen, Hören, Schreiben, Sprechen"], ["🔍", "Offline dictionary", "look up any word, even without internet"],
    ["🔥", "Streaks and badges", "daily goals, levels and weekly challenges"], ["🏆", "Leaderboard", "learn together with other learners"]];
  return `<div class="wFeat">${f.map(([i, h, s]) => `<div><span>${i}</span><b>${h}</b><small>${s}</small></div>`).join("")}</div>`; }
function wStep(n: any){ cur().step = n; render(); window.scrollTo(0, 0); }
function wLv(lv: any){ WD.lv = lv; render(); }
function wNext2(){ if (!WD.lv){ $("#wErr").innerHTML = `<div class="err">Choose your level, or take the short test.</div>`; return; } wStep(3); }
function welcomeDone(back: any){ const d = wdInit();
  document.querySelectorAll<HTMLElement>("[data-home]").forEach((x: any) => S()[x.dataset.home] = x.checked);
  if (!back){ const lv = d.lv || "A1", name = d.name.trim().slice(0, 30);
    ST.profile = {name, lv}; Object.assign(ST.settings, {myLv: lv, examLv: lv, wotdLv: lv, daily: d.daily}); ST.today = null; }
  ST.flags.welcomed = 1; save(); WD = null; setSTACK([{s: "home", tab: "learn"}]); render(); window.scrollTo(0, 0);
  if (!back){ SFX.celebrate(); toast(`Viel Erfolg${ST.profile!.name ? ", " + ST.profile!.name : ""}! 🇩🇪`); } }
/* ---------- level test: 20 grammar questions from the lessons (7 A1, 7 A2, 6 B1), one per topic, 20 seconds each ----------
   No "What does … mean?" word questions: they were too easy to guess (content v39).
   Suggested level = the first level with less than 60 % right (all passed: B1). */
const LT_TOPICS: any = {A1: ["articles", "present", "v2", "plural", "pronouns", "negation", "seinhaben", "irregular", "modal", "separable", "questions", "imperative", "akkusativ"],
  A2: ["perfekt", "reflexive", "subclause", "dativ", "prepositions", "comparison", "praeteritum"],
  B1: ["passive", "connectors", "relative", "futur", "konjunktiv", "genitiv", "adjendings"]};
const LT_PLAN: any = {A1: 7, A2: 7, B1: 6};
   // grammar questions per level
const LT_SECS = 20;
let LT: any = null, LT_T: any = null;
function ltQuestions(){ const qs = [];
  for (const lv of ["A1", "A2", "B1"]){ const ng = LT_PLAN[lv];
    const gram = shuffle(LT_TOPICS[lv].filter((t: any) => (LESSONS as any)[t]).flatMap((t: any) => (LESSONS as any)[t].quiz.filter((q: any) => q.options && q.options.includes(q.a)).map((q: any) => ({lv, q: q.q, options: shuffle(q.options.slice()), a: q.a, topic: t}))));
    const used = new Set(); for (const g of gram){ if (qs.filter(x => (x as any).lv === lv).length >= ng) break; if (used.has((g as any).topic)) continue; used.add((g as any).topic); qs.push(g); } }
  return qs; }
/* 20-second timer: time up counts like "I don't know" */
function ltTimer(){ ltStop(); if (!LT || LT.i >= LT.qs.length || LT.picked !== null) return;
  LT_T = {left: LT_SECS * 1000, last: performance.now(), h: setInterval(ltTick, 100)}; }
function ltStop(){ if (LT_T){ clearInterval(LT_T.h); LT_T = null; } }
function ltTick(){ if (!LT_T) return; const now = performance.now();
  if (!document.hidden && cur().s === "lvtest") LT_T.left -= now - LT_T.last;   // pause while the app is in the background
  LT_T.last = now; const left = Math.max(0, LT_T.left), bar = $("#ltBar"), num: any = $("#ltSec");
  if (!bar || cur().s !== "lvtest"){ ltStop(); return; }
  bar.style.width = (left / (LT_SECS * 10)) + "%"; num.textContent = Math.ceil(left / 1000);
  $("#ltTimer").classList.toggle("low", left <= 5000);
  if (left <= 0){ ltStop(); SFX.timeUp(); ltPick(-1, true); } }
function ltStart(){ LT = {qs: ltQuestions(), i: 0, right: {A1: 0, A2: 0, B1: 0}, picked: null}; STACK.push({s: "lvtest"}); render(); ltTimer(); }
export function vLvTest(){ if (!LT) return (STACK.pop(), vWelcome(cur()));
  if (LT.i >= LT.qs.length) return ltResult();
  const q = LT.qs[LT.i], n = LT.qs.length, p = LT.picked;
  return `<div class="top"><div class="hdr"><button class="iconBtn" ${act("click", ["ltQuit"])} aria-label="Back">${ICON.back}</button><h2>Level test</h2></div>
      <div class="sub" style="padding-left:48px">Question ${LT.i + 1} of ${n}</div></div><div class="wrap">
    <div class="bar" style="margin-bottom:12px"><i style="width:${LT.i * 100 / n}%"></i></div>
    <div class="timer ${LT.timeUp ? "low" : ""}" id="ltTimer"><span class="tclock">⏱</span><div class="tbar"><i id="ltBar" style="width:${p === null ? 100 : 0}%"></i></div><b id="ltSec">${p === null ? LT_SECS : 0}</b></div>
    ${LT.timeUp ? `<p class="sub" style="text-align:center;margin:0 0 8px;color:var(--bad);font-weight:700">⏰ Time's up!</p>` : ""}
    <div class="card"><div class="ltQ">${esc(q.q)}</div>
      ${q.options.map((o: any, oi: any) => `<button class="rqO ${p === null ? "" : o === q.a ? "ok" : oi === p ? "bad" : "dim"}" ${p !== null ? "disabled" : ""} ${act("click", ["ltPick", (oi)])}>${esc(o)}</button>`).join("")}
      <button class="link" style="margin-top:12px;background:none;border:0;font:inherit" ${p !== null ? "disabled" : ""} ${act("click", ["ltPick", -1])}>I don't know</button></div>
    <p class="sub" style="text-align:center;font-size:.8rem">Don't guess: “I don't know” gives a better result.</p></div>`; }
function ltPick(oi: any, timeUp: any){ if (!LT || LT.picked !== null) return; ltStop(); const q = LT.qs[LT.i]; LT.picked = oi; LT.timeUp = !!timeUp;
  if (oi >= 0 && q.options[oi] === q.a){ LT.right[q.lv]++; SFX.right(); } else if (oi >= 0) SFX.wrong();
  render(); setTimeout(() => { if (!LT || cur().s !== "lvtest") return; LT.i++; LT.picked = null; LT.timeUp = false; render(); ltTimer(); }, timeUp ? 1200 : oi < 0 ? 150 : 700); }
function ltLevel(){ const of: any = (lv: any) => LT.qs.filter((q: any) => q.lv === lv).length, ok: any = (lv: any) => LT.right[lv] >= 0.6 * of(lv);
  return !ok("A1") ? "A1" : !ok("A2") ? "A2" : "B1"; }
function ltResult(){ const lv = ltLevel(), of: any = (l: any) => LT.qs.filter((q: any) => q.lv === l).length, all: any = Object.values(LT.right).reduce((a, b) => (a as any) + (b as any), 0);
  const why: any = {A1: LT.right.A1 >= 0.6 * of("A1") ? "" : "Start from the beginning — the basics come quickly.",
    A2: "You know most A1 basics. A2 is the right next step.", B1: LT.right.B1 >= 0.6 * of("B1") ? "Great! You already know a lot — B1 is the highest level in this app." : "You know A1 and A2 well. Continue with B1."}[lv] || "Start from the beginning — the basics come quickly.";
  return `<div class="top"><div class="hdr"><button class="iconBtn" ${act("click", ["ltQuit"])} aria-label="Back">${ICON.back}</button><h2>Your result</h2></div></div><div class="wrap">
    <div class="card" style="text-align:center"><div style="font-size:3rem">🎯</div><div class="sub">${all} of ${LT.qs.length} right</div>
      <div class="ltLv">${lv}</div><b>${LV_NAMES[lv][0]}</b><p class="sub">${why}</p>
      <div class="ltBars">${["A1", "A2", "B1"].map(l => `<div><span>${l}</span><div class="bar"><i style="width:${LT.right[l] * 100 / of(l)}%"></i></div><span>${LT.right[l]}/${of(l)}</span></div>`).join("")}</div>
      <p class="sub" style="font-size:.78rem">This is a short guide, not an official exam result.</p></div>
    <button class="btn gold full" ${act("click", ["ltUse", String(lv)])}>Use ${lv}</button>
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["ltQuit"])}>Choose myself</button></div>`; }
function ltUse(lv: any){ ltStop(); wdInit().lv = lv; LT = null; STACK.pop(); render(); }
function ltQuit(){ ltStop(); LT = null; STACK.pop(); render(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const wdName = (v: string) => { WD.name = v; };
const wdDaily = (n: number) => { WD.daily = n; render(); };
expose({ wdName, wdDaily, wStep, wLv, wNext2, welcomeDone, ltQuestions, ltTimer, ltStart, ltPick, ltLevel, ltUse, ltQuit });
exposeVar("WD", () => WD, (v: any) => { WD = v; });
exposeVar("LT", () => LT, (v: any) => { LT = v; });
exposeVar("LT_T", () => LT_T, (v: any) => { LT_T = v; });

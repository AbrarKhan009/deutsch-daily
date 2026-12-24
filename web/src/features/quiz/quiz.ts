import type { Quiz } from "../../types";
import { GRAMMAR_GROUPS, LESSONS } from "../../content/grammar";
import { WORDS } from "../../content/parse";
import { storyTitle, storyWords } from "../reading";
import { TRICK_GROUPS } from "../../content/tricks";
import { $, esc, shuffle } from "../../core/dom";
import { CAT, LESSON_TOPICS, W, hasLesson, todayWords } from "../../core/lexicon";
import { addXP, quizFull, quizMult, quizSecs, timeLimit } from "../../core/points";
import { STACK, go, render, restoreView, setSTACK } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakDe } from "../../core/speech";
import { S, ST, save, todayStr } from "../../core/state";
import { cnt, markDay } from "../../core/streak";
import { ICON, confetti, openSheet, sheetOpen, toast } from "../../core/ui";
import { BM_SEL, bmBtn, bmIds } from "../bookmarks";
import { canSpeak, isPicQ, optText, picFoot, picMark, picOpts, picQs, picQuestion } from "../pictures";
import { funQuiz } from "../progress";
import { PERSONS, REG_VERBS, lessonQs, qArticle, qConj, qDeEn, qEnDe, qGap, qOpp, qWordId, vocabQs } from "./questions";
import { reviewQs, srsAnswer, srsDue } from "../review";
import { TRICK, bDraw, buildView, prepSvg, tBest, tenseTip, trickGroupQs, trickQs } from "../tricks";
import { expose, exposeVar } from "../../core/bridge";
import { act, THIS } from "../../core/act";

const quizShare = (right: any) => Math.round(quizFull(qz().qs.length) * quizMult(qz().secs == null ? quizSecs() : qz().secs) * right / qz().qs.length);
const quizXP = () => quizShare(qz().score);
/* ---------- QUIZ ---------- */
let QZ: Quiz | null = null;
function startQuiz(type: any, id: any){ const n = S().qlen; let qs = [], title = "Quiz";
  const nouns = WORDS.filter(w => w.type === "n" && w.pl !== "PL");
  if (type === "article"){ title = "der · die · das"; qs = shuffle(nouns).slice(0, n).map(qArticle); }
  else if (type === "vocab"){ title = "Vocabulary quiz"; qs = vocabQs(WORDS, n); }
  else if (type === "meaning"){ title = "Word meanings"; qs = shuffle(WORDS).slice(0, n).map(w => Math.random() < .5 ? qDeEn(w) : qEnDe(w)); }
  else if (type === "opp"){ title = "Opposites"; qs = shuffle(WORDS.filter(w => w.rel.startsWith("≠"))).slice(0, n).map(qOpp); }
  else if (type === "gap"){ title = "Fill the gap"; qs = shuffle(WORDS).map(qGap).filter(Boolean).slice(0, n); }
  else if (type === "conj"){ title = "Conjugation quiz"; const all: any = []; REG_VERBS.forEach(v => PERSONS.forEach((_p, i) => all.push([v, i]))); qs = shuffle<[any, number]>(all).slice(0, n).map(([v, i]) => qConj(v, i)); }
  else if (["pics","picword","wordpic","piclisten"].includes(type)){ title = "Picture quiz"; qs = picQs(type, n); }
  else if (type === "lesson"){ title = LESSON_TOPICS[id].title; qs = lessonQs(id); }
  else if (type === "trick"){ title = TRICK[id].title; qs = trickQs(TRICK[id], n); }
  else if (type === "trickgrp"){ const g = TRICK_GROUPS.find(x => x.id === id); title = g!.name + " · mix"; qs = trickGroupQs(g, n); }
  else if (type === "group"){ const g = GRAMMAR_GROUPS.find(x => x.id === id); title = g!.name + " · mix";
    qs = shuffle(g!.topics.filter(t => hasLesson(t.id)).flatMap(t => lessonQs(t.id))).slice(0, Math.max(n, 5)); }
  else if (type === "cat"){ title = CAT[id].name; qs = vocabQs(CAT[id].words.map(i => W[i]), n); }
  else if (type === "today"){ title = "Today's words"; qs = vocabQs(todayWords().map(i => W[i]), n); }
  else if (type === "story"){ title = "Words: " + storyTitle(id); qs = vocabQs(storyWords(id), n); }
  else if (type === "level"){ title = `${id} words`; qs = vocabQs(WORDS.filter(w => w.lvl === id), n); }
  else if (type === "bookmarks"){ const sel = (BM_SEL && BM_SEL.length >= 4 ? BM_SEL : bmIds()).filter((i: any) => W[i]); title = "My bookmarks"; qs = vocabQs(sel.map((i: any) => W[i]), n); }
  else if (type === "review"){ title = "Smart review"; qs = reviewQs(); }
  else if (type === "learned"){ title = "Review"; qs = vocabQs(Object.keys(ST.learned).filter(i => W[i]).map(i => W[i]), n); }
  else if (type === "mixed"){ title = "Mixed quiz"; const g = Object.keys(LESSONS).flatMap(lessonQs);
    const cj = shuffle(REG_VERBS).slice(0, 2).map(v => qConj(v, Math.floor(Math.random()*PERSONS.length)));
    qs = shuffle([...vocabQs(WORDS, Math.ceil(n*.6)), ...shuffle(g).slice(0, Math.floor(n*.3)), ...cj]).slice(0, n); }
  else if (type === "saved" || type === "wrong"){ title = type === "saved" ? "Saved questions" : "Wrong answers"; qs = (type === "wrong" ? byMisses(shuffle(ST.wrong) as { key: string }[]) : shuffle(ST.saved)).map(q => Object.assign({}, q, {options:shuffle((q as any).options)})); }
  if (!qs.length){ toast("No questions available yet"); return; }
  QZ = {type, id, title, qs, i:0, score:0, answered:false, secs: quizSecs()};
  go("quiz"); }
export function vQuiz(){ const q = qz().qs[qz().i]; const saved = ST.saved.some(x => (x as any).key === q.key);
  const isArt = q.kind === "art";
  const qq = isArt && !q.lesson ? `<span class="${S().colors?"":""}">${esc(q.q)}</span>` : esc(q.q);
  const low = q.kind !== "build" && picOpts(q);   // picture answers: placed low, near the thumb
  return `${low ? `<div class="picScreen">` : ""}<div class="qtop"><button class="iconBtn" ${act("click", ["quitQuiz"])} aria-label="Close">${ICON.close}</button>
    <div class="qprog"><div class="bar"><i style="width:${qz().i*100/qz().qs.length}%"></i></div></div><div class="qcount">${qz().i+1}/${qz().qs.length}</div>
    <button class="iconBtn star ${saved?"on":""}" ${act("click", ["toggleSave", THIS])} aria-label="Save question">${ICON.star}</button></div>
    ${S().timer ? `<div class="timer" id="timer"><span class="tclock">⏱</span><div class="tbar"><i id="tbar"></i></div><b id="tsec">${timeLimit()}</b></div>` : ""}
    ${q.kind === "build" ? buildView(q) : `<div class="qcard"><div class="qsub">${esc(q.sub)}</div>${q.scene ? `<div class="pScene qScene">${prepSvg(q.scene)}</div>` : ""}${isPicQ(q) ? picQuestion(q) : `<div class="qq">${qq}</div>`}${q.hint?`<div class="qhint">${esc(q.hint)}</div>`:'<div class="qhint"></div>'}</div>
    <div class="opts ${isArt && (q.options as any).length===3 && !q.lesson ? "artOpts":""}${picOpts(q) ? "picOpts" : ""}">${(q.options as any).map((o: any, i: any) => `<button class="opt${/^(der|die|das)$/.test(o) ? " o-" + o : ""}" data-i="${i}" ${act("click", ["answer", (i)])}>${esc(o)}</button>`).join("")}</div>${low ? picFoot(q) : ""}
    <div class="fb" id="fb"></div>`}${low ? "</div>" : ""}`; }
// "Danke schön! = Thank you very much!" already ends with a sign: no second full stop after it ("..." stays)
const oneStop = (s: unknown) => String(s).replace(/(^|[^.])([.!?…])\.(?!\.)/g, "$1$2");
export function answer(i: any){ if (qz().answered) return; qz().answered = true; stopTimer();
  const q = qz().qs[qz().i], timeout = i < 0, pick = timeout ? null : typeof i === "string" ? i : (q.options as any)[i], ok = !timeout && (pick === q.a || ((q.alt || []) as any).includes(pick));
  document.querySelectorAll<HTMLElement>(".opt").forEach((b, j) => { const o = (q.options as any)[j];
    if (o === q.a) b.classList.add("ok"); else if (j === i) b.classList.add("bad"); else b.classList.add("dim"); });
  if (ok){ qz().score++; ((qz().ok = qz().ok || []) as any).push(q.key); SFX.right(); if (isPicQ(q)) picMark(q); dropWrong(q.key); }
  else { if (timeout) SFX.timeUp(); else SFX.wrong(); addWrong(q); }
  if (qz().type === "review"){ const wid = qWordId(q); if (wid) srsAnswer(wid, ok); }
  save();
  const fb = $("#fb"); fb.className = "fb " + (ok ? "good" : "wrong");
  const title = ok ? "✓ Correct!" : timeout ? "⏰ Time's up!" : "✗ Wrong";
  const wid = qWordId(q), spk = isPicQ(q) && canSpeak();
  fb.innerHTML = `<div class="ttl">${title}${wid || spk ? `<span class="fbBtns">${wid ? bmBtn(wid) : ""}${spk ? `<button class="spk" ${act("click", ["qzSpeak"])} aria-label="Listen">🔊</button>` : ""}</span>` : ""}</div>
    <div class="ans">${ok ? `Your answer: <b>${esc(optText(q, pick))}</b>` : `Your answer: <b style="color:var(--bad)">${timeout ? "— (no answer)" : esc(optText(q, pick))}</b><br>Correct answer: <b style="color:var(--ok)">${esc(optText(q, q.a))}</b>`}</div>
    ${q.full ? `<div class="sent"><div class="de">${esc(q.full)}</div>${q.tr ? `<div class="en">🇬🇧 ${esc(q.tr)}</div>` : ""}</div>` : ""}
    <div class="why">${esc(oneStop(q.explain))}</div>${ok ? "" : tenseTip(q, pick)}${!ok && missCount(String(q.key)) >= 2 ? `<div class="mxWarn">⚠️ You got this wrong <b>${missCount(String(q.key))} times</b>. It is at the top of your wrong answers.</div>` : ""}
    <button class="btn full" ${act("click", ["nextQ"])}>${qz().i + 1 < qz().qs.length ? "Next" : "See result"}</button>`;
  if (q.kind === "build"){ bDraw(); const ba = $("#bAns"); if (ba) ba.classList.add(ok ? "ok" : "bad"); }
  requestAnimationFrame(() => fb.classList.add("show")); }
const softWin = () => Math.min(10, Math.floor(timeLimit() / 2));
    // soft ticks + red bar
const urgentWin = () => Math.min(5, Math.ceil(timeLimit() / 3));
    // loud ticks + pulse
let TMR: any = null;
export function startTimer(){ stopTimer(); if (!S().timer || !QZ || qz().answered) return;
  TMR = {left: timeLimit() * 1000, last: performance.now(), sec: timeLimit(), h: setInterval(tickTimer, 100)}; }
export function stopTimer(){ if (TMR){ clearInterval(TMR.h); TMR = null; } }
function tickTimer(){ if (!TMR) return; const now = performance.now();
  if (!document.hidden && !sheetOpen) TMR.left -= now - TMR.last;   // pause while app is hidden or a sheet is open
  TMR.last = now;
  const left = Math.max(0, TMR.left), sec = Math.ceil(left / 1000);
  const bar = $("#tbar"), num: any = $("#tsec"), box = $("#timer");
  if (!bar){ stopTimer(); return; }
  bar.style.width = (left / (timeLimit() * 10)) + "%";
  if (sec !== TMR.sec){ TMR.sec = sec; num.textContent = sec;
    if (sec <= urgentWin() && sec > 0){ SFX.tickUrgent(); box.classList.add("pulse"); setTimeout(() => box && box.classList.remove("pulse"), 250); }
    else if (sec <= softWin() && sec > 0) SFX.tick(); }
  box.classList.toggle("low", sec <= softWin());
  if (left <= 0) answer(-1); }
const stripQ = (q: any) => ({key:q.key, kind:q.kind, sub:q.sub, q:q.q, hint:q.hint||"", options:q.options.slice(), a:q.a, explain:q.explain, lesson:q.lesson||null, full:q.full||"", tr:q.tr||"", alt:q.alt||[], scene:q.scene||"", src:q.src||null});
const MISS_MAX = 1500;
/** How often a question was answered wrong (quizzes, games, stories, exam). An old entry from before v52 counts as 1. */
export const missCount = (key: string): number => Math.max(ST.wrong.some(x => (x as { key: string }).key === key) ? 1 : 0, ST.miss?.[key] || 0);
/** The "Wrong" list: a missed question goes in once (and its count goes up every time), a right answer takes it out. */
export const addWrong = (q: any) => { const m = ST.miss = ST.miss || {}; m[q.key] = Math.min(9999, (m[q.key] || 0) + 1);
  const keys = Object.keys(m); if (keys.length > MISS_MAX){ const inList = new Set(ST.wrong.map(x => (x as { key: string }).key));   // forget the rarest old mistakes first
    keys.filter(k => !inList.has(k)).sort((a, b) => m[a]! - m[b]!).slice(0, keys.length - MISS_MAX).forEach(k => delete m[k]); }
  if (!ST.wrong.some(x => (x as { key: string }).key === q.key)) ST.wrong.unshift(stripQ(q)); };
/** Most often missed first; the same count keeps the order it had (the newest first in the list, random in a quiz). */
export const byMisses = <T extends { key: string }>(list: T[]): T[] => list.slice().sort((a, b) => missCount(b.key) - missCount(a.key));
export const dropWrong = (key: unknown) => { const k = ST.wrong.findIndex(x => (x as { key: string }).key === key); if (k >= 0) ST.wrong.splice(k, 1); };
function nextQ(){ qz().i++; qz().answered = false; if (qz().i < qz().qs.length){ render(true); return; } finishQuiz(); }
function toggleSave(btn: any){ const q = qz().qs[qz().i]; const k = ST.saved.findIndex(x => (x as any).key === q.key);
  if (k >= 0){ ST.saved.splice(k, 1); btn.classList.remove("on"); toast("Removed from Saved"); }
  else { ST.saved.unshift(stripQ(q)); btn.classList.add("on"); toast("Saved ⭐"); } save(); }
export function quitQuiz(){ if (QZ && qz().i > 0 && !confirmQuit()) return; STACK.pop(); restoreView(); }
function confirmQuit(){ openSheet(`<h3>Leave the quiz?</h3><p class="sub">Your progress in this quiz will be lost.</p>
  <button class="btn full" style="margin-top:16px" ${act("click", ["closeSheet"], ["STACK.pop"], ["restoreView"])}>Leave quiz</button>
  <button class="btn ghost full" style="margin-top:8px" ${act("click", ["closeSheet"])}>Keep going</button>`); return false; }
function finishQuiz(){ const pct: any = Math.round(qz().score*100/qz().qs.length), P = quizPoints();
  const revise = P.fixed && !P.xp && !P.first;   // a fixed quiz done again with nothing new: revision only, no points and it doesn't count as a new quiz
  if (!revise){ ST.quiz.taken++; ST.quiz.pctSum += pct; if (pct === 100) cnt().perfect = (cnt().perfect || 0) + 1; funQuiz(pct); }
  if (qz().type === "trick"){ ST.tricks = ST.tricks || {}; ST.tricks[(qz().id as any)] = Math.max(ST.tricks[(qz().id as any)] || 0, pct); }
  if (qz().type === "lesson"){ ST.lsDone = ST.lsDone || {}; ST.lsDone[(qz().id as any)] = ST.lsDone[(qz().id as any)] || todayStr(); }
  if (qz().type === "review") ST.revDay = todayStr();
  ST.quiz.best = Math.max(ST.quiz.best || 0, pct); addXP(P.xp); markDay(); save();
  STACK[STACK.length-1] = {s:"result", pct, xp: P.xp, perfect: qz().score === qz().qs.length && P.xp > 0, revise, done: qz().type === "lesson" || qz().type === "trick", secs: qz().secs}; render(true);
  setTimeout(() => { const r = $(".bigRing"); if (r) r.style.setProperty("--p", pct); }, 60);
  if (pct >= 70){ SFX.celebrate(); confetti(); } else if (pct >= 40) SFX.done(); else SFX.soft(); }
export function vResult(c: any){ const pct = c.pct; const col = pct >= 70 ? "var(--ok)" : pct >= 40 ? "var(--gold)" : "var(--bad)";
  const msg = pct === 100 ? ["Perfekt! 🏆","Every answer was right."] : pct >= 70 ? ["Sehr gut! 🎉","Great work — keep it up."] : pct >= 40 ? ["Nicht schlecht! 💪","Good effort. Practise a bit more."] : ["Weiter üben! 🌱","Read the lesson again and try once more."];
  const lessonId = qz().type === "lesson" ? qz().id : null;
  return `<div class="result"><div class="bigRing" style="--p:0;--c:${col}"><b><span>${pct}%<small>${qz().score} of ${qz().qs.length}</small></span></b></div>
    <h2>${msg[0]}</h2><p class="sub">${msg[1]}</p>${c.done ? `<div class="lsDoneBox" style="display:inline-block">✓ ${qz().type === "trick" ? "Trick" : "Lesson"} learned</div><br>` : ""}${c.xp ? `<div class="xpGain">+${c.xp} points${c.perfect ? " · all right 🏆" : ""}${c.secs !== 30 ? ` · ${c.secs ? "⏱ " + c.secs + " s" : "no timer"} ×${quizMult(c.secs)}` : ""}</div>` : ""}${c.revise ? `<div class="xpGain rev">↻ Revision · no new points</div>` : ""}
    ${qz().type !== "review" ? `<button class="btn full" style="margin-top:22px" ${act("click", ["retry"])}>Try again</button>` : srsDue().length ? `<button class="btn full" style="margin-top:22px" ${act("click", ["retry"])}>Review more (${srsDue().length} due)</button>` : `<div class="xpGain" style="margin-top:14px">🧠 Review done for today</div>`}
    ${lessonId ? `<button class="btn ghost full" ${act("click", ["STACK.pop"], ["render", true])}>Read lesson</button>` : ""}
    ${ST.wrong.length && qz().type !== "wrong" ? `<button class="btn ghost full" ${act("click", ["toWrongList"])}>Review wrong answers (${ST.wrong.length})</button>` : ""}
    <button class="btn ghost full" ${act("click", ["navTo", "home"])}>Back to home</button></div>`; }
function retry(){ STACK.pop(); startQuiz(qz().type, qz().id); }
// Quizzes whose questions never change (grammar lessons, tricks, mixes of them, saved and wrong questions):
// each question gives points only the first time it is answered right; finishing a lesson or trick gives its bonus once.
const FIXED_QZ = ["lesson", "trick", "group", "trickgrp", "saved", "wrong"];
export const lsDone = (id: any) => !!(ST.lsDone && ST.lsDone[id]);
function quizPoints(){ if (!FIXED_QZ.includes(qz().type)) return {xp: quizXP(), fixed: false};
  ST.paid = ST.paid || {}; const fresh = [...new Set(qz().ok || [])].filter(k => !ST.paid[k]); fresh.forEach(k => ST.paid[k] = 1);
  const first = qz().type === "lesson" ? !lsDone(qz().id) : qz().type === "trick" ? tBest(qz().id) === undefined : fresh.length > 0;
  return {xp: quizShare(fresh.length), fixed: true, first}; }
// Bars animate on result ring
(function(){ try{ CSS.registerProperty({name:"--p", syntax:"<number>", inherits:false, initialValue:"0"}); }catch(e){} })();

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const qzSpeak = () => { const q = QZ && QZ.qs[QZ.i]; if (q) speakDe(q.kind === "pw" ? q.a : q.q); };
export const toWrongList = () => { setSTACK([{s: "home", tab: "wrong"}]); render(true); };
expose({ qzSpeak, toWrongList, startQuiz, answer, nextQ, toggleSave, quitQuiz, finishQuiz, retry, lsDone, dropWrong, missCount });
exposeVar("QZ", () => QZ, (v: any) => { QZ = v; });

/** The running quiz. Call only while a quiz is open. */
export function qz(): Quiz { if (!QZ) throw new Error("No quiz is running"); return QZ; }

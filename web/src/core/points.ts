import { W } from "./lexicon";
import { S, ST, todayStr, weekStart } from "./state";
import { expose } from "./bridge";

   // called when a quiz is finished

/* --- spending points (streak freeze); spent points are taken off the all-time total, not the week --- */
const spentTotal = () => Object.values(ST.spent || {}).reduce((a, b) => a + b, 0);
/* ---------- points (XP) for the leaderboard ---------- */
export const XP = {word: 10, correct: 10, quiz: 20, perfect: 30};
// learning a word: harder levels give more points (A1 10, A2 15, B1 20). Words learned before this rule came (ST.flags.xpLv) were worth 10.
export const WORD_XP: any = {A1: 10, A2: 15, B1: 20};
export const wordXP = (id: any) => ST.learned[id] && ST.learned[id] < (ST.flags.xpLv || 0) ? XP.word : (WORD_XP[(W[id] || {}).lvl] || XP.word);
export function addXP(n: any){ const d = todayStr(); ST.xp.days[d] = (ST.xp.days[d] || 0) + n; }
export const xpTotal = () => Math.max(0, (ST.xp.base || 0) + Object.values(ST.xp.days).reduce((a, b) => a + b, 0) - spentTotal());
// All answers right: 5 questions = 100 points, 10 = 200, 20 = 300 (lengths in between are scaled); fewer right = that share
export const quizFull = (n: any) => n <= 5 ? 20 * n : n <= 10 ? 100 + 20 * (n - 5) : n <= 20 ? 200 + 10 * (n - 10) : 300;
// The question timer changes the points: no timer = fewer points, a shorter time per question = more points (30 s is the normal amount)
const TIME_MULT: any = {0: 0.6, 30: 1, 20: 1.2, 15: 1.4, 10: 1.7, 5: 2};
export const quizMult = (secs: any) => TIME_MULT[secs] || 1;
export const quizSecs = () => S().timer ? timeLimit() : 0;
export function timePtsNote(){ const n = +S().qlen || 10, row = (s: any) => `<span class="${quizSecs() === s ? "on" : ""}">${s ? s + " s" : "No timer"} <b>${Math.round(quizFull(n) * quizMult(s))}</b></span>`;
  return `<div class="tpNote"><div class="sub">Points for a ${n}-question quiz with all answers right. Less time per question = more points:</div><div class="tpRow">${[5, 10, 15, 20, 30, 0].map(row).join("")}</div></div>`; }
export const xpWeek = () => { const w = weekStart(); return Math.max(0, Object.entries(ST.xp.days).filter(([d]) => d >= w).reduce((a, [, n]) => a + n, 0)); };
/* ---------- question timer ---------- */
export const TIME_OPTIONS = [5, 10, 15, 20, 30];
export const timeLimit = () => TIME_OPTIONS.includes(+S().timerSecs) ? +S().timerSecs : 30;

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ spentTotal, XP, wordXP, addXP, xpTotal, quizFull, quizMult, xpWeek });

import type { Category, Word } from "../types";
import { GRAMMAR_GROUPS, LESSONS } from "../content/grammar";
import { WORDS } from "../content/parse";
import { CATEGORIES } from "../content/words";
import { esc, shuffle } from "./dom";
import { S, ST, save, todayStr } from "./state";
import { expose } from "./bridge";

export const W: Record<string, Word> = {};
 WORDS.forEach(w => W[w.id] = w);
export const CAT: Record<string, Category> = {};
 CATEGORIES.forEach(c => CAT[c.id] = c);
export const GENDER = {der:"masculine", die:"feminine", das:"neuter"};
export const TYPE = {n:"noun", v:"verb", a:"adjective", p:"phrase", d:"adverb", c:"linking word", q:"number / quantity", w:"small word"};
export const label = (w: any) => w.type === "n" ? w.art + " " + w.de : w.de;
export function gw(w: any){ return w.type === "n" ? `<span class="g-${w.pl === "PL" ? "pl" : w.art}"><span class="art">${w.art}</span> ${esc(w.de)}</span>` : esc(w.de); }
export function relHtml(w: any){ if (!w.rel) return ""; const opp = w.rel.startsWith("≠"); return `<div class="wrel">${opp?"Opposite":"Similar"}: <b>${esc(w.rel.slice(1).trim())}</b></div>`; }
function senses(s: any){ return s.toLowerCase().replace(/\(.*?\)/g,"").split(/[,;/]/).map((x: any) => x.replace(/^to /,"").trim()).filter(Boolean); }
export function sameMeaning(a: any, b: any){ const A = senses(a); return senses(b).some((x: any) => A.includes(x)); }
export const LESSON_TOPICS: any = {};
 GRAMMAR_GROUPS.forEach(g => g.topics.forEach(t => { t.group = g.id; LESSON_TOPICS[t.id] = t; }));
export const hasLesson = (id: any) => !!(LESSONS as any)[id];
export const isLearned = (id: any) => !!ST.learned[id];
export const learnedCount = () => Object.keys(ST.learned).filter(id => W[id]).length;
export function todayWords(){ const d = todayStr();
  if (!ST.today || ST.today.date !== d || ST.today.n !== S().daily){
    // the learner's level first, then the harder ones, the easier ones last (level A1: A1, A2, B1 as before)
    const lvl: any = {A1:0, A2:1, B1:2}, me = lvl[S().myLv] || 0, rank = (w: any) => lvl[w.lvl] >= me ? lvl[w.lvl] - me : 3 + me - lvl[w.lvl];
    const pool = shuffle(WORDS.filter(w => !isLearned(w.id))).sort((a,b) => rank(a) - rank(b));
    ST.today = {date:d, n:S().daily, ids:pool.slice(0, S().daily).map(w => w.id)}; save(); }
  return ST.today.ids.filter(id => W[id]); }
export function catProgress(c: any){ const n = c.words.filter(isLearned).length; return {n, t:c.words.length, p:Math.round(n*100/c.words.length)}; }
export function artColor(s: any){ return String(s).replace(/^(der|die|das)\b/, m => `<span class="c-${m}" style="font-weight:800">${m}</span>`); }

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ W, CAT, label, sameMeaning, hasLesson, isLearned, learnedCount, todayWords });

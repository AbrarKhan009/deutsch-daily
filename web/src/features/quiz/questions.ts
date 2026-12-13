import type { Word } from "../../types";
import { LESSONS } from "../../content/grammar";
import { LESSON_TR } from "../../content/lessons_tr";
import { WORDS } from "../../content/parse";
import { shuffle } from "../../core/dom";
import { GENDER, LESSON_TOPICS, W, label, sameMeaning } from "../../core/lexicon";
import { expose } from "../../core/bridge";

/* ---------- QUESTION GENERATORS ---------- */
const SUFFIX = [[/(ung|heit|keit|schaft|ion|tät)$/, "die", "Nouns ending in -ung, -heit, -keit, -schaft, -ion or -tät are always feminine."],
  [/(chen|lein)$/, "das", "Nouns ending in -chen or -lein are always neuter."],
  [/(ment|um)$/, "das", "Most nouns ending in -ment or -um are neuter."],
  [/(ling|ismus)$/, "der", "Nouns ending in -ling or -ismus are masculine."]];
export function qArticle(w: any){ return withEx(w, qArticle0(w)); }
function qArticle0(w: any){ let tip = ""; for (const [re, a, t] of SUFFIX) if ((re as any).test(w.de) && a === w.art){ tip = " Tip: " + t; break; }
  return {key:"art:"+w.id, kind:"art", sub:"der, die or das?", q:w.de, hint:w.en, options:["der","die","das"], a:w.art,
    explain:`${w.de} is ${(GENDER as any)[w.art]}, so it is “${w.art} ${w.de}”.${w.pl!=="–"&&w.pl!=="PL"?` Plural: die ${w.pl}.`:""}${tip}`}; }
function distract(w: any, n: any, key: any, filter: (x: Word) => boolean = ()=>true){ const used = new Set([key(w)]); const out = [], picked = [];
  for (const x of shuffle(WORDS.filter(x => x.id !== w.id && x.type === w.type && filter(x))).concat(shuffle(WORDS.filter(x => x.id !== w.id && x.type !== w.type)))){
    const k = key(x); if (used.has(k) || [w, ...picked].some(y => sameMeaning(x.en, y.en))) continue; used.add(k); picked.push(x); out.push(k); if (out.length >= n) break; }
  return out; }
export function qDeEn(w: any){ return withEx(w, qDeEn0(w)); }
function qDeEn0(w: any){ return {key:"de:"+w.id, kind:"mc", sub:"What does this mean?", q:label(w), options:shuffle([w.en, ...distract(w, 3, (x: any) => x.en)]), a:w.en,
  explain:`${label(w)} = ${w.en}.`}; }
export function qEnDe(w: any){ return withEx(w, qEnDe0(w)); }
function qEnDe0(w: any){ return {key:"en:"+w.id, kind:"mc", sub:"How do you say this in German?", q:w.en, options:shuffle([label(w), ...distract(w, 3, label)]), a:label(w),
  explain:`“${w.en}” is ${label(w)}${w.type==="n"?` (${(GENDER as any)[w.art]})`:""}.`}; }
export function qOpp(w: any){ return withEx(w, qOpp0(w)); }
function qOpp0(w: any){ if (!w.rel.startsWith("≠")) return null; const target = w.rel.slice(1).trim();
  const tw = WORDS.find(x => label(x) === target);
  const opts = distract(w, 3, label, (x: any) => label(x) !== target);
  return {key:"op:"+w.id, kind:"mc", sub:"Choose the opposite", q:label(w), hint:w.en, options:shuffle([target, ...opts]), a:target,
    explain:`${label(w)} (${w.en}) is the opposite of ${target}${tw?` (${tw.en})`:""}.`}; }
export function qGap(w: any){ return withEx(w, qGap0(w)); }
function qGap0(w: any){ if (w.type === "p") return null; const re = new RegExp("(^|[^\\wäöüßÄÖÜ])(" + w.de.replace(/[.*+?^${}()|[\]\\]/g,"\\$&") + ")(?=[^\\wäöüßÄÖÜ]|$)");
  if (!re.test(w.ex)) return null;
  const gap = w.ex.replace(re, "$1_____");
  return {key:"gap:"+w.id, kind:"mc", sub:"Fill the gap", q:gap, hint:w.exEn, options:shuffle([w.de, ...distract(w, 3, (x: any) => x.de)]), a:w.de,
    explain:`“${w.de}” means “${w.en}”.`}; }
export function withEx(w: any, q: any){ if (q){ q.full = w.ex; q.tr = w.exEn; } return q; }
export const REG_VERBS = ["wohnen","lernen","machen","spielen","kaufen","arbeiten","brauchen","suchen","hören","kommen","trinken","schreiben","gehen","finden","bezahlen","kosten"];
export const PERSONS = [["ich","e"],["du","st"],["er","t"],["sie (she)","t"],["wir","en"],["ihr","t"],["Sie","en"]];
function conj(v: any, end: any){ const stem = v.slice(0, -2); const extra = /[td]$/.test(stem) && (end === "st" || end === "t") ? "e" : ""; return stem + extra + end; }
export function qConj(v: any, pi: any){ const [p, end] = PERSONS[pi]; const ans = conj(v, end);
  const forms = [...new Set(["e","st","t","en"].map(e => conj(v, e)))];
  const w = WORDS.find(x => x.de === v);
  const why = end === "st" ? "With du the ending is -st" : end === "e" ? "With ich the ending is -e" : end === "en" ? `With ${p} the form is the same as the infinitive` : `With ${p} the ending is -t`;
  return {key:`cj:${v}:${pi}`, kind:"mc", sub:"Conjugate the verb", q:`${p} ___ (${v})`, hint:w?w.en:"", options:shuffle(forms), a:ans,
    full:`${p.replace(" (she)","")} ${ans}`, tr: w ? `${v} = ${w.en}` : "",
    explain:`${why}: ${p.replace(" (she)","")} ${ans}.${/[td]$/.test(v.slice(0,-2)) && (end==="st"||end==="t") ? " The stem ends in -t/-d, so add an extra -e-." : ""}`}; }
export function lessonQs(id: any){ return (LESSONS as any)[id].quiz.map((q: any, i: any) => ({key:`ls:${id}:${i}`, kind: q.options.length === 3 && ["der","die","das"].includes(q.options[0].toLowerCase()) ? "art" : "mc",
  sub:LESSON_TOPICS[id].title, q:q.q, options:shuffle(q.options), a:q.a, explain:q.explain, lesson:id,
  full:((LESSON_TR as any)[id] && (LESSON_TR as any)[id][i] || [])[0] || "", tr:((LESSON_TR as any)[id] && (LESSON_TR as any)[id][i] || [])[1] || ""})); }
export function vocabQs(words: any, n: any){ const gens = [qDeEn, qEnDe, qOpp, qGap, (w: any) => w.type === "n" && w.pl !== "PL" ? qArticle(w) : null];
  const out = []; const seen = new Set();
  for (const w of shuffle(words)){ for (const g of shuffle(gens)){ const q = g(w); if (q && !seen.has(q.key)){ seen.add(q.key); out.push(q); break; } } if (out.length >= n) break; }
  return out; }
// the word a quiz question is about (for the bookmark star), or null for grammar questions
export function qWordId(q: any){ const p = String(q.key || "").split(":"); if (p.length < 2 || ["ls", "cj", "tr", "trb"].includes(p[0])) return null;
  const id = p.slice(p[0] === "trw" ? 2 : 1).join(":"); return W[id] ? id : null; }

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ conj, lessonQs, qWordId });

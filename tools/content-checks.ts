// Content rules: every word, lesson and translation must be complete and well-formed.
import "../web/src/content/index";
import { BAD_REFS, WORDS } from "../web/src/content/parse";
import { CATEGORIES } from "../web/src/content/words";
import { LESSONS } from "../web/src/content/grammar";
import { LESSON_TR } from "../web/src/content/lessons_tr";
import { PUZZLE_WORDS } from "../web/src/content/puzzle";
import type { Word } from "../web/src/types";

interface LessonQ { a: string; options: string[] }
interface Lesson { when?: unknown; table?: unknown; examples: unknown[]; remember?: unknown; mistake?: unknown; quiz: LessonQ[] }

const problems: string[] = [];
const bad = (m: string): void => { problems.push(m); console.log("✗", m); };
let otherForm = 0;

const ADJ_NOUNS = /^(Abgeordnete|Angestellte|Arbeitslose|Auszubildende|Beamte|Bekannte|Behinderte|Deutsche|Erwachsene|Fortgeschrittene|Fremde|Freiwillige|Gefangene|Jugendliche|Kranke|Obdachlose|Reisende|Selbstständige|Verletzte|Verlobte|Verwandte|Vorgesetzte|Vorsitzende)$/;
const seen: Record<string, string> = {};
for (const w of WORDS as (Word & Record<string, string | undefined>)[]) {
  const k = `${w.type} ${w.art} ${w.de}`;
  if (seen[k]) bad(`duplicate: ${k} (${seen[k]} / ${w.cat})`);
  seen[k] = String(w.cat);
  for (const f of ["type", "de", "en", "ex", "exEn", "lvl"]) if (!w[f]) bad(`${w.id}: missing ${f}`);
  if (!"nvapdcqw".includes(w.type)) bad(`${w.id}: bad type ${w.type}`);
  if (w.type === "n" && !["der", "die", "das"].includes(String(w.art))) bad(`${w.id}: bad article`);
  if (w.type === "n" && !w.pl) bad(`${w.id}: missing plural`);
  if (w.type !== "n" && (w.art || w.pl)) bad(`${w.id}: article/plural on non-noun`);
  if (!["A1", "A2", "B1"].includes(w.lvl)) bad(`${w.id}: bad level`);
  if (w.rel && !/^[≠=] /.test(w.rel)) bad(`${w.id}: bad related format`);
  if (w.type === "n" && !w.ex.includes(w.de)) otherForm++;
  if (w.ex && !/[.!?…]$/.test(w.ex.trim())) bad(`${w.id}: example has no end punctuation`);
  if (w.de !== w.de.trim() || w.en !== w.en.trim()) bad(`${w.id}: extra spaces`);
  // adjectival nouns (der Bekannte / die Bekannte) change with the person: the English must say which one
  if (w.type === "n" && ADJ_NOUNS.test(w.de) && !/\((male|man|female|woman)\)/.test(w.en)) bad(`${w.id}: adjectival noun needs (male) or (female) in English`);
}

// sections: a word of another section listed with "@section:word" must exist, and no word twice in one section
for (const r of BAD_REFS) bad(`section ${r} is not a word`);
// (der/die Angestellte, der/die Deutsche … share one id: known, listed in PROJECT_HANDOFF.md; only other repeats are errors)
const idCount: Record<string, number> = {};
for (const w of WORDS) idCount[w.id] = (idCount[w.id] ?? 0) + 1;
for (const c of CATEGORIES) {
  const ids = c.words ?? [], n: Record<string, number> = {};
  if (!ids.length) bad(`section ${c.id}: empty`);
  for (const id of ids) n[id] = (n[id] ?? 0) + 1;
  for (const [id, k] of Object.entries(n)) if (k > (idCount[id] ?? 1)) bad(`section ${c.id}: ${id} twice`);
}

const ens: Record<string, string[]> = {};
for (const w of WORDS) (ens[w.en.toLowerCase()] ??= []).push(w.de);
for (const [e, v] of Object.entries(ens)) if (v.length > 1) console.log(`! same English "${e}": ${v.join(", ")}`);

const lessons = LESSONS as Record<string, Lesson>;
const tr = LESSON_TR as Record<string, string[][] | undefined>;
for (const [id, L] of Object.entries(lessons)) {
  for (const f of ["when", "table", "examples", "remember", "mistake", "quiz"] as const) if (!L[f]) bad(`lesson ${id}: missing ${f}`);
  if (L.examples.length < 4 || L.examples.length > 6) bad(`lesson ${id}: ${L.examples.length} examples`);
  if (L.quiz.length !== 5) bad(`lesson ${id}: ${L.quiz.length} quiz questions`);
  L.quiz.forEach((q, i) => {
    if (!q.options.includes(q.a)) bad(`lesson ${id} q${i}: answer not in options`);
    if (new Set(q.options).size !== q.options.length) bad(`lesson ${id} q${i}: duplicate options`);
  });
  const t = tr[id];
  if (!t || t.length !== L.quiz.length) bad(`lesson ${id}: translations missing`);
  else t.forEach((x, i) => { if (!x[0] || !x[1]) bad(`lesson ${id} q${i}: empty translation`); });
}

// daily word puzzle: 5 letters that are on its keyboard, every word known to the app (for its meaning), none twice
const puzzle = new Set<string>();
for (const p of PUZZLE_WORDS) {
  if (!/^[A-Za-zÄÖÜäöü]{5}$/.test(p)) bad(`puzzle word ${p}: needs 5 letters`);
  if (!WORDS.some(w => w.de === p)) bad(`puzzle word ${p}: not in the word list`);
  if (puzzle.has(p.toLowerCase())) bad(`puzzle word ${p}: twice`);
  puzzle.add(p.toLowerCase());
}

const counts: Record<string, number> = {};
for (const w of WORDS) counts[w.type] = (counts[w.type] ?? 0) + 1;
console.log(`words: ${WORDS.length} in ${CATEGORIES.length} categories`, counts, `· lessons: ${Object.keys(lessons).length} · puzzle words: ${puzzle.size}`);
console.log(`(${otherForm} noun examples use another form of the noun — OK)`);
console.log(problems.length ? `${problems.length} problem(s)` : "all checks passed");
process.exitCode = problems.length ? 1 : 0;

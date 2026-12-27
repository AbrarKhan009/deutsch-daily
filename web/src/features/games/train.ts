import { TRAIN_LINES } from "../../content/games_train";
import { act } from "../../core/act";
import { expose, exposeVar } from "../../core/bridge";
import { $, esc, shuffle } from "../../core/dom";
import { cur, go, render } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakDe } from "../../core/speech";
import { S, ST, save } from "../../core/state";
import { header } from "../../core/ui";
import { canSpeak } from "../pictures";
import { addWrong, dropWrong } from "../quiz/quiz";
import { bestOf, endGame, gameDone, gamePoints, gameTop, leaveGame, newBest, quitSheet } from "./shared";

/* ---------- 🚂 SATZ-ZUG: couple the word wagons in the right order ----------
   The first wagon is given. A right wagon couples at once, a wrong one says what is missing (the verb, or something else),
   after two wrong taps the right one is marked. Every order listed in the content counts. No clock. */
const ROUND = 8, POINTS = 3;
interface Sentence { id: string; line: string; w: string[]; verb: number; end: string; en: string; orders: number[][] }
interface Train { fresh: boolean; line: string; qs: Sentence[]; i: number; on: number[]; pool: number[]; miss: number; stuck: number; done: boolean; score: number; wrong: string[]; note: string; over: boolean }
let T: Train | null = null;

const lineOf = (id: string) => TRAIN_LINES.find(l => l.id === id);
function sentences(line: string): Sentence[] { const l = lineOf(line); if (!l) return [];
  return l.s.map(([de, en, ...alt], i) => { const end = /[?!]$/.exec(de)?.[0] || ".", raw = de.replace(/[?!]$/, "").split("|"), w = raw.map(x => x.replace("*", ""));
    return { id: `${line}-${i}`, line, w, verb: raw.findIndex(x => x.startsWith("*")), end, en, orders: [w.map((_, k) => k), ...alt.map(a => [...a].map(Number))] }; }); }
const text = (q: Sentence, order: number[]): string => order.map(k => q.w[k]).join(" ") + q.end;
/** Which wagons may come next: the orders that begin like the train so far. */
const nextOk = (q: Sentence, on: number[]): number[] => [...new Set(q.orders.filter(o => on.every((k, i) => o[i] === k)).map(o => o[on.length]!))];
const LV = ["A1", "A2", "B1"];
const mixLines = (): string[] => TRAIN_LINES.filter(l => l.lvl <= String(S().myLv || "A1")).map(l => l.id);
/** The mistake as a question for the wrong answers (the sentence builder of the quizzes). */
const question = (q: Sentence) => ({ key: "sz:" + q.id, kind: "build", sub: `Put the words in order · starts with “${q.w[0]}”`, q: q.en, options: shuffle(q.w), a: q.orders[0]!.map(k => q.w[k]).join(" "), alt: q.orders.slice(1).map(o => o.map(k => q.w[k]).join(" ")),
  explain: lineOf(q.line)!.rule, full: text(q, q.orders[0]!), tr: q.en });

/* --- choosing a line --- */
export function vTrainList(): string { const row = (id: string, icon: string, de: string, en: string): string => { const b = bestOf("zug-" + id);
    return `<div class="card rdItem" ${act("click", ["trainStart", id])}><div class="row"><div class="ico">${icon}</div><div class="grow"><div class="t">${esc(de)}</div><div class="sub">${esc(en)}</div></div>${b ? `<span class="rdDone${b < ROUND ? " rdNew" : ""}">${b >= ROUND ? "✓ " : ""}${b}/${ROUND}</span>` : `<span class="chev">›</span>`}</div></div>`; };
  return header("🚂 Satz-Zug", "Put the wagons in the right order") + `<div class="wrap">
    ${row("mix", "🎲", "Gemischt", `Sentences from all lines up to ${S().myLv || "A1"}`)}
    ${LV.map(lv => `<div class="sec">${lv}</div>${TRAIN_LINES.filter(l => l.lvl === lv).map(l => row(l.id, l.icon, l.de, l.en)).join("")}`).join("")}</div>`; }
function trainStart(line: string): void { const all = line === "mix" ? mixLines().flatMap(sentences) : sentences(line); if (!all.length) return;
  const old = new Set(ST.wrong.map(q => (q as { key: string }).key)), again = shuffle(all.filter(q => old.has("sz:" + q.id))).slice(0, 3);
  T = { fresh: false, line, qs: shuffle([...again, ...shuffle(all.filter(q => !again.includes(q))).slice(0, ROUND - again.length)]), i: -1, on: [], pool: [], miss: 0, stuck: 0, done: false, score: 0, wrong: [], note: "", over: false };
  load(); go("zug"); }
function load(): void { const t = T!; t.i++; const q = t.qs[t.i]!, rest = q.w.map((_, k) => k).slice(1); let pool = shuffle(rest);
  for (let n = 0; n < 5 && pool.join() === rest.join(); n++) pool = shuffle(rest);   // never already in order
  Object.assign(t, { on: [0], pool, miss: 0, stuck: 0, done: false, note: "" }); }

/* --- playing --- */
export function vTrain(): string { if (!T) return ""; const t = T, l = lineOf(t.qs[t.i]!.line)!;
  return `<div class="gmScreen">${gameTop(`<b>${t.i + 1}</b> <span class="sub">of ${t.qs.length}</span>`, `<div class="gmTries"><b>✓ ${t.score}</b></div>`)}
    <div class="gzRule"><b>${l.icon} ${esc(l.de)}</b><span>${esc(l.rule)}</span></div><div id="gzBody" class="gzBody">${body()}</div></div>`; }
function body(): string { const t = T!, q = t.qs[t.i]!, ok = nextOk(q, t.on);
  const wagon = (k: number, i: number): string => `<span class="gzWagon${k === q.verb ? " verb" : ""}${t.fresh && i === t.on.length - 1 ? " fresh" : ""}">${esc(q.w[k])}</span>`;
  return `<div class="gfAsk"><div class="gfEn gzEn">${esc(q.en)}</div></div>
    <div class="gzTrack${t.done ? " done" : ""}" lang="de" id="gzTrack"><span class="gzLoco" aria-hidden="true">🚂</span>${t.on.map(wagon).join("")}${t.done ? `<span class="gzEnd">${q.end}</span>` : `<span class="gzFree" aria-hidden="true"></span>`}</div>
    <div class="gfNote" id="gzNote" aria-live="polite">${t.note}</div>
    ${t.done ? `<div class="gfNext"><button class="btn full" ${act("click", ["trainNext"])}>${t.i + 1 < t.qs.length ? "Next train" : "See result"}</button></div>`
      : `<div class="gfTiles gzPool">${t.pool.map(k => `<button class="tile${t.on.includes(k) ? " used" : ""}${t.stuck >= 2 && ok.includes(k) ? " tipOn" : ""}" lang="de" data-k="${k}" ${t.on.includes(k) ? "disabled" : ""} ${act("click", ["trainTap", k])}>${esc(q.w[k])}</button>`).join("")}</div>`}`; }
function draw(fresh = false): void { T!.fresh = fresh; $("#gzBody").innerHTML = body(); T!.fresh = false; }   // fresh: the last wagon rolls in
function trainTap(k: number): void { if (!T || T.done || T.on.includes(k)) return;
  const t = T, q = t.qs[t.i]!, ok = nextOk(q, t.on);
  if (!ok.includes(k)) { t.miss++; t.stuck++; SFX.wrong();
    if (t.miss === 1) { t.wrong.push(q.id); addWrong(question(q)); save(); }
    t.note = `<span><span class="badTxt">✗</span> ${ok.includes(q.verb) ? "Now comes the verb." : k === q.verb ? "Not yet: the verb comes later." : "Another wagon comes first."}${t.stuck >= 2 ? " It is marked." : ""}</span>`;
    draw(); document.querySelector(`#gzBody [data-k="${k}"]`)?.classList.add("shake"); return; }
  t.on.push(k); t.stuck = 0; t.note = "";
  if (t.on.length < q.w.length) { SFX.pop(); draw(true); return; }
  t.done = true; if (!t.miss) { t.score++; dropWrong("sz:" + q.id); save(); }
  SFX.right(); t.note = t.miss ? `<span>The train is complete. This sentence comes back in your wrong answers.</span>` : `<span><span class="okTxt">✓</span> Abfahrt! No mistakes.</span>`;
  const s = document.querySelector(".gmTries b"); if (s) s.textContent = `✓ ${t.score}`;
  draw(true); if (canSpeak()) speakDe(text(q, t.on)); }
function trainNext(): void { if (!T || !T.done) return; if (T.i + 1 >= T.qs.length) { finish(); return; } load(); render(true); }
function finish(): void { const t = T!; t.over = true; const { score, wrong, line, qs } = t, key = "zug-" + line, old = bestOf(key), best = newBest(key, score), xp = gamePoints(score * POINTS); gameDone();
  const miss = qs.filter(q => wrong.includes(q.id));
  endGame({ ico: "🚂", big: String(score), unit: `of ${qs.length} sentences without a mistake`, xp, best: best && !!old, again: ["trainStart", line], words: [], listTitle: miss.length ? "Sentences to practise" : "Sentences in this round",
    lines: (miss.length ? miss : qs).map(q => ({ de: text(q, q.orders[0]!), en: q.en })),
    title: score >= 8 ? "Fantastisch! 🏆" : score >= 6 ? "Sehr gut! 🎉" : score >= 3 ? "Nicht schlecht! 💪" : "Weiter üben! 🌱",
    text: `${line === "mix" ? "Gemischt" : lineOf(line)!.de} · your best: ${bestOf(key)} of ${ROUND}.` }, score >= 6); }
/** Called after every screen change: a round that was left is over. */
export function trainLeft(): void { if (T && cur().s !== "zug") T = null; }
export function trainBack(): void { if (T && !T.over && (T.i > 0 || T.on.length > 1 || T.miss)) quitSheet(); else leaveGame(); }

// Reached by name from buttons (act()) or the end-to-end tests.
expose({ trainStart, trainTap, trainNext, trainNextOk: () => T ? nextOk(T.qs[T.i]!, T.on) : [], trainAll: () => TRAIN_LINES.flatMap(l => sentences(l.id)) });
exposeVar("ZUG", () => T, (v: Train | null) => { T = v; });

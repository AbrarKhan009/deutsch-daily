import type { Word } from "../../types";
import { COMPOUNDS, PART_ALIKE, PART_EN } from "../../content/games_words";
import { WORDS } from "../../content/parse";
import { act } from "../../core/act";
import { expose, exposeVar } from "../../core/bridge";
import { $, esc, shuffle } from "../../core/dom";
import { label } from "../../core/lexicon";
import { cur, render } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakDe } from "../../core/speech";
import { S, ST, save } from "../../core/state";
import { canSpeak } from "../pictures";
import { qArticle, qEnDe } from "../quiz/questions";
import { addWrong, dropWrong } from "../quiz/quiz";
import { bestOf, endGame, gameDone, gamePoints, gameTop, leaveGame, newBest, quitSheet } from "./shared";

/* ---------- 🧱 WORTFABRIK: build a long word from two words, then choose its article ----------
   First the two parts (two tries: after the first mistake a hint says which kind of thing it is), then der, die or das:
   the last word decides. No clock. A word counts when both steps are right at the first try. */
const ROUND = 10, POINTS = 2;
interface Part { de: string; art: string; en: string }   // art = "" → a verb
interface Job { w: Word; a: Part; b: Part; tiles: string[] }
interface Factory { phase: "ready" | "play" | "over"; jobs: Job[]; i: number; pick: string[]; tries: number; step: "join" | "art" | "done"; clean: boolean; score: number; wrong: string[]; note: string; art: string }
let F: Factory | null = null;

let NOUN: Map<string, Word> | null = null;
const nouns = (): Map<string, Word> => { if (!NOUN) { NOUN = new Map(); for (const w of WORDS) if (w.type === "n" && !NOUN.has(w.de)) NOUN.set(w.de, w); } return NOUN; };
const firstSense = (en: string): string => en.replace(/ ?\(.*?\)/g, "").split(/[;,]/)[0]!.trim();
function part(de: string, whole: string): Part | null { const n = nouns().get(de), w = n || WORDS.find(x => x.type === "v" && x.de === de);
  return w ? { de, art: n ? n.art : "", en: PART_EN[`${whole}:${de}`] || PART_EN[de] || firstSense(w.en) } : null; }
/** All words of the game: the long word and its two parts. */
function factoryWords(): Omit<Job, "tiles">[] { return COMPOUNDS.flatMap(c => { const [, a, b, x] = /^(.+)\+(.+)=(.+)$/.exec(c)!, w = nouns().get(x!), p = part(a!, x!), q = part(b!, x!); return w && p && q ? [{ w, a: p, b: q }] : []; }); }
const alike = (x: string, y: string): boolean => PART_ALIKE.some(l => l.includes(x) && l.includes(y));
let ENDS: Map<string, string[]> | null = null;   // nouns by their last three letters, so the check below is quick on slow phones
function endsLike(end: string): string[] { if (!ENDS) { ENDS = new Map(); for (const n of nouns().keys()) { const l = n.toLowerCase(), k = l.slice(-3); ENDS.set(k, [...(ENDS.get(k) || []), l]); } }
  return ENDS.get(end.slice(-3)) || []; }
/** Would x + y be a word too (Rad + Weg = Radweg)? Then the two are not offered together. */
function real(x: string, y: string): boolean { const end = y.toLowerCase(), stem = x.toLowerCase().replace(/(e?n|e)$/, "");
  return stem.length < 2 || endsLike(end).some(n => n.length > end.length && n.length <= x.length + end.length + 2 && n.endsWith(end) && n.startsWith(stem)); }
function tilesFor(j: Omit<Job, "tiles">, all: Omit<Job, "tiles">[]): string[] { const out = [j.a.de, j.b.de];
  const isNoun = (de: string): boolean => /^\p{Lu}/u.test(de);
  const add = (list: string[], n: number): void => { for (const x of shuffle(list)) { if (out.length >= n) return;
    if (out.includes(x) || alike(x, j.a.de) || alike(x, j.b.de)) continue;
    if (out.some(o => isNoun(o) && real(x, o) || isNoun(x) && real(o, x))) continue;
    out.push(x); } };
  add(all.map(x => x.b.de), 4); add(all.map(x => x.a.de), 6);
  return shuffle(out); }
function makeJobs(): Job[] { const all = factoryWords(), ok = S().myLv === "B1" ? ["A1", "A2", "B1"] : ["A1", "A2"], pool = all.filter(j => ok.includes(j.w.lvl));
  const old = new Set(ST.wrong.map(q => (q as { key: string }).key)), again = shuffle(pool.filter(j => old.has("en:" + j.w.id) || old.has("art:" + j.w.id))).slice(0, 3), out: Omit<Job, "tiles">[] = [...again];
  // not two words with the same part in one round
  for (const j of shuffle(pool)) { if (out.length >= ROUND) break; if (!out.some(o => [o.a.de, o.b.de].some(p => p === j.a.de || p === j.b.de))) out.push(j); }
  return shuffle(out).map(j => ({ ...j, tiles: tilesFor(j, pool) })); }

const top = (): string => gameTop(F!.phase === "play" ? `<b>${F!.i + 1}</b> <span class="sub">of ${F!.jobs.length}</span>` : "", `<div class="gmTries"><b>✓ ${F!.score}</b></div>`);
export function vFactory(): string {
  if (!F || F.phase === "over") F = { phase: "ready", jobs: [], i: 0, pick: [], tries: 0, step: "join", clean: true, score: 0, wrong: [], note: "", art: "" };
  if (F.phase === "ready") return `<div class="gmScreen">${top()}<div class="gmStart"><div class="gmEndIco">🧱</div><h2>Wortfabrik</h2>
      <p>German builds long words from short ones. You get the English word: tap the two parts in the right order.</p>
      <div class="gfDemo"><span class="g-der">der Zahn</span> + <span class="g-die">die Bürste</span> = <b class="g-die">die Zahnbürste</b></div>
      <p class="sub">Then choose der, die or das. The last word decides! ${ROUND} words, no clock.${bestOf("fabrik") ? ` Your best: ${bestOf("fabrik")} of ${ROUND}.` : ""}</p>
      <button class="btn full" ${act("click", ["factoryStart"])}>Start</button></div></div>`;
  return `<div class="gmScreen">${top()}<div id="gfBody" class="gfBody">${body()}</div></div>`; }
function body(): string { const f = F!, j = f.jobs[f.i]!, glue = j.w.de.slice(0, -j.b.de.length), [x, y] = f.step === "join" ? f.pick : [j.a.de, j.b.de];
  const slot = (de: string | undefined, n: number): string => `<div class="gfSlot${de ? " full" : ""}">${de ? esc(de) : n}</div>`;
  const col = f.step === "done" ? ` g-${j.w.art}` : "";
  return `<div class="gfAsk"><div class="sub">Build the German word for</div><div class="gfEn">${esc(j.w.en)}</div></div>
    <div class="gfMachine">${f.step === "join" ? `${slot(x, 1)}<i aria-hidden="true">+</i>${slot(y, 2)}`
      : `<div class="gfWord${col}" lang="de">${f.step === "done" ? `<span class="art">${j.w.art}</span> ` : `<span class="gfQ">___</span> `}${esc(glue)}<u>${esc(j.b.de.toLowerCase())}</u></div>`}</div>
    <div class="gfNote" id="gfNote" aria-live="polite">${f.note}</div>
    ${f.step === "join" ? `<div class="gfTiles">${j.tiles.map(t => `<button class="tile${f.pick.includes(t) ? " used" : ""}" lang="de" ${f.pick.includes(t) ? "disabled" : ""} ${act("click", ["factoryTap", t])}>${esc(t)}</button>`).join("")}</div>`
      : f.step === "art" ? `<div class="opts artOpts gfArts">${["der", "die", "das"].map(a => `<button class="opt o-${a}" ${act("click", ["factoryArt", a])}>${a}</button>`).join("")}</div>`
      : `<div class="gfNext"><button class="btn full" ${act("click", ["factoryNext"])}>${f.i + 1 < f.jobs.length ? "Next word" : "See result"}</button></div>`}`; }
function draw(): void { $("#gfBody").innerHTML = body(); }

function factoryStart(): void { if (!F) return; F.phase = "play"; F.jobs = makeJobs(); render(true); }
function factoryTap(t: string): void { if (!F || F.step !== "join" || F.pick.includes(t)) return;
  const j = F.jobs[F.i]!; F.pick.push(t); F.note = "";
  if (F.pick.length < 2) { SFX.tick(); draw(); return; }
  const [x, y] = F.pick;
  if (x === j.a.de && y === j.b.de) { if (!F.tries) dropWrong("en:" + j.w.id); SFX.pop(); F.step = "art"; F.note = "Der, die or das? Look at the last word."; draw(); return; }
  F.tries++; F.clean = false; SFX.wrong(); miss(); addWrong(qEnDe(j.w)); save(); F.pick = [];
  const turned = x === j.b.de && y === j.a.de;
  if (F.tries < 2) F.note = `<span class="badTxt">✗</span> ${turned ? "Almost: turn it round. The main thing comes last." : `Hint: it is a kind of “${esc(j.b.en)}”. That word comes last.`}`;
  else { F.step = "art"; F.note = `<span class="badTxt">✗</span> ${esc(j.a.de)} + ${esc(j.b.de)}. Now: der, die or das?`; }
  draw(); }
function miss(): void { const id = F!.jobs[F!.i]!.w.id; if (!F!.wrong.includes(id)) F!.wrong.push(id); }
const withArt = (p: Part): string => p.art ? `<span class="g-${p.art}">${p.art} ${esc(p.de)}</span>` : `<b>${esc(p.de)}</b>`;
/** What happens between the two parts: Geburt-s-tag, Sprach(e)kurs, Wart(en)ezimmer. */
function seam(j: Job): string { const glue = j.w.de.slice(0, -j.b.de.length), a = j.a.de;
  if (glue === a) return "";
  if (!j.a.art) return ` The verb loses its ending: ${esc(a)} → ${esc(glue)}-.`;
  if (glue.startsWith(a)) return ` Between the two words there is an extra -${esc(glue.slice(a.length))}-.`;
  return ` ${esc(a)} becomes ${esc(glue)}-.`; }
function factoryArt(a: string): void { if (!F || F.step !== "art") return;
  const j = F.jobs[F.i]!, ok = a === j.w.art; F.art = a; F.step = "done";
  if (ok) { SFX.right(); dropWrong("art:" + j.w.id); if (F.clean) F.score++; }
  else { SFX.wrong(); F.clean = false; miss(); addWrong(qArticle(j.w)); }
  save();
  F.note = `<span><span class="${ok ? "okTxt" : "badTxt"}">${ok ? "✓" : "✗"}</span> ${withArt(j.a)} <small>(${esc(j.a.en)})</small> + ${withArt(j.b)} <small>(${esc(j.b.en)})</small></span><small class="gfWhy">${ok ? "" : `Not ${esc(a)}: `}${j.b.art} ${esc(j.b.de)} → ${j.w.art} ${esc(j.w.de)}.${seam(j)}</small>`;
  const t = document.querySelector(".gmTries b"); if (t) t.textContent = `✓ ${F.score}`;
  draw(); if (canSpeak()) speakDe(label(j.w)); }
function factoryNext(): void { if (!F || F.step !== "done") return;
  if (F.i + 1 >= F.jobs.length) { finish(); return; }
  Object.assign(F, { i: F.i + 1, pick: [], tries: 0, step: "join", clean: true, note: "", art: "" }); render(true); }
function finish(): void { if (!F) return; F.phase = "over"; const { score, wrong, jobs } = F, old = bestOf("fabrik"), best = newBest("fabrik", score), xp = gamePoints(score * POINTS); gameDone();
  endGame({ ico: "🧱", big: `${score}`, unit: `of ${jobs.length} words without a mistake`, xp, best: best && !!old, again: ["go", "fabrik"], words: wrong.length ? wrong : jobs.map(j => j.w.id), listTitle: wrong.length ? "Words to practise" : "Words in this round", missKey: "en:",
    title: score >= 9 ? "Fantastisch! 🏆" : score >= 7 ? "Sehr gut! 🎉" : score >= 4 ? "Nicht schlecht! 💪" : "Weiter üben! 🌱",
    text: `Your best: ${bestOf("fabrik")} of ${ROUND}.${wrong.length ? " The words you missed are now in your wrong answers." : ""}` }, score >= 7); }
/** Called after every screen change: a round that was left is over. */
export function factoryLeft(): void { if (F && cur().s !== "fabrik") F = null; }
export function factoryBack(): void { if (F?.phase === "play") quitSheet(); else leaveGame(); }

// Reached by name from buttons (act()) or the end-to-end tests.
expose({ factoryStart, factoryTap, factoryArt, factoryNext, factoryWords, factoryJobs: makeJobs });
exposeVar("FABRIK", () => F, (v: Factory | null) => { F = v; });

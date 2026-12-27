import { act } from "../../core/act";
import { expose, exposeVar } from "../../core/bridge";
import { $, esc, shuffle } from "../../core/dom";
import { cur, go, render } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakAs } from "../../core/speech";
import { S, save } from "../../core/state";
import { canSpeak } from "../pictures";
import { addWrong, dropWrong } from "../quiz/quiz";
import { CLOCK } from "./clock";
import { CASES } from "./cases";
import { CAT_GAME } from "./cat";
import { bestOf, endGame, gameDone, gamePoints, gameTop, leaveGame, newBest, quitSheet } from "./shared";

/* ---------- ONE ROUND OF TEN QUESTIONS: Halb acht? (clock.ts), Wo ist die Katze? (cat.ts) and Den oder dem? (cases.ts) ----------
   All of them ask ten questions with a few answers to choose from. A mistake costs one of five stars; no stars left = the round is over.
   No clock runs, and after each answer the reason stays until the learner taps Next. */
const ROUND = 10, STARS = 5;
/** One answer: html is what the button shows (it may depend on the questions already answered), name is read by a screen reader when the button is a picture. */
export interface Choice { id: string; html: string | ((before: readonly Question[]) => string); name?: string }
export interface Question { id: string; choices: Choice[]; right: string; pics: boolean;
  /** above the answers; got = the words the learner has put into the gaps */
  ask: string | ((got: readonly string[], done: boolean) => string);
  /** words to put into gaps, or two baskets; gaps: 2 = two taps, right = "dem|den" */
  look?: "tiles" | "baskets"; gaps?: 2;
  /** a rule shown above the question */ tip?: string;
  /** a listening question: read aloud at the start, also on screen (on the hard level only when asked for) */
  say?: string;
  /** after the answer: the German sentence that is read aloud and the explanation (html); pick = the wrong answer */
  after: string; why: (pick: string | null) => string;
  line: { de: string; en: string }; wrong: () => Record<string, unknown> & { key: string } }
interface Level { de: string; en: string; icon: string; pts: number }
export interface RoundGame { screen: "uhr" | "katze" | "fall";
  /** the page with the levels, if the game has its own */ list?: string; icon: string; title: string; intro: string; levels: Record<string, Level>; /** the lesson (Tricks) that explains it */ lesson?: { id: string; text: string }; /** n questions for a level */ make: (lv: string, n: number) => Question[];
  /** titles of the end page: everything right, no stars left */ ends: [string, string] }
interface Round { g: RoundGame; phase: "ready" | "play" | "over"; lv: string; qs: Question[]; i: number; stars: number; score: number; pick: string | null; part: string[]; show: boolean; who: string; miss: string[] }
const GAMES: Record<string, RoundGame> = { uhr: CLOCK, katze: CAT_GAME, fall: CASES };
let R: Round | null = null;

/** Games without their own page of levels remember the last one. */
const setting = (g: RoundGame): "uhrLv" | "katzeLv" => g.screen === "uhr" ? "uhrLv" : "katzeLv";
const level = (g: RoundGame): string => { const l = String(S()[setting(g)] || ""); return Object.keys(g.levels).includes(l) ? l : "easy"; };
const lv = (r: Round): Level => r.g.levels[r.lv]!;
const q = (): Question => R!.qs[R!.i]!;
const stars = (n: number): string => `<span role="img" aria-label="${n} of ${STARS} stars">${"⭐".repeat(n)}<i>${"⭐".repeat(STARS - n)}</i></span>`;

const newRound = (g: RoundGame, k: string): Round => ({ g, phase: "ready", lv: k, qs: [], i: 0, stars: STARS, score: 0, pick: null, part: [], show: false, who: "f1", miss: [] });
/** Starts a level from the game's own page (Den oder dem?). */
function roundOpen(screen: string, k: string): void { const g = GAMES[screen]; if (!g?.list || !Object.keys(g.levels).includes(k)) return; R = newRound(g, k); go(screen); roundStart(); }
export function vRound(): string { const g = GAMES[cur().s]!;
  if (!R || R.g !== g || R.phase === "over") { if (g.list) return ""; R = newRound(g, level(g)); }
  const r = R;
  if (r.phase === "ready") return g.list ? "" : `<div class="gmScreen">${gameTop("", "")}<div class="gmStart"><div class="gmEndIco">${g.icon}</div><h2>${g.title}</h2>${g.intro}
      <div class="rLvls" role="radiogroup" aria-label="Level">${Object.entries(g.levels).map(([k, x]) => `<button class="rLv${k === r.lv ? " on" : ""}" role="radio" aria-checked="${k === r.lv}" ${act("click", ["roundLevel", k])}>
        <b>${x.de}</b><span class="rLvHp">${x.icon}</span><small>${x.en}</small><small>${x.pts} ${x.pts === 1 ? "point" : "points"} each</small>${bestOf(`${g.screen}-${k}`) ? `<small class="rLvBest">best ${bestOf(`${g.screen}-${k}`)}/${ROUND}</small>` : ""}</button>`).join("")}</div>
      <button class="btn full" ${act("click", ["roundStart"])}>Start · ${lv(r).de}</button>${g.lesson ? `<button class="btn ghost full rqMore" ${act("click", ["go", "trick", { id: g.lesson.id }])}>${g.lesson.text}</button>` : ""}</div></div>`;
  return `<div class="gmScreen">${gameTop(`<b>${r.i + 1}</b> <span class="sub">of ${r.qs.length}</span>`, `<div class="gmLives" id="rqStars">${stars(r.stars)}</div>`)}<div id="rqBody" class="gfBody">${body()}</div></div>`; }
/** On the hard level a listening question hides its text, but never on a phone that can't speak. */
const hidden = (): boolean => R!.lv === "hard" && !!q().say && canSpeak() && !R!.show && R!.pick === null;
function body(): string { const r = R!, x = q(), done = r.pick !== null;
  const got = r.pick === null ? r.part : r.pick.split("|"), before = r.qs.slice(0, r.i + (done ? 1 : 0)), face = x.pics ? "rqPic" : x.look === "tiles" ? "tile" : x.look === "baskets" ? "fcBasket" : "opt";
  return `<div class="rqAsk">${x.tip || ""}${typeof x.ask === "string" ? x.ask : x.ask(got, done)}</div>
    ${x.say ? `<div class="rqHear">${canSpeak() ? `<button class="spk" ${act("click", ["roundSay"])} aria-label="Listen again">🔊</button>` : ""}<div class="grow" lang="de">${hidden() ? "…" : esc(x.say)}</div>${hidden() ? `<button class="chip" ${act("click", ["roundShow"])}>👁 Text</button>` : ""}</div>` : ""}
    ${done && x.look === "tiles" ? "" : `<div class="${x.look ? `fcGrid ${x.look} n${x.choices.length}` : "rqGrid"}">${x.choices.map((c, k) => `<button class="${face}${!done ? r.part.includes(c.id) ? " used" : "" : c.id === x.right ? " ok" : c.id === r.pick ? " bad" : " dim"}" ${x.pics ? `aria-label="${esc(c.name || "")}"` : `lang="de"`} ${done || r.part.includes(c.id) ? "disabled" : ""} ${act("click", ["roundPick", k])}>${typeof c.html === "string" ? c.html : c.html(before)}</button>`).join("")}</div>`}
    <div class="rqWhy" id="rqWhy" aria-live="polite">${done ? `<div class="card glCard"><b class="${r.pick === x.right ? "okTxt" : "badTxt"}">${r.pick === x.right ? "✓ Richtig!" : "✗ Not this one"}</b>${x.why(r.pick === x.right ? null : r.pick)}
      <button class="btn full" ${act("click", ["roundNext"])}>${!r.stars || r.i + 1 >= r.qs.length ? "See result" : "Next"}</button></div>` : ""}</div>`; }
function draw(): void { $("#rqBody").innerHTML = body(); $("#rqStars").innerHTML = stars(R!.stars); }

function roundLevel(k: string): void { if (!R || R.phase !== "ready" || !Object.keys(R.g.levels).includes(k)) return; S()[setting(R.g)] = k; save(); R.lv = k; render(true); }
function roundStart(): void { if (!R || R.phase !== "ready") return; R.phase = "play"; R.qs = R.g.make(R.lv, ROUND); R.i = -1; next(); }
function next(): void { const r = R!; r.i++; r.pick = null; r.part = []; r.show = false; r.who = shuffle(["f1", "m1"])[0]!; render(true); roundSay(); }
function roundSay(): void { if (R?.phase !== "play" || !canSpeak()) return; const x = q(); if (R.pick !== null) speakAs(x.after, R.who); else if (x.say) speakAs(x.say, R.who); }
function roundShow(): void { if (R?.phase !== "play") return; R.show = true; draw(); }
function roundPick(k: number): void { const r = R, x = r?.phase === "play" ? q() : null, c = x?.choices[k]; if (!r || !x || !c || r.pick !== null) return;
  if (x.gaps && r.part.length < x.gaps - 1) { if (r.part.includes(c.id)) return; r.part = [...r.part, c.id]; SFX.tick(); draw(); return; }   // the first of two gaps
  r.pick = [...r.part, c.id].join("|");
  if (r.pick === x.right) { r.score++; dropWrong(x.wrong().key); SFX.right(); } else { r.stars--; r.miss.push(x.id); addWrong(x.wrong()); SFX.wrong(); }
  save(); draw(); $("#rqWhy").scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  roundSay(); }
/** Takes the first word out of its gap again. */
function roundUndo(): void { if (R?.phase !== "play" || R.pick !== null || !R.part.length) return; R.part = []; draw(); }
function roundNext(): void { const r = R; if (!r || r.phase !== "play" || r.pick === null) return; if (!r.stars || r.i + 1 >= r.qs.length) finish(); else next(); }
function finish(): void { const r = R!, { g, score, stars: n } = r, key = `${g.screen}-${r.lv}`, old = bestOf(key), best = newBest(key, score), xp = gamePoints(score * lv(r).pts); r.phase = "over"; gameDone(score >= 3);
  const miss = r.qs.filter(x => r.miss.includes(x.id)), all = miss.length ? miss : r.qs;
  endGame({ ico: g.icon, big: String(score), unit: `of ${r.qs.length} right`, xp, best: best && !!old, again: g.list ? ["roundOpen", g.screen, r.lv] : ["go", g.screen], words: [], listTitle: miss.length ? "To practise" : "In this round", lines: all.map(x => x.line),
    title: score >= ROUND ? g.ends[0] : score >= 7 ? "Sehr gut! 🎉" : n ? "Nicht schlecht! 💪" : g.ends[1],
    text: `${"⭐".repeat(n)}${n ? " " : ""}${n} of ${STARS} stars · ${lv(r).de} · your best: ${bestOf(key)} of ${ROUND}.${miss.length ? " Your mistakes are in your wrong answers." : ""}` }, score >= 7); }
/** Called after every screen change: a round that was left is over. */
export function roundLeft(): void { if (R && cur().s !== R.g.screen) R = null; }
export function roundBack(): void { if (R?.phase === "play") quitSheet(); else leaveGame(); }

// Reached by name from buttons (act()) or the end-to-end tests.
expose({ roundOpen, roundUndo, roundLevel, roundStart, roundSay, roundShow, roundPick, roundNext, roundMake: (s: string, k: string) => GAMES[s]!.make(k, ROUND) });
exposeVar("RUNDE", () => R, (v: Round | null) => { R = v; });

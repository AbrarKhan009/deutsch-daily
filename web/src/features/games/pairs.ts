import type { Word } from "../../types";
import { $, esc, shuffle } from "../../core/dom";
import { W, gw, label, sameMeaning } from "../../core/lexicon";
import { cur, go } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakDe } from "../../core/speech";
import { S, ST } from "../../core/state";
import { openSheet } from "../../core/ui";
import { canSpeak, pics } from "../pictures";
import { qDeEn } from "../quiz/questions";
import { addWrong } from "../quiz/quiz";
import { endGame, gameDone, gamePoints, gameTop, leaveGame, quitSheet } from "./shared";
import { expose, exposeVar } from "../../core/bridge";
import { act } from "../../core/act";

/* ---------- 🃏 BILDERPAARE: turn over cards and find picture + word ----------
   The word is read aloud each time it is turned over and when a pair is found. A word you should have known (its picture or
   word was already seen, but you picked another card) twice is a word to practise. */
const POINTS: Record<number, number> = { 6: 15, 8: 20, 10: 25 };
interface Pic { e: string; name: string; groups: string[]; w: Word }
interface Card { id: string; e: string }   // e = "" → the word card
interface Pairs { size: number; cards: Card[]; open: number[]; found: string[]; seen: number[]; tries: number; miss: Record<string, number>; timer: ReturnType<typeof setTimeout> | undefined; done: boolean }
let P: Pairs | null = null;

/** Pictures for one round: the learner's level first, short words only, and never two that could be mixed up. */
function choose(n: number): Pic[] {
  const lv = { A1: ["A1"], A2: ["A1", "A2"], B1: ["A1", "A2", "B1"] }[S().myLv] || ["A1"], out: Pic[] = [];
  for (const p of shuffle(pics() as Pic[])) { if (p.w.de.length > 9 || !lv.includes(p.w.lvl)) continue;
    if (out.some(x => x.groups.some(g => p.groups.includes(g)) || sameMeaning(x.w.en, p.w.en))) continue;
    out.push(p); if (out.length >= n) break; }
  return out; }
function pairsPicker(): void {
  const row = (n: number, t: string): string => `<div class="item" ${act("click", ["closeSheet"], ["pairsStart", n])}><div class="ico">${n}</div><div class="grow"><div class="t">${t}</div><div class="d">${n} pairs${ST.games.pairs[n] ? ` · your best: ${ST.games.pairs[n]} tries` : ""}</div></div><span class="chev">›</span></div>`;
  openSheet(`<h3>🃏 Bilderpaare</h3><p class="sub">Turn over two cards: a picture and its German word belong together.</p><div class="list" style="margin-top:10px">${row(6, "Easy")}${row(8, "Medium")}${row(10, "Hard")}</div>`); }
function pairsStart(size: number): void {
  P = { size, cards: shuffle(choose(size).flatMap(p => [{ id: p.w.id, e: p.e }, { id: p.w.id, e: "" }])), open: [], found: [], seen: [], tries: 0, miss: {}, timer: undefined, done: false };
  go("pairs"); }

export function vPairs(): string { if (!P) return "";
  return `<div class="gmScreen">${gameTop(`<b id="pFound">${P.found.length} of ${P.size}</b> pairs`, `<div class="gmTries"><b id="pTries">${P.tries}</b> tries</div>`)}
    <div class="pBoard p${P.size}" id="pBoard">${P.cards.map(cardHtml).join("")}</div></div>`; }
function cardHtml(c: Card, i: number): string { if (!P) return "";
  const found = P.found.includes(c.id), up = found || P.open.includes(i), w = W[c.id]!;
  const name = up ? (c.e ? "Picture: " + w.en : label(w)) : `Card ${i + 1}, face down`;
  return `<button class="pCard ${up ? "up" : ""} ${found ? "found" : ""}" data-i="${i}" aria-label="${esc(name)}" ${act("click", ["pairsTap", i])}>${!up ? `<span class="pBack">?</span>` : c.e ? `<span class="pPic">${c.e}</span>` : `<span class="pWord" lang="de" style="--n:${Math.max(4, w.de.length)}">${gw(w)}</span>`}</button>`; }
function paint(...idx: number[]): void { for (const i of idx) { const el = document.querySelector<HTMLElement>(`#pBoard [data-i="${i}"]`), c = P?.cards[i];
    if (el && c) { const box = document.createElement("div"); box.innerHTML = cardHtml(c, i); el.replaceWith(box.firstElementChild!); } } }
const say = (id: string): void => { if (canSpeak()) speakDe(label(W[id])); };

function pairsTap(i: number): void { if (!P || P.done) return;
  const c = P.cards[i]!; if (P.found.includes(c.id) || P.open.includes(i) && P.open.length < 2) return;
  if (P.open.length === 2) hide();   // the next tap turns a wrong pair back at once
  if (P.open.includes(i)) return;
  P.open.push(i);
  if (P.open.length === 1) { paint(i); SFX.tick(); if (!c.e) say(c.id); P.seen.push(i); return; }
  P.tries++; $("#pTries").textContent = String(P.tries);
  const a = P.open[0]!, first = P.cards[a]!;
  if (first.id === c.id) { P.found.push(c.id); P.open = []; paint(a, i); SFX.right(); say(c.id); $("#pFound").textContent = `${P.found.length} of ${P.size}`;
    if (P.found.length === P.size) { P.done = true; P.timer = setTimeout(finish, 1100); }
    return; }
  // the partner of the first card was already seen: this one should have been known
  const partner = P.cards.findIndex((x, k) => x.id === first.id && k !== a);
  if (P.seen.includes(partner)) P.miss[first.id] = (P.miss[first.id] || 0) + 1;
  P.seen.push(i); paint(i); SFX.tick(); if (!c.e) say(c.id);
  P.timer = setTimeout(hide, 1300); }
function hide(): void { if (!P) return; clearTimeout(P.timer); const o = P.open; P.open = []; paint(...o); }

function finish(): void { if (!P || cur().s !== "pairs") return;
  const { size, tries, miss, cards } = P, old = ST.games.pairs[size], best = !old || tries < old;
  if (best) ST.games.pairs[size] = tries;
  const hard = Object.keys(miss).filter(id => miss[id]! >= 2); hard.forEach(id => addWrong(qDeEn(W[id])));
  const xp = gamePoints(POINTS[size] || 0); gameDone();
  endGame({ ico: "🃏", big: String(tries), unit: "tries for " + size + " pairs", xp, best: best && !!old, again: ["pairsStart", size],
    words: hard.length ? hard : [...new Set(cards.map(c => c.id))], listTitle: hard.length ? "Words to practise" : "Words in this round", missKey: "de:",
    title: tries <= size * 1.5 ? "Fantastisch! 🏆" : tries <= size * 2.2 ? "Sehr gut! 🎉" : "Geschafft! 💪",
    text: `All pairs found. Your best: ${ST.games.pairs[size]} tries.` }, tries <= size * 2.2); }
/** Called after every screen change: a round that was left is over. */
export function pairsLeft(): void { if (P && cur().s !== "pairs") { clearTimeout(P.timer); P = null; } }
export function pairsBack(): void { if (P && P.tries && !P.done) quitSheet(); else leaveGame(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ pairsPicker, pairsStart, pairsTap });
exposeVar("PAIRS", () => P, (v: Pairs | null) => { P = v; });

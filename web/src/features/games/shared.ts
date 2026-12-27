import type { Screen, Word } from "../../types";
import { esc } from "../../core/dom";
import { W, gw, label } from "../../core/lexicon";
import { addXP } from "../../core/points";
import { cur, render, restoreView, setSTACK, STACK } from "../../core/router";
import { SFX } from "../../core/sound";
import { ST, save, todayStr } from "../../core/state";
import { missCount } from "../quiz/quiz";
import { markDay } from "../../core/streak";
import { ICON, confetti, openSheet } from "../../core/ui";
import { bmBtn } from "../bookmarks";
import { canSpeak } from "../pictures";
import { expose } from "../../core/bridge";
import { type Call, act } from "../../core/act";

/* ---------- GAMES: what all of them share ----------
   State (synced): ST.games = {day, pts: game points of that day, rain: best score on Hard, rainBy: {easy, medium}: best scores, pairs: {size: fewest tries},
   puz: {date: tries, 0 = not solved}, cur: today's running word puzzle,
   best: {"lobby-<level>", "zug-<line>", "fabrik", "uhr-<level>", "katze-<level>", "fall-<station>": most right answers in a round}}.
   Games give fewer points than quizzes and stop at GAME_DAY_MAX a day, so nobody climbs the leaderboard just by playing. */
const GAME_DAY_MAX = 150;
export const PUZ_TRIES = 6;
const ptsToday = () => ST.games.day === todayStr() ? ST.games.pts : 0;

/** Adds game points up to the daily limit; returns how many were added. */
export function gamePoints(n: number): number {
  const got = Math.max(0, Math.min(n, GAME_DAY_MAX - ptsToday()));
  ST.games.pts = ptsToday() + got; ST.games.day = todayStr();
  if (got) addXP(got);
  return got;
}

/** Best result of a game whose rounds all have the same length (all except Artikel-Regen, Bilderpaare and Worträtsel). */
export const bestOf = (key: string): number => ST.games.best?.[key] || 0;
export function newBest(key: string, n: number): boolean { if (n <= bestOf(key)) return false; (ST.games.best = ST.games.best || {})[key] = n; return true; }
const BEST_KEY = /^((lobby|uhr|katze)-(easy|medium|hard)|zug-[a-z0-9]{1,8}|fall-[a-z]{2,4}|fabrik)$/;

/** Two phones, one account: keep the best results of both. The cloud copy is not trusted, so every value is checked. */
export function gamesMerge(raw: unknown): boolean {
  if (!raw || typeof raw !== "object") return false;
  const c = raw as Record<string, unknown>, g = ST.games; let changed = false;
  const int = (v: unknown, max: number): number => typeof v === "number" && Number.isInteger(v) && v >= 0 && v <= max ? v : -1;
  const entries = (v: unknown): [string, unknown][] => v && typeof v === "object" ? Object.entries(v) : [];
  const today = todayStr(), pts = int(c.pts, GAME_DAY_MAX);
  if (c.day === today && pts > ptsToday()) { g.day = today; g.pts = pts; changed = true; }
  const rain = int(c.rain, 100000); if (rain > g.rain) { g.rain = rain; changed = true; }
  for (const [k, v] of entries(c.rainBy)) { const n = int(v, 100000);
    if ((k === "easy" || k === "medium") && n > (g.rainBy?.[k] || 0)) { (g.rainBy = g.rainBy || {})[k] = n; changed = true; } }
  for (const [k, v] of entries(c.pairs)) { const n = int(v, 10000);
    if (/^\d{1,2}$/.test(k) && n > 0 && !(g.pairs[k]! <= n)) { g.pairs[k] = n; changed = true; } }
  for (const [k, v] of entries(c.best)) { const n = int(v, 15); if (BEST_KEY.test(k) && newBest(k, n)) changed = true; }
  // word puzzle: for each day the better result counts (solved before not solved, then fewer tries), so both phones end up the same
  const better = (n: number, m: number | undefined): boolean => m === undefined || n > 0 && (m === 0 || n < m);
  const mine = g.puz[today]; let theirs: number | undefined;
  for (const [k, v] of entries(c.puz)) { const n = int(v, PUZ_TRIES); if (!/^\d{4}-\d\d-\d\d$/.test(k) || n < 0) continue;
    if (k === today) theirs = n;
    if (better(n, g.puz[k])) { g.puz[k] = n; changed = true; } }
  // Older merges could pair a win with a longer losing board. Only keep guesses
  // matching the selected result. An unfinished puzzle can have at most five guesses.
  const r = c.cur as { d?: unknown; g?: unknown; h?: unknown } | null | undefined;
  const cur = r && r.d === today && Array.isArray(r.g) && r.g.length <= PUZ_TRIES && r.g.every(x => typeof x === "string" && /^[a-zäöüß]{5}$/.test(x))
    ? { d: today, g: r.g as string[], h: Math.max(0, int(r.h, 2)) } : null;
  const result = g.puz[today];
  const matches = (count: number) => result === undefined ? count < PUZ_TRIES : count === (result || PUZ_TRIES);
  const have = g.cur?.d === today ? g.cur : null;
  const key = (x: { g: string[]; h: number }): string => x.g.join() + x.h;
  const keep = have && mine === result && matches(have.g.length) ? have : null;
  if (cur && theirs === result && matches(cur.g.length) &&
      (!keep || cur.g.length > keep.g.length || (cur.g.length === keep.g.length && key(cur) < key(keep)))) {
    g.cur = cur; changed = true;
  } else if (have && !keep && (have.g.length || have.h)) {
    g.cur = { d: today, g: [], h: 0 }; changed = true;
  }
  return changed;
}

/* --- the Games card: in Games and at the top of the Quiz page (Volle Lobby is only on the Hotel job page) --- */
export function gamesCard(): string {
  const p = ptsToday(), done = ST.games.puz[todayStr()] !== undefined;
  const tile = (ico: string, name: string, sub: string, call: Call, on = false) => `<button class="gmTile" ${act("click", call)}><span class="gmIco">${ico}</span><b>${name}</b><span class="gmSub ${on ? "okTxt" : ""}">${sub}</span></button>`;
  return `<div class="card gmCard"><div class="row"><div class="grow gmHead">🎮 Games</div><span class="sub gmPts">${p >= GAME_DAY_MAX ? "✓ " : ""}${p} of ${GAME_DAY_MAX} points today</span></div>
    <div class="gmTiles">${tile("🌧️", "Artikel-Regen", "der, die or das?", ["go", "rain"])}${tile("🃏", "Bilderpaare", "picture + word", ["pairsPicker"])}
      ${tile("🔤", "Worträtsel", done ? "✓ done today" : "new word today", ["go", "puzzle"], done)}${tile("🕢", "Halb acht?", "tell the time", ["go", "uhr"])}
      ${tile("🚂", "Satz-Zug", "word order", ["go", "zuglist"])}${tile("🧱", "Wortfabrik", "long words", ["go", "fabrik"])}${tile("🐈", "Wo ist die Katze?", "auf, unter, neben", ["go", "katze"])}
      ${tile("⚖️", "Den oder dem?", "Dativ + Akkusativ", ["go", "faelle"])}</div></div>`;
}

/* --- the page at the end of a game --- */
interface GameEnd { ico: string; big: string; unit: string; title: string; text: string; xp: number; best: boolean; words: string[]; listTitle: string; again: Call; missKey?: string;
  /** sentences instead of words; say = what the guest said */
  lines?: { say?: string; de: string; en: string }[] }
/** Ends the running game (it replaces the game's screen, so Back doesn't return into it). */
export function endGame(e: GameEnd, happy: boolean): void {
  setSTACK([...STACK.slice(0, -1), { s: "gameover", e }]); render(true);
  if (happy) { SFX.celebrate(); confetti(); } else SFX.done();
}
export const pointsLine = (xp: number): string => xp ? `<div class="xpGain">+${xp} points</div>`
  : ptsToday() >= GAME_DAY_MAX ? `<div class="xpGain rev">You have all ${GAME_DAY_MAX} game points for today</div>` : "";
/** One word with its article, meaning, sound and bookmark. */
export const wordRow = (w: Word, n = 0): string => `<div class="mini row"><div class="grow"><div class="wde">${gw(w)}</div><div class="sub">${esc(w.en)}</div></div>${n >= 2 ? `<span class="mxN" title="Wrong ${n} times">✗ ${n}×</span>` : ""}
  ${canSpeak() ? `<button class="spk" ${act("click", ["speakDe", label(w)])} aria-label="Listen">🔊</button>` : ""}${bmBtn(w.id)}</div>`;
const lineRow = (l: { say?: string; de: string; en: string }): string => `<div class="mini row"><div class="grow">${l.say ? `<div class="sub" lang="de">„${esc(l.say)}“</div>` : ""}<div class="wde" lang="de">${esc(l.de)}</div><div class="sub">${esc(l.en)}</div></div>${canSpeak() ? `<button class="spk" ${act("click", ["speakDe", l.de])} aria-label="Listen">🔊</button>` : ""}</div>`;
export function vGameOver(c: Screen): string {
  const e = c.e as GameEnd, n = (w: Word): number => e.missKey ? missCount(e.missKey + w.id) : 0;
  const ws = e.words.map(id => W[id]).filter((w): w is Word => !!w).sort((a, b) => n(b) - n(a));
  return `<div class="result gmEnd"><div class="gmEndIco">${e.ico}</div><div class="gmBig">${esc(e.big)}<small>${esc(e.unit)}</small></div>
    <h2>${esc(e.title)}</h2><p class="sub">${esc(e.text)}</p>${e.best ? `<div class="gmBest">🏅 New best</div><br>` : ""}${pointsLine(e.xp)}
    <button class="btn full" style="margin-top:22px" ${act("click", ["gameAgain"])}>Play again</button>
    ${ST.wrong.length ? `<button class="btn ghost full" ${act("click", ["toWrongList"])}>Review wrong answers (${ST.wrong.length})</button>` : ""}
    <button class="btn ghost full" ${act("click", ["back"])}>Back</button>
    ${ws.length ? `<div class="sec">${esc(e.listTitle)}</div><div class="card gmList">${ws.map(w => wordRow(w, n(w))).join("")}</div>` : ""}
    ${e.lines?.length ? `<div class="sec">${esc(e.listTitle)}</div><div class="card gmList">${e.lines.map(lineRow).join("")}</div>` : ""}</div>`;
}
function gameAgain(): void { const e = cur().e as GameEnd, [name, ...args] = e.again;
  setSTACK(STACK.slice(0, -1)); const from = cur(), y = from.y || 0;
  (window as unknown as Record<string, (...a: unknown[]) => void>)[name]!(...args); from.y = y; }   // Back still finds the place the game was opened from

/* --- leaving a running game --- */
export const gameTop = (middle: string, right: string): string => `<div class="qtop"><button class="iconBtn" ${act("click", ["appBack"])} aria-label="Close">${ICON.close}</button><div class="grow gmMid">${middle}</div>${right}</div>`;
export function quitSheet(): void {
  openSheet(`<h3>Leave the game?</h3><p class="sub">This round will be lost.</p>
    <button class="btn full" style="margin-top:16px" ${act("click", ["closeSheet"])}>Keep playing</button>
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["closeSheet"], ["leaveGame"])}>Leave the game</button>`);
}
export function leaveGame(): void { setSTACK(STACK.slice(0, -1)); restoreView(); }
/** Always persist the score and mistakes, even when a short round earns no streak credit. */
export function gameDone(countsForStreak = true): void {
  if (countsForStreak) markDay();
  save();
}

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ gamePoints, gamesMerge, gameAgain, leaveGame });

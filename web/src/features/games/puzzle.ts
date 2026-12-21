import type { Word } from "../../types";
import { WORDS } from "../../content/parse";
import { PUZZLE_WORDS } from "../../content/puzzle";
import { $, esc } from "../../core/dom";
import { CAT, TYPE, gw, label } from "../../core/lexicon";
import { cur, render } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakDe } from "../../core/speech";
import { ST, dayKey, save, todayStr } from "../../core/state";
import { confetti, sheetOpen, toast } from "../../core/ui";
import { canSpeak } from "../pictures";
import { qEnDe } from "../quiz/questions";
import { addWrong } from "../quiz/quiz";
import { shareResult } from "../share";
import { PUZ_TRIES, gameDone, gamePoints, gameTop, pointsLine, wordRow } from "./shared";
import { expose } from "../../core/bridge";
import { act } from "../../core/act";

/* ---------- 🔤 WORTRÄTSEL: one hidden 5-letter word a day, the same for everyone, 6 tries ----------
   Started guesses are saved (ST.games.cur), so the app can be closed in between. Any 5 letters are accepted: the app can't
   know every German word form, and refusing a correct one would be worse. */
const LEN = 5, POINTS = [50, 35, 20], TRIED = 10;   // solved without a hint, with one, with two; not solved
const FIRST_DAY = Date.UTC(2026, 11, 21);
const KEYS = ["qwertzuiopü", "asdfghjklöä", "yxcvbnmß"];
let typed = "", gained = 0, fresh = -1;   // letters typed now, points of the round just finished, row that was just checked (animated once)

function puzzleWord(day = todayStr()): Word {
  const [y, m, d] = day.split("-").map(Number) as [number, number, number], n = Math.round((Date.UTC(y, m - 1, d) - FIRST_DAY) / 864e5), len = PUZZLE_WORDS.length;
  const de = PUZZLE_WORDS[(n % len + len) % len]!; return WORDS.find(w => w.de === de)!; }
/** ok = right place, near = in the word but in another place, no = not in the word (a letter counts only as often as the word has it). */
function puzzleMarks(guess: string, word: string): string[] {
  const g = [...guess], left: (string | null)[] = [...word.toLowerCase()], out = g.map(() => "no");
  g.forEach((c, i) => { if (left[i] === c) { out[i] = "ok"; left[i] = null; } });
  g.forEach((c, i) => { if (out[i] === "ok") return; const k = left.indexOf(c); if (k >= 0) { out[i] = "near"; left[k] = null; } });
  return out; }
function game(): { d: string; g: string[]; h: number } { const d = todayStr(), c = ST.games.cur;
  if (c && c.d === d) return c;
  typed = ""; gained = 0; return ST.games.cur = { d, g: [], h: 0 }; }
const result = (): number | undefined => ST.games.puz[todayStr()];
const up = (s: string): string => s.replace(/[^ß]/g, x => x.toUpperCase());

const SIGN: Record<string, string> = { ok: "✓", near: "↔", no: "" }, SAID: Record<string, string> = { ok: "right place", near: "in the word, other place", no: "not in the word" };
function grid(): string { const { g } = game(), w = puzzleWord().de, over = result() !== undefined;
  return Array.from({ length: PUZ_TRIES }, (_, r) => { const guess = g[r], marks = guess ? puzzleMarks(guess, w) : [], now = !over && r === g.length, text = [...(guess || (now ? typed : ""))];
    return `<div class="pzRow ${r === fresh ? "fresh" : ""}">${Array.from({ length: LEN }, (_x, i) => `<div class="pzTile ${marks[i] || (text[i] ? "typed" : "")}" ${marks[i] ? `role="img" aria-label="${up(text[i]!)}, ${SAID[marks[i]!]}"` : ""}>${up(text[i] || "")}${marks[i] && SIGN[marks[i]!] ? `<i>${SIGN[marks[i]!]}</i>` : ""}</div>`).join("")}</div>`; }).join(""); }
function keyboard(): string { const { g } = game(), w = puzzleWord().de, best: Record<string, string> = {}, rank: Record<string, number> = { no: 1, near: 2, ok: 3 };
  for (const guess of g) puzzleMarks(guess, w).forEach((m, i) => { const c = guess[i]!; if ((rank[m] || 0) > (rank[best[c] || ""] || 0)) best[c] = m; });
  const key = (c: string): string => `<button class="pzKey ${best[c] || ""}" data-k="${c}" ${act("click", ["puzzleKey", c])} ${best[c] ? `aria-label="${up(c)}, ${SAID[best[c]]}"` : ""}>${up(c)}</button>`;
  return KEYS.map((row, i) => `<div class="pzKeys">${i === 2 ? `<button class="pzKey wide" data-k="enter" ${act("click", ["puzzleKey", "enter"])} aria-label="Check the word">✓</button>` : ""}${[...row].map(key).join("")}${i === 2 ? `<button class="pzKey wide" data-k="back" ${act("click", ["puzzleKey", "back"])} aria-label="Delete letter">⌫</button>` : ""}</div>`).join(""); }
// after a guess that is one of the app's words: show what it means
const MEANING = new Map<string, Word>();
function note(): string { const { g, h } = game(), w = puzzleWord(), last = g[g.length - 1], topic = ["adj", "adv", "verbs", "small"].includes(w.cat) ? "starts with " + up(w.de[0]!) : esc(CAT[w.cat]!.name);
  if (!MEANING.size) WORDS.forEach(x => { const k = x.de.toLowerCase(); if (x.de.length === LEN && !MEANING.has(k)) MEANING.set(k, x); });
  const known = last && MEANING.get(last);
  const hints = [h > 0 ? `💡 ${TYPE[w.type as keyof typeof TYPE]} · ${topic}` : "", h > 1 ? `= <b>${esc(w.en)}</b>` : ""].filter(Boolean).join(" ");
  return (hints ? `<div>${hints}</div>` : "") + (known ? `<div>${gw(known)} = ${esc(known.en)}</div>` : !g.length && !h ? `<div>✓ right place · ↔ in the word, but another place</div>` : ""); }
function endCard(): string { const r = result()!, w = puzzleWord(), all = Object.keys(ST.games.puz), won = all.filter(d => ST.games.puz[d]).length, run = puzzleRun();
  return `<div class="pzEnd"><h2>${r ? ["", "Unglaublich! 🤯", "Fantastisch! 🏆", "Sehr gut! 🎉", "Gut gemacht! 👏", "Geschafft! 💪", "Puh, geschafft! 😅"][r] : "Schade! 🌱"}</h2>
    <p class="sub">${r ? `Solved in ${r} of ${PUZ_TRIES} tries` : "The word was:"}</p>${pointsLine(gained)}
    <div class="card gmList">${wordRow(w)}<div class="pzEx">${esc(w.ex)}<span>${esc(w.exEn)}</span></div></div>
    <p class="sub">Solved ${won} of ${all.length}${run > 1 ? ` · ${run} days in a row 🔥` : ""} · new word tomorrow</p>
    <button class="btn full" ${act("click", ["puzzleShare"])}>Share my result</button><button class="btn ghost full" ${act("click", ["back"])}>Back</button></div>`; }
export function vPuzzle(): string { const over = result() !== undefined, { h } = game(), first = todayStr().split("-").reverse().join(".");
  return `<div class="gmScreen pz ${over ? "over" : ""}">${gameTop(`<b>Worträtsel</b> <span class="sub">${first}</span>`, over ? "" : `<button class="btn ghost small" id="pzHint" ${act("click", ["puzzleHint"])} ${h > 1 ? "disabled" : ""}>💡 Hint</button>`)}
    <div class="pzGrid" id="pzGrid">${grid()}</div>${over ? endCard() : `<div class="pzNote" id="pzNote" aria-live="polite">${note()}</div><div class="pzBoard" id="pzBoard">${keyboard()}</div>`}</div>`; }
/** Days in a row with a solved puzzle, up to today or yesterday. */
function puzzleRun(): number { const d = new Date(); let n = 0; if (!ST.games.puz[dayKey(d)]) d.setDate(d.getDate() - 1);
  while (ST.games.puz[dayKey(d)]) { n++; d.setDate(d.getDate() - 1); } return n; }

function puzzleHint(): void { const c = game(); if (result() !== undefined || c.h > 1) return;
  if (!c.h) toast(`Hints cost points: ${POINTS[0]} → ${POINTS[1]} → ${POINTS[2]}`);
  c.h++; save(); render(); }
function puzzleKey(k: string): void { if (result() !== undefined) return; const c = game();
  if (k === "back") typed = typed.slice(0, -1);
  else if (k === "enter") { check(c); return; }
  else if (typed.length < LEN) typed += k;
  fresh = -1; $("#pzGrid").innerHTML = grid(); }
function check(c: { g: string[]; h: number }): void { const w = puzzleWord();
  if (typed.length < LEN) { toast(`The word has ${LEN} letters`); return; }
  if (c.g.includes(typed)) { toast("You already tried this word"); return; }
  const right = typed === w.de.toLowerCase(); c.g.push(typed); typed = ""; fresh = c.g.length - 1;
  if (!right && c.g.length < PUZ_TRIES) { save(); SFX.tick(); render(); return; }
  ST.games.puz[todayStr()] = right ? c.g.length : 0;
  const days = Object.keys(ST.games.puz).sort(); days.slice(0, Math.max(0, days.length - 400)).forEach(d => delete ST.games.puz[d]);
  gained = gamePoints(right ? POINTS[c.h] || 0 : TRIED); if (!right) addWrong(qEnDe(w));
  gameDone(); render(true); if (right) { SFX.celebrate(); confetti(); } else SFX.soft();
  if (canSpeak()) setTimeout(() => { if (cur().s === "puzzle") speakDe(label(w)); }, 900); }
function puzzleShare(): void { const w = puzzleWord().de, r = result(), BOX: Record<string, string> = { ok: "🟩", near: "🟨", no: "⬜" };
  shareResult(`Deutsch Daily · Worträtsel ${todayStr().split("-").reverse().join(".")} · ${r || "X"}/${PUZ_TRIES}\n${game().g.map(x => puzzleMarks(x, w).map(m => BOX[m]).join("")).join("\n")}`); }
/** The next time the page opens, nothing is animated and no old points are shown. */
export function puzzleLeft(): void { if (cur().s !== "puzzle") { typed = ""; gained = 0; fresh = -1; } }
// real keyboards (computer, tablet)
document.addEventListener("keydown", ev => { if (cur().s !== "puzzle" || sheetOpen || ev.ctrlKey || ev.metaKey || ev.altKey) return;
  const k = ev.key.toLowerCase(), el = document.activeElement;
  if (/^[a-zäöüß]$/.test(k)) puzzleKey(k); else if (k === "backspace") puzzleKey("back");
  else if (k === "enter" && (!el || el === document.body || el.classList.contains("pzKey"))) { ev.preventDefault(); puzzleKey("enter"); } });

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ puzzleWord, puzzleMarks, puzzleRun, puzzleKey, puzzleHint, puzzleShare });

import type { Word } from "../../types";
import { WORDS } from "../../content/parse";
import { $, esc, shuffle } from "../../core/dom";
import { gw, label } from "../../core/lexicon";
import { cur, render } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakDe } from "../../core/speech";
import { S, ST, save } from "../../core/state";
import { sheetOpen } from "../../core/ui";
import { canSpeak } from "../pictures";
import { qArticle } from "../quiz/questions";
import { addWrong, dropWrong } from "../quiz/quiz";
import { endGame, gameDone, gamePoints, gameTop, leaveGame, quitSheet } from "./shared";
import { expose, exposeVar } from "../../core/bridge";
import { act } from "../../core/act";

/* ---------- 🌧️ ARTIKEL-REGEN: nouns fall, tap der, die or das before they land ----------
   The lowest word is always the one to answer (it has the dark frame). All words fall at the same speed; every 5 right
   answers it gets faster. A mistake shows and says the right answer and holds the rain for a moment. */
const PTS_MAX = 40, HOLD = 1400;
/* Levels: only the lives and the points differ, the speed is the same. Easy has as many hearts as fit in one line on a 320 px phone.
   Hard is the old game (3 lives), so its best score stays in ST.games.rain; Easy and Medium keep theirs in ST.games.rainBy. */
const LEVELS: Record<string, { name: string; lives: number; pts: number }> = {
  easy: { name: "Easy", lives: 10, pts: 1 }, medium: { name: "Medium", lives: 6, pts: 2 }, hard: { name: "Hard", lives: 3, pts: 3 } };
const level = (): string => LEVELS[S().rainLv] ? S().rainLv : "medium";
const bestOf = (lv: string): number => lv === "hard" ? ST.games.rain : ST.games.rainBy?.[lv] || 0;
// Nouns that German dictionaries allow with two articles for the same thing (der/das Joghurt), or that change with the person
// (der/die Deutsche): a right answer could count as wrong, so they don't fall.
const TWO_ARTICLES = new Set(("Joghurt Keks Cola Ketchup Bonbon Liter Meter Kilometer Quadratmeter Zentimeter Thermometer Viertel Drittel Silvester SMS E-Mail Laptop Tablet " +
  "Radiergummi Radio Podcast Yoga Trikot Blog Sellerie Plastik Virus Backup Spam Taxi Sandwich Paprika Zucchini Kiwi Butter Teil Link Emoji Selfie App Foto Kundenservice " +
  "Pfand Kompromiss Bikini Moment Azubi Deutsche Bekannte Jugendliche Erwachsene Verletzte Fortgeschrittene").split(" "));

interface Drop { id: number; w: Word; t: number; x: number; end: number }   // t: 0 = top, 1 = on the ground; end: time when an answered word goes away
interface Rain { phase: "ready" | "play" | "over"; lv: string; max: number; drops: Drop[]; queue: Word[]; score: number; lives: number; wrong: string[]; n: number; last: number; hold: number; note: string }
let R: Rain | null = null, RAF = 0;

const rainWords = (): Word[] => { const ok = { A1: ["A1"], A2: ["A1", "A2"], B1: ["A1", "A2", "B1"] }[S().myLv] || ["A1"];
  return WORDS.filter(w => w.type === "n" && w.pl !== "PL" && ok.includes(w.lvl) && w.de.length <= 14 && !w.de.includes(" ") && !TWO_ARTICLES.has(w.de)); };
// words whose article was wrong before come early, mixed with new ones
function makeQueue(): Word[] {
  const all = rainWords(), ids = new Set(ST.wrong.map(q => (q as { key: string }).key).filter(k => k.startsWith("art:")).map(k => k.slice(4)));
  const old = shuffle(all.filter(w => ids.has(w.id))).slice(0, 5), rest = shuffle(all.filter(w => !old.includes(w)));
  return [...shuffle([...old, ...rest.splice(0, 12)]), ...rest];
}
const fallSecs = (): number => Math.max(2.6, 8 * Math.pow(0.9, Math.floor((R?.score || 0) / 5)));
const gap = (): number => Math.max(0.36, 0.6 - 0.02 * Math.floor((R?.score || 0) / 5));
const active = (): Drop | undefined => R?.drops.find(d => !d.end);

export function vRain(): string {
  if (!R || R.phase === "over") { const lv = level(); R = { phase: "ready", lv, max: LEVELS[lv]!.lives, drops: [], queue: [], score: 0, lives: LEVELS[lv]!.lives, wrong: [], n: 0, last: 0, hold: 0, note: "" }; }
  const top = gameTop(`<b class="gmScore" id="rScore">${R.score}</b>`, `<div class="gmLives${R.max > 6 ? " many" : ""}" id="rLives">${hearts()}</div>`);
  if (R.phase === "ready") return `<div class="gmScreen">${top}<div class="gmStart"><div class="gmEndIco">🌧️</div><h2>Artikel-Regen</h2>
      <p>Nouns fall from the sky. Tap <b class="c-der">der</b>, <b class="c-die">die</b> or <b class="c-das">das</b> before they land.</p>
      <p class="sub">It gets faster every 5 words. Choose your level:</p>
      <div class="rLvls" role="radiogroup" aria-label="Level">${Object.entries(LEVELS).map(([k, L]) => `<button class="rLv${k === R!.lv ? " on" : ""}" role="radio" aria-checked="${k === R!.lv}" ${act("click", ["rainLevel", k])}>
        <b>${L.name}</b><span class="rLvHp">❤️ ${L.lives}</span><small>${L.pts} ${L.pts === 1 ? "point" : "points"} a word</small>${bestOf(k) ? `<small class="rLvBest">best ${bestOf(k)}</small>` : ""}</button>`).join("")}</div>
      <button class="btn full" ${act("click", ["rainStart"])}>Start · ${LEVELS[R.lv]!.name}</button></div></div>`;
  return `<div class="gmScreen">${top}<div class="rField" id="rField">${R.drops.map(dropHtml).join("")}</div>
    <div class="rNote" id="rNote" aria-live="polite">${R.note}</div>
    <div class="opts artOpts rBtns">${["der", "die", "das"].map(a => `<button class="opt o-${a}" ${act("click", ["rainTap", a])}>${a}</button>`).join("")}</div></div>`;
}
const hearts = (): string => { const n = R?.lives || 0; return `<span role="img" aria-label="${n} lives left">${"❤️".repeat(n)}<i>${"❤️".repeat(Math.max(0, (R?.max || 0) - n))}</i></span>`; };
function rainLevel(lv: string): void { if (!R || R.phase !== "ready" || !LEVELS[lv]) return;
  S().rainLv = lv; save(); R.lv = lv; R.max = R.lives = LEVELS[lv]!.lives; render(true); }
const dropHtml = (d: Drop): string => `<div class="rDrop" data-drop="${d.id}"><b>${esc(d.w.de)}</b><span>${esc(d.w.en.replace(/ ?\(.*?\)/g, "").split(/[;,]/)[0]!)}</span></div>`;

function rainStart(): void { if (!R) return;
  R.phase = "play"; R.queue = makeQueue(); R.last = performance.now(); render(true); }
/** Called after every screen change: runs the rain only while its screen is open. */
export function rainLoop(): void {
  cancelAnimationFrame(RAF);
  if (cur().s !== "rain") { R = null; return; }
  if (R?.phase === "play") { R.last = performance.now(); draw(); RAF = requestAnimationFrame(frame); }
}
function frame(now: number): void {
  if (!R || cur().s !== "rain") return;
  const dt = Math.min(50, now - R.last); R.last = now;   // the app was in the background: no jump
  if (R.phase === "play" && !sheetOpen && !document.hidden) step(dt, now);
  if (R && R.phase === "play") { draw(); RAF = requestAnimationFrame(frame); }
}
function step(dt: number, now: number): void { if (!R) return;
  const gone = R.drops.filter(d => d.end && now >= d.end);
  if (gone.length) { R.drops = R.drops.filter(d => !gone.includes(d)); gone.forEach(d => dropEl(d)?.remove()); }
  if (now < R.hold) return;
  if (!R.lives) { finish(); return; }
  const field = $<HTMLElement>("#rField"), h = field.clientHeight || 1, newest = R.drops[R.drops.length - 1];
  if (!newest || newest.t >= Math.max(gap(), 74 / h)) spawn(field);
  for (const d of R.drops) if (!d.end) d.t += dt / (fallSecs() * 1000);
  const a = active(); if (a && a.t >= 1) { a.t = 1; miss(a); }
}
function spawn(field: HTMLElement): void { if (!R) return;
  if (!R.queue.length) R.queue = makeQueue();
  const last = R.drops[R.drops.length - 1], d: Drop = { id: R.n++, w: R.queue.shift()!, t: 0, x: last ? (last.x + 0.3 + Math.random() * 0.4) % 1 : Math.random(), end: 0 };
  R.drops.push(d); field.insertAdjacentHTML("beforeend", dropHtml(d)); }
const dropEl = (d: Drop): HTMLElement | null => document.querySelector<HTMLElement>(`#rField [data-drop="${d.id}"]`);
function draw(): void { if (!R) return;
  const f = document.querySelector<HTMLElement>("#rField"); if (!f) return;
  const a = active(), fw = f.clientWidth, fh = f.clientHeight;
  for (const d of R.drops) { const el = dropEl(d); if (!el) continue;
    el.style.transform = `translate(${Math.round(d.x * Math.max(0, fw - el.offsetWidth))}px,${(d.t * fh - el.offsetHeight).toFixed(1)}px)`;
    el.classList.toggle("on", d === a); }
}
function rainTap(art: string): void {
  if (!R || R.phase !== "play" || performance.now() < R.hold) return;
  const d = active(); if (!d) return;
  if (art !== d.w.art) { miss(d); return; }
  R.score++; SFX.right(); dropWrong("art:" + d.w.id); close(d, true, 380); }
function miss(d: Drop): void { if (!R) return;
  R.lives--; SFX.wrong(); if (!R.wrong.includes(d.w.id)) R.wrong.push(d.w.id); addWrong(qArticle(d.w)); save();
  R.hold = performance.now() + HOLD; close(d, false, HOLD); if (canSpeak()) setTimeout(() => { if (cur().s === "rain") speakDe(label(d.w)); }, 350); }
// the answered word shows its article (green ✓ or red ✗) for a moment
function close(d: Drop, ok: boolean, ms: number): void { if (!R) return;
  d.end = performance.now() + ms;
  R.note = `<span class="${ok ? "okTxt" : "badTxt"}">${ok ? "✓" : "✗"}</span> ${gw(d.w)} = ${esc(d.w.en)}`;
  const el = dropEl(d); if (el) { el.classList.add(ok ? "ok" : "bad"); el.querySelector("b")!.innerHTML = `${ok ? "✓" : "✗"} ${gw(d.w)}`; }
  $("#rNote").innerHTML = R.note; $("#rScore").textContent = String(R.score); $("#rLives").innerHTML = hearts(); }
function finish(): void { if (!R) return;
  R.phase = "over"; const { score, wrong, lv } = R, L = LEVELS[lv]!, best = score > bestOf(lv);
  if (best){ if (lv === "hard") ST.games.rain = score; else (ST.games.rainBy = ST.games.rainBy || {})[lv] = score; }
  const xp = gamePoints(Math.min(PTS_MAX, score * L.pts));
  gameDone(score >= 5);
  endGame({ ico: "🌧️", big: String(score), unit: score === 1 ? "word caught" : "words caught", xp, best: best && score >= 5, words: wrong, listTitle: "Words to practise", again: ["go", "rain"], missKey: "art:",
    title: score >= 30 ? "Fantastisch! 🏆" : score >= 15 ? "Sehr gut! 🎉" : score >= 5 ? "Nicht schlecht! 💪" : "Weiter üben! 🌱",
    text: `${L.name} · your best: ${bestOf(lv)}.${wrong.length ? " The words you missed are now in your wrong answers." : ""}` }, score >= 15); }
export function rainBack(): void { if (R?.phase === "play" && R.lives) quitSheet(); else leaveGame(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ rainStart, rainTap, rainWords, rainLevel });
exposeVar("RAIN", () => R, (v: Rain | null) => { R = v; });

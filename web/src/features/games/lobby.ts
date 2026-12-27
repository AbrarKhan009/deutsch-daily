import { LOBBY, type LobbyGuest } from "../../content/games_lobby";
import { act } from "../../core/act";
import { expose, exposeVar } from "../../core/bridge";
import { $, esc, shuffle } from "../../core/dom";
import { cur, render } from "../../core/router";
import { SFX } from "../../core/sound";
import { speakAs } from "../../core/speech";
import { S, ST, save } from "../../core/state";
import { sheetOpen } from "../../core/ui";
import { canSpeak } from "../pictures";
import { addWrong, dropWrong } from "../quiz/quiz";
import { bestOf, endGame, gameDone, gamePoints, gameTop, leaveGame, newBest, quitSheet } from "./shared";

/* ---------- 🛎️ VOLLE LOBBY: guests queue at the reception, choose the polite answer that fits ----------
   The guest in front speaks; three replies, one is right. With a clock every guest waits a little less than the one before.
   A wrong reply or a guest who leaves costs a star; no stars left = the shift is over. The clock stops while a mistake is explained,
   while a sheet is open and while the app is in the background. */
const GUESTS = 15, STARS = 5, PTS_MAX = 40;
/* secs = patience of the first and the last guest (0 = no clock), listen = the text is hidden, mix = how many A1, A2 and B1 guests */
interface Level { de: string; en: string; icon: string; secs: readonly [number, number]; listen: boolean; pts: number; mix: readonly [number, number, number] }
const LEVELS: Record<string, Level> = {
  easy: { de: "Ruhig", en: "no clock", icon: "☕", secs: [0, 0], listen: false, pts: 1, mix: [7, 6, 2] },
  medium: { de: "Normal", en: "with a clock", icon: "⏱", secs: [30, 16], listen: false, pts: 2, mix: [4, 6, 5] },
  hard: { de: "Stress", en: "fast, only listening", icon: "🔥", secs: [24, 12], listen: true, pts: 3, mix: [2, 5, 8] } };
interface Lobby { phase: "ready" | "play" | "over"; lv: string; queue: LobbyGuest[]; i: number; stars: number; happy: number; opts: string[]; left: number; total: number; last: number; pick: string | null; show: boolean; tr: boolean; wrong: string[]; timer: ReturnType<typeof setTimeout> | undefined }
let L: Lobby | null = null, CLOCK: ReturnType<typeof setInterval> | undefined;

const level = (): string => LEVELS[String(S().lobbyLv)] ? String(S().lobbyLv) : "easy";
const guest = (): LobbyGuest => L!.queue[L!.i]!;
/** 15 guests, the easy ones first; situations that went wrong before come back early. */
function makeQueue(lv: string): LobbyGuest[] { const old = new Set(ST.wrong.map(q => (q as { key: string }).key));
  return (["A1", "A2", "B1"] as const).flatMap((l, k) => { const all = shuffle(LOBBY.filter(g => g.lvl === l)), again = all.filter(g => old.has("lo:" + g.id)); return shuffle([...again, ...all.filter(g => !again.includes(g))].slice(0, LEVELS[lv]!.mix[k])); }); }
const question = (g: LobbyGuest, bad?: string) => ({ key: "lo:" + g.id, kind: "mc", sub: "At the reception: what do you answer?", q: g.de, hint: g.en, options: shuffle([g.a, ...g.no.map(n => n.de)]), a: g.a,
  explain: g.no.filter(n => !bad || n.de === bad).map(n => `“${n.de}” ${n.why}`).join(" ") || `“${g.a}”`, full: g.a, tr: g.aEn });
const stars = (n: number): string => `<span role="img" aria-label="${n} of ${STARS} stars">${"⭐".repeat(n)}<i>${"⭐".repeat(STARS - n)}</i></span>`;
const mood = (): string => { const l = L!, share = l.total ? l.left / l.total : 1;
  return l.pick === guest().a ? "😊" : l.pick !== null ? "😠" : share > 0.6 ? "🙂" : share > 0.3 ? "😐" : "😤"; };

export function vLobby(): string {
  if (!L || L.phase === "over") L = { phase: "ready", lv: level(), queue: [], i: 0, stars: STARS, happy: 0, opts: [], left: 0, total: 0, last: 0, pick: null, show: false, tr: false, wrong: [], timer: undefined };
  const l = L;
  if (l.phase === "ready") return `<div class="gmScreen">${gameTop("", "")}<div class="gmStart"><div class="gmEndIco">🛎️</div><h2>Volle Lobby</h2>
      <p>Your shift at the reception: ${GUESTS} guests are waiting. Listen and choose the <b>polite answer that fits</b>.</p>
      <p class="sub">A wrong answer costs one of your ${STARS} stars. Choose your shift:</p>
      <div class="rLvls" role="radiogroup" aria-label="Level">${Object.entries(LEVELS).map(([k, x]) => `<button class="rLv${k === l.lv ? " on" : ""}" role="radio" aria-checked="${k === l.lv}" ${act("click", ["lobbyLevel", k])}>
        <b>${x.de}</b><span class="rLvHp">${x.icon}</span><small>${x.en}</small><small>${x.pts} ${x.pts === 1 ? "point" : "points"} a guest</small>${bestOf("lobby-" + k) ? `<small class="rLvBest">best ${bestOf("lobby-" + k)}/${GUESTS}</small>` : ""}</button>`).join("")}</div>
      <button class="btn full" ${act("click", ["lobbyStart"])}>Start · ${LEVELS[l.lv]!.de}</button></div></div>`;
  const next = l.queue.slice(l.i + 1), g = guest();
  return `<div class="gmScreen">${gameTop(`<b>${l.i + 1}</b> <span class="sub">of ${l.queue.length}</span>`, `<div class="gmLives" id="glStars">${stars(l.stars)}</div>`)}
    <div class="glQueue"><span class="sub">${next.length ? "Waiting:" : "The last guest"}</span><span aria-hidden="true">${next.slice(0, 5).map(x => `<i>${x.face}</i>`).join("")}</span>${next.length > 5 ? `<span class="sub">+${next.length - 5}</span>` : ""}</div>
    <div class="glGuest"><div class="glFace"><span aria-hidden="true">${g.face}</span><em id="glMood" aria-hidden="true">${mood()}</em></div>
      <div class="glSay" id="glSay">${say()}</div></div>
    ${l.total ? `<div class="glBar" id="glBar" role="timer" aria-label="Patience of the guest"><i style="width:${Math.round(l.left * 100 / l.total)}%"></i></div>` : ""}
    <div class="opts glOpts" id="glOpts">${replies()}</div><div id="glWhy" class="glWhy" aria-live="polite">${why()}</div></div>`; }
const hidden = (): boolean => LEVELS[L!.lv]!.listen && canSpeak() && !L!.show && L!.pick === null;
function say(): string { const g = guest(), l = L!;
  return `<div class="glText" lang="de">${hidden() ? "🔊 …" : esc(g.de)}</div>${l.tr || l.pick !== null ? `<div class="glEn">${esc(g.en)}</div>` : ""}
    <div class="glHelp">${canSpeak() ? `<button class="chip" ${act("click", ["lobbySay"])}>🔊 Again</button>` : ""}${hidden() ? `<button class="chip" ${act("click", ["lobbyShow"])}>👁 Text</button>` : ""}${l.tr || l.pick !== null ? "" : `<button class="chip" ${act("click", ["lobbyTr"])}>🇬🇧 English</button>`}</div>`; }
function replies(): string { const l = L!, a = guest().a;
  return l.opts.map(o => `<button class="opt${l.pick === null ? "" : o === a ? " ok" : o === l.pick ? " bad" : " dim"}" lang="de" ${l.pick === null ? "" : "disabled"} ${act("click", ["lobbyPick", o])}>${esc(o)}</button>`).join(""); }
function why(): string { const l = L!, g = guest(); if (l.pick === null) return "";
  if (l.pick === g.a) return `<div class="glOk"><b>✓</b> ${esc(g.aEn)}</div>`;
  const n = g.no.find(x => x.de === l.pick), end = !l.stars || l.i + 1 >= l.queue.length;
  return `<div class="card glCard"><b class="badTxt">${n ? "✗ Not this one" : "⏰ The guest has left"}</b><p>${esc(n ? n.why : "Too slow this time. The right answer:")}</p><p lang="de"><b>${esc(g.a)}</b><span class="sub">${esc(g.aEn)}</span></p>
    <button class="btn full" ${act("click", ["lobbyNext"])}>${end ? "End of the shift" : "Next guest"}</button></div>`; }
function paint(): void { $("#glSay").innerHTML = say(); $("#glOpts").innerHTML = replies(); $("#glWhy").innerHTML = why(); $("#glStars").innerHTML = stars(L!.stars); $("#glMood").textContent = mood(); }

function lobbyLevel(k: string): void { if (!L || L.phase !== "ready" || !LEVELS[k]) return; S().lobbyLv = k; save(); L.lv = k; render(true); }
function lobbyStart(): void { if (!L || L.phase !== "ready") return; L.phase = "play"; L.queue = makeQueue(L.lv); L.i = -1; next(); }
function next(): void { const l = L!; l.i++; const [a, b] = LEVELS[l.lv]!.secs, g = guest();
  l.total = l.left = a ? Math.round((a - (a - b) * l.i / (GUESTS - 1)) * 1000) : 0;
  l.opts = shuffle([g.a, ...g.no.map(n => n.de)]); l.pick = null; l.show = false; l.tr = false; render(true); lobbySay(); }
function lobbySay(): void { if (L?.phase === "play" && canSpeak()) speakAs(guest().de, guest().who); }
function lobbyShow(): void { if (L?.phase !== "play") return; L.show = true; $("#glSay").innerHTML = say(); }
function lobbyTr(): void { if (L?.phase !== "play") return; L.tr = true; $("#glSay").innerHTML = say(); }
/** o = the chosen reply, "" = the guest has left. */
function lobbyPick(o: string): void { const l = L; if (!l || l.phase !== "play" || l.pick !== null) return;
  const g = guest(); l.pick = o;
  if (o === g.a) { l.happy++; dropWrong("lo:" + g.id); save(); SFX.right(); paint(); l.timer = setTimeout(lobbyNext, l.total ? 1300 : 1900); return; }
  l.stars--; l.wrong.push(g.id); addWrong(question(g, o || undefined)); save(); if (o) SFX.wrong(); else SFX.timeUp();
  paint(); $("#glWhy").scrollIntoView({ block: "end", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  if (canSpeak()) l.timer = setTimeout(() => { if (L === l && cur().s === "lobby") speakAs(g.a, "n1"); }, 700); }
function lobbyNext(): void { const l = L; if (!l || l.phase !== "play" || l.pick === null) return; clearTimeout(l.timer);
  if (sheetOpen) { l.timer = setTimeout(lobbyNext, 600); return; }   // "Leave the game?" is open: wait
  if (!l.stars || l.i + 1 >= l.queue.length) finish(); else next(); }

/** Called after every screen change: the clock runs only while the game is on screen. */
export function lobbyLoop(): void { clearInterval(CLOCK); CLOCK = undefined;
  if (cur().s !== "lobby") { clearTimeout(L?.timer); L = null; return; }
  if (L?.phase === "play" && L.total && L.pick === null) { L.last = performance.now(); CLOCK = setInterval(tick, 100); } }
function tick(): void { const l = L; if (!l || l.phase !== "play" || cur().s !== "lobby") { clearInterval(CLOCK); return; }
  const now = performance.now(), dt = Math.min(500, now - l.last); l.last = now;
  if (document.hidden || sheetOpen || l.pick !== null) return;
  l.left = Math.max(0, l.left - dt);
  const bar = document.querySelector<HTMLElement>("#glBar"), share = l.left / l.total; if (!bar) return;
  (bar.firstElementChild as HTMLElement).style.width = (share * 100).toFixed(1) + "%"; bar.classList.toggle("low", share <= 0.3);
  const m = $("#glMood"); if (m.textContent !== mood()) m.textContent = mood();
  if (!l.left) lobbyPick(""); }
function finish(): void { const l = L!; l.phase = "over"; const { happy, lv, wrong, queue } = l, key = "lobby-" + lv, old = bestOf(key), best = newBest(key, happy), xp = gamePoints(Math.min(PTS_MAX, happy * LEVELS[lv]!.pts)); gameDone(happy >= 5);
  const n = l.stars, miss = queue.filter(g => wrong.includes(g.id));
  endGame({ ico: "🛎️", big: String(happy), unit: `happy ${happy === 1 ? "guest" : "guests"} of ${queue.length}`, xp, best: best && !!old, again: ["go", "lobby"], words: [], listTitle: "Say it like this", lines: miss.map(g => ({ say: g.de, de: g.a, en: g.aEn })),
    title: n >= 5 ? "Fünf Sterne! 🏆" : n >= 3 ? "Gute Schicht! 🎉" : n ? "Geschafft! 💪" : "Schicht vorbei. Weiter üben! 🌱",
    text: `${"⭐".repeat(n)}${n ? " " : ""}${n} of ${STARS} stars · ${LEVELS[lv]!.de} · your best: ${bestOf(key)} guests.${miss.length ? " The answers you missed are in your wrong answers." : ""}` }, n >= 3); }
export function lobbyBack(): void { if (L?.phase === "play") quitSheet(); else leaveGame(); }

// Reached by name from buttons (act()) or the end-to-end tests.
expose({ lobbyLevel, lobbyStart, lobbySay, lobbyShow, lobbyTr, lobbyPick, lobbyNext, LOBBY_ALL: LOBBY, lobbyQueue: makeQueue });
exposeVar("LOBBY", () => L, (v: Lobby | null) => { L = v; });

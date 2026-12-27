import { esc, shuffle } from "../../core/dom";
import { ST } from "../../core/state";
import type { Choice, Question, RoundGame } from "./round";

/* ---------- 🕢 HALB ACHT?: tell the time the way people say it ----------
   Everyday times on a clock with hands (halb acht = 7:30, fünf vor halb neun = 8:25), official times on a digital clock (17:34).
   Half of the questions are for listening: hear the time, tap the clock. The others show a clock and ask for the words. */
interface Time { h: number; m: number; off: boolean }   // off = official: 0–23 hours; otherwise h is 1–12
const ONES = ["null", "ein", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig"];
/** 0–59 in words: "ein" (ein Uhr), "einundzwanzig", "dreißig". */
const num = (n: number): string => n < 20 ? ONES[n]! : (n % 10 ? ONES[n % 10] + "und" : "") + TENS[Math.floor(n / 10)];
const hour12 = (h: number): number => (h + 11) % 12 + 1;
const hourWord = (h: number): string => { const x = hour12(h); return x === 1 ? "eins" : ONES[x]!; };
const inWords = ({ h, m, off }: Time): string => { const a = hourWord(h), b = hourWord(h + 1);
  if (off) return `${num(h)} Uhr${m ? " " + num(m) : ""}`;
  return ({ 0: `${num(hour12(h))} Uhr`, 15: `Viertel nach ${a}`, 25: `fünf vor halb ${b}`, 30: `halb ${b}`, 35: `fünf nach halb ${b}`, 45: `Viertel vor ${b}` } as Record<number, string>)[m] || (m < 30 ? `${num(m)} nach ${a}` : `${num(60 - m)} vor ${b}`); };
const digits = (t: Time): string => `${t.h}:${String(t.m).padStart(2, "0")}`;
const EN = ["twelve", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven"], EN_MIN: Record<number, string> = { 5: "five", 10: "ten", 15: "a quarter", 20: "twenty", 25: "twenty-five" };
function english(t: Time): string { const a = EN[t.h % 12]!, b = EN[(t.h + 1) % 12]!;
  if (t.off) return `${hour12(t.h)}:${String(t.m).padStart(2, "0")} ${t.h < 12 ? "am" : "pm"}`;
  return !t.m ? `${a} o'clock` : t.m === 30 ? `half past ${a}` : t.m < 30 ? `${EN_MIN[t.m]} past ${a}` : `${EN_MIN[60 - t.m]} to ${b}`; }
const idOf = (t: Time): string => `${t.off ? "o" : ""}${t.h}-${t.m}`;

/** A clock with hands; the hour hand moves on with the minutes. */
function face({ h, m }: Time): string {
  const tick = Array.from({ length: 12 }, (_, k) => `<path d="M50 8v${k % 3 ? 4 : 7}" stroke="#5D6475" stroke-width="${k % 3 ? 2 : 3}" transform="rotate(${k * 30} 50 50)"/>`).join("");
  const n = ([[12, 50, 27], [3, 78, 54], [6, 50, 82], [9, 22, 54]] as const).map(([t, x, y]) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="800" fill="#141722" stroke="#fff" stroke-width="4" paint-order="stroke">${t}</text>`).join("");
  return `<svg class="uhr" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="46" fill="#fff" stroke="#1C2132" stroke-width="5"/>${tick}<path d="M50 50V29" stroke="#1C2132" stroke-width="6.5" stroke-linecap="round" transform="rotate(${h % 12 * 30 + m / 2} 50 50)"/><path d="M50 50V15" stroke="#C99400" stroke-width="3.6" stroke-linecap="round" transform="rotate(${m * 6} 50 50)"/>${n}<circle cx="50" cy="50" r="5" fill="#1C2132"/></svg>`; }
const show = (t: Time): string => t.off ? `<span class="uhrDig">${digits(t)}</span>` : face(t);

const at = (h: number, m: number): Time => ({ h: hour12(h), m, off: false });
/** Three wrong times that are easy to mix up with t; the classic trap comes first (halb acht: 8:30). */
function traps(t: Time): Time[] { const { h, m } = t;
  if (t.off) { const list: Time[] = [], add = (a: number, b: number): void => { const x = { h: (a + 24) % 24, m: b, off: true }; if (b < 60 && idOf(x) !== idOf(t) && !list.some(y => idOf(y) === idOf(x))) list.push(x); };
    add(h, m % 10 * 10 + Math.floor(m / 10)); add(h + 1, m); add(h - 1, m); add(h, (m + 10) % 60); add(h, (m + 20) % 60); return list.slice(0, 3); }
  const to = 60 - m;
  return ({ 0: [at(h - 1, 30), at(h, 30), at(h + 1, 0)], 15: [at(h - 1, 45), at(h + 1, 15), at(h, 45)], 25: [at(h, 35), at(h + 1, 25), at(h, 55)], 30: [at(h + 1, 30), at(h + 1, 0), at(h, 15)],
    35: [at(h, 25), at(h + 1, 35), at(h + 1, 5)], 45: [at(h + 1, 15), at(h + 1, 45), at(h, 15)] } as Record<number, Time[]>)[m]
    || (m < 30 ? [at(h - 1, to), at(h + 1, m), at(h, to)] : [at(h + 1, to), at(h + 1, m), at(h, to)]); }

/** Why it is this time, in plain words. */
function reason(t: Time): string { const { h, m } = t, a = hourWord(h), b = hourWord(h + 1), hh = hour12(h), full = `${hh}:30`;
  if (t.off) return `Trains, TV and appointments count to 24: ${num(h)} Uhr = ${h - 12} pm.${m > 20 && m % 10 ? ` The small number comes first: ${num(m)} = ${m}.` : ""}`;
  if (!m) return hh === 1 ? "A full hour: ein Uhr. But: halb eins, Viertel nach eins." : `A full hour: ${num(hh)} Uhr.`;
  if (m === 30) return `“halb ${b}” is half of the way to ${b}: ${full}, not ${hour12(h + 1)}:30.`;
  if (m === 25 || m === 35) return `“halb ${b}” is ${full}. Five minutes ${m === 25 ? "before" : "after"} that is ${digits(at(h, m))}.`;
  if (m === 15) return `nach = past. In the east and south of Germany you also hear “viertel ${b}”.`;
  if (m === 45) return `vor = before. In the east and south of Germany you also hear “drei viertel ${b}”.`;
  return m < 30 ? `nach = past: ${m} minutes after ${a}.` : `vor = before: ${60 - m} minutes to ${b}.`; }

const sentence = (t: Time): string => `Es ist ${inWords(t)}.`;
function question(t: Time, hear: boolean): Question { const four = shuffle([t, ...traps(t)]), of = (id: string | null): Time | undefined => four.find(x => idOf(x) === id);
  const choices: Choice[] = four.map(x => ({ id: idOf(x), html: hear ? show(x) + (x.off ? "" : `<b class="uhrT">${digits(x)}</b>`) : esc(inWords(x)), name: digits(x) }));
  return { id: idOf(t), choices, right: idOf(t), pics: hear, ask: hear ? `<h2>Which clock is right?</h2>` : `<h2>Wie spät ist es?</h2><div class="uhrBig">${show(t)}</div>`, ...(hear ? { say: sentence(t) } : {}), after: sentence(t),
    why: pick => { const p = of(pick); return `<p lang="de"><b>${digits(t)} = ${esc(inWords(t))}</b><span class="sub" lang="en">${english(t)}</span></p>${p ? `<p>${digits(p)} is “${esc(inWords(p))}”.</p>` : ""}<p class="sub">${esc(reason(t))}</p>`; },
    line: { de: sentence(t), en: `${digits(t)} · ${english(t)}` },
    wrong: () => ({ key: "uh:" + idOf(t), kind: "mc", sub: "What time is it?", q: sentence(t), options: shuffle([t, ...traps(t)]).map(digits), a: digits(t), explain: reason(t), full: sentence(t), tr: `It's ${english(t)}.` }) }; }

/* Per level: groups of minutes and how many questions come from each; "o" = official times. */
const PLAN: Record<string, { mins: number[]; n: number; off?: true }[]> = {
  easy: [{ mins: [30], n: 4 }, { mins: [15], n: 2 }, { mins: [45], n: 2 }, { mins: [0], n: 2 }],
  medium: [{ mins: [30], n: 2 }, { mins: [5, 10, 20], n: 3 }, { mins: [40, 50, 55], n: 3 }, { mins: [15, 45], n: 2 }],
  hard: [{ mins: [25, 35], n: 3 }, { mins: [30], n: 1 }, { mins: [10, 20, 40, 50], n: 2 }, { mins: [15, 24, 30, 34, 42, 43, 45, 52, 53], n: 4, off: true }] };
function make(level: string, n: number): Question[] { const old = new Set(ST.wrong.map(x => (x as { key: string }).key)), used = new Set<string>(), hours = shuffle(Array.from({ length: 12 }, (_, k) => k + 1)), out: Time[] = []; let back = 0;
  for (const g of PLAN[level]!) { const all = shuffle(g.mins.flatMap(m => Array.from({ length: g.off ? 11 : 12 }, (_, k): Time => ({ h: g.off ? k + 13 : k + 1, m, off: !!g.off }))));
    for (let k = 0; k < g.n; k++) { const again = back < 3 ? all.find(t => old.has("uh:" + idOf(t)) && !used.has(idOf(t))) : undefined; if (again) back++;
      const want = hours.shift() || 1, t = again || all.find(x => !used.has(idOf(x)) && (g.off || x.h === want) && !out.some(o => o.h === x.h && o.off === x.off)) || all.find(x => !used.has(idOf(x)))!;
      used.add(idOf(t)); out.push(t); } }
  const hear = shuffle(out.map((_, k) => k)).slice(0, 6);   // six times "hear it, tap the clock", four times "read the clock"
  return shuffle(out.map((t, k) => question(t, hear.includes(k)))).slice(0, n); }

export const CLOCK: RoundGame = { screen: "uhr", icon: "🕢", title: "Halb acht?", make, ends: ["Pünktlich wie die Uhr! 🏆", "Weiter üben! 🌱"],
  intro: `<p>Hear the time and tap the right clock, or read a clock and choose the words.</p><div class="gfDemo uhrDemo">${face(at(7, 30))}<span>halb acht = <b>7:30</b><small>Half of the way to eight!</small></span></div>`,
  levels: { easy: { de: "Leicht", en: "halb, Viertel, full hours", icon: "🙂", pts: 1 }, medium: { de: "Mittel", en: "zehn nach, fünf vor …", icon: "💪", pts: 2 }, hard: { de: "Schwer", en: "fünf vor halb, 24 hours, only listening", icon: "🔥", pts: 3 } } };

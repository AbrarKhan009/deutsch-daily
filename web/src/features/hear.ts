import { HEAR_LINES, HEAR_NAMES, HEAR_PHONES, SPELL, spellOne, type HearLv } from "../content/hotel_hear";
import { act, EVENT, VALUE } from "../core/act";
import { expose } from "../core/bridge";
import { $, esc } from "../core/dom";
import { MONTHS, num, ord } from "../core/numbers";
import { addXP, quizFull } from "../core/points";
import { cur, render } from "../core/router";
import { SFX } from "../core/sound";
import { playBtn, playTurns, stopTurns, type Turn } from "../core/speech";
import { S, ST, save, todayStr } from "../core/state";
import { markDay } from "../core/streak";
import { header, openSheet, toast } from "../core/ui";
import { canSpeak } from "./pictures";

/* ---------- 🎧 Listening trainer: what guests say at the reception ----------
   A guest says a name, a date, a room number … and the learner writes it down. Every round is new: numbers and names are random.
   Two tries: after a mistake the guest says it again slowly. The first try counts. Stuck: 💡 shows one letter or number after the other,
   👁 shows the answer and everything the guest said. Neither is a mistake, but the question isn't counted as right.
   Progress: the best result per exercise and level in ST.talk["hear-<kind>-<level>"] (same shape and sync rules as the chats). */
type Kind = "name" | "room" | "date" | "time" | "price" | "phone" | "code" | "mail" | "call";
type Check = "name" | "date" | "time" | "price" | "num" | "phone" | "code" | "mail" | "pick";
/** One thing to write down. ans = the right answer in short form, show = as shown after the answer, day = true: 9:30 and 21:30 both count. */
interface Field { label: string; check: Check; ans: string; show: string; opts?: string[]; day?: boolean }
interface HearQ { say: Turn[]; slow: Turn[]; de: string; en: string; f: Field[] }
interface Hear { id: string; lv: HearLv; qs?: HearQ[]; i: number; tries: number; vals: string[]; res: (boolean | null)[]; first: number; of: number; open: boolean; done: boolean; pts: number;
  /** letters or numbers shown by 💡, per field */
  hint: number[] }

export const HEAR_KINDS: readonly { id: Kind; icon: string; title: string; en: string; from?: HearLv }[] = [
  { id: "name", icon: "🔤", title: "Namen", en: "Names, spelled: N wie Nordpol, O wie Otto" }, { id: "room", icon: "🚪", title: "Zimmernummern", en: "Room numbers" },
  { id: "date", icon: "📅", title: "Datum", en: "Dates of arrival and departure" }, { id: "time", icon: "🕐", title: "Uhrzeiten", en: "Times: wake-up calls, taxis, trains" },
  { id: "price", icon: "💶", title: "Preise", en: "Prices and bills" }, { id: "phone", icon: "☎️", title: "Telefonnummern", en: "Phone numbers" },
  { id: "code", icon: "🔢", title: "Buchungsnummern", en: "Booking numbers" }, { id: "mail", icon: "📧", title: "E-Mail-Adressen", en: "E-mail addresses", from: "A2" },
  { id: "call", icon: "📝", title: "Ein ganzer Anruf", en: "A whole phone call: fill in the booking form" }];
const LV: readonly HearLv[] = ["A1", "A2", "B1"];
const ABOUT: Record<HearLv, string> = { A1: "Short sentences: simple names, numbers up to 99, full and half hours.", A2: "Umlauts, double letters, room numbers up to 599, Viertel vor and nach, cents, e-mail addresses.",
  B1: "Fast and real: difficult names, zwo, fünf vor halb, changes in the middle of a sentence." };
const hearKinds = (lv: string) => HEAR_KINDS.filter(k => !k.from || lv >= k.from);
const hearKey = (id: string, lv: string): string => `hear-${id}-${lv.toLowerCase()}`;
export const hearDone = (id: string, lv: string) => ST.talk?.[hearKey(id, lv)];
/** All exercises (kind × level) for the progress on the hotel page. */
export const hearAll = (): { id: Kind; lv: HearLv }[] => LV.flatMap(lv => hearKinds(lv).map(k => ({ id: k.id, lv })));
const level = (): HearLv => { const lv = String(S().hearLv || S().myLv) as HearLv; return LV.includes(lv) ? lv : "A1"; };
function hearLevel(lv: string): void { S().hearLv = lv; save(); render(); }

/* ---------- German numbers, dates and times in words ---------- */
const MONTHS_EN = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS_IN = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const pad = (n: number): string => String(n).padStart(2, "0");
const clock = (min: number): string => `${Math.floor(min / 60) % 24}:${pad(min % 60)}`;
/** How people say a time: halb neun, Viertel vor acht, fünf nach halb neun. */
function spoken(min: number): string { const h = Math.floor(min / 60) % 12, m = min % 60, H = (x: number) => num(x % 12 || 12);
  if (m === 0) return (h === 1 ? "ein" : H(h)) + " Uhr";
  return m === 15 ? "Viertel nach " + H(h) : m === 30 ? "halb " + H(h + 1) : m === 45 ? "Viertel vor " + H(h + 1) : m === 25 ? "fünf vor halb " + H(h + 1) : m === 35 ? "fünf nach halb " + H(h + 1)
    : m < 30 ? num(m) + " nach " + H(h) : num(60 - m) + " vor " + H(h + 1); }
/** As on a timetable: einundzwanzig Uhr zehn. */
const official = (min: number): string => { const h = Math.floor(min / 60), m = min % 60; return (h === 1 ? "ein" : num(h)) + " Uhr" + (m ? " " + num(m) : ""); };
const enTime = (min: number): string => { const h = Math.floor(min / 60) % 24; return `${h % 12 || 12}:${pad(min % 60)} ${h < 12 ? "am" : "pm"}`; };

/* ---------- making the questions ---------- */
const rnd = (a: number, b: number): number => a + Math.floor(Math.random() * (b - a + 1));
const pick = <T,>(l: readonly T[]): T => l[Math.floor(Math.random() * l.length)]!;
const digits = (n: number): string => Array.from({ length: n }, () => rnd(0, 9)).join("");
const field = (label: string, check: Check, ans: string, show = ans, more: Partial<Field> = {}): Field => ({ label, check, ans, show, ...more });
/** A name letter by letter, always with a word (N wie Nordpol): that's how people do it on the phone, and a letter alone can't be understood
    with the offline voices. text = to read, say = one piece per letter for the voice (core/speech.ts makes a line with a pause out of each). */
function spell(name: string, lv: HearLv): { text: string; say: string[] } {
  const table = lv !== "B1" || Math.random() < 0.6 ? 0 : 1, text: string[] = [], say: string[] = [], l = [...name].map(c => c === "ß" ? c : c.toUpperCase());
  for (let i = 0; i < l.length; i++){ const c = l[i]!, x = spellOne(c, table), twice = lv === "A2" && l[i + 1] === c;
    text.push((twice ? "Doppel-" : "") + x.text); say.push((twice ? "Doppel-" : "") + x.say); if (twice) i++; }
  return { text: text.join(", "), say }; }
const slowly = (say: string[], who: string): Turn[] => say.map(t => ({ text: t + ",", who, rate: 0.85, pause: 800 }));
interface Piece { de: string; en: string; say: string; parts: string[] }   // de = in the transcript, say = for the voice, parts = said slowly
const plain = (de: string, en: string): Piece => ({ de, en, say: de, parts: [] });
const oneDate = (d: number, m: number): Piece => plain(`${ord(d)} ${MONTHS[m]}`, `${d} ${MONTHS_EN[m]}`);
const dateField = (label: string, d: number, m: number): Field => field(label, "date", `${d}.${m + 1}`, `${d}. ${MONTHS[m]} (${pad(d)}.${pad(m + 1)}.)`);
function phone(lv: HearLv): Piece & { nr: string } { const [area, mid, n] = pick(HEAR_PHONES), end = digits(n), zwo = (s: string) => lv === "B1" ? s.replace(/zwei(?!und)/g, "zwo") : s;
  const single = (s: string): string[] => [...s].map(d => zwo(num(+d)));
  // B1: the last part in pairs, as many people say it (vierundsiebzig)
  const last = lv === "B1" && n === 2 && end[0] !== "0" ? [num(+end)] : single(end), groups = [single(area), single(mid), last];
  return { nr: area + mid + end, de: groups.map(g => g.join(" ")).join(", "), say: groups.map(g => g.join(" ")).join(", "), en: `${area} ${mid} ${end}`, parts: groups.flat() }; }
function money(lv: HearLv): Piece & { ans: string } {
  if (lv === "A1"){ const n = rnd(11, 99); return { ...plain(`${num(n)} Euro`, `${n} euros`), ans: String(n) }; }
  const e = lv === "A2" ? rnd(12, 98) : rnd(101, 489), c = lv === "A2" ? pick([20, 40, 50, 80, 90]) : rnd(11, 98);
  return { ...plain(`${num(e)} Euro ${num(c)}`, `${e}.${pad(c)} euros`), ans: `${e},${pad(c)}` }; }
/** Two dates in the same month, the second 1 to 6 days later. */
function range(): [number, number, number] { const m = rnd(0, 11), a = rnd(1, DAYS_IN[m]! - 7); return [a, a + rnd(1, 6), m]; }
const voice = (): string => pick(["f1", "m1"]);
const SLOW = 0.75;
function ask(kind: Kind, lv: HearLv): HearQ { const who = voice();
  if (kind === "call") return call(lv, who);
  const line = pick(HEAR_LINES[kind][lv]!), f: Field[] = []; let x: Piece, y: Piece | null = null;
  if (kind === "name"){ const n = pick(HEAR_NAMES[lv]), s = spell(n, lv), q = line.map(t => t.replace("{x}", n));
    return { say: [{ text: q[0]!, who, pause: 500 }, { text: s.say.join(", ") + ".", who }], slow: [{ text: q[0]!, who, rate: SLOW, pause: 800 }, ...slowly(s.say, who)], de: `${q[0]} ${s.text}.`, en: q[1]!, f: [field("Name", "name", n)] }; }
  if (kind === "room"){ const n = lv === "A1" ? rnd(11, 99) : rnd(1, 5) * 100 + rnd(1, 39); x = plain(num(n), String(n)); f.push(field("Zimmer", "num", String(n))); }
  else if (kind === "date"){ const [a, b, m] = range(); x = oneDate(a, m);
    if (lv === "A1") f.push(dateField("Datum", a, m));
    else { y = oneDate(b, m); if (lv === "A2") f.push(dateField("Anreise", a, m), dateField("Abreise", b, m)); else f.push(dateField("Neuer Termin", b, m)); } }
  else if (kind === "time"){ const formal = lv === "B1" && Math.random() < 0.5;
    const min = formal ? rnd(13, 23) * 60 + rnd(1, 11) * 5 : rnd(6, 11) * 60 + pick(lv === "A1" ? [0, 30] : lv === "A2" ? [10, 15, 20, 40, 45, 50] : [5, 25, 35, 45, 55]);
    x = plain(formal ? official(min) : spoken(min), formal ? enTime(min) : enTime(min).replace(/ [ap]m/, "")); f.push(field("Uhrzeit", "time", clock(min), clock(min) + " Uhr", formal ? {} : { day: true })); }
  else if (kind === "price"){ const p = money(lv); x = p; f.push(field("Preis in Euro", "price", p.ans, p.ans + " €")); }
  else if (kind === "phone"){ const p = phone(lv); x = p; f.push(field("Telefon", "phone", p.nr, p.en)); }
  else if (kind === "code"){ const l = lv === "A1" ? "" : Array.from({ length: lv === "A2" ? 2 : 3 }, () => pick([..."ABCDEFGHJKLMNPRSTUVWXYZ"])).join(""), n = digits(lv === "B1" ? 5 : 4);
    const parts = [...[...l].map(c => spellOne(c).say), ...[...n].map(d => lv === "B1" && d === "2" ? "zwo" : num(+d))];
    x = { de: [...[...l].map(c => spellOne(c).text), [...n].join(" ")].join(", "), en: l + n, say: parts.join(", "), parts }; f.push(field("Buchungsnummer", "code", l + n)); }
  else { const n = pick(HEAR_NAMES.A1).toLowerCase(), first = pick(["anna", "peter", "maria", "ali", "sara", "tom", "olga", "karim"]), nr = lv === "B1" ? String(rnd(21, 98)) : "", sep = lv === "B1" ? pick(["-", "_"]) : ".";
    const words = [first, { "-": "minus", "_": "Unterstrich", ".": "Punkt" }[sep]!, n, ...(nr ? [num(+nr)] : []), "ät", "beispiel", "Punkt", "Deh Eh"], mail = `${first}${sep}${n}${nr}@beispiel.de`;
    // names that sound different from how they are written are spelled too
    const s = spell(n, "A1"), sp = ` ${n[0]!.toUpperCase() + n.slice(1)} buchstabiert man so: `, text = line[0].replace("{x}", mail);
    return { say: [{ text: line[0].replace("{x}", words.join(" ")), who }, { text: sp.trim() + " " + s.say.join(", ") + ".", who }], slow: [...words.map(t => ({ text: t + ".", who, rate: SLOW })), ...slowly(s.say, who)], de: text + sp + s.text + ".", en: line[1].replace("{x}", mail), f: [field("E-Mail", "mail", mail)] }; }
  const put = (t: string, a: string, b = "") => t.replace("{x}", a).replace("{y}", b), text = put(line[0], x.say, y?.say), i = line[0].indexOf("{x}");
  // the number itself in pieces, the sentence around it slowly
  const slow = x.parts.length ? [{ text: line[0].slice(0, i).trim(), who, rate: SLOW }, ...slowly(x.parts, who)] : [{ text, who, rate: SLOW }];
  return { say: [{ text, who }], slow: slow.filter(t => /\p{L}/u.test(t.text)), de: put(line[0], x.de, y?.de), en: put(line[1], x.en, y?.en), f }; }
const ROOMS = ["Einzelzimmer", "Doppelzimmer", "Familienzimmer"], ROOMS_EN = ["a single room", "a double room", "a family room"];
/** A guest on the phone says everything at once: the learner fills in the booking form. */
function call(lv: HearLv, who: string): HearQ { const n = pick(HEAR_NAMES[lv]), s = spell(n, lv), [a, b, m] = range(), t: [string, string, string?][] = [];   // [German, English, for the voice]
  const f: Field[] = [field("Name", "name", n)], spelled = (en: string): void => { t.push([s.text + ".", en, s.say.join(", ") + "."]); };
  if (lv === "A1"){ const r = rnd(0, 2), people = r < 2 ? r + 1 : rnd(3, 5), nights = rnd(2, 7);
    t.push(["Guten Tag! Mein Name ist " + n + ".", `Hello! My name is ${n}.`]); spelled("");
    t.push([`Ich möchte ein ${ROOMS[r]} für ${num(nights)} Nächte.`, `I'd like ${ROOMS_EN[r]} for ${nights} nights.`], people === 1 ? ["Ich bin allein.", "I'm alone."] : [`Wir sind ${num(people)} Personen.`, `There are ${people} of us.`]);
    f.push(field("Zimmer", "pick", ROOMS[r]!, ROOMS[r], { opts: ROOMS }), field("Nächte", "num", String(nights)), field("Personen", "num", String(people))); }
  else if (lv === "A2"){ const kids = rnd(1, 3), p = phone(lv);
    t.push([`Guten Tag, hier spricht ${n}.`, `Hello, this is ${n} speaking.`]); spelled("");
    t.push([`Ich möchte vom ${ord(a)} bis zum ${ord(b)} ${MONTHS[m]} ein Zimmer reservieren.`, `I'd like to book a room from ${a} to ${b} ${MONTHS_EN[m]}.`],
      [`Wir sind zwei Erwachsene und ${kids === 1 ? "ein Kind" : num(kids) + " Kinder"}.`, `We are two adults and ${kids === 1 ? "one child" : kids + " children"}.`], [`Meine Telefonnummer ist ${p.de}.`, `My phone number is ${p.en}.`]);
    f.push(dateField("Anreise", a, m), dateField("Abreise", b, m), field("Personen (alle zusammen)", "num", String(2 + kids)), field("Telefon", "phone", p.nr, p.en)); }
  else { const e = a + 6, people = rnd(3, 5), train = rnd(14, 19) * 60 + pick([10, 20, 40, 50]), there = Math.ceil((train + 30) / 15) * 15, p = phone(lv);
    t.push([`Guten Tag, mein Name ist ${n}.`, `Hello, my name is ${n}.`]); spelled("");
    t.push([`Ich habe vom ${ord(a)} bis zum ${ord(e)} ${MONTHS[m]} ein Zimmer gebucht, aber wir kommen einen Tag später, also erst am ${ord(a + 1)}.`, `I've booked a room from ${a} to ${e} ${MONTHS_EN[m]}, but we're coming a day later, so not until the ${a + 1}${[2, 22].includes(a + 1) ? "nd" : [3, 23].includes(a + 1) ? "rd" : a === 20 ? "st" : "th"}.`],
      [`Außerdem sind wir nicht zu zweit, sondern zu ${["dritt", "viert", "fünft"][people - 3]}.`, `Also, there aren't two of us but ${people}.`],
      [`Unser Zug kommt um ${official(train)} an, und gegen ${spoken(there)} sind wir im Hotel.`, `Our train arrives at ${enTime(train)}, and we'll be at the hotel at about ${enTime(there)}.`], [`Sie erreichen mich unter ${p.de}.`, `You can reach me on ${p.en}.`]);
    f.push(dateField("Neue Anreise", a + 1, m), field("Personen", "num", String(people)), field("Ankunft im Hotel", "time", clock(there), clock(there) + " Uhr", { day: true }), field("Telefon", "phone", p.nr, p.en)); }
  const say = t.map(([de, , v]) => ({ text: v || de, who }));
  return { say, slow: say.flatMap((x, i) => i === 1 ? slowly(s.say, who) : [{ ...x, rate: SLOW }]), de: t.map(x => x[0]).join(" "), en: t.map(x => x[1]).filter(Boolean).join(" "), f }; }
function makeRound(id: string, lv: HearLv): HearQ[] { const n = id === "call" ? 3 : 8, out: HearQ[] = [], mix = hearKinds(lv).map(k => k.id).filter(k => k !== "call");
  for (let i = 0; out.length < n && i < 200; i++){ const q = ask(id === "mix" ? mix[out.length % mix.length]! : id as Kind, lv);
    if (!out.some(o => o.f[0]!.ans === q.f[0]!.ans)) out.push(q); }
  return id === "mix" ? out.sort(() => Math.random() - 0.5) : out; }

/* ---------- checking ---------- */
const flat = (s: string): string => s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
function toDate(v: string): string { let s = flat(v).trim();
  MONTHS.forEach((m, i) => { s = s.replace(new RegExp(`\\.?\\s*(${flat(m)}|${flat(m).slice(0, 3)})[a-z]*`), "." + (i + 1)); });
  const m = s.match(/^(\d{1,2})\s*[.,/\- ]\s*(\d{1,2})(?:[.,/\- ]+(?:\d{2}|\d{4})?)?$/) || s.match(/^(\d\d)(\d\d)$/);
  return m ? `${+m[1]!}.${+m[2]!}` : ""; }
function toMin(v: string): number { const s = v.toLowerCase().replace(/uhr|h/g, ":").replace(/[\s.,]+/g, ":").replace(/:+/g, ":").replace(/^:|:$/g, "");
  const m = s.match(/^(\d{1,2})(?::(\d{1,2}))?$/) || s.match(/^(\d{1,2})(\d\d)$/); return m && +m[1]! < 25 && +(m[2] || 0) < 60 ? (+m[1]! % 24) * 60 + +(m[2] || 0) : -1; }
const onlyDigits = (v: string): string => v.replace(/^\s*(\+|00)49\s*(\(0\))?/, "0").replace(/\D/g, "");
function fits(f: Field, v: string): boolean { if (!v.trim()) return false;
  switch (f.check){
    case "name": return flat(v).replace(/[^a-z]/g, "") === flat(f.ans);
    case "date": return toDate(v) === f.ans;
    case "time": { const a = toMin(f.ans), b = toMin(v); return b >= 0 && (a === b || !!f.day && a % 720 === b % 720); }
    case "price": { const n = v.replace(/€|euro|\s/gi, "").replace(",", "."); return /^\d+(\.\d{1,2})?$/.test(n) && +n === +f.ans.replace(",", "."); }
    case "num": case "phone": return onlyDigits(v) === f.ans;
    case "code": return v.toUpperCase().replace(/[^A-Z0-9]/g, "") === f.ans;
    case "mail": return v.toLowerCase().replace(/\s/g, "") === f.ans;
    default: return v === f.ans; } }
/** What 💡 shows: the first n letters or numbers of the answer, the rest as lines: N____ */
const hintSrc = (f: Field): string => /^(price|time|mail)$/.test(f.check) ? f.ans : f.show.replace(/ \(.*/, "");   // without € and Uhr, "3. Januar" without (03.01.)
const hintMax = (f: Field): number => (hintSrc(f).match(/[\p{L}\d]/gu) || []).length;
function hintText(f: Field, n: number): string { let k = 0; return hintSrc(f).replace(/[\p{L}\d]/gu, c => k++ < n ? c : "_"); }
/** … and in words: how long it is, and the spelling word of the letter that was just shown. */
function hintNote(f: Field, n: number): string { if (f.check !== "name") return "";
  const c = [...f.ans][n - 1]!, up = c === "ß" ? c : c.toUpperCase(); return `${[...f.ans].length} letters · ${SPELL[up] ? spellOne(up).text : up}`; }
/** A short reason for a typical mistake, or "". */
function whyWrong(f: Field, v: string): string { const a = onlyDigits(f.check === "date" ? f.ans.split(".")[0]! : f.ans), b = onlyDigits(f.check === "date" ? toDate(v).split(".")[0]! : v);
  if (f.check === "name") return /[äöüß]/i.test(f.ans) ? "Ä, Ö, Ü: you can also write ae, oe, ue. ß = ss. N wie Nordpol = N." : "Write the first letter of each word: N wie Nordpol = N, O wie Otto = O. V says “fau” (Viktor), W says “weh” (Wilhelm).";
  if (f.check === "time"){ if (/:30$/.test(f.ans)) return "halb = half an hour BEFORE the hour: halb neun = 8:30.";
    return /:[24]5$|:35$/.test(f.ans) ? "fünf vor halb neun = 8:25, fünf nach halb neun = 8:35, Viertel vor neun = 8:45." : "nach = after the hour, vor = before the hour: zehn vor neun = 8:50."; }
  if (f.check === "phone" || f.check === "code") return "Write one digit at a time. zwo = zwei: people say it so nobody hears drei.";
  if (f.check === "mail") return "ät = @, Punkt = . , minus = - , Unterstrich = _";
  if (a.length >= 2 && b.length === a.length && a.slice(0, -2) === b.slice(0, -2) && a.at(-1) === b.at(-2) && a.at(-2) === b.at(-1)) return `German says the ones first: ${num(+a.slice(-2))} = ${a.at(-1)} + ${a.at(-2)}0 = ${a.slice(-2)}.`;
  if (/1[3-9]$/.test(a) && b.endsWith(a.at(-1) + "0") || /[3-9]0$/.test(a) && b.endsWith("1" + a.at(-2))) return "-zehn = 13 to 19 (vierzehn = 14), -zig or -ßig = tens (vierzig = 40).";
  if (f.check === "date" && toDate(v).split(".")[1] !== f.ans.split(".")[1] && toDate(v)) return /\.[67]$/.test(f.ans) ? "Juni and Juli sound alike. On the phone some people say Juno and Julei so nobody mixes them up." : `Listen to the month again: ${MONTHS[+f.ans.split(".")[1]! - 1]}.`;
  return ""; }

/* ---------- screens ---------- */
const run = (): Hear => cur() as unknown as Hear;
const bestTag = (id: string, lv: string): string => { const d = hearDone(id, lv); return d ? `<span class="rdDone">✓ ${d.ok}/${d.of}</span>` : `<span class="chev">›</span>`; };
export function vHearList(): string { const lv = level();
  const row = (id: string, icon: string, title: string, sub: string): string => `<div class="card rdItem" ${act("click", ["go", "hear", { id, lv }])}><div class="row"><div class="ico">${icon}</div><div class="grow"><div class="t">${title}</div><div class="sub">${sub}</div></div>${bestTag(id, lv)}</div></div>`;
  return header("🎧 Listening trainer", "What guests say at the reception") + `<div class="wrap">
    <div class="seg tkLv" role="group" aria-label="Level">${LV.map(x => `<button class="${x === lv ? "on" : ""}" aria-pressed="${x === lv}" ${act("click", ["hearLevel", x])}>${x}</button>`).join("")}</div>
    <p class="sub tkLvSub">${ABOUT[lv]}</p>
    <div class="tip"><b>How it works</b>A guest says something, you write it down. You can listen as often as you like, also slowly. Stuck? 💡 Hint shows one letter or number at a time, 👁 Show answer shows everything the guest said. The numbers and names are new in every round.</div>
    <button class="btn full" style="margin-bottom:12px" ${act("click", ["go", "hear", { id: "mix", lv }])}>🎲 Mixed round: a bit of everything</button>
    ${hearKinds(lv).map(k => row(k.id, k.icon, k.title, k.en)).join("")}
    <button class="btn ghost full" ${act("click", ["spellSheet"])}>🔤 Spelling table</button></div>`; }

/* ---------- 🔤 spelling table ---------- */
function spellSheet(): void {
  openSheet(`<h3>🔤 Spelling table</h3><p class="sub">Say <b>A wie Anton</b> (A as in Anton) when someone can't hear a letter. Most people still use the first word. The cities are the new list from 2022 (DIN 5009). Both are fine.</p>
    <label class="exField spName"><span>Type a name, for example your own</span><input id="spIn" ${act("input", ["spellName", VALUE])} autocomplete="off" autocorrect="off" autocapitalize="words" spellcheck="false" maxlength="24" placeholder="Nowak"></label><div id="spOut" aria-live="polite"></div>
    <div class="spList">${Object.entries(SPELL).map(([c, [a, b]]) => `<button ${act("click", ["speakDe", spellOne(c).say])} aria-label="${spellOne(c).text}"><b>${c}</b><span>${a}</span><small>${b}</small></button>`).join("")}</div>`); }
function spellName(v: string): void { const l = [...v].map(c => c === "ß" ? c : c.toUpperCase()).filter(c => SPELL[c]), box = $("#spOut"); if (!box) return;
  box.innerHTML = l.length ? `<div class="card exItem"><div class="row"><div class="exText grow">${l.map(c => esc(spellOne(c).text)).join(", ")}</div><button class="spk" ${act("click", ["playTurns", "spell", [{ text: l.map(c => spellOne(c).say).join(", ") + ".", who: "n" }]])} aria-label="Listen">🔊</button></div></div>` : ""; }
export function vHear(s: unknown): string { const c = s as Hear, k = HEAR_KINDS.find(x => x.id === c.id) || { icon: "🎲", title: "Alles gemischt" };
  if (!LV.includes(c.lv)) c.lv = level();
  const fresh = !c.qs; if (fresh) startRound(c);
  const q = c.qs![c.i]!, count = c.qs!.length, top = header(`${k.icon} ${k.title}`, `${c.lv} · ${c.done ? "finished" : `${c.i + 1} of ${count}`}`);
  if (c.done) return top + summary(c);
  if (!canSpeak()) return top + `<div class="wrap"><div class="empty">Speech isn't available here. Open the app on your phone.</div></div>`;
  if (fresh) setTimeout(() => hearPlay(), 300);
  const key = `hear-${c.id}-${c.i}`, last = c.i === count - 1;
  const box = (f: Field, i: number): string => { const r = c.res[i], v = c.vals[i] || "", lock = c.open || r === true;
    const mark = r === true ? `<small class="ok">✓ ${esc(f.show)}</small>` : r === false ? (c.open && !v.trim() ? `<small class="hrAns">Answer: <b>${esc(f.show)}</b></small>` : c.open ? `<small class="bad">✗ ${v.trim() ? `You wrote “${esc(v.trim())}”. ` : ""}Right: ${esc(f.show)}</small>${whyWrong(f, v) ? `<div class="hrWhy">💡 ${esc(whyWrong(f, v))}</div>` : ""}` : `<small class="bad">✗ Not quite</small>`) : "";
    const n = c.hint[i] || 0, help = n && !lock ? `<div class="hrHint" role="status">💡 <b class="hrMask">${esc(hintText(f, n))}</b> <span>${esc(hintNote(f, n))}</span></div>` : "";
    const input = f.opts ? `<div class="seg hrPick" role="group" aria-label="${esc(f.label)}">${f.opts.map(o => `<button type="button" class="${v === o ? "on" : ""}" aria-pressed="${v === o}" ${lock ? "disabled" : act("click", ["hearSet", i, o, true])}>${esc(o.replace("zimmer", ""))}</button>`).join("")}</div>`
      : `<input id="hr${i}" value="${esc(v)}" ${lock ? "disabled" : ""} ${act("input", ["hearSet", i, VALUE])} ${act("keydown", ["hearEnter", EVENT])} inputmode="${MODE[f.check] || "text"}" placeholder="${HINT[f.check] || ""}" autocomplete="off" autocorrect="off" autocapitalize="${f.check === "name" ? "words" : "off"}" spellcheck="false">`;
    return `<div class="exField"><label ${f.opts ? "" : `for="hr${i}"`}><span>${esc(f.label)}</span></label>${input}${mark}${help}</div>`; };
  return top + `<div class="wrap"><div class="bar" style="margin-bottom:14px"><i style="width:${Math.round(c.i * 100 / count)}%"></i></div>
    <div class="card hrPlay"><div class="hrGuest" aria-hidden="true">${q.say[0]!.who === "f1" ? "👩‍💼" : "👨‍💼"}</div><div class="grow"><div class="hrBtns">${playBtn(key, "🔊 Listen", () => q.say)}</div><div class="hrBtns">${playBtn(key + "-slow", "🐢 Slowly", () => q.slow, "ghost small")}</div></div></div>
    ${c.i === 0 && !c.open && / wie \p{Lu}/u.test(q.de) ? `<div class="tip hrSpell"><b>How people spell on the phone</b>N wie Nordpol = <b class="hrL">N</b>, O wie Otto = <b class="hrL">O</b>. Write only the first letters.</div>` : ""}
    ${c.tries && !c.open ? `<div class="tip hrAgain"><b>Not quite right</b>Listen once more. The guest says it slowly now.</div>` : ""}
    <div class="card exForm">${q.f.map(box).join("")}</div>
    ${c.open ? `<div class="card exItem"><div class="typ">What the guest said</div><div class="exText">${esc(q.de).replace(/(^|[ -])([A-ZÄÖÜ]) wie (?=[A-ZÄÖÜ])/g, "$1<b>$2</b> wie ")}</div><div class="exScript">${esc(q.en)}</div>
        <p class="sub hrRead">Tap 🔊 Listen again and read along.</p></div>
      <button class="btn full" ${act("click", ["hearNext"])}>${last ? "See your result" : "Next"}</button>` : `<button class="btn full" ${act("click", ["hearCheck"])}>Check</button>
      <div class="hrHelp"><button class="btn ghost" ${act("click", ["hearHint"])} ${stuckAt(c, q) < 0 ? "disabled" : ""}>💡 Hint</button><button class="btn ghost" ${act("click", ["hearShow"])}>👁 Show answer</button></div>`}</div>`; }
const MODE: Partial<Record<Check, string>> = { date: "decimal", time: "decimal", price: "decimal", num: "numeric", phone: "tel", mail: "email" };
const HINT: Partial<Record<Check, string>> = { date: "24.12.", time: "8:30", price: "27,50", num: "12", phone: "030 …", code: "1234", mail: "name@beispiel.de" };
function startRound(c: Hear): void { Object.assign(c, { qs: makeRound(c.id, c.lv), i: 0, tries: 0, vals: [], res: [], first: 0, of: 0, open: false, done: false, pts: 0, hint: [] }); }
/** Says the current question (slow = in pieces). */
function hearPlay(slow = false): void { const c = run(); if (cur().s !== "hear" || !c.qs || c.done) return; const q = c.qs[c.i]!; playTurns(`hear-${c.id}-${c.i}${slow ? "-slow" : ""}`, slow ? q.slow : q.say); }
const keep = (): void => { const y = window.scrollY; render(); window.scrollTo(0, y); };
function hearSet(i: number, v: string, redraw = false): void { run().vals[i] = v; if (redraw) keep(); }
/** Enter goes to the next empty field first; with everything filled in it checks. */
function hearEnter(e: KeyboardEvent): void { if (e.key !== "Enter") return; e.preventDefault();
  const empty = [...document.querySelectorAll<HTMLInputElement>(".exForm input:not(:disabled)")].find(i => !i.value.trim());
  if (empty && empty !== e.target) empty.focus(); else hearCheck(); }
function hearCheck(): void { const c = run(), q = c.qs?.[c.i]; if (!q || c.open) return;
  if (!q.f.some((_, i) => (c.vals[i] || "").trim())) return toast("Write what you hear first");
  if (!c.tries && q.f.some((_, i) => !(c.vals[i] || "").trim())) return toast("Fill in every field. Not sure? Write ?");   // an unfinished form is not a mistake
  const ok = q.f.map((f, i) => fits(f, c.vals[i] || ""));
  if (!c.tries) c.first += ok.filter((x, i) => x && !c.hint[i]).length;
  c.res = ok;
  if (ok.every(Boolean)){ SFX.right(); c.open = true; }
  else { SFX.wrong(); if (c.tries) c.open = true; else c.tries = 1; }
  keep(); if (!c.open) hearPlay(true); }
/** The first field that still needs help: not right yet, and not all of it shown. */
const stuckAt = (c: Hear, q: HearQ): number => q.f.findIndex((f, i) => !fits(f, c.vals[i] || "") && (c.hint[i] || 0) < hintMax(f));
/** 💡 one more letter or number of the first field that isn't right yet */
function hearHint(): void { const c = run(), q = c.qs?.[c.i]; if (!q || c.open) return; const i = stuckAt(c, q); if (i < 0) return;
  c.hint[i] = (c.hint[i] || 0) + 1; keep(); }
/** 👁 the answer and the whole text; what is already right and written without help still counts. */
function hearShow(): void { const c = run(), q = c.qs?.[c.i]; if (!q || c.open) return; const ok = q.f.map((f, i) => fits(f, c.vals[i] || ""));
  if (!c.tries) c.first += ok.filter((x, i) => x && !c.hint[i]).length;
  stopTurns(); c.res = ok; c.open = true; keep(); }
function hearNext(): void { const c = run(); if (!c.qs || !c.open) return; c.of += c.qs[c.i]!.f.length;
  if (c.i === c.qs.length - 1) return finish(c);
  Object.assign(c, { i: c.i + 1, tries: 0, vals: [], res: [], open: false, hint: [] }); render(true); hearPlay(); }
function finish(c: Hear): void { c.done = true; const key = hearKey(c.id, c.lv), old = ST.talk?.[key], better = !old || c.first * old.of >= old.ok * c.of;
  c.pts = Math.round(quizFull(c.of) * 0.6 * c.first / c.of);   // like a quiz without a timer
  ST.talk = ST.talk || {}; ST.talk[key] = { at: Date.now(), ok: better ? c.first : old!.ok, of: better ? c.of : old!.of, day: todayStr() };
  if (c.pts) addXP(c.pts);
  markDay(); save(); SFX.celebrate(); render(true); }
function summary(c: Hear): string { const all = c.first === c.of;
  return `<div class="wrap"><div class="card rdEnd"><div class="rdScore">${c.first} / ${c.of} right</div><div class="sub">${all ? "Everything right at the first try. Perfekt! 🎉" : c.first / c.of >= 0.7 ? "Very good. The rest comes with practice." : "Listen slowly first, then at normal speed. It gets easier with every round."}</div>
    ${c.pts ? `<div class="xpGain">+${c.pts} points</div>` : ""}</div>
    <button class="btn full" ${act("click", ["hearAgain"])}>New round</button><button class="btn ghost full" style="margin-top:10px" ${act("click", ["appBack"])}>Back to the exercises</button></div>`; }
function hearAgain(): void { const c = run(); delete c.qs; render(true); }

expose({ spellSheet, spellName, hearLevel, hearPlay, hearSet, hearEnter, hearCheck, hearHint, hearShow, hearNext, hearAgain, hearFits: fits, hearWhy: whyWrong, hearRound: makeRound, hearNum: num, hearOrd: ord, hearSpoken: spoken, hearOfficial: official, HEAR_KINDS, hearAll });

import { SPOKEN } from "../content/spoken_words";
import { MONTHS, num, ord } from "./numbers";

/* ---------- what the offline voices get to read ----------
   Kerstin and Thorsten read letter by letter rules. They don't know that Chemnitz starts with K, that "am 13. März" is "am dreizehnten März"
   or that "Dr." means Doktor. forVoice() writes a text the way it sounds. Only the voice gets this text, the screen never shows it.
   Phone voices know all this, they get the normal text. Words: content/spoken_words.ts (tools/voice_sounds.py shows what the voices make of a spelling). */
const SHORT: readonly (readonly [RegExp, string])[] = ([["Dr", "Doktor"], ["Prof", "Professor"], ["Tel", "Telefon"], ["Nr", "Nummer"], ["ca", "zirka"], ["inkl", "inklusive"], ["zzgl", "zuzüglich"], ["evtl", "eventuell"], ["ggf", "gegebenenfalls"],
  ["bzw", "beziehungsweise"], ["usw", "und so weiter"], ["mind", "mindestens"], ["max", "maximal"], ["Std", "Stunden"], ["Min", "Minuten"], ["geb", "geboren"], ["Mio", "Millionen"], ["Hbf", "Hauptbahnhof"], ["z\\. ?B", "zum Beispiel"], ["d\\. ?h", "das heißt"], ["u\\. ?a", "unter anderem"],
  ["Mo", "Montag"], ["Di", "Dienstag"], ["Mi", "Mittwoch"], ["Do", "Donnerstag"], ["Fr", "Freitag"], ["Sa", "Samstag"], ["So", "Sonntag"]] as const).map(([s, w]) => [new RegExp(`(?<![\\p{L}\\d.])${s}\\.(?=[\\s,)/–]|$)`, "gu"), w]);
const DAYS: Record<string, string> = { Mo: "Montag", Di: "Dienstag", Mi: "Mittwoch", Do: "Donnerstag", Fr: "Freitag", Sa: "Samstag", So: "Sonntag" };
const UNITS: Record<string, string> = { "km/h": "Kilometer pro Stunde", km: "Kilometer", kg: "Kilo", cm: "Zentimeter", mm: "Millimeter", m: "Meter", g: "Gramm", l: "Liter", ml: "Milliliter", "m²": "Quadratmeter", qm: "Quadratmeter", "°C": "Grad", "°": "Grad", kWh: "Kilowattstunden", "€": "Euro" };
const MONTH = MONTHS.join("|");
/** 1. → erste, ersten, erster: the ending depends on the word before it. */
function nth(n: string, before = "", after = ""): string {
  const w = before.trim().toLowerCase(), stem = ord(+n).slice(0, -2);
  if (/^(der|die|das)$/.test(w) && !(w === "der" && /^(Klasse|Etage|Woche|Stunde|Reihe)/.test(after))) return stem + "e";
  return /^(ein|kein|mein|unser|ihr|)$/.test(w) && !/^(Klasse|Etage|Woche|Stunde|Reihe|Mal)/.test(after) ? stem + "er" : stem + "en"; }
const digits = (s: string): string => [...s.replace(/\D/g, "")].join(" ");
function numbers(t: string): string {
  return t
    .replace(/\b(die|Notruf|unter|Nummer|wähle|Polizei) (11[0-2])\b(?! ?(?:€|Euro|\d))/g, (_, w: string, n: string) => `${w} ${digits(n)}`).replace(/\b116 ?(11[67])\b/g, (_, n: string) => `${digits("116")}, ${digits(n)}`)   // emergency numbers
    .replace(/(?<![\d,.])0\d{2,5}(?:[ /-]\d{2,})+/g, s => s.split(/[ /-]/).map(digits).join(", "))   // phone numbers digit by digit
    .replace(/(?<![\d,.])\d{5,}(?![\d.,]*\d)(?! ?(?:€|Euro))/g, digits)
    .replace(/\b(Mo|Di|Mi|Do|Fr|Sa|So)\s?[–-]\s?(Mo|Di|Mi|Do|Fr|Sa|So)\b/g, (_, a: string, b: string) => `${DAYS[a]} bis ${DAYS[b]}`)
    .replace(/(\d)\s?–\s?(?=\d)/g, "$1 bis ")
    .replace(/(?<![\d.,:])([01]?\d|2[0-4])[:.]([0-5]\d)(?: Uhr|(?= bis [\d:.]+ Uhr))/g, (_, h: string, m: string) => `${+h} Uhr${+m ? " " + +m : ""}`)
    .replace(/(?<![\d.,:])([01]?\d|2[0-4]):([0-5]\d)(?![\d:])/g, (_, h: string, m: string) => `${+h} Uhr${+m ? " " + +m : ""}`)
    .replace(/\b(um|gegen|ab|bis) ([01]?\d|2[0-4])\.([0-5]\d)(?!\d)/gi, (_, w: string, h: string, m: string) => `${w} ${+h} Uhr${+m ? " " + +m : ""}`)
    .replace(/(?<![\d,.])(\d{1,3}(?:\.\d{3})+|\d+),(\d\d) ?(?:€|Euro\b)/g, (_, e: string, c: string) => (+e.replace(/\./g, "") ? `${e} Euro${+c ? " " + +c : ""}` : `${+c} Cent`))
    .replace(/(\p{L}+ )?(?<![\d.,:])(\d{1,2})\. ?(\d{1,2})\.(?: ?(?=(?:19|20)\d\d))?(?!\d\d?\b)/gu, (all: string, w: string | undefined, d: string, m: string) =>
      +d > 0 && +d < 32 && +m > 0 && +m < 13 ? `${w || ""}${nth(d, w)} ${nth(m, w)} ` : all)
    .replace(new RegExp(`(\\p{L}+ )?(?<![\\d.,:])(\\d{1,2})\\. (?=(${MONTH}|Stock|Etage|Klasse|Mal|Platz|Tag|Woche|Reihe|Stunde|Jahrhundert|Lebensjahr|Geburtstag|bis|und|oder)\\b)`, "gu"), (all: string, w: string | undefined, d: string, next: string) =>
      /^(bis|und|oder)$/.test(next) && !/^(am|vom|zum|dem|den|der|ab) $/i.test(w || "") ? all : `${w || ""}${nth(d, w, next)} `)
    .replace(/\b(am|vom|zum) (\d{1,2})\.(?!\d)/gi, (_, w: string, d: string) => `${w} ${nth(d, w)}`)
    .replace(/(?<![\d.,])(1[89])(\d\d)(?![\d.,]*\d)(?! ?(?:€|Euro|Meter|Kilo|Gramm|Liter|Leute|Menschen))\b/g, (_, a: string, b: string) => num(+a) + "hundert" + (+b ? num(+b) : ""))
    .replace(/(\d) ?(km\/h|kWh|km|kg|cm|mm|ml|qm|m²|°C|°|€|[mgl])(?![\p{L}\d²])/gu, (_, n: string, u: string) => `${n} ${UNITS[u]}`)
    .replace(/(?<![\d.,:])1(?= (?:Uhr|Euro|Cent|Kilo|Gramm|Liter|Meter|Kilometer|Quadratmeter|Grad|Stück|Tag|Monat|Jahr|Glas|Bett|Zimmer|Paket|Ei)\b|-Zimmer|-Bett)/g, "ein")
    .replace(/(?<![\d.,:])1(?= (?:Stunde|Minute|Sekunde|Woche|Nacht|Person|Flasche|Packung|Tasse|Zwiebel|Dose|Tüte|Portion)\b)/g, "eine"); }
/** Parts of words that the voices always get wrong. For words that are not in the list, e.g. from the dictionary: Hansestadt → Hanseschtadt. */
const PARTS: readonly (readonly [RegExp, string])[] = [[/^([Nn])ach(?!t|dem|bar)(?=\p{Ll}{3})/u, "$1aach"], [/^Hotel(?=\p{Ll}{3})/u, "Hotell-"], [/^(?:(E)|e)inzel(?=\p{Ll}{2})/u, "Ainzel"], [/^([Ww])eihn/, "$1ein"],
  [/(?<=\p{Ll}[a-rt-zäöüß])st(raße|adt|ädt|unde|off|euer)/gu, "scht$1"], [/(?<=\p{Ll}{2})tuch(?=$|e?s$)/u, "thouch"], [/(?<=\p{Ll}{2})service$/u, "-Sörvis"]];
let map: Map<string, string> | undefined;
/** Hotel → Hotell. Also at the start of a sentence, in capitals of a noun and in parts of a word with hyphens. */
function word(w: string): string {
  map ||= new Map(SPOKEN.trim().split(/\s+/).map(e => e.split("=") as [string, string]));
  const hit = map.get(w); if (hit) return hit;
  const c = w[0]!, other = c === c.toUpperCase() ? c.toLowerCase() + w.slice(1) : "", low = other && map.get(other);
  if (low) return low[0]!.toUpperCase() + low.slice(1);
  if (w.includes("-")) return w.split("-").map(p => p ? word(p) : p).join("-");
  return PARTS.reduce((t, [re, by]) => t.replace(re, by), w); }
/** A German text the way it sounds, for the offline voices. */
export function forVoice(text: string): string {
  let t = String(text).replace(/(?:\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200d|\ufe0f)+/gu, " ")
    .replace(/\s*(?:[…→←≠≈•·|]|_{2,})\s*(?=[.!?,]|$)/gu, "").replace(/\s*(?:[…→←≠≈•·|]|_{2,})\s*/gu, ", ").replace(/^[\s,]+/, "");
  for (const [re, w] of SHORT) t = t.replace(re, w);
  t = numbers(t).replace(/([Ss])tr\. ?(?=\d)/g, (_, s: string) => s + "traße ");
  return t.replace(/\p{L}+(?:-\p{L}+)*/gu, word).replace(/ {2,}/g, " ").trim(); }

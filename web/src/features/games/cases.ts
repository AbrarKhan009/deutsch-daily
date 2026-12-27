import { CASE_DEM, CASE_DEN, CASE_MEIN, CASE_MIR, CASE_WO, CASE_WORDS, GIFT_PEOPLE, GIFT_THINGS, GIFT_VERBS, PRONOUNS, type CaseLine } from "../../content/games_cases";
import { act } from "../../core/act";
import { expose } from "../../core/bridge";
import { esc, shuffle } from "../../core/dom";
import { ST } from "../../core/state";
import { header, openSheet } from "../../core/ui";
import type { Question, RoundGame } from "./round";
import { bestOf } from "./shared";

/* ---------- ⚖️ DEN ODER DEM?: Dativ and Akkusativ, everything in one game ----------
   Eight stations: the articles in the Akkusativ and in the Dativ, words that decide the case, two cases in one sentence (presents),
   Wo?/Wohin?, pronouns, ein/mein/kein, and an exam with all of it. Sentences: content/games_cases.ts. The round itself: round.ts. */
type Case = "D" | "A";
/** One possible question. keys = [what it has in common with others, how many of those a round may have] */
interface Item { id: string; keys: [string, number][]; make: () => Question }
interface Station { icon: string; de: string; en: string; lvl: string; rule: string; items: () => Item[] }
const NAME = { D: "Dativ", A: "Akkusativ" } as const, HALF = 5;
const ARTICLES = ["der", "die", "das", "dem", "den"];
const PREPS = CASE_WORDS.slice(0, 13).map(w => w[0]);

/* --- the sentence with its gaps --- */
/** cases = the case of each gap; got = what the learner has put in so far. */
function sentence(text: string, right: string[], cases: Case[], got: readonly string[], done: boolean): string {
  return text.split("___").map((part, i) => { if (i === right.length) return esc(part);
    const has = got[i], a = right[i]!, c = cases[i]!;
    return esc(part) + (has === undefined ? `<span class="fcSlot${i === got.length ? " now" : ""}">?</span>` : !done ? `<button class="fcSlot full" ${act("click", ["roundUndo"])} aria-label="Take ${esc(has)} back">${esc(has)}</button>`
      : has === a ? `<span class="fcSlot c${c}">${esc(a)} ✓</span>` : `<s class="fcOut">${esc(has)}</s> <span class="fcSlot c${c}">${esc(a)}</span>`); }).join(""); }
const fill = (text: string, right: string[]): string => right.reduce((s, a) => s.replace("___", a), text);
const tip = (st: string): string => `<div class="gzRule fcTip"><span>${STATIONS[st]!.rule}</span><button class="chip" ${act("click", ["caseTable"])}>💡 Table</button></div>`;
const box = (c: Case, small: string, big: string): string => `<div class="fcBox c${c}"><small>${small}</small><b lang="de">${big}</b></div>`;

/** What decides the case, in plain words. */
function because(trigger: string, c: Case): string { const name = NAME[c];
  if (trigger === "Wohin?") return "Wohin? Something moves to a place: Akkusativ.";
  if (trigger === "Wo?") return "Wo? It is already there: Dativ.";
  if (PREPS.includes(trigger)) return `${trigger} always takes the ${name}.`;
  if (trigger.includes("(Wem?)")) return `${trigger.replace(" (Wem?)", "")}: the person who gets something is Dativ (Wem?).`;
  return `${trigger} + ${name}${/…|\(/.test(trigger) ? "" : c === "D" ? " (Wem?)" : " (Wen? Was?)"}.`; }
/** "der Hund" + "den" → "den Hund"; in the plural the noun can get an -n: the word after the gap is the right one. */
function changed(l: CaseLine): string { const next = /___ (\p{L}[\p{L}-]*)/u.exec(l[0]); return l[2].includes(" ") && !l[2].includes("(") && next ? `${l[1]} ${next[1]}` : l[1]; }
/** The case of a sentence. ein/mein: -em and -er are Dativ, -en is Akkusativ (meinen Hund) except in the plural (bei unseren Eltern). */
function caseOf(st: string, l: CaseLine): Case { const a = l[1];
  if (st === "den" || st === "dem") return st === "den" ? "A" : "D";
  if (st === "wo") return l[4] === "Wo?" ? "D" : "A";
  if (st === "mir") return /^(mir|dir|ihm|ihr|ihnen|Ihnen)$/.test(a) ? "D" : "A";
  return /e[mr]$/.test(a) || a.endsWith("en") && l[2].split(" ")[0]!.endsWith("e") ? "D" : "A"; }

function lineItem(st: string, l: CaseLine, i: number, tiles: () => string[], keys: [string, number][]): Item { const c = caseOf(st, l), id = `${st}-${i}`, whole = fill(l[0], [l[1]]), to = changed(l), same = to === l[2];
  return { id, keys, make: () => ({ id, right: l[1], pics: false, look: "tiles", choices: tiles().map(t => ({ id: t, html: esc(t) })),
    tip: tip(st), ask: (got, done) => `<div class="fcPic" aria-hidden="true">${l[3]}</div><div class="fcSay" lang="de">${sentence(l[0], [l[1]], [c], got, done)}</div>${done ? "" : `<div class="fcFrom" lang="de">${esc(l[2])} → ?</div>`}`,
    after: whole, why: () => `${box(c, esc(because(l[4], c)), same ? `${esc(to)} <small>stays the same</small>` : `${esc(l[2])} → ${esc(to)}`)}<p class="sub">${esc(l[5])}</p>`,
    line: { de: whole, en: `${l[4]} + ${NAME[c]} · ${l[5]}` },
    wrong: () => ({ key: "fa:" + id, kind: "mc", sub: "Dativ or Akkusativ?", q: l[0], hint: `${l[2]} → ?`, options: shuffle([l[1], ...shuffle(tiles().filter(t => t !== l[1])).slice(0, 3)]), a: l[1], explain: because(l[4], c), full: whole, tr: l[5] }) }) }; }

const articleLines = (st: string, list: readonly CaseLine[]) => (): Item[] => list.map((l, i) => lineItem(st, l, i, () => ARTICLES, st === "wo" ? [["case " + l[4], HALF], ["pair " + (i >> 1), 1]] : [["answer " + l[1], HALF - 1], ["noun " + l[2], 1]]));
const pronounItems = (): Item[] => CASE_MIR.map((l, i) => lineItem("mir", l, i, () => [...PRONOUNS[l[2].split(" ")[0]!]!], [["case " + caseOf("mir", l), HALF], ["person " + l[2].split(" ")[0]!, 3]]));
const endings = (l: CaseLine): string[] => { const w = l[2].split(" ")[0]!, stem = w.endsWith("e") ? w.slice(0, -1) : w; return ["", "e", "en", "em", "er"].map(e => stem + e); };
const meinItems = (): Item[] => CASE_MEIN.map((l, i) => lineItem("mein", l, i, () => endings(l), [["case " + caseOf("mein", l), HALF]]));

/* --- 🧺 two baskets: the words of the round stay in them --- */
const mark = (s: string): string => esc(s).replace(/\*(.+?)\*/, "<u>$1</u>");
const wordItems = (): Item[] => CASE_WORDS.map(([w, c, ex, en], i) => { const id = `korb-${i}`, whole = ex.replace(/\*/g, ""), other = c === "D" ? "A" : "D";
  const basket = (b: Case) => (before: readonly Question[]): string => `<b>${NAME[b]}</b><small>${b === "D" ? "dem · der · den" : "den · die · das"}</small><span class="fcIn">${before.filter(q => q.id.startsWith("korb-") && q.right === b).map(q => `<i lang="de">${esc(CASE_WORDS[Number(q.id.slice(5))]![0])}</i>`).join("")}</span>`;
  return { id, keys: [["case " + c, HALF]], make: () => ({ id, right: c, pics: false, look: "baskets", choices: (["D", "A"] as const).map(b => ({ id: b, html: basket(b) })),
    ask: () => `<h2>Which basket?</h2><div class="fcWord" lang="de">${esc(w)}</div>`, after: whole,
    why: () => `${box(c, `${esc(w)} + ${NAME[c]}`, mark(ex))}<p class="sub">${esc(en)}</p>`, line: { de: whole, en: `${w} + ${NAME[c]} · ${en}` },
    wrong: () => ({ key: "fa:" + id, kind: "mc", sub: "Dativ or Akkusativ?", q: w, options: [NAME.D, NAME.A], a: NAME[c], explain: `${w} + ${NAME[c]}, not ${NAME[other]}.`, full: whole, tr: en }) }) }; });

/* --- 🎁 presents: the person is Dativ, the thing is Akkusativ --- */
const DAT: Record<string, string> = { der: "dem", die: "der", das: "dem" }, AKK: Record<string, string> = { der: "den", die: "die", das: "das" };
function giftItem(p: string, t: string): Item { const [who, face, whoEn] = GIFT_PEOPLE[p]!, [what, pic, whatEn] = GIFT_THINGS[t]!, [g1, n1] = who.split(" ") as [string, string], [g2, n2] = what.split(" ") as [string, string];
  const [verb, verbEn] = GIFT_VERBS[(Object.keys(GIFT_PEOPLE).indexOf(p) + Object.keys(GIFT_THINGS).indexOf(t)) % GIFT_VERBS.length]!, right = [DAT[g1]!, AKK[g2]!], id = `gift-${p}-${t}`, text = `Ich ${verb} ___ ${n1} ___ ${n2}.`, whole = fill(text, right), en = `I ${verbEn} ${whoEn} ${whatEn}.`;
  const pair = (a: string, b: string): string => `${a} … ${b}`, change = (from: string, to: string): string => from === to ? `${esc(to)} <small>stays the same</small>` : `${esc(from)} → ${esc(to)}`;
  const label = (x: string, w: string): string => `<div><span aria-hidden="true">${x}</span><b><span class="g-${w.split(" ")[0]}"><span class="art">${esc(w.split(" ")[0]!)}</span></span> ${esc(w.split(" ")[1]!)}</b></div>`;
  return { id, keys: [["person " + p, 1], ["thing " + t, 1], ["answer " + right.join(), 3]], make: () => ({ id, right: right.join("|"), gaps: 2, pics: false, look: "tiles", choices: ARTICLES.map(a => ({ id: a, html: a })),
    tip: tip("gift"), ask: (got, done) => `<div class="fcGive" lang="de"><div><span aria-hidden="true">🧑</span><b>ich</b></div><i aria-hidden="true">➜</i>${label(pic, what)}<i aria-hidden="true">➜</i>${label(face, who)}</div><div class="fcSay" lang="de">${sentence(text, right, ["D", "A"], got, done)}</div>`,
    after: whole, why: () => `<div class="fcTwo">${box("D", "Wem? The person: Dativ", change(who, `${right[0]} ${n1}`))}${box("A", "Was? The thing: Akkusativ", change(what, `${right[1]} ${n2}`))}</div><p class="sub">${esc(en)}</p>`,
    line: { de: whole, en }, wrong: () => ({ key: "fa:" + id, kind: "mc", sub: "Dativ + Akkusativ", q: text, hint: `${who} · ${what}`, options: shuffle([...new Set([right.join(" … "), pair(g1, g2), pair(right[0]!, g2 === "der" ? "der" : "dem"), pair(g1 === "die" ? "die" : "den", right[1]!), pair("den", "dem")])].slice(0, 4)), a: right.join(" … "), explain: `Wem? ${right[0]} ${n1} (Dativ). Was? ${right[1]} ${n2} (Akkusativ).`, full: whole, tr: en }) }) }; }
const giftItems = (): Item[] => Object.keys(GIFT_PEOPLE).flatMap(p => Object.keys(GIFT_THINGS).map(t => giftItem(p, t)));

const STATIONS: Record<string, Station> = {
  den: { icon: "👀", de: "Wen oder was?", en: "Akkusativ: der becomes den", lvl: "A1", rule: "<b>Akkusativ</b> Only der changes: der → den.", items: articleLines("den", CASE_DEN) },
  dem: { icon: "🤝", de: "Wem?", en: "Dativ: dem, der, den", lvl: "A1", rule: "<b>Dativ</b> der, das → dem · die → der · plural → den", items: articleLines("dem", CASE_DEM) },
  korb: { icon: "🧺", de: "Zwei Körbe", en: "mit, für, helfen, sehen: which case?", lvl: "A2", rule: "", items: wordItems },
  gift: { icon: "🎁", de: "Geschenke-Party", en: "Both cases in one sentence", lvl: "A2", rule: "<b>Wem? Was?</b> The person is Dativ, the thing Akkusativ.", items: giftItems },
  wo: { icon: "📍", de: "Wo oder wohin?", en: "auf dem Tisch, auf den Tisch", lvl: "A2", rule: "<b>Wo oder wohin?</b> Wohin? → Akkusativ · Wo? → Dativ", items: articleLines("wo", CASE_WO) },
  mir: { icon: "💬", de: "Mich oder mir?", en: "mich, dir, ihn, ihr, Ihnen", lvl: "A2", rule: "<b>Mich oder mir?</b> Akkusativ: mich, dich, ihn · Dativ: mir, dir, ihm", items: pronounItems },
  mein: { icon: "👪", de: "Einen, meinem, keiner", en: "Endings of ein, mein and kein", lvl: "B1", rule: "<b>The same endings</b> den → einen · dem → einem · der → einer", items: meinItems },
  mix: { icon: "🏆", de: "Meisterprüfung", en: "Everything mixed, without help", lvl: "B1", rule: "", items: () => [] } };
const EXAM: Record<string, number> = { den: 1, dem: 1, korb: 2, gift: 2, wo: 2, mir: 1, mein: 1 };

/** n questions: up to three old mistakes first, then new ones without too many of the same kind. */
function choose(items: Item[], n: number): Item[] { const old = new Set(ST.wrong.map(q => (q as { key: string }).key)), out = shuffle(items.filter(x => old.has("fa:" + x.id))).slice(0, Math.min(3, n));
  for (const strict of [true, false]) for (const x of shuffle(items)) { if (out.length >= n) break; if (out.includes(x)) continue;
    if (strict && x.keys.some(([k, max]) => out.filter(o => o.keys.some(y => y[0] === k)).length >= max)) continue;
    out.push(x); }
  return out; }
function make(st: string, n: number): Question[] {
  if (st === "mix") return shuffle(Object.entries(EXAM).flatMap(([k, m]) => choose(STATIONS[k]!.items(), m))).map(x => ({ ...x.make(), tip: "" }));
  return shuffle(choose(STATIONS[st]!.items(), n)).map(x => x.make()); }

/* --- the stations and the table --- */
export function vCaseList(): string { const row = ([id, s]: [string, Station]): string => { const b = bestOf("fall-" + id);
    return `<div class="card rdItem" ${act("click", ["roundOpen", "fall", id])}><div class="row"><div class="ico">${s.icon}</div><div class="grow"><div class="t">${esc(s.de)}</div><div class="sub">${esc(s.en)}</div></div>${b ? `<span class="rdDone${b < 10 ? " rdNew" : ""}">${b >= 10 ? "✓ " : ""}${b}/10</span>` : `<span class="chev">›</span>`}</div></div>`; };
  return header("⚖️ Den oder dem?", "Dativ and Akkusativ, step by step") + `<div class="wrap">
    <div class="card">${table()}</div>
    ${["A1", "A2", "B1"].map(lv => `<div class="sec">${lv}</div>${Object.entries(STATIONS).filter(([, s]) => s.lvl === lv).map(row).join("")}`).join("")}
    <div class="sec">Lessons</div>
    <div class="card rdItem" ${act("click", ["go", "lesson", { id: "akkusativ" }])}><div class="row"><div class="ico">📘</div><div class="grow"><div class="t">Akkusativ</div><div class="sub">Grammar lesson</div></div><span class="chev">›</span></div></div>
    <div class="card rdItem" ${act("click", ["go", "lesson", { id: "dativ" }])}><div class="row"><div class="ico">📘</div><div class="grow"><div class="t">Dativ</div><div class="sub">Grammar lesson</div></div><span class="chev">›</span></div></div></div>`; }
const table = (): string => `<table class="fcTable"><caption>The articles</caption><tr><th></th><th class="g-der"><span class="art">der</span></th><th class="g-die"><span class="art">die</span></th><th class="g-das"><span class="art">das</span></th><th>plural</th></tr>
  <tr class="cA"><th>Akkusativ</th><td><b>den</b></td><td>die</td><td>das</td><td>die</td></tr><tr class="cD"><th>Dativ</th><td><b>dem</b></td><td><b>der</b></td><td><b>dem</b></td><td><b>den</b> +n</td></tr></table>`;
const PEOPLE = [["ich", "mich", "mir"], ["du", "dich", "dir"], ["er", "ihn", "ihm"], ["sie", "sie", "ihr"], ["es", "es", "ihm"], ["wir", "uns", "uns"], ["ihr", "euch", "euch"], ["sie, Sie", "sie, Sie", "ihnen, Ihnen"]];
function caseTable(): void { openSheet(`<h3>Dativ and Akkusativ</h3>${table()}
  <p class="sub">ein, mein and kein get the same endings: einen, einem, einer.</p>
  <table class="fcTable"><caption>The pronouns</caption><tr><th></th><th class="cA">Akkusativ</th><th class="cD">Dativ</th></tr>${PEOPLE.map(([a, b, c]) => `<tr><th>${a}</th><td>${b}</td><td>${c}</td></tr>`).join("")}</table>
  <button class="btn full" style="margin-top:14px" ${act("click", ["closeSheet"])}>Back to the game</button>`); }

export const CASES: RoundGame = { screen: "fall", list: "faelle", icon: "⚖️", title: "Den oder dem?", make, intro: "", ends: ["Fall-Profi! 🏆", "Weiter üben! 🌱"],
  levels: Object.fromEntries(Object.entries(STATIONS).map(([k, s]) => [k, { de: s.de, en: s.en, icon: s.icon, pts: k === "mix" ? 3 : 2 }])) };

expose({ caseTable, caseAll: () => Object.keys(EXAM).flatMap(k => STATIONS[k]!.items().map(x => x.make())) });

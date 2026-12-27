import { THINGS, askable, catScene, type Prep } from "../../content/games_cat";
import { expose } from "../../core/bridge";
import { esc, shuffle } from "../../core/dom";
import { ST } from "../../core/state";
import type { Question, RoundGame } from "./round";

/* ---------- 🐈 WO IST DIE KATZE?: prepositions of place with Dativ (Wo?) and Akkusativ (Wohin?) ----------
   Seven questions show a picture and ask for the words: two wrong places and the right place in the wrong case.
   Three (hard: four) are for listening: hear the sentence, tap the picture. Pictures and places: content/games_cat.ts. */
interface Place { t: string; p: Prep; move: boolean }   // move = Wohin? (the cat is on its way)
const ART = { der: ["dem", "den"], die: ["der", "die"], das: ["dem", "das"], pl: ["den", "die"] } as const;
const PREP_EN: Record<Prep, [string, string]> = { auf: ["on", "onto"], unter: ["under", "under"], neben: ["next to", "next to"], hinter: ["behind", "behind"], vor: ["in front of", "in front of"], in: ["in", "into"], zwischen: ["between", "between"] };
const VERB: Record<Prep, string> = { auf: "springt", in: "springt", unter: "läuft", hinter: "läuft", neben: "setzt sich", vor: "setzt sich", zwischen: "setzt sich" };
const VERB_EN: Record<string, string> = { springt: "jumps", "läuft": "runs", "setzt sich": "sits down", kriecht: "crawls", klettert: "climbs" };

const spot = (x: Place) => THINGS[x.t]!.at[x.p]!;
const verb = (x: Place): string => spot(x).verb || VERB[x.p];
const noun = (x: Place): string => { const n = THINGS[x.t]!; return !x.move && n.dat || n.de; };
const article = (x: Place): string => ART[THINGS[x.t]!.g][x.move ? 1 : 0];
/** "unter dem Tisch", "im Schrank", "ins Auto" */
const phrase = (x: Place): string => { const s = `${x.p} ${article(x)} ${noun(x)}`; return s.replace(/^in dem /, "im ").replace(/^in das /, "ins "); };
const english = (x: Place): string => { const own = spot(x).en, k = x.move ? 1 : 0; if (own) return own[k];
  return `${x.move && verb(x) === "setzt sich" ? PREP_EN[x.p][0] : PREP_EN[x.p][k]} the ${THINGS[x.t]!.en}`; };
const sentence = (x: Place): string => `Die Katze ${x.move ? verb(x) : "ist"} ${phrase(x)}.`;
const sentenceEn = (x: Place): string => `The cat ${x.move ? VERB_EN[verb(x)] : "is"} ${english(x)}.`;
const ask = (x: Place): string => x.move ? `Wohin ${verb(x)} die Katze?` : "Wo ist die Katze?";
const idOf = (x: Place): string => `${x.t}-${x.p}${x.move ? "-m" : ""}`;
const nominative = (x: Place): string => { const n = THINGS[x.t]!; return `${n.g === "pl" ? "die" : n.g} ${n.de}`; };
const placesOf = (t: string): Prep[] => Object.keys(THINGS[t]!.at) as Prep[];

const allPlaces = (move: boolean): Place[] => Object.keys(THINGS).flatMap(t => placesOf(t).filter(p => askable(t, p)).map(p => ({ t, p, move })));
/** Two other places of the same thing and the right place in the wrong case. */
const wordChoices = (x: Place): Place[] => shuffle([x, { ...x, move: !x.move }, ...shuffle(placesOf(x.t).filter(p => p !== x.p)).slice(0, 2).map(p => ({ ...x, p }))]);
/** Easy and medium: other places of the same thing, if needed the same place at another thing. Hard: the same place with and without the arrow. */
function picChoices(x: Place, both: boolean): Place[] { const other = shuffle(placesOf(x.t).filter(p => p !== x.p));
  if (both) return shuffle([x, { ...x, move: !x.move }, { ...x, p: other[0]! }, { ...x, p: other[0]!, move: !x.move }]);
  const more = shuffle(Object.keys(THINGS).filter(t => t !== x.t && THINGS[t]!.g !== "pl" && THINGS[t]!.at[x.p])).map(t => ({ ...x, t }));
  return shuffle([x, ...other.map(p => ({ ...x, p })), ...more, ...allPlaces(x.move).filter(y => y.t !== x.t)].slice(0, 4)); }

const picture = (x: Place): string => catScene(idOf(x));
/** Case rule for this place, in one line. */
function caseRule(x: Place): string { const from = nominative(x), to = `${article(x)} ${noun(x)}`;
  return `${x.move ? "The cat is on its way (Wohin?): Akkusativ" : "The cat is already there (Wo?): Dativ"}, ${from === to ? `${from} stays the same` : `${from} → ${to}`}.${/^ins? |^im /.test(phrase(x)) && THINGS[x.t]!.g !== "die" && !(x.move && THINGS[x.t]!.g === "der") ? ` in + ${article(x)} = ${phrase(x).split(" ")[0]}.` : ""}`; }
function why(x: Place, pick: Place | null): string { const wo = { ...x, move: false }, wohin = { ...x, move: true };
  const first = !pick ? "" : pick.t === x.t && pick.p === x.p ? `<p>${esc(caseRule(x))}</p>` : `<p>“${esc(phrase(pick))}” means “${esc(english(pick))}”.</p>`;
  const row = (y: Place, label: string): string => `<div${y.move === x.move ? ` class="on"` : ""}><small>${label}</small><span lang="de">${esc(sentence(y)).replace(esc(phrase(y)), `<b>${esc(phrase(y))}</b>`)}</span></div>`;
  return `${first}<div class="ktTwo">${row(wo, "Wo? Dativ")}${row(wohin, "Wohin? Akkusativ")}</div><p class="sub">${esc(sentenceEn(x))}</p>`; }

function question(x: Place, listen: boolean, both: boolean): Question { const four = listen ? picChoices(x, both) : wordChoices(x);
  return { id: idOf(x), right: idOf(x), pics: listen, choices: four.map(y => ({ id: idOf(y), html: listen ? picture(y) : esc(phrase(y)), name: sentenceEn(y) })),
    ask: listen ? "<h2>Which picture is right?</h2>" : `<h2 lang="de">${ask(x)}</h2><div class="ktPic">${picture(x)}</div>`, ...(listen ? { say: sentence(x) } : {}), after: sentence(x),
    why: pick => why(x, four.find(y => idOf(y) === pick) || null), line: { de: sentence(x), en: sentenceEn(x) },
    wrong: () => ({ key: "ka:" + idOf(x), kind: "mc", sub: x.move ? "Prepositions · Wohin?" : "Prepositions · Wo?", q: ask(x), hint: english(x), scene: "ka:" + idOf(x), options: wordChoices(x).map(phrase), a: phrase(x), explain: caseRule(x), full: sentence(x), tr: sentenceEn(x) }) }; }

function make(level: string, n: number): Question[] { const all = level === "easy" ? allPlaces(false) : level === "medium" ? allPlaces(true) : [...allPlaces(false), ...allPlaces(true)];
  const old = new Set(ST.wrong.map(q => (q as { key: string }).key)), out = shuffle(all.filter(x => old.has("ka:" + idOf(x)))).slice(0, 3);
  // every thing once, no preposition more than twice, on the hard level as many Wo? as Wohin?
  for (const strict of [true, false]) for (const x of shuffle(all)) { if (out.length >= n) break; if (out.some(o => o.t === x.t)) continue;
    if (strict && (out.filter(o => o.p === x.p).length > 1 || level === "hard" && out.filter(o => o.move === x.move).length >= n / 2)) continue;
    out.push(x); }
  const listen = shuffle(out.map((_, k) => k).filter(k => k > 0)).slice(0, level === "hard" ? 4 : 3);
  return out.map((x, k) => question(x, listen.includes(k), level === "hard")); }

export const CAT_GAME: RoundGame = { screen: "katze", icon: "🐈", title: "Wo ist die Katze?", make, ends: ["Katzenprofi! 🏆", "Weiter üben! 🌱"],
  intro: `<p>The cat is always somewhere else. Look at the picture and choose the right words, or listen and tap the picture.</p>
    <div class="ktDemo"><div>${catScene("tisch-unter")}<b lang="de">Wo?</b><span lang="de">unter <u>dem</u> Tisch</span></div><div>${catScene("tisch-unter-m")}<b lang="de">Wohin?</b><span lang="de">unter <u>den</u> Tisch</span></div></div>`,
  lesson: { id: "prep1", text: "📦 First look at the lesson" },
  levels: { easy: { de: "Wo?", en: "the cat is there: Dativ", icon: "🐈", pts: 1 }, medium: { de: "Wohin?", en: "the cat moves: Akkusativ", icon: "🐾", pts: 2 }, hard: { de: "Gemischt", en: "both, listen without text", icon: "🔥", pts: 3 } } };

expose({ catScene });   // for the end-to-end tests

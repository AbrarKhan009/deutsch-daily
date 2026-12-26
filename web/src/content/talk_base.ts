/* ---------- 🗣️ Sprich mit Lena: how a chat is written (used by content/talk*.ts, features/talk.ts) ----------
   Lena (or another person) asks, the learner answers in German (spoken, typed or tapped).
   A turn: bot = the question, ideas = sample answers (the first one is the model answer), ok = what counts as an answer
   (words or phrases, written without umlauts: ä → a, ö → o, ü → u, ß → ss), re = the reply ({name} = the learner's name).
   Special entries in ok: "#name" a name, "#num" a number, "#free3" any short answer of 1–3 words, "#say5" any German answer of at
   least 5 words, "#any" anything in German.
   more = a follow-up question, asked once when the answer has fewer than min words or none of the words in one
   (full: a short but complete sentence is enough, "Ich spiele Cricket").
   alt = other replies for some answers ([words, reply, English], the first that fits); tip = notes for the summary ([pattern, note]). */
interface TalkMore { min?: number; one?: string[]; full?: boolean; ask: string; en: string }
export interface TalkTurn { bot: string; en: string; ideas: string[]; model: string; ok: string[]; re: string; reEn: string;
  alt?: [string[], string, string][]; tip?: [string, string][]; more?: TalkMore }
/** sec: the part of the list ("rez" = at the hotel reception, the learner is the receptionist); name, av, voice: the partner (default Lena, 👩, "f1");
    easy: a first chat, the ideas are always open */
export interface TalkChat { id: string; lvl: string; icon: string; title: string; en: string; who: string; goal: string; sie?: boolean; turns: TalkTurn[];
  sec?: string; name?: string; av?: string; voice?: string; easy?: boolean }

/** One turn, short form. */
export const q = (bot: string, en: string, ideas: string[], model: string, ok: string[], re: string, reEn: string, x: Partial<TalkTurn> = {}): TalkTurn =>
  ({ bot, en, ideas, model, ok, re, reEn, ...x });
/** A follow-up for answers with fewer than min words. */
export const more = (min: number, ask: string, en: string): Partial<TalkTurn> => ({ more: { min, ask, en } });
/** A1: a full sentence, please (Lena, du). */
export const full = (min: number): Partial<TalkTurn> =>
  ({ more: { min, full: true, ask: "Gut! Und jetzt bitte im ganzen Satz.", en: "Good! And now in a full sentence, please." } });
/** A follow-up when none of these words is in the answer, e.g. only "ja". */
export const need = (one: string[], ask: string, en: string): Partial<TalkTurn> => ({ more: { one, ask, en } });
const REASON = ["weil", "denn", "deshalb", "deswegen", "darum", "damit", "obwohl", "wegen"];
/** A2, B1: a reason, please. */
export const why = (ask: string, en: string, also: string[] = []): Partial<TalkTurn> => ({ more: { one: [...REASON, ...also], ask, en } });

// ---------- notes for the summary (patterns see the answer in lower case, without umlauts and punctuation) ----------
type Tip = [string, string];
const DAYS = "montag|dienstag|mittwoch|donnerstag|freitag|samstag|sonntag";
const T_AM: Tip = [`\\b(um|in|an) (${DAYS})\\b`, "Days take am: am Montag, am Samstag."];
const T_UM: Tip = ["\\b(am|an|in) (\\d{1,2}|eins|zwei|drei|vier|funf|sechs|sieben|acht|neun|zehn|elf|zwolf) uhr\\b", "Times take um: um acht Uhr."];
const T_ORDER: Tip = [`^(dann|danach|zuerst|morgen|heute|gestern|am (abend|morgen|nachmittag|wochenende|${DAYS})) ich \\w+`,
  "The verb is always in second place: Am Abend koche ich (not Am Abend ich koche)."];
const T_WEIL: Tip = ["\\b(weil|dass|obwohl) (ich|du|er|sie|es|wir|man) (bin|ist|sind|habe|hat|haben|mochte|war|hatte) \\w+",
  "After weil, dass and obwohl the verb goes to the end: weil ich keine Zeit habe."];
const T_SEIN: Tip = ["\\bhabe (?:(?!(?:bin|sind|ist|und|aber|dann|weil|dass)\\b)\\w+ )*(gegangen|gefahren|gekommen|geblieben|aufgestanden|geflogen|gereist|aufgewacht|aufgewachsen)\\b",
  "Verbs of movement and change take sein in the Perfekt: Ich bin gegangen, ich bin aufgestanden (not ich habe)."];
const T_SIE: Tip = ["\\b(du|dein|deine|deinen|deinem|deiner|dir|dich)\\b", "With people you don't know, use Sie: Haben Sie …? Wie ist Ihr Name? (not du, dein)."];
const T_GUEST: Tip = ["\\b(du|dein|deine|deinen|deinem|dir|dich)\\b", "At the reception speak to guests with Sie: Wie ist Ihr Name? Haben Sie …? (not du, dein)."];
/** Finished chats: every turn gets the notes for its level, and the Sie note where Sie is right. */
export const chatsOf = (lvl: "A1" | "A2" | "B1", list: Omit<TalkChat, "lvl">[]): TalkChat[] => { const base = lvl === "A1" ? [T_AM, T_UM, T_ORDER] : [T_AM, T_UM, T_ORDER, T_WEIL, T_SEIN];
  return list.map(c => ({ ...c, lvl, turns: c.turns.map(t => ({ ...t, tip: [...(t.tip || []), ...base, ...(!c.sie ? [] : c.sec === "rez" ? [T_GUEST] : [T_SIE])] })) })); };
/** a reception turn of the older chats (content/talk.ts): with the Sie note */
export const rz = (t: TalkTurn): TalkTurn => ({ ...t, tip: [...(t.tip || []), T_GUEST] });

// ---------- word lists for ok ----------
export const COUNTRIES = ["pakistan", "indien", "bangladesch", "afghanistan", "iran", "nepal", "sri lanka", "deutschland", "osterreich", "schweiz", "england", "grossbritannien",
  "amerika", "usa", "kanada", "turkei", "syrien", "irak", "agypten", "marokko", "nigeria", "china", "japan", "italien", "spanien", "frankreich", "polen", "russland", "ukraine", "dubai", "saudi arabien"];
export const JOBS = ["student", "studentin", "schuler", "schulerin", "lehrer", "lehrerin", "ingenieur", "ingenieurin", "arzt", "arztin", "krankenpfleger", "krankenschwester", "pflegekraft",
  "verkaufer", "verkauferin", "koch", "kochin", "fahrer", "fahrerin", "programmierer", "programmiererin", "informatiker", "informatikerin", "hausfrau", "hausmann", "arbeitslos", "rentner", "rentnerin", "kaufmann", "kauffrau", "mechaniker", "elektriker", "friseur", "friseurin", "buchhalter", "buchhalterin", "polizist", "polizistin", "ich bin", "arbeite", "studiere", "schule", "beruf", "firma", "job"];
export const DRINKS = ["kaffee", "tee", "wasser", "cola", "saft", "apfelsaft", "orangensaft", "milch", "kakao", "cappuccino", "espresso", "latte", "limonade", "eistee", "chai"];
export const MEALS = ["suppe", "salat", "fisch", "hahnchen", "schnitzel", "reis", "kartoffeln", "nudeln", "vegetarisch", "vegetarische", "fleisch", "kuchen", "nachtisch", "dessert",
  "gemuse", "pizza", "steak", "curry", "gibt"];
export const TIME = ["#num", "uhr", "halb", "viertel", "mittag", "mitternacht", "morgens", "abends", "vormittag", "nachmittag", "abend"];
export const SICK = ["schmerzen", "kopfschmerzen", "bauchschmerzen", "ruckenschmerzen", "zahnschmerzen", "halsschmerzen", "bauchweh", "kopfweh", "fieber", "husten", "schnupfen", "erkaltet", "erkaltung", "grippe", "weh", "krank", "mude", "ubel", "schlecht", "schwindlig"];
export const SINCE = ["seit", "gestern", "heute", "tag", "tage", "tagen", "woche", "wochen", "monat", "monaten", "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonntag", "#num"];
export const CLOTHES = ["hose", "jacke", "pullover", "hemd", "bluse", "kleid", "rock", "mantel", "schuhe", "schuh", "jeans", "shirt", "t shirt", "anzug", "schal", "hut", "mutze", "socken", "handschuhe", "stiefel"];
/** der-words after möchte, hätte gern, nehme take einen */
export const EINEN = "\\b(ein|eine) (kaffee|tee|saft|apfelsaft|orangensaft|kakao|cappuccino|espresso|kuchen|keks|muffin|toast|salat)\\b";

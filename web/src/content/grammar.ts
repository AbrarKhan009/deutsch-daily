import type { GrammarGroup } from "../types";
import { expose } from "../core/bridge";

// Deutsch Daily — grammar groups and lessons
// Topics without a "lesson" are shown as "Coming soon".
export const GRAMMAR_GROUPS: GrammarGroup[] = [
{id:"nouns", name:"Nouns & Articles", icon:"📘", topics:[
  {id:"articles", title:"Articles & gender (der/die/das)", ex:"der Tisch · die Lampe · das Bett"},
  {id:"plural", title:"Plural forms", ex:"der Stuhl → die Stühle"},
  {id:"pronouns", title:"Personal pronouns", ex:"ich, du, er, sie, es …"},
  {id:"negation", title:"Negation: nicht & kein", ex:"Ich habe kein Auto."},
]},
{id:"verbs", name:"Verbs", icon:"⚡", topics:[
  {id:"present", title:"Present tense (regular verbs)", ex:"ich lerne, du lernst"},
  {id:"seinhaben", title:"sein & haben", ex:"Ich bin müde. Ich habe Zeit."},
  {id:"irregular", title:"Irregular verbs", ex:"fahren → du fährst"},
  {id:"modal", title:"Modal verbs", ex:"Ich kann gut kochen."},
  {id:"separable", title:"Separable verbs", ex:"Ich stehe um 7 Uhr auf."},
  {id:"reflexive", title:"Reflexive verbs", ex:"Ich freue mich."},
  {id:"imperative", title:"Imperative", ex:"Komm bitte her!"},
  {id:"passive", title:"Passive", ex:"Das Haus wird gebaut."},
]},
{id:"sentence", name:"Sentence structure", icon:"🧩", topics:[
  {id:"v2", title:"Word order: verb in position 2", ex:"Heute lerne ich Deutsch."},
  {id:"questions", title:"Questions (W-Fragen)", ex:"Wo wohnst du?"},
  {id:"subclause", title:"Verb at the end (weil, dass)", ex:"…, weil ich müde bin."},
  {id:"connectors", title:"Connectors", ex:"deshalb, obwohl, trotzdem"},
  {id:"relative", title:"Relative clauses", ex:"Der Mann, der dort steht …"},
]},
{id:"tenses", name:"Tenses", icon:"⏳", topics:[
  {id:"perfekt", title:"Perfekt", ex:"Ich habe gegessen."},
  {id:"praeteritum", title:"Präteritum", ex:"Ich war in Berlin."},
  {id:"futur", title:"Futur I", ex:"Ich werde morgen kommen."},
  {id:"konjunktiv", title:"Konjunktiv II (würde/hätte/wäre)", ex:"Ich hätte gern einen Tee."},
]},
{id:"cases", name:"Cases", icon:"🎯", topics:[
  {id:"nominativ", title:"Nominativ", ex:"Der Mann ist hier."},
  {id:"akkusativ", title:"Akkusativ", ex:"Ich sehe den Mann."},
  {id:"dativ", title:"Dativ", ex:"Ich helfe dem Mann."},
  {id:"genitiv", title:"Genitiv", ex:"das Auto des Mannes"},
  {id:"prepositions", title:"Prepositions with cases", ex:"mit dem Bus · für den Chef"},
  {id:"adjendings", title:"Adjective endings", ex:"ein guter Kaffee"},
  {id:"comparison", title:"Comparison", ex:"schnell – schneller – am schnellsten"},
]},
];
export const LESSONS = {
articles: {
  when: "Every German noun has a gender: masculine, feminine or neuter. The article (the word for \"the\" or \"a\") shows the gender. The gender is often not logical, so always learn a new noun together with its article.",
  table: {head:["Gender","the","a / an","Example"], rows:[
    ["Masculine","der","ein","der Tisch – ein Tisch"],
    ["Feminine","die","eine","die Lampe – eine Lampe"],
    ["Neuter","das","ein","das Bett – ein Bett"],
    ["Plural (all genders)","die","–","die Tische"]]},
  rules: [
    ["die","Words ending in -ung, -heit, -keit, -schaft, -ion, -tät","die Wohnung, die Freiheit, die Information, die Universität"],
    ["das","Words ending in -chen or -lein (small things)","das Mädchen, das Brötchen, das Kätzchen"],
    ["das","Verbs used as nouns","das Essen, das Lernen"],
    ["der","Days, months and seasons","der Montag, der Januar, der Sommer"],
    ["der","Words ending in -ling or -ismus","der Frühling, der Tourismus"]],
  examples: [
    ["Der Tisch ist neu.","The table is new."],
    ["Die Wohnung ist groß.","The flat is big."],
    ["Das Mädchen liest ein Buch.","The girl is reading a book."],
    ["Das ist eine Lampe.","That is a lamp."],
    ["Die Kinder spielen im Garten.","The children are playing in the garden."]],
  remember: "Don't learn \"Tisch\" — learn \"der Tisch\". In the plural, the article is always \"die\", whatever the gender.",
  mistake: {wrong:"Der Mädchen ist nett.", right:"Das Mädchen ist nett.", why:"Nouns ending in -chen are always neuter (das), even when they describe a girl or a woman."},
  quiz: [
    {q:"___ Zeitung (newspaper)", options:["der","die","das"], a:"die", explain:"Nouns ending in -ung are always feminine: die Zeitung."},
    {q:"___ Mädchen (girl)", options:["der","die","das"], a:"das", explain:"Words ending in -chen are always neuter: das Mädchen."},
    {q:"___ Montag (Monday)", options:["der","die","das"], a:"der", explain:"Days of the week are masculine: der Montag."},
    {q:"___ Bücher sind neu. (The books are new.)", options:["Der","Die","Das"], a:"Die", explain:"In the plural the article is always \"die\": die Bücher."},
    {q:"Das ist ___ Lampe. (That is a lamp.)", options:["ein","eine","einen"], a:"eine", explain:"Lampe is feminine (die Lampe), so \"a\" is \"eine\"."}]
},
present: {
  when: "Use the present tense (Präsens) for things happening now, for habits, and also for the future when a time word makes it clear (Morgen fahre ich nach Berlin = Tomorrow I'm going to Berlin).",
  table: {head:["Person","Ending","lernen (to learn)","arbeiten (to work)"], rows:[
    ["ich","-e","ich lerne","ich arbeite"],
    ["du","-st","du lernst","du arbeitest"],
    ["er / sie / es","-t","er lernt","er arbeitet"],
    ["wir","-en","wir lernen","wir arbeiten"],
    ["ihr","-t","ihr lernt","ihr arbeitet"],
    ["sie / Sie","-en","sie lernen","sie arbeiten"]]},
  formula: "Remove -en from the infinitive to get the stem (lern-en → lern), then add the ending. If the stem ends in -t or -d (arbeit-, find-), add an extra -e- before -st and -t: du arbeitest, er findet.",
  examples: [
    ["Ich lerne jeden Tag Deutsch.","I learn German every day."],
    ["Du wohnst in Berlin.","You live in Berlin."],
    ["Sie arbeitet in einem Büro.","She works in an office."],
    ["Wir spielen am Samstag Fußball.","We play football on Saturday."],
    ["Ihr kommt aus England.","You (all) come from England."],
    ["Morgen besuche ich meine Schwester.","Tomorrow I'm visiting my sister."]],
  remember: "The wir form and the sie/Sie form always look exactly like the infinitive: lernen → wir lernen, Sie lernen.",
  mistake: {wrong:"Du lerne Deutsch.", right:"Du lernst Deutsch.", why:"With du the verb always ends in -st."},
  quiz: [
    {q:"Du ___ in Hamburg. (wohnen)", options:["wohne","wohnst","wohnt","wohnen"], a:"wohnst", explain:"With du the ending is -st: du wohnst."},
    {q:"Er ___ bei einer Bank. (arbeiten)", options:["arbeitt","arbeitet","arbeitest","arbeiten"], a:"arbeitet", explain:"The stem arbeit- ends in -t, so add -e- before the ending: er arbeitet."},
    {q:"Wir ___ Deutsch. (lernen)", options:["lernen","lernt","lerne","lernst"], a:"lernen", explain:"The wir form is the same as the infinitive: wir lernen."},
    {q:"Ihr ___ aus Spanien. (kommen)", options:["kommen","kommst","kommt","komme"], a:"kommt", explain:"With ihr the ending is -t: ihr kommt."},
    {q:"Ich ___ gern Musik. (hören)", options:["höre","hörst","hört","hören"], a:"höre", explain:"With ich the ending is -e: ich höre."}]
},
v2: {
  when: "In a normal German statement, the conjugated verb is ALWAYS the second element. If you start the sentence with something other than the subject (a time, a place …), the subject moves to the spot right after the verb.",
  table: {head:["Position 1","Position 2 (verb)","Rest"], rows:[
    ["Ich","lerne","heute Deutsch."],
    ["Heute","lerne","ich Deutsch."],
    ["Am Montag","gehe","ich ins Kino."],
    ["In Berlin","wohnt","meine Schwester."]]},
  formula: "Count elements, not words: \"Am Montag\" or \"Meine kleine Schwester\" is ONE element. If there is a second verb (kann … kommen), it goes to the very end.",
  examples: [
    ["Ich trinke morgens Kaffee.","I drink coffee in the mornings."],
    ["Morgens trinke ich Kaffee.","In the mornings I drink coffee."],
    ["Jetzt habe ich keine Zeit.","I don't have time now."],
    ["Am Wochenende besuchen wir unsere Eltern.","At the weekend we visit our parents."],
    ["Heute kann ich nicht kommen.","I can't come today."]],
  remember: "Verb = position 2. When something else comes first, swap: \"Heute ich gehe\" ✗ → \"Heute gehe ich\" ✓.",
  mistake: {wrong:"Heute ich gehe ins Kino.", right:"Heute gehe ich ins Kino.", why:"\"Heute\" takes position 1, so the verb must come next — the subject moves after the verb."},
  quiz: [
    {q:"Which sentence is correct?", options:["Morgen ich fahre nach Berlin.","Morgen fahre ich nach Berlin.","Morgen nach Berlin ich fahre."], a:"Morgen fahre ich nach Berlin.", explain:"\"Morgen\" is position 1, so the verb \"fahre\" must be in position 2."},
    {q:"Am Abend ___ ich fern. (sehen)", options:["sehe","sehen","siehst"], a:"sehe", explain:"After \"Am Abend\" comes the verb, conjugated for ich: sehe."},
    {q:"Which sentence is correct?", options:["Jetzt habe ich keine Zeit.","Jetzt ich habe keine Zeit.","Ich jetzt habe keine Zeit."], a:"Jetzt habe ich keine Zeit.", explain:"The verb \"habe\" must be the second element. \"Jetzt\" is position 1."},
    {q:"Put in order: (wir / spielen / am Samstag / Fußball) — start with \"Am Samstag\"", options:["Am Samstag wir spielen Fußball.","Am Samstag spielen wir Fußball.","Am Samstag Fußball spielen wir."], a:"Am Samstag spielen wir Fußball.", explain:"\"Am Samstag\" is one element (position 1). The verb \"spielen\" comes second, then the subject \"wir\"."},
    {q:"Which sentence is correct?", options:["Heute kann ich nicht kommen.","Heute ich kann nicht kommen.","Heute kann ich kommen nicht."], a:"Heute kann ich nicht kommen.", explain:"The conjugated verb \"kann\" is in position 2; the second verb \"kommen\" goes to the very end."}]
}
};

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ GRAMMAR_GROUPS, LESSONS });

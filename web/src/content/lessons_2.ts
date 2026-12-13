import { LESSONS } from "./grammar";

// Lessons batch 2 — Reflexive verbs, Imperative, Passive, Questions, Verb at the end, Connectors, Relative clauses
Object.assign(LESSONS, {
reflexive: {
  when: "With reflexive verbs the action goes back to the subject (\"myself\", \"yourself\"). Some verbs are always reflexive in German, even when English isn't: sich freuen (to be happy), sich beeilen (to hurry).",
  table: {head:["Person","Akkusativ","Dativ"], rows:[
    ["ich","mich","mir"],["du","dich","dir"],["er / sie / es","sich","sich"],
    ["wir","uns","uns"],["ihr","euch","euch"],["sie / Sie","sich","sich"]]},
  formula: "Normally the reflexive pronoun is Akkusativ (Ich wasche mich). If the sentence already has an Akkusativ object, it becomes Dativ: Ich wasche mir die Hände.",
  examples: [
    ["Ich freue mich auf das Wochenende.","I'm looking forward to the weekend."],
    ["Wir treffen uns um acht.","We're meeting at eight."],
    ["Beeil dich!","Hurry up!"],
    ["Er interessiert sich für Fußball.","He is interested in football."],
    ["Ich putze mir die Zähne.","I brush my teeth."]],
  remember: "\"sich\" is only for er/sie/es, sie (they) and Sie. All other persons use mich, dich, uns, euch.",
  mistake: {wrong:"Ich freue sich.", right:"Ich freue mich.", why:"With ich the reflexive pronoun is mich. \"sich\" is only for er/sie/es and sie/Sie."},
  quiz: [
    {q:"Ich freue ___ auf den Urlaub.", options:["mich","sich","mir"], a:"mich", explain:"ich → mich (Akkusativ)."},
    {q:"Wir treffen ___ im Café.", options:["uns","sich","euch"], a:"uns", explain:"wir → uns."},
    {q:"Ich wasche ___ die Hände.", options:["mir","mich","sich"], a:"mir", explain:"\"die Hände\" is already the Akkusativ object, so the reflexive pronoun is Dativ: mir."},
    {q:"Er interessiert ___ für Musik.", options:["sich","ihn","ihm"], a:"sich", explain:"er → sich."},
    {q:"___ dich! Der Bus kommt! (sich beeilen)", options:["Beeil","Beeilt","Beeilen"], a:"Beeil", explain:"Imperative for du: Beeil dich!"}]
},
imperative: {
  when: "Use the imperative to give instructions, requests or advice. Add \"bitte\" to sound polite.",
  table: {head:["Form","Rule","Example"], rows:[
    ["du","verb stem, no -st, no \"du\"","Komm! Mach das Fenster zu! Warte!"],
    ["ihr","ihr-form without \"ihr\"","Kommt! Macht das Fenster zu!"],
    ["Sie","infinitive + Sie","Kommen Sie! Machen Sie das Fenster zu!"],
    ["wir","infinitive + wir","Gehen wir!"]]},
  formula: "Verbs with e → i/ie keep the change in the du form: sprechen → Sprich!, lesen → Lies!, nehmen → Nimm! Verbs with a → ä do not: fahren → Fahr! sein is special: Sei! Seid! Seien Sie!",
  examples: [
    ["Komm bitte her!","Please come here!"],
    ["Sprechen Sie bitte langsamer.","Please speak more slowly."],
    ["Nimm einen Regenschirm mit!","Take an umbrella with you!"],
    ["Seid bitte leise!","Please be quiet! (to a group)"],
    ["Lies den Text!","Read the text!"]],
  remember: "The verb comes first. With separable verbs the prefix still goes to the end: Mach die Tür zu!",
  mistake: {wrong:"Fährst langsam!", right:"Fahr langsam!", why:"The du imperative has no -st ending and no umlaut for a → ä verbs."},
  quiz: [
    {q:"du, kommen: ___ bitte her!", options:["Komm","Kommst","Kommen"], a:"Komm", explain:"du imperative = stem without -st: Komm!"},
    {q:"Sie, warten: ___ bitte hier.", options:["Warten Sie","Wartet","Warte Sie"], a:"Warten Sie", explain:"Formal imperative: infinitive + Sie."},
    {q:"du, nehmen: ___ das Buch!", options:["Nimm","Nehm","Nimmst"], a:"Nimm", explain:"nehmen keeps its vowel change in the du imperative: Nimm!"},
    {q:"ihr, sein: ___ bitte leise!", options:["Seid","Sei","Sind"], a:"Seid", explain:"sein, ihr form: Seid!"},
    {q:"du, fahren: ___ vorsichtig!", options:["Fahr","Fähr","Fährst"], a:"Fahr", explain:"a → ä verbs lose the umlaut in the imperative: Fahr!"}]
},
passive: {
  when: "Use the passive when the action is more important than the person doing it: \"The car is being repaired.\" If you want to say who does it, use von + Dativ.",
  table: {head:["Tense","Form","Example"], rows:[
    ["Präsens","werden + Partizip II","Das Auto wird repariert."],
    ["Präteritum","wurde + Partizip II","Das Haus wurde 1990 gebaut."],
    ["Perfekt","ist + Partizip II + worden","Der Brief ist geschickt worden."],
    ["with a modal","Partizip II + werden","Das muss heute gemacht werden."]]},
  formula: "werden: ich werde, du wirst, er wird, wir werden, ihr werdet, sie werden. Past: ich wurde, du wurdest, er wurde, wir wurden.",
  examples: [
    ["Hier wird Deutsch gesprochen.","German is spoken here."],
    ["Die Fenster werden jeden Monat geputzt.","The windows are cleaned every month."],
    ["Der Dieb wurde von der Polizei gefasst.","The thief was caught by the police."],
    ["Das Formular muss unterschrieben werden.","The form must be signed."],
    ["Die Kinder werden um 16 Uhr abgeholt.","The children are picked up at 4 pm."]],
  remember: "Passive = werden + Partizip II at the end. \"von\" tells who did it.",
  mistake: {wrong:"Das Auto ist repariert von meinem Bruder.", right:"Das Auto wird von meinem Bruder repariert.", why:"The action passive uses werden, and the Partizip goes to the end."},
  quiz: [
    {q:"Das Haus ___ renoviert.", options:["wird","ist","hat"], a:"wird", explain:"Passive present: werden + Partizip II → wird renoviert."},
    {q:"Die Briefe ___ gestern geschickt.", options:["wurden","wurde","werden"], a:"wurden", explain:"Past passive, plural subject: wurden."},
    {q:"Hier ___ Deutsch gesprochen.", options:["wird","werden","wirst"], a:"wird", explain:"Deutsch is singular: wird gesprochen."},
    {q:"Das Formular muss heute ___.", options:["ausgefüllt werden","ausgefüllt wird","ausfüllen werden"], a:"ausgefüllt werden", explain:"With a modal: Partizip II + werden at the end."},
    {q:"Das Bild wurde ___ einem Kind gemalt.", options:["von","mit","durch"], a:"von", explain:"The person who does the action: von + Dativ."}]
},
questions: {
  when: "There are two types of questions. W-questions start with a question word. Yes/no questions start with the verb.",
  table: {head:["Question word","Meaning","Example"], rows:[
    ["Wer?","who","Wer ist das?"],["Was?","what","Was machst du?"],["Wo?","where","Wo wohnst du?"],
    ["Woher?","where from","Woher kommst du?"],["Wohin?","where to","Wohin fährst du?"],["Wann?","when","Wann kommst du?"],
    ["Warum?","why","Warum lernst du Deutsch?"],["Wie?","how","Wie heißt du?"],["Wie viel?","how much","Wie viel kostet das?"],
    ["Welcher?","which","Welcher Bus fährt zum Bahnhof?"]]},
  formula: "W-question: question word (position 1) + verb (position 2) + subject. Yes/no question: verb in position 1: Kommst du morgen?",
  examples: [
    ["Wo ist der Bahnhof?","Where is the station?"],
    ["Was kostet die Jacke?","How much is the jacket?"],
    ["Wann beginnt der Kurs?","When does the course start?"],
    ["Sprechen Sie Englisch?","Do you speak English?"],
    ["Hast du heute Zeit?","Do you have time today?"]],
  remember: "Wo = location (Wo bist du?). Wohin = direction (Wohin gehst du?). Woher = origin (Woher kommst du?).",
  mistake: {wrong:"Wo du wohnst?", right:"Wo wohnst du?", why:"In a W-question the verb comes straight after the question word."},
  quiz: [
    {q:"___ kommst du? – Aus Pakistan.", options:["Woher","Wo","Wohin"], a:"Woher", explain:"Origin = Woher."},
    {q:"___ fährst du? – Nach Berlin.", options:["Wohin","Wo","Woher"], a:"Wohin", explain:"Direction = Wohin."},
    {q:"___ kostet das? – Fünf Euro.", options:["Wie viel","Wie viele","Was viel"], a:"Wie viel", explain:"Price = Wie viel (how much)."},
    {q:"Which yes/no question is correct?", options:["Hast du heute Zeit?","Du hast heute Zeit?","Heute du hast Zeit?"], a:"Hast du heute Zeit?", explain:"Yes/no questions start with the verb."},
    {q:"___ ist das? – Das ist mein Bruder.", options:["Wer","Was","Wen"], a:"Wer", explain:"Asking about a person (subject): Wer?"}]
},
subclause: {
  when: "After conjunctions like weil, dass, wenn, ob, obwohl, als and bevor, the conjugated verb goes to the END of the clause. There is always a comma before the subordinate clause.",
  table: {head:["Main clause","Connector","Subordinate clause (verb at end)"], rows:[
    ["Ich lerne Deutsch,","weil","ich in Deutschland arbeite."],
    ["Ich glaube,","dass","er morgen kommt."],
    ["Ich bleibe zu Hause,","wenn","es regnet."],
    ["Ich weiß nicht,","ob","sie Zeit hat."]]},
  formula: "If the subordinate clause comes first, the main clause starts with its verb: Wenn es regnet, bleibe ich zu Hause. Separable verbs join together at the end (…, weil ich früh aufstehe). With a modal, the modal is last (…, weil ich arbeiten muss).",
  examples: [
    ["Ich komme nicht, weil ich krank bin.","I'm not coming because I'm ill."],
    ["Er sagt, dass er keine Zeit hat.","He says that he has no time."],
    ["Wenn du Zeit hast, ruf mich an.","If you have time, call me."],
    ["Ich weiß nicht, ob der Laden offen ist.","I don't know whether the shop is open."],
    ["Ich bin müde, weil ich früh aufstehen musste.","I'm tired because I had to get up early."]],
  remember: "weil → verb at the end. denn → normal word order: …, denn ich bin krank.",
  mistake: {wrong:"Ich komme nicht, weil ich bin krank.", right:"Ich komme nicht, weil ich krank bin.", why:"After weil the conjugated verb (bin) goes to the end."},
  quiz: [
    {q:"Which sentence is correct?", options:["Ich bleibe zu Hause, weil ich krank bin.","Ich bleibe zu Hause, weil ich bin krank.","Ich bleibe zu Hause, weil bin ich krank."], a:"Ich bleibe zu Hause, weil ich krank bin.", explain:"After weil, the verb goes to the end."},
    {q:"Ich glaube, …", options:["dass er heute kommt.","dass er kommt heute.","dass kommt er heute."], a:"dass er heute kommt.", explain:"After dass, the verb goes to the end."},
    {q:"___ es regnet, nehme ich den Bus.", options:["Wenn","Dass","Ob"], a:"Wenn", explain:"wenn = if/when (a condition)."},
    {q:"Ich weiß nicht, ___ er Zeit hat.", options:["ob","dass","wenn"], a:"ob", explain:"ob = whether — used after \"I don't know\" for yes/no questions."},
    {q:"Wenn ich Zeit habe, ___ ich dich.", options:["besuche","ich besuche","besuchen"], a:"besuche", explain:"After a subordinate clause, the main clause starts with the verb: …, besuche ich dich."}]
},
connectors: {
  when: "Connectors join ideas. The connector you choose changes the word order — this is one of the most important B1 skills.",
  table: {head:["Group","Connectors","Word order","Example"], rows:[
    ["Position 0","und, aber, oder, denn, sondern","normal (verb 2nd)","Ich bin müde, aber ich arbeite."],
    ["Adverbs","deshalb, trotzdem, dann, außerdem, also","verb right after","Ich bin müde, deshalb gehe ich ins Bett."],
    ["Subordinating","weil, dass, obwohl, wenn, als, damit","verb at the end","Ich arbeite, obwohl ich müde bin."]]},
  formula: "deshalb = that's why · trotzdem = still, nevertheless · obwohl = although · sondern = but rather (after a negative) · außerdem = besides.",
  examples: [
    ["Er ist krank, deshalb kommt er nicht.","He's ill, that's why he isn't coming."],
    ["Es regnet, trotzdem gehen wir spazieren.","It's raining, but we still go for a walk."],
    ["Obwohl es teuer ist, kaufe ich es.","Although it's expensive, I'm buying it."],
    ["Ich bleibe hier, denn ich habe keine Zeit.","I'm staying here because I have no time."],
    ["Er kommt nicht heute, sondern morgen.","He isn't coming today, but tomorrow."]],
  remember: "ADUSO — aber, denn, und, sondern, oder — don't change the word order.",
  mistake: {wrong:"Ich bin müde, deshalb ich gehe ins Bett.", right:"Ich bin müde, deshalb gehe ich ins Bett.", why:"deshalb takes position 1, so the verb must come right after it."},
  quiz: [
    {q:"Es regnet, ___ bleiben wir zu Hause.", options:["deshalb","weil","obwohl"], a:"deshalb", explain:"The verb comes right after the connector, so it must be an adverb like deshalb."},
    {q:"Ich bin krank, deshalb …", options:["bleibe ich zu Hause.","ich bleibe zu Hause.","ich zu Hause bleibe."], a:"bleibe ich zu Hause.", explain:"After deshalb: verb first, then subject."},
    {q:"___ es kalt ist, gehe ich joggen.", options:["Obwohl","Deshalb","Trotzdem"], a:"Obwohl", explain:"obwohl (although) sends the verb to the end: obwohl es kalt ist."},
    {q:"Er kommt nicht heute, ___ morgen.", options:["sondern","aber","oder"], a:"sondern", explain:"After a negative (nicht heute), use sondern for the correction."},
    {q:"Ich lerne Deutsch, ___ ich in Deutschland arbeiten will.", options:["weil","denn","deshalb"], a:"weil", explain:"The verb (will) is at the end, so you need weil."}]
},
relative: {
  when: "A relative clause gives more information about a noun: \"the man who lives next door\". The relative pronoun takes its gender and number from the noun, and its case from its job inside the relative clause. The verb goes to the end.",
  table: {head:["Case","Masculine","Feminine","Neuter","Plural"], rows:[
    ["Nominativ","der","die","das","die"],["Akkusativ","den","die","das","die"],["Dativ","dem","der","dem","denen"]]},
  formula: "Ask: what does the pronoun do in its own clause? Subject → Nominativ. Direct object → Akkusativ. After helfen, danken, mit, bei … → Dativ.",
  examples: [
    ["Der Mann, der dort steht, ist mein Chef.","The man who is standing there is my boss."],
    ["Die Frau, die ich gestern getroffen habe, ist Ärztin.","The woman I met yesterday is a doctor."],
    ["Das ist das Buch, das ich suche.","That's the book I'm looking for."],
    ["Der Kollege, dem ich helfe, ist neu.","The colleague I'm helping is new."],
    ["Die Leute, die hier wohnen, sind nett.","The people who live here are nice."]],
  remember: "Commas around the relative clause, verb at the end. The relative pronoun usually looks like der/die/das.",
  mistake: {wrong:"Der Mann, der steht dort, ist mein Chef.", right:"Der Mann, der dort steht, ist mein Chef.", why:"In a relative clause the verb goes to the end."},
  quiz: [
    {q:"Das ist der Mann, ___ neben mir wohnt.", options:["der","den","dem"], a:"der", explain:"The man is the subject of \"wohnt\" → Nominativ masculine: der."},
    {q:"Das ist die Wohnung, ___ ich mieten möchte.", options:["die","der","das"], a:"die", explain:"Wohnung is feminine and the object (Akkusativ) → die."},
    {q:"Das ist der Film, ___ ich gestern gesehen habe.", options:["den","der","dem"], a:"den", explain:"Film is masculine and the object of \"gesehen\" → Akkusativ: den."},
    {q:"Das Kind, ___ ich helfe, ist sieben.", options:["dem","das","den"], a:"dem", explain:"helfen takes the Dativ; das Kind is neuter → dem."},
    {q:"Die Leute, ___ hier arbeiten, sind nett.", options:["die","der","denen"], a:"die", explain:"Plural subject → Nominativ plural: die."}]
}
});

import { LESSONS } from "./grammar";

// Lessons batch 1 — Plural, Pronouns, Negation, sein & haben, Irregular verbs, Modal verbs, Separable verbs
Object.assign(LESSONS, {
plural: {
  when: "German nouns have different plural endings. You can't always guess them, so learn every noun with its plural: der Tisch, die Tische. The good news: in the plural the article is always \"die\".",
  table: {head:["Ending","Typical nouns","Example"], rows:[
    ["-e","many masculine nouns","der Tisch → die Tische"],
    ["¨-e","masculine, with umlaut","der Stuhl → die Stühle"],
    ["-er / ¨-er","many neuter nouns","das Kind → die Kinder, das Haus → die Häuser"],
    ["-(e)n","most feminine nouns","die Lampe → die Lampen, die Frau → die Frauen"],
    ["-s","foreign words, words ending in a vowel","das Auto → die Autos"],
    ["no ending (¨)","masc./neuter ending in -er, -el, -en","der Lehrer → die Lehrer, der Vater → die Väter"]]},
  formula: "Feminine nouns ending in -in add -nen: die Lehrerin → die Lehrerinnen. In the Dativ plural, add -n to the noun if possible: mit den Kindern.",
  examples: [
    ["Die Kinder spielen im Garten.","The children are playing in the garden."],
    ["Ich kaufe zwei Brötchen.","I'm buying two bread rolls."],
    ["Die Autos sind neu.","The cars are new."],
    ["Die Wohnung hat drei Zimmer.","The flat has three rooms."],
    ["Die Studentinnen lernen zusammen.","The (female) students study together."]],
  remember: "Plural article = always \"die\". Learn nouns in threes: der Stuhl, die Stühle (and the meaning).",
  mistake: {wrong:"Die Kinds spielen.", right:"Die Kinder spielen.", why:"The -s plural is mainly for foreign words and words ending in a vowel. Das Kind takes -er: die Kinder."},
  quiz: [
    {q:"der Stuhl → die ___", options:["Stuhle","Stühle","Stuhls"], a:"Stühle", explain:"Stuhl takes -e with an umlaut: die Stühle."},
    {q:"die Lampe → die ___", options:["Lampen","Lampe","Lampes"], a:"Lampen", explain:"Most feminine nouns take -(e)n in the plural: die Lampen."},
    {q:"das Auto → die ___", options:["Autos","Auten","Autoe"], a:"Autos", explain:"Auto ends in a vowel and is a foreign word, so it takes -s: die Autos."},
    {q:"der Lehrer → die ___", options:["Lehrers","Lehrer","Lehreren"], a:"Lehrer", explain:"Masculine nouns ending in -er usually don't change in the plural: die Lehrer."},
    {q:"___ Häuser sind alt. (The houses are old.)", options:["Der","Die","Das"], a:"Die", explain:"In the plural the article is always \"die\", even though das Haus is neuter."}]
},
pronouns: {
  when: "Personal pronouns replace nouns (I, you, he …). Their form changes with the case: Nominativ (subject), Akkusativ (direct object) and Dativ (indirect object).",
  table: {head:["Nominativ","Akkusativ","Dativ","English"], rows:[
    ["ich","mich","mir","I / me"],["du","dich","dir","you (informal)"],["er","ihn","ihm","he / him; it"],
    ["sie","sie","ihr","she / her; it"],["es","es","ihm","it"],["wir","uns","uns","we / us"],
    ["ihr","euch","euch","you (plural)"],["sie","sie","ihnen","they / them"],["Sie","Sie","Ihnen","you (formal)"]]},
  formula: "er, sie and es also replace things, following the gender of the noun: der Tisch → er, die Lampe → sie, das Buch → es.",
  examples: [
    ["Wo ist der Schlüssel? – Er liegt auf dem Tisch.","Where is the key? – It's on the table."],
    ["Ich sehe dich morgen.","I'll see you tomorrow."],
    ["Kannst du mir helfen?","Can you help me?"],
    ["Ich rufe ihn heute an.","I'll call him today."],
    ["Wie geht es Ihnen?","How are you? (formal)"]],
  remember: "Sie with a capital S is the polite \"you\" — use it with strangers, officials and at work. Use du with friends, family and children.",
  mistake: {wrong:"Ich helfe dich.", right:"Ich helfe dir.", why:"helfen always takes the Dativ, so \"you\" is dir, not dich."},
  quiz: [
    {q:"Wo ist die Tasche? – ___ ist im Auto.", options:["Sie","Er","Es"], a:"Sie", explain:"Tasche is feminine (die Tasche), so the pronoun is sie."},
    {q:"Kannst du ___ helfen? (me)", options:["mich","mir","ich"], a:"mir", explain:"helfen takes the Dativ: mir."},
    {q:"Ich liebe ___. (you, informal)", options:["dich","dir","du"], a:"dich", explain:"lieben takes the Akkusativ: dich."},
    {q:"To your boss: Haben ___ heute Zeit?", options:["du","Sie","ihr"], a:"Sie", explain:"With your boss you use the formal Sie."},
    {q:"Ich sehe ___ morgen. (him)", options:["ihn","ihm","er"], a:"ihn", explain:"sehen takes the Akkusativ: ihn."}]
},
negation: {
  when: "German has two words for \"not\": kein and nicht. Use kein for nouns with \"ein\" or with no article. Use nicht for everything else: verbs, adjectives, adverbs and nouns with der/die/das.",
  table: {head:["Use","Positive","Negative"], rows:[
    ["kein instead of ein","Ich habe ein Auto.","Ich habe kein Auto."],
    ["kein – noun without article","Ich habe Zeit.","Ich habe keine Zeit."],
    ["nicht + verb","Ich rauche.","Ich rauche nicht."],
    ["nicht + adjective","Das ist teuer.","Das ist nicht teuer."],
    ["nicht + der/die/das","Das ist der Bus.","Das ist nicht der Bus."]]},
  formula: "kein has the same endings as ein: kein Mann, keine Frau, kein Kind, keine Kinder. Akkusativ masculine: keinen (Ich habe keinen Bruder).",
  examples: [
    ["Ich habe keine Kinder.","I don't have any children."],
    ["Er kommt heute nicht.","He isn't coming today."],
    ["Das ist nicht mein Handy.","That isn't my phone."],
    ["Wir haben kein Geld.","We have no money."],
    ["Ich trinke keinen Kaffee.","I don't drink coffee."]],
  remember: "kein = nicht + ein. If English says \"a\" or nothing before the noun, German uses kein.",
  mistake: {wrong:"Ich habe nicht Zeit.", right:"Ich habe keine Zeit.", why:"Zeit has no article here, so you need kein(e), not nicht."},
  quiz: [
    {q:"Ich habe ___ Auto.", options:["kein","nicht","keine"], a:"kein", explain:"das Auto → ein Auto → kein Auto."},
    {q:"Das ist ___ teuer.", options:["nicht","kein","keine"], a:"nicht", explain:"teuer is an adjective, so use nicht."},
    {q:"Ich trinke ___ Kaffee.", options:["keinen","kein","nicht"], a:"keinen", explain:"der Kaffee is masculine and the object (Akkusativ): keinen."},
    {q:"Er kommt heute ___.", options:["nicht","kein","keine"], a:"nicht", explain:"You negate the verb, so use nicht."},
    {q:"Wir haben ___ Zeit.", options:["keine","kein","nicht"], a:"keine", explain:"die Zeit is feminine with no article: keine Zeit."}]
},
seinhaben: {
  when: "sein (to be) and haben (to have) are the most important verbs. Both are irregular. Use sein for names, origin, jobs, age and descriptions; haben for possession, and also for hunger, thirst and time. Both are also helper verbs for the Perfekt.",
  table: {head:["Person","sein","haben"], rows:[
    ["ich","bin","habe"],["du","bist","hast"],["er / sie / es","ist","hat"],
    ["wir","sind","haben"],["ihr","seid","habt"],["sie / Sie","sind","haben"]]},
  examples: [
    ["Ich bin Ingenieur.","I am an engineer."],
    ["Sie ist sehr müde.","She is very tired."],
    ["Wir haben zwei Kinder.","We have two children."],
    ["Hast du heute Zeit?","Do you have time today?"],
    ["Ihr seid sehr nett.","You are very nice."]],
  remember: "Age uses sein: \"Ich bin 30 Jahre alt.\" Hunger and thirst use haben: \"Ich habe Hunger.\"",
  mistake: {wrong:"Ich habe 25 Jahre alt.", right:"Ich bin 25 Jahre alt.", why:"In German you \"are\" your age, like in English: use sein."},
  quiz: [
    {q:"Du ___ sehr nett.", options:["bist","ist","hast"], a:"bist", explain:"sein with du: du bist."},
    {q:"Wir ___ ein Auto.", options:["haben","sind","hat"], a:"haben", explain:"Possession uses haben: wir haben."},
    {q:"Ihr ___ zu spät.", options:["seid","sind","habt"], a:"seid", explain:"sein with ihr: ihr seid."},
    {q:"Ich ___ Hunger.", options:["habe","bin","hat"], a:"habe", explain:"Hunger uses haben: Ich habe Hunger."},
    {q:"Er ___ 40 Jahre alt.", options:["ist","hat","sind"], a:"ist", explain:"Age uses sein: er ist 40."}]
},
irregular: {
  when: "Some common verbs change their vowel in the present tense — but only in the du and er/sie/es forms. All other forms are regular.",
  table: {head:["Change","Infinitive","du","er / sie / es"], rows:[
    ["a → ä","fahren","du fährst","er fährt"],["a → ä","schlafen","du schläfst","er schläft"],
    ["e → i","sprechen","du sprichst","er spricht"],["e → i","essen","du isst","er isst"],
    ["e → ie","sehen","du siehst","er sieht"],["e → ie","lesen","du liest","er liest"],
    ["special","nehmen","du nimmst","er nimmt"],["special","wissen","du weißt","er weiß"]]},
  formula: "ich, wir, ihr and sie/Sie stay regular: ich fahre, wir fahren, ihr fahrt. wissen is special: ich weiß, du weißt, er weiß.",
  examples: [
    ["Fährst du mit dem Bus?","Are you going by bus?"],
    ["Er spricht drei Sprachen.","He speaks three languages."],
    ["Sie liest gern Romane.","She likes reading novels."],
    ["Das Baby schläft.","The baby is sleeping."],
    ["Weißt du, wo der Bahnhof ist?","Do you know where the station is?"]],
  remember: "Only du and er/sie/es change. When you learn a verb, learn the er-form too: fahren – er fährt.",
  mistake: {wrong:"Er fahrt nach Berlin.", right:"Er fährt nach Berlin.", why:"fahren changes a → ä in the er/sie/es form."},
  quiz: [
    {q:"Du ___ sehr gut Deutsch. (sprechen)", options:["sprichst","sprechst","spricht"], a:"sprichst", explain:"sprechen: e → i in the du form: du sprichst."},
    {q:"Er ___ jeden Tag Zeitung. (lesen)", options:["liest","lest","lesst"], a:"liest", explain:"lesen: e → ie: er liest."},
    {q:"Wir ___ nach Hamburg. (fahren)", options:["fahren","fähren","fährt"], a:"fahren", explain:"The wir form is regular: wir fahren."},
    {q:"Sie ___ kein Fleisch. (essen, she)", options:["isst","esst","essen"], a:"isst", explain:"essen: e → i: sie isst."},
    {q:"___ du, wie spät es ist? (wissen)", options:["Weißt","Wisst","Weiß"], a:"Weißt", explain:"wissen with du: du weißt."}]
},
modal: {
  when: "Modal verbs say if you can, must, want, may or should do something. The modal verb is conjugated and stands in position 2; the main verb goes to the END in the infinitive.",
  table: {head:["Person","können","müssen","wollen","dürfen","sollen"], rows:[
    ["ich","kann","muss","will","darf","soll"],["du","kannst","musst","willst","darfst","sollst"],
    ["er / sie / es","kann","muss","will","darf","soll"],["wir","können","müssen","wollen","dürfen","sollen"],
    ["ihr","könnt","müsst","wollt","dürft","sollt"],["sie / Sie","können","müssen","wollen","dürfen","sollen"]]},
  formula: "können = can · müssen = must/have to · wollen = want · dürfen = may/be allowed · sollen = should · möchten = would like (ich möchte, du möchtest, er möchte). ich and er/sie/es have the same form.",
  examples: [
    ["Ich kann gut schwimmen.","I can swim well."],
    ["Du musst morgen früh aufstehen.","You have to get up early tomorrow."],
    ["Wir wollen nach Berlin fahren.","We want to go to Berlin."],
    ["Hier darf man nicht rauchen.","You're not allowed to smoke here."],
    ["Ich möchte einen Tee trinken.","I would like to drink a tea."]],
  remember: "Modal in position 2, infinitive at the very end: Ich kann heute nicht kommen.",
  mistake: {wrong:"Ich kann sprechen Deutsch.", right:"Ich kann Deutsch sprechen.", why:"The second verb (infinitive) must go to the end of the sentence."},
  quiz: [
    {q:"Ich ___ heute nicht kommen.", options:["kann","kannst","können"], a:"kann", explain:"können with ich: ich kann (no ending)."},
    {q:"Er muss heute ___.", options:["arbeiten","arbeitet","arbeite"], a:"arbeiten", explain:"After a modal verb, the main verb is in the infinitive."},
    {q:"Hier ___ man nicht parken.", options:["darf","darfst","dürfen"], a:"darf", explain:"man uses the er/sie/es form: man darf."},
    {q:"Which sentence is correct?", options:["Ich will ein Auto kaufen.","Ich will kaufen ein Auto.","Ich kaufen will ein Auto."], a:"Ich will ein Auto kaufen.", explain:"Modal verb in position 2, infinitive (kaufen) at the end."},
    {q:"___ ihr mitkommen? (wollen)", options:["Wollt","Wollen","Willst"], a:"Wollt", explain:"wollen with ihr: ihr wollt."}]
},
separable: {
  when: "Many verbs have a prefix that separates from the verb. In a main clause, the verb stays in position 2 and the prefix jumps to the END of the sentence.",
  table: {head:["Prefix","Verb","Sentence"], rows:[
    ["an","anrufen","Ich rufe dich morgen an."],["auf","aufstehen","Ich stehe um 6 Uhr auf."],
    ["ein","einkaufen","Wir kaufen am Samstag ein."],["mit","mitkommen","Kommst du mit?"],
    ["fern","fernsehen","Er sieht am Abend fern."],["with a modal","anrufen","Ich muss dich morgen anrufen."]]},
  formula: "Separable prefixes: ab-, an-, auf-, aus-, ein-, mit-, vor-, zu-, zurück-, fern-, weg-. Never separable: be-, ver-, er-, ent-, ge-, zer-, emp- (verstehen, bezahlen). Perfekt: ge goes in the middle: angerufen, aufgestanden.",
  examples: [
    ["Der Zug kommt um 10 Uhr an.","The train arrives at 10 o'clock."],
    ["Mach bitte das Fenster zu.","Please close the window."],
    ["Ich lade dich zum Essen ein.","I'm inviting you for a meal."],
    ["Wir ziehen nächste Woche um.","We're moving next week."],
    ["Ich habe dich gestern angerufen.","I called you yesterday."]],
  remember: "Verb in position 2, prefix at the end. With a modal or in a weil-clause, it stays together: …, weil ich früh aufstehe.",
  mistake: {wrong:"Ich aufstehe um sieben.", right:"Ich stehe um sieben auf.", why:"aufstehen is separable: \"stehe\" goes in position 2 and \"auf\" goes to the end."},
  quiz: [
    {q:"Which sentence is correct?", options:["Ich rufe dich später an.","Ich anrufe dich später.","Ich rufe an dich später."], a:"Ich rufe dich später an.", explain:"anrufen is separable: rufe in position 2, an at the end."},
    {q:"Der Film fängt um acht Uhr ___.", options:["an","auf","ein"], a:"an", explain:"anfangen (to start): Der Film fängt um acht Uhr an."},
    {q:"Ich bin um 6 Uhr ___. (aufstehen)", options:["aufgestanden","geaufstanden","aufgestehen"], a:"aufgestanden", explain:"In the Perfekt, ge goes between prefix and verb: auf-ge-standen."},
    {q:"Which verb is NOT separable?", options:["verstehen","aufstehen","mitkommen"], a:"verstehen", explain:"ver- is an inseparable prefix: Ich verstehe das."},
    {q:"Ich muss morgen früh ___.", options:["aufstehen","stehe auf","aufstehe"], a:"aufstehen", explain:"After a modal verb, the separable verb stays together as an infinitive at the end."}]
}
});

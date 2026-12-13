import { LESSONS } from "./grammar";

// Lessons batch 3 — Perfekt, Präteritum, Futur I, Konjunktiv II, Comparison
Object.assign(LESSONS, {
perfekt: {
  when: "The Perfekt is the normal past tense in spoken German. It has two parts: haben or sein in position 2, and the Partizip II at the end.",
  table: {head:["Verb type","Partizip II","Example"], rows:[
    ["regular","ge- … -t","machen → gemacht: Ich habe Pizza gemacht."],
    ["irregular","ge- … -en","sehen → gesehen: Ich habe den Film gesehen."],
    ["separable","prefix + ge + verb","einkaufen → eingekauft: Ich habe eingekauft."],
    ["be-, ver-, er-, -ieren","no ge-","besuchen → besucht, telefonieren → telefoniert"],
    ["with sein","movement / change","fahren → Ich bin nach Berlin gefahren."]]},
  formula: "Use sein with verbs of movement from A to B (gehen, fahren, fliegen, kommen), change of state (aufstehen, einschlafen, sterben) and with sein, bleiben, passieren. All other verbs use haben.",
  examples: [
    ["Ich habe gestern Deutsch gelernt.","I studied German yesterday."],
    ["Wir sind nach Leipzig gefahren.","We went to Leipzig."],
    ["Hast du schon gegessen?","Have you eaten yet?"],
    ["Er ist um sechs Uhr aufgestanden.","He got up at six o'clock."],
    ["Was ist passiert?","What happened?"]],
  remember: "haben/sein in position 2, Partizip II at the very end.",
  mistake: {wrong:"Ich habe nach Berlin gefahren.", right:"Ich bin nach Berlin gefahren.", why:"fahren is movement from A to B, so it uses sein."},
  quiz: [
    {q:"Ich ___ gestern einen Film gesehen.", options:["habe","bin","hat"], a:"habe", explain:"sehen is not movement, so it uses haben: ich habe."},
    {q:"Wir ___ nach Hamburg gefahren.", options:["sind","haben","ist"], a:"sind", explain:"fahren (movement) uses sein: wir sind."},
    {q:"Partizip II of kaufen:", options:["gekauft","gekaufen","kaufte"], a:"gekauft", explain:"kaufen is regular: ge- + kauf + -t."},
    {q:"Ich habe dich gestern ___. (anrufen)", options:["angerufen","geanrufen","anrufen"], a:"angerufen", explain:"Separable verb: an-ge-rufen."},
    {q:"Wir haben Oma ___. (besuchen)", options:["besucht","gebesucht","besuchen"], a:"besucht", explain:"Verbs with be- have no ge-: besucht."}]
},
praeteritum: {
  when: "The Präteritum is the past tense of written German (stories, news, reports). In speech, Germans mainly use it for sein, haben and the modal verbs.",
  table: {head:["Verb","ich","du","er / sie / es","wir"], rows:[
    ["sein","war","warst","war","waren"],["haben","hatte","hattest","hatte","hatten"],
    ["können","konnte","konntest","konnte","konnten"],["müssen","musste","musstest","musste","mussten"],
    ["machen (regular)","machte","machtest","machte","machten"],["gehen (irregular)","ging","gingst","ging","gingen"]]},
  formula: "Regular verbs: stem + -te (ich machte, ich wohnte). Irregular verbs change their stem: gehen → ging, kommen → kam, fahren → fuhr, sehen → sah. ich and er/sie/es always have the same form.",
  examples: [
    ["Gestern war ich krank.","Yesterday I was ill."],
    ["Wir hatten keine Zeit.","We had no time."],
    ["Ich konnte nicht kommen.","I couldn't come."],
    ["Als Kind wohnte ich in Lahore.","As a child I lived in Lahore."],
    ["Er ging nach Hause.","He went home."]],
  remember: "In conversation: \"Ich war in Berlin\" and \"Ich hatte Zeit\" (Präteritum), but \"Ich habe Berlin besucht\" (Perfekt).",
  mistake: {wrong:"Ich habe gestern krank gewesen.", right:"Ich war gestern krank.", why:"For sein, Germans use the Präteritum \"war\". (The Perfekt of sein uses sein: ich bin gewesen.)"},
  quiz: [
    {q:"Gestern ___ ich beim Arzt.", options:["war","bin","warst"], a:"war", explain:"Präteritum of sein, ich: war."},
    {q:"Wir ___ keine Zeit.", options:["hatten","hatte","haben"], a:"hatten", explain:"Präteritum of haben, wir: hatten."},
    {q:"Ich ___ nicht kommen. (können)", options:["konnte","kann","konnten"], a:"konnte", explain:"Präteritum of können, ich: konnte."},
    {q:"Er ___ nach Hause. (gehen)", options:["ging","gehte","gang"], a:"ging", explain:"gehen is irregular: er ging."},
    {q:"Du ___ müde. (sein)", options:["warst","war","wart"], a:"warst", explain:"Präteritum of sein, du: warst."}]
},
futur: {
  when: "Futur I = werden + infinitive at the end. Use it for predictions, promises and plans. In everyday speech, Germans often just use the present tense with a time word: Morgen fahre ich nach Berlin.",
  table: {head:["Person","werden","Example"], rows:[
    ["ich","werde","Ich werde morgen anrufen."],["du","wirst","Du wirst das schaffen."],
    ["er / sie / es","wird","Es wird bald regnen."],["wir","werden","Wir werden im Sommer heiraten."],
    ["ihr","werdet","Ihr werdet sehen."],["sie / Sie","werden","Sie werden pünktlich sein."]]},
  formula: "werden + infinitive = future. werden + noun/adjective = to become: Er wird Arzt. Es wird kalt.",
  examples: [
    ["Ich werde morgen anrufen.","I will call tomorrow."],
    ["Es wird bald regnen.","It will rain soon."],
    ["Wir werden im Sommer heiraten.","We will get married in the summer."],
    ["Wirst du mitkommen?","Will you come along?"],
    ["Er wird bestimmt pünktlich sein.","He will certainly be on time."]],
  remember: "werden in position 2, infinitive at the end — just like a modal verb.",
  mistake: {wrong:"Ich werde gehe morgen.", right:"Ich werde morgen gehen.", why:"After werden, the main verb is an infinitive at the end."},
  quiz: [
    {q:"Ich ___ morgen kommen.", options:["werde","wird","werden"], a:"werde", explain:"werden with ich: ich werde."},
    {q:"Es wird morgen ___.", options:["regnen","regnet","geregnet"], a:"regnen", explain:"Futur I: werden + infinitive."},
    {q:"Du ___ das schaffen!", options:["wirst","wird","werdet"], a:"wirst", explain:"werden with du: du wirst."},
    {q:"Which sentence is correct?", options:["Wir werden im Mai umziehen.","Wir werden umziehen im Mai.","Wir umziehen werden im Mai."], a:"Wir werden im Mai umziehen.", explain:"werden in position 2, infinitive at the end."},
    {q:"\"Er wird Lehrer.\" means:", options:["He is becoming a teacher.","He will teach.","He was a teacher."], a:"He is becoming a teacher.", explain:"werden + noun = to become."}]
},
konjunktiv: {
  when: "Konjunktiv II is used to be polite, to make wishes, to talk about unreal situations (\"if I had …\") and to give advice.",
  table: {head:["Form","ich","du","er / sie / es","wir"], rows:[
    ["würde + infinitive","würde","würdest","würde","würden"],["sein","wäre","wärst","wäre","wären"],
    ["haben","hätte","hättest","hätte","hätten"],["können","könnte","könntest","könnte","könnten"]]},
  formula: "Most verbs: würde + infinitive at the end (Ich würde gern reisen). For sein, haben and modal verbs use their own forms: wäre, hätte, könnte, müsste, sollte, dürfte.",
  examples: [
    ["Könnten Sie mir bitte helfen?","Could you please help me?"],
    ["Ich hätte gern einen Tee.","I'd like a tea."],
    ["Wenn ich Zeit hätte, würde ich dich besuchen.","If I had time, I would visit you."],
    ["Ich wäre jetzt gern am Meer.","I'd love to be at the sea now."],
    ["An deiner Stelle würde ich zum Arzt gehen.","If I were you, I'd go to the doctor."]],
  remember: "\"Ich hätte gern …\" (I'd like …) is the most polite way to order in a shop or café.",
  mistake: {wrong:"Wenn ich reich bin, würde ich ein Haus kaufen.", right:"Wenn ich reich wäre, würde ich ein Haus kaufen.", why:"An unreal condition needs Konjunktiv II in both parts: wäre … würde."},
  quiz: [
    {q:"___ Sie mir bitte helfen?", options:["Könnten","Können","Konnten"], a:"Könnten", explain:"Polite request: Konjunktiv II of können → könnten."},
    {q:"Ich ___ gern einen Kaffee.", options:["hätte","habe","hatte"], a:"hätte", explain:"\"Ich hätte gern …\" is the polite way to order."},
    {q:"Wenn ich Zeit ___, würde ich kommen.", options:["hätte","habe","hätten"], a:"hätte", explain:"Unreal condition: Konjunktiv II of haben, ich → hätte."},
    {q:"An deiner Stelle ___ ich mehr schlafen.", options:["würde","werde","wurde"], a:"würde", explain:"Advice: würde + infinitive."},
    {q:"Ich ___ jetzt gern im Urlaub.", options:["wäre","war","bin"], a:"wäre", explain:"Wish: Konjunktiv II of sein → wäre."}]
},
comparison: {
  when: "Use the comparative (-er) to compare two things and the superlative (am …-sten) for the highest degree. For equal things use so … wie.",
  table: {head:["Positive","Comparative","Superlative"], rows:[
    ["schnell","schneller","am schnellsten"],["klein","kleiner","am kleinsten"],["alt","älter","am ältesten"],
    ["groß","größer","am größten"],["gut","besser","am besten"],["viel","mehr","am meisten"],
    ["gern","lieber","am liebsten"],["hoch","höher","am höchsten"]]},
  formula: "Many short adjectives with a, o, u get an umlaut: alt → älter, jung → jünger, kurz → kürzer. Adjectives ending in -t, -d, -s, -ß, -z add -est: am ältesten, am kürzesten.",
  examples: [
    ["Berlin ist größer als Chemnitz.","Berlin is bigger than Chemnitz."],
    ["Mein Bruder ist so alt wie ich.","My brother is as old as me."],
    ["Der Zug ist schneller als der Bus.","The train is faster than the bus."],
    ["Ich trinke lieber Tee als Kaffee.","I prefer tea to coffee."],
    ["Das ist das beste Restaurant der Stadt.","That's the best restaurant in town."]],
  remember: "Different → als (größer als). Equal → wie (so groß wie).",
  mistake: {wrong:"Er ist größer wie ich.", right:"Er ist größer als ich.", why:"After a comparative, use als."},
  quiz: [
    {q:"Comparative of gut:", options:["besser","guter","güter"], a:"besser", explain:"gut is irregular: gut – besser – am besten."},
    {q:"Berlin ist größer ___ Hamburg.", options:["als","wie","dann"], a:"als", explain:"After a comparative: als."},
    {q:"Ich bin so alt ___ du.", options:["wie","als","so"], a:"wie", explain:"Equal comparison: so … wie."},
    {q:"Superlative of viel: am ___", options:["meisten","vielsten","mehrsten"], a:"meisten", explain:"viel is irregular: viel – mehr – am meisten."},
    {q:"Comparative of alt:", options:["älter","alter","mehr alt"], a:"älter", explain:"alt gets an umlaut: älter."}]
}
});

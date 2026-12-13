import { LESSONS } from "./grammar";

// Lessons batch 4 — Cases: Nominativ, Akkusativ, Dativ, Genitiv, Prepositions, Adjective endings
Object.assign(LESSONS, {
nominativ: {
  when: "The Nominativ is the subject — the person or thing doing the action. Ask \"Wer?\" (who) or \"Was?\" (what). It is also used after sein, werden and heißen: Das ist ein Tisch.",
  table: {head:["","Masculine","Feminine","Neuter","Plural"], rows:[
    ["the","der","die","das","die"],["a","ein","eine","ein","–"],["no / not a","kein","keine","kein","keine"],["my","mein","meine","mein","meine"]]},
  examples: [
    ["Der Mann trinkt Kaffee.","The man drinks coffee."],
    ["Die Lehrerin ist nett.","The teacher is nice."],
    ["Das ist mein Bruder.","This is my brother."],
    ["Ein Kind spielt im Park.","A child is playing in the park."],
    ["Wer ist das? – Das ist Herr Klein.","Who is that? – That's Mr Klein."]],
  remember: "The dictionary form is the Nominativ: der Tisch, die Lampe, das Bett.",
  mistake: {wrong:"Das ist einen Tisch.", right:"Das ist ein Tisch.", why:"After sein (ist) you use the Nominativ, not the Akkusativ."},
  quiz: [
    {q:"___ Mann heißt Peter.", options:["Der","Den","Dem"], a:"Der", explain:"The man is the subject → Nominativ: der."},
    {q:"Das ist ___ Lampe.", options:["eine","einen","einer"], a:"eine", explain:"After sein → Nominativ; Lampe is feminine: eine."},
    {q:"___ Kinder spielen im Garten.", options:["Die","Den","Der"], a:"Die", explain:"Plural subject → Nominativ: die."},
    {q:"Wer ist das? – Das ist ___ Lehrer.", options:["mein","meinen","meinem"], a:"mein", explain:"After sein → Nominativ masculine: mein."},
    {q:"\"Der Hund sieht die Katze.\" Which part is the Nominativ?", options:["der Hund","die Katze","sieht"], a:"der Hund", explain:"The dog does the seeing, so \"der Hund\" is the subject (Nominativ)."}]
},
akkusativ: {
  when: "The Akkusativ is the direct object — the person or thing the action happens to. Ask \"Wen?\" or \"Was?\". Many common verbs need it: haben, sehen, kaufen, brauchen, möchten, besuchen, es gibt.",
  table: {head:["","Masculine","Feminine","Neuter","Plural"], rows:[
    ["the","den","die","das","die"],["a","einen","eine","ein","–"],["no / not a","keinen","keine","kein","keine"],["pronoun","ihn","sie","es","sie"]]},
  formula: "Only the masculine changes: der → den, ein → einen, kein → keinen. Feminine, neuter and plural look the same as the Nominativ.",
  examples: [
    ["Ich habe einen Bruder.","I have a brother."],
    ["Ich sehe den Bus.","I see the bus."],
    ["Wir kaufen ein Auto.","We're buying a car."],
    ["Es gibt keinen Zucker mehr.","There is no more sugar."],
    ["Ich brauche die Unterlagen.","I need the documents."]],
  remember: "Akkusativ = only masculine changes (den, einen, keinen).",
  mistake: {wrong:"Ich habe ein Bruder.", right:"Ich habe einen Bruder.", why:"haben takes the Akkusativ; Bruder is masculine → einen."},
  quiz: [
    {q:"Ich sehe ___ Mann.", options:["den","der","dem"], a:"den", explain:"sehen + Akkusativ, masculine: den."},
    {q:"Ich habe ___ Hund.", options:["einen","ein","einem"], a:"einen", explain:"haben + Akkusativ, masculine: einen."},
    {q:"Wir kaufen ___ Lampe.", options:["eine","einen","einer"], a:"eine", explain:"Feminine doesn't change in the Akkusativ: eine."},
    {q:"Es gibt ___ Kaffee mehr.", options:["keinen","kein","keine"], a:"keinen", explain:"es gibt + Akkusativ; der Kaffee → keinen."},
    {q:"Ich besuche ___ Kind.", options:["das","den","dem"], a:"das", explain:"Neuter doesn't change in the Akkusativ: das."}]
},
dativ: {
  when: "The Dativ is the indirect object — the person who receives something. Ask \"Wem?\" (to whom). Some verbs always take the Dativ: helfen, danken, gefallen, gehören, antworten, schmecken, passen. With geben, schenken, zeigen: person = Dativ, thing = Akkusativ.",
  table: {head:["","Masculine","Feminine","Neuter","Plural"], rows:[
    ["the","dem","der","dem","den (+n)"],["a","einem","einer","einem","–"],["no / not a","keinem","keiner","keinem","keinen"],["pronoun","ihm","ihr","ihm","ihnen"]]},
  formula: "In the Dativ plural, the noun gets an extra -n: mit den Kindern, den Freunden (not if it already ends in -n or -s: mit den Autos).",
  examples: [
    ["Ich helfe dem Mann.","I'm helping the man."],
    ["Das Kleid gefällt meiner Frau.","My wife likes the dress."],
    ["Ich gebe dem Kind einen Apfel.","I give the child an apple."],
    ["Wir danken unseren Freunden.","We thank our friends."],
    ["Die Jacke gehört mir.","The jacket belongs to me."]],
  remember: "Dativ ≈ \"to someone\". der → dem, die → der, das → dem, plural die → den + n.",
  mistake: {wrong:"Ich helfe den Mann.", right:"Ich helfe dem Mann.", why:"helfen always takes the Dativ: dem Mann."},
  quiz: [
    {q:"Ich helfe ___ Frau.", options:["der","die","den"], a:"der", explain:"helfen + Dativ, feminine: der."},
    {q:"Ich gebe ___ Kind ein Buch.", options:["dem","das","den"], a:"dem", explain:"The person receiving = Dativ; neuter: dem."},
    {q:"Das Auto gehört ___ Vater.", options:["meinem","meinen","mein"], a:"meinem", explain:"gehören + Dativ, masculine: meinem."},
    {q:"Wir spielen mit den ___.", options:["Kindern","Kinder","Kindes"], a:"Kindern", explain:"Dativ plural adds -n: den Kindern."},
    {q:"Wie gefällt ___ die Stadt? (you, informal)", options:["dir","dich","du"], a:"dir", explain:"gefallen + Dativ: dir."}]
},
genitiv: {
  when: "The Genitiv shows possession (\"whose?\" – Wessen?). In everyday speech Germans often use von + Dativ instead. The Genitiv is common in writing and after wegen, trotz and während.",
  table: {head:["","Masculine","Feminine","Neuter","Plural"], rows:[
    ["the","des …(e)s","der","des …(e)s","der"],["a","eines …(e)s","einer","eines …(e)s","–"],
    ["example","das Auto des Mannes","die Tasche der Frau","das Spielzeug des Kindes","die Zimmer der Kinder"]]},
  formula: "Masculine and neuter nouns add -s or -es: des Vaters, des Kindes. With names, just add -s with no apostrophe: Peters Auto, Annas Buch.",
  examples: [
    ["Das ist das Auto meines Vaters.","That's my father's car."],
    ["Der Name des Hotels ist schön.","The name of the hotel is nice."],
    ["Wegen des Regens bleiben wir zu Hause.","Because of the rain we're staying at home."],
    ["Annas Bruder wohnt in Wien.","Anna's brother lives in Vienna."],
    ["Das Ende des Films war traurig.","The end of the film was sad."]],
  remember: "Spoken alternative: das Auto von meinem Vater (von + Dativ).",
  mistake: {wrong:"Anna's Buch", right:"Annas Buch", why:"German doesn't use an apostrophe for the Genitiv of names."},
  quiz: [
    {q:"Das ist das Haus ___ Lehrers.", options:["des","der","dem"], a:"des", explain:"Genitiv masculine: des Lehrers."},
    {q:"Das Fahrrad ___ Frau ist rot.", options:["der","des","die"], a:"der", explain:"Genitiv feminine: der Frau."},
    {q:"Wegen ___ Wetters bleiben wir hier.", options:["des","dem","das"], a:"des", explain:"wegen + Genitiv; das Wetter → des Wetters."},
    {q:"Spoken German: das Auto ___ meinem Bruder.", options:["von","aus","mit"], a:"von", explain:"In speech, von + Dativ replaces the Genitiv."},
    {q:"Which is correct?", options:["Peters Handy","Peter's Handy","Handy Peters'"], a:"Peters Handy", explain:"Names take -s with no apostrophe: Peters Handy."}]
},
prepositions: {
  when: "Every preposition decides the case of the noun after it. Two-way prepositions (Wechselpräpositionen) take the Akkusativ for movement/direction (Wohin?) and the Dativ for location (Wo?).",
  table: {head:["Case","Prepositions","Example"], rows:[
    ["Akkusativ","durch, für, gegen, ohne, um","Das Geschenk ist für dich."],
    ["Dativ","aus, bei, mit, nach, seit, von, zu, gegenüber","Ich fahre mit dem Bus."],
    ["Two-way","an, auf, hinter, in, neben, über, unter, vor, zwischen","Wohin? → Akkusativ · Wo? → Dativ"],
    ["Genitiv","wegen, trotz, während, statt","wegen des Regens"]]},
  formula: "Short forms: in dem → im, in das → ins, an dem → am, zu dem → zum, zu der → zur, von dem → vom, bei dem → beim.",
  examples: [
    ["Ich gehe ins Kino.","I'm going to the cinema. (Wohin? → Akkusativ)"],
    ["Ich bin im Kino.","I'm at the cinema. (Wo? → Dativ)"],
    ["Er fährt mit dem Auto zur Arbeit.","He drives to work."],
    ["Ich lege das Buch auf den Tisch.","I put the book on the table."],
    ["Das Buch liegt auf dem Tisch.","The book is on the table."]],
  remember: "Wohin = movement = Akkusativ. Wo = position = Dativ.",
  mistake: {wrong:"Ich fahre mit den Bus.", right:"Ich fahre mit dem Bus.", why:"mit always takes the Dativ: dem Bus."},
  quiz: [
    {q:"Ich fahre mit ___ Zug.", options:["dem","den","der"], a:"dem", explain:"mit + Dativ, masculine: dem."},
    {q:"Das Geschenk ist für ___ Vater.", options:["meinen","meinem","mein"], a:"meinen", explain:"für + Akkusativ, masculine: meinen."},
    {q:"Ich gehe in ___ Park. (Wohin?)", options:["den","dem","der"], a:"den", explain:"Movement → Akkusativ: in den Park."},
    {q:"Ich bin in ___ Park. (Wo?)", options:["dem","den","das"], a:"dem", explain:"Location → Dativ: in dem (im) Park."},
    {q:"Ich gehe ___ Arzt.", options:["zum","zur","ins"], a:"zum", explain:"zu + dem Arzt = zum Arzt."}]
},
adjendings: {
  when: "An adjective directly before a noun gets an ending. After sein there is no ending: Das Auto ist neu — but: das neue Auto.",
  table: {head:["","Masculine","Feminine","Neuter","Plural"], rows:[
    ["der (Nom)","der gute Mann","die gute Frau","das gute Kind","die guten Kinder"],
    ["ein (Nom)","ein guter Mann","eine gute Frau","ein gutes Kind","gute Kinder"],
    ["der (Akk)","den guten Mann","die gute Frau","das gute Kind","die guten Kinder"],
    ["ein (Akk)","einen guten Mann","eine gute Frau","ein gutes Kind","gute Kinder"],
    ["Dativ","dem/einem guten Mann","der/einer guten Frau","dem/einem guten Kind","den guten Kindern"]]},
  formula: "After der/die/das, the ending is -e or -en. After ein/kein/mein, when the article has no ending, the adjective shows the gender: ein guter Mann, ein gutes Kind. In the Dativ (with an article) the ending is always -en.",
  examples: [
    ["Das ist ein neues Auto.","That's a new car."],
    ["Ich trinke einen heißen Tee.","I'm drinking a hot tea."],
    ["Die kleine Wohnung ist teuer.","The small flat is expensive."],
    ["Ich wohne in einer großen Stadt.","I live in a big city."],
    ["Wir haben nette Nachbarn.","We have nice neighbours."]],
  remember: "Dativ with an article → always -en. After der/die/das → mostly -e or -en.",
  mistake: {wrong:"Das ist ein neue Auto.", right:"Das ist ein neues Auto.", why:"\"ein\" shows no gender, so the adjective must show neuter: -es."},
  quiz: [
    {q:"Das ist ein ___ Tisch. (neu)", options:["neuer","neue","neues"], a:"neuer", explain:"ein + masculine Nominativ → the adjective shows the gender: neuer."},
    {q:"Ich kaufe ein ___ Kleid. (schön)", options:["schönes","schöne","schöner"], a:"schönes", explain:"ein + neuter → -es: ein schönes Kleid."},
    {q:"Die ___ Frau ist meine Lehrerin. (nett)", options:["nette","netten","netter"], a:"nette", explain:"After die (Nominativ singular) → -e."},
    {q:"Ich wohne in einer ___ Stadt. (klein)", options:["kleinen","kleine","kleiner"], a:"kleinen", explain:"Dativ with an article → always -en."},
    {q:"Ich trinke einen ___ Kaffee. (heiß)", options:["heißen","heißer","heiße"], a:"heißen", explain:"Akkusativ masculine after einen → -en."}]
}
});

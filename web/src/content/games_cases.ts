/* ---------- ⚖️ Den oder dem?: sentences for Dativ and Akkusativ (features/games/cases.ts) ----------
   Every gap (___) has one right answer. The word in the third place is shown with the picture, so the learner sees the basic form.
   Nouns whose plural looks like the singular (der Koffer, die Koffer) are not used where that would allow a second answer.
   The place in each list is saved with wrong answers (den-0, den-1 …): add new lines only at the end, never change the order. */

/** [sentence, answer, basic form, picture, what decides the case, English] */
export type CaseLine = readonly [string, string, string, string, string, string];

/** 👀 Akkusativ: verbs and prepositions, the article changes only for der. */
export const CASE_DEN: readonly CaseLine[] = [
  ["Ich sehe ___ Hund.", "den", "der Hund", "🐶", "sehen", "I see the dog."],
  ["Ich kaufe ___ Brot.", "das", "das Brot", "🍞", "kaufen", "I'm buying the bread."],
  ["Sie liest ___ Zeitung.", "die", "die Zeitung", "📰", "lesen", "She's reading the newspaper."],
  ["Er sucht ___ Bahnhof.", "den", "der Bahnhof", "🚉", "suchen", "He's looking for the station."],
  ["Wir nehmen ___ Bus.", "den", "der Bus", "🚌", "nehmen", "We're taking the bus."],
  ["Ich brauche ___ Regenschirm.", "den", "der Regenschirm", "☂️", "brauchen", "I need the umbrella."],
  ["Er trinkt ___ Milch.", "die", "die Milch", "🥛", "trinken", "He's drinking the milk."],
  ["Sie isst ___ Apfel.", "den", "der Apfel", "🍎", "essen", "She's eating the apple."],
  ["Mach bitte ___ Fenster zu!", "das", "das Fenster", "🪟", "zumachen", "Please close the window!"],
  ["Wir besuchen ___ Oma.", "die", "die Oma", "👵", "besuchen", "We're visiting Grandma."],
  ["Ich rufe ___ Arzt an.", "den", "der Arzt", "👨‍⚕️", "anrufen", "I'm calling the doctor."],
  ["Kennst du ___ Mann?", "den", "der Mann", "👨", "kennen", "Do you know the man?"],
  ["Das Geschenk ist für ___ Kind.", "das", "das Kind", "🧒", "für", "The present is for the child."],
  ["Wir gehen durch ___ Park.", "den", "der Park", "🌳", "durch", "We're walking through the park."],
  ["Er geht nie ohne ___ Hund spazieren.", "den", "der Hund", "🐶", "ohne", "He never goes for a walk without the dog."],
  ["Ich bezahle ___ Rechnung.", "die", "die Rechnung", "🧾", "bezahlen", "I'm paying the bill."],
  ["Hast du ___ Ticket?", "das", "das Ticket", "🎫", "haben", "Do you have the ticket?"],
  ["Er repariert ___ Fahrrad.", "das", "das Fahrrad", "🚲", "reparieren", "He's repairing the bike."],
  ["Wir sehen heute ___ Film.", "den", "der Film", "🎬", "sehen", "We're watching the film today."],
  ["Ich kaufe ___ Blumen.", "die", "die Blumen", "💐", "kaufen", "I'm buying the flowers."],
  ["Ich finde ___ Rock schön.", "den", "der Rock", "👗", "finden", "I think the skirt is nice."],
  ["Das Auto fährt gegen ___ Baum.", "den", "der Baum", "🌳", "gegen", "The car drives into the tree."],
  ["Sie trägt ___ Rucksack.", "den", "der Rucksack", "🎒", "tragen", "She's carrying the backpack."],
  ["Alle sitzen um ___ Tisch.", "den", "der Tisch", "🍽️", "um", "Everyone is sitting around the table."],
  ["Ich höre ___ Musik gern.", "die", "die Musik", "🎵", "hören", "I like the music."],
  ["Verstehst du ___ Wort?", "das", "das Wort", "💬", "verstehen", "Do you understand the word?"]];

/** 🤝 Dativ: dem, der, dem and den for the plural. */
export const CASE_DEM: readonly CaseLine[] = [
  ["Ich helfe ___ Frau.", "der", "die Frau", "👩", "helfen", "I'm helping the woman."],
  ["Ich danke ___ Lehrer.", "dem", "der Lehrer", "👨‍🏫", "danken", "I thank the teacher."],
  ["Das Fahrrad gehört ___ Kind.", "dem", "das Kind", "🧒", "gehören", "The bike belongs to the child."],
  ["Der Film gefällt ___ Kindern.", "den", "die Kinder", "👧👦", "gefallen", "The children like the film."],
  ["Ich fahre mit ___ Bus.", "dem", "der Bus", "🚌", "mit", "I go by bus."],
  ["Wir fahren mit ___ U-Bahn.", "der", "die U-Bahn", "🚇", "mit", "We go by underground."],
  ["Nach ___ Arbeit gehe ich nach Hause.", "der", "die Arbeit", "💼", "nach", "After work I go home."],
  ["Er kommt aus ___ Türkei.", "der", "die Türkei", "🇹🇷", "aus", "He comes from Turkey."],
  ["Sie wohnt bei ___ Eltern.", "den", "die Eltern", "👨‍👩‍👧", "bei", "She lives with her parents."],
  ["Die Suppe schmeckt ___ Gast.", "dem", "der Gast", "🍲", "schmecken", "The guest likes the soup."],
  ["Wir gratulieren ___ Oma.", "der", "die Oma", "👵", "gratulieren", "We congratulate Grandma."],
  ["Antworte bitte ___ Lehrerin!", "der", "die Lehrerin", "👩‍🏫", "antworten", "Please answer the teacher!"],
  ["Die Jacke passt ___ Mann nicht.", "dem", "der Mann", "🧥", "passen", "The jacket doesn't fit the man."],
  ["Ich spiele mit ___ Hund.", "dem", "der Hund", "🐶", "mit", "I'm playing with the dog."],
  ["Das ist das Auto von ___ Chefin.", "der", "die Chefin", "🚗", "von", "That's the boss's car."],
  ["Der Hund folgt ___ Katze.", "der", "die Katze", "🐈", "folgen", "The dog follows the cat."],
  ["Er spricht mit ___ Arzt.", "dem", "der Arzt", "👨‍⚕️", "mit", "He's talking to the doctor."],
  ["Das Handy gehört ___ Mädchen.", "dem", "das Mädchen", "📱", "gehören", "The mobile belongs to the girl."],
  ["Die Apotheke ist gegenüber ___ Bank.", "der", "die Bank", "🏦", "gegenüber", "The pharmacy is opposite the bank."],
  ["Nach ___ Kurs trinken wir Kaffee.", "dem", "der Kurs", "☕", "nach", "After the course we drink coffee."],
  ["Ich helfe ___ Großeltern im Garten.", "den", "die Großeltern", "🏡", "helfen", "I help my grandparents in the garden."],
  ["Das Kleid steht ___ Frau sehr gut.", "der", "die Frau", "👗", "stehen (to suit)", "The dress suits the woman very well."],
  ["Sie kommt gerade aus ___ Büro.", "dem", "das Büro", "🏢", "aus", "She's just coming out of the office."],
  ["Er spielt oft mit ___ Kindern.", "den", "die Kinder", "👧👦", "mit", "He often plays with the children."],
  ["Hör bitte ___ Kind zu!", "dem", "das Kind", "🧒", "zuhören", "Please listen to the child!"],
  ["Seit ___ Prüfung ist er müde.", "der", "die Prüfung", "📝", "seit", "He's been tired since the exam."]];

/** 📍 Wo? (Dativ) or Wohin? (Akkusativ): two lines of a pair stand next to each other. */
export const CASE_WO: readonly CaseLine[] = [
  ["Ich lege das Buch auf ___ Tisch.", "den", "der Tisch", "📕", "Wohin?", "I put the book on the table."],
  ["Das Buch liegt auf ___ Tisch.", "dem", "der Tisch", "📕", "Wo?", "The book is lying on the table."],
  ["Er stellt das Fahrrad neben ___ Garage.", "die", "die Garage", "🚲", "Wohin?", "He puts the bike next to the garage."],
  ["Das Fahrrad steht neben ___ Garage.", "der", "die Garage", "🚲", "Wo?", "The bike is next to the garage."],
  ["Ich gehe in ___ Küche.", "die", "die Küche", "🍳", "Wohin?", "I'm going into the kitchen."],
  ["Ich koche in ___ Küche.", "der", "die Küche", "🍳", "Wo?", "I'm cooking in the kitchen."],
  ["Der Hund legt sich unter ___ Sofa.", "das", "das Sofa", "🛋️", "Wohin?", "The dog lies down under the sofa."],
  ["Der Hund schläft unter ___ Sofa.", "dem", "das Sofa", "🛋️", "Wo?", "The dog is sleeping under the sofa."],
  ["Sie setzt sich auf ___ Stuhl.", "den", "der Stuhl", "🪑", "Wohin?", "She sits down on the chair."],
  ["Sie sitzt auf ___ Stuhl.", "dem", "der Stuhl", "🪑", "Wo?", "She's sitting on the chair."],
  ["Ich hänge das Bild an ___ Wand.", "die", "die Wand", "🖼️", "Wohin?", "I hang the picture on the wall."],
  ["Das Bild hängt an ___ Wand.", "der", "die Wand", "🖼️", "Wo?", "The picture is hanging on the wall."],
  ["Er stellt das Auto hinter ___ Haus.", "das", "das Haus", "🏠", "Wohin?", "He parks the car behind the house."],
  ["Das Auto steht hinter ___ Haus.", "dem", "das Haus", "🏠", "Wo?", "The car is behind the house."],
  ["Ich lege das Handy neben ___ Lampe.", "die", "die Lampe", "📱", "Wohin?", "I put the mobile next to the lamp."],
  ["Das Handy liegt neben ___ Lampe.", "der", "die Lampe", "📱", "Wo?", "The mobile is lying next to the lamp."],
  ["Sie stellt die Schuhe vor ___ Tür.", "die", "die Tür", "👟", "Wohin?", "She puts the shoes in front of the door."],
  ["Die Schuhe stehen vor ___ Tür.", "der", "die Tür", "👟", "Wo?", "The shoes are in front of the door."],
  ["Ich stecke das Geld in ___ Tasche.", "die", "die Tasche", "👜", "Wohin?", "I put the money in the bag."],
  ["Das Geld ist in ___ Tasche.", "der", "die Tasche", "👜", "Wo?", "The money is in the bag."],
  ["Der Vogel fliegt auf ___ Baum.", "den", "der Baum", "🐦", "Wohin?", "The bird flies up to the tree."],
  ["Der Vogel sitzt auf ___ Baum.", "dem", "der Baum", "🐦", "Wo?", "The bird is sitting in the tree."],
  ["Er bringt die Pflanze auf ___ Balkon.", "den", "der Balkon", "🪴", "Wohin?", "He takes the plant out onto the balcony."],
  ["Die Pflanze steht auf ___ Balkon.", "dem", "der Balkon", "🪴", "Wo?", "The plant is on the balcony."],
  ["Ich bringe das Kind in ___ Schule.", "die", "die Schule", "🏫", "Wohin?", "I take the child to school."],
  ["Das Kind ist in ___ Schule.", "der", "die Schule", "🏫", "Wo?", "The child is at school."]];

/** 💬 Pronouns. The basic form says who is meant; Sie with a capital letter is the polite form. */
export const CASE_MIR: readonly CaseLine[] = [
  ["Kannst du ___ helfen?", "mir", "ich", "🙋", "helfen", "Can you help me?"],
  ["Das Fahrrad gehört ___.", "mir", "ich", "🚲", "gehören", "The bike belongs to me."],
  ["Rufst du ___ heute Abend an?", "mich", "ich", "📞", "anrufen", "Will you call me this evening?"],
  ["Holst du ___ am Bahnhof ab?", "mich", "ich", "🚉", "abholen", "Will you pick me up at the station?"],
  ["Kommst du mit ___ ins Kino?", "mir", "ich", "🎬", "mit", "Are you coming to the cinema with me?"],
  ["Ist das Geschenk für ___?", "mich", "ich", "🎁", "für", "Is the present for me?"],
  ["Ich helfe ___ gern.", "dir", "du", "🤝", "helfen", "I'm happy to help you."],
  ["Gefällt ___ die Musik?", "dir", "du", "🎵", "gefallen", "Do you like the music?"],
  ["Ich besuche ___ am Samstag.", "dich", "du", "🏠", "besuchen", "I'm visiting you on Saturday."],
  ["Ich habe ___ gestern im Bus gesehen.", "dich", "du", "🚌", "sehen", "I saw you on the bus yesterday."],
  ["Wie geht es ___? Bist du wieder gesund?", "dir", "du", "🤒", "Wie geht es …?", "How are you? Are you well again?"],
  ["Der Kaffee ist für ___. Trink ihn, bevor er kalt wird!", "dich", "du", "☕", "für", "The coffee is for you. Drink it before it gets cold!"],
  ["Morgen hat Paul Geburtstag. Was schenken wir ___?", "ihm", "er (Paul)", "🎂", "schenken (Wem?)", "It's Paul's birthday tomorrow. What are we giving him?"],
  ["Opa ist krank. Es geht ___ nicht gut.", "ihm", "er (Opa)", "👴", "Es geht …", "Grandpa is ill. He isn't well."],
  ["Das ist Herr Klein. Kennst du ___?", "ihn", "er (Herr Klein)", "👨", "kennen", "This is Mr Klein. Do you know him?"],
  ["Wo ist der Schlüssel? Ich finde ___ nicht.", "ihn", "er (der Schlüssel)", "🔑", "finden", "Where's the key? I can't find it."],
  ["Lena hat viel Arbeit. Wir helfen ___.", "ihr", "sie (Lena)", "👩‍💼", "helfen", "Lena has a lot of work. We help her."],
  ["Morgen treffe ich Mia. Ich gehe mit ___ ins Museum.", "ihr", "sie (Mia)", "🏛️", "mit", "I'm meeting Mia tomorrow. I'm going to the museum with her."],
  ["Wo ist meine Brille? Ich suche ___ schon lange.", "sie", "sie (die Brille)", "👓", "suchen", "Where are my glasses? I've been looking for them for ages."],
  ["Das ist Frau Wolf. Ich rufe ___ morgen an.", "sie", "sie (Frau Wolf)", "📞", "anrufen", "This is Ms Wolf. I'll call her tomorrow."],
  ["Guten Tag! Kann ich ___ helfen?", "Ihnen", "Sie", "🙂", "helfen", "Hello! Can I help you?"],
  ["Vielen Dank! Ich danke ___ sehr.", "Ihnen", "Sie", "💐", "danken", "Many thanks! Thank you very much."],
  ["Sprechen Sie bitte lauter. Ich höre ___ nicht.", "Sie", "Sie", "📢", "hören", "Please speak up. I can't hear you."],
  ["Einen Moment, bitte. Ich verbinde ___.", "Sie", "Sie", "☎️", "verbinden", "One moment, please. I'll put you through."],
  ["Die Kinder haben Hunger. Ich koche ___ eine Suppe.", "ihnen", "sie (die Kinder)", "🍲", "kochen (Wem?)", "The children are hungry. I'm making them some soup."],
  ["Meine Eltern wohnen in Berlin. Ich besuche ___ oft.", "sie", "sie (meine Eltern)", "👨‍👩‍👧", "besuchen", "My parents live in Berlin. I often visit them."]];
/** Basic form of the pronoun → what is offered. */
export const PRONOUNS: Record<string, readonly string[]> = { ich: ["ich", "mich", "mir"], du: ["du", "dich", "dir"], er: ["er", "ihn", "ihm"], sie: ["sie", "ihr", "ihnen"], Sie: ["Sie", "Ihr", "Ihnen"] };

/** 👪 ein, kein, mein …: the same endings as den, dem, der. */
export const CASE_MEIN: readonly CaseLine[] = [
  ["Ich habe ___ Bruder.", "einen", "ein Bruder", "👦", "haben", "I have a brother."],
  ["Sie hat ___ Schwester.", "eine", "eine Schwester", "👧", "haben", "She has a sister."],
  ["Ich fahre mit ___ Freund nach Berlin.", "einem", "ein Freund", "🚆", "mit", "I'm going to Berlin with a friend."],
  ["Er wohnt bei ___ Tante.", "seiner", "seine Tante", "👩‍🦳", "bei", "He lives with his aunt."],
  ["Ich suche ___ Regenschirm.", "meinen", "mein Regenschirm", "☂️", "suchen", "I'm looking for my umbrella."],
  ["Das Buch gehört ___ Schwester.", "meiner", "meine Schwester", "📕", "gehören", "The book belongs to my sister."],
  ["Wir haben ___ Hund.", "keinen", "kein Hund", "🐶", "haben", "We don't have a dog."],
  ["Er hilft ___ Vater im Garten.", "seinem", "sein Vater", "🌻", "helfen", "He helps his father in the garden."],
  ["Ich schenke ___ Mutter Blumen.", "meiner", "meine Mutter", "💐", "schenken (Wem?)", "I'm giving my mother flowers."],
  ["Ich möchte ___ Kaffee, bitte.", "einen", "ein Kaffee", "☕", "möchten", "I'd like a coffee, please."],
  ["Sie wartet seit ___ Stunde.", "einer", "eine Stunde", "⏳", "seit", "She has been waiting for an hour."],
  ["Habt ihr ___ Auto?", "ein", "ein Auto", "🚗", "haben", "Do you have a car?"],
  ["Heute essen wir bei ___ Eltern.", "unseren", "unsere Eltern", "👨‍👩‍👧", "bei", "Today we're eating at our parents' place."],
  ["Ich spiele mit ___ Kindern.", "meinen", "meine Kinder", "👧👦", "mit", "I'm playing with my children."],
  ["Sie besucht ___ Opa.", "ihren", "ihr Opa", "👴", "besuchen", "She's visiting her grandpa."],
  ["Er ruft ___ Frau an.", "seine", "seine Frau", "📞", "anrufen", "He's calling his wife."],
  ["Ohne ___ Brille sehe ich nichts.", "meine", "meine Brille", "👓", "ohne", "I can't see anything without my glasses."],
  ["Das Paket ist für ___ Nachbarin.", "unsere", "unsere Nachbarin", "📦", "für", "The parcel is for our neighbour."],
  ["Wir danken ___ Lehrerin.", "unserer", "unsere Lehrerin", "👩‍🏫", "danken", "We thank our teacher."],
  ["Kannst du ___ Bruder fragen?", "deinen", "dein Bruder", "👦", "fragen", "Can you ask your brother?"],
  ["Ich gehe heute zu ___ Arzt.", "meinem", "mein Arzt", "👨‍⚕️", "zu", "I'm going to my doctor today."],
  ["Die Schuhe gefallen ___ Freundin.", "meiner", "meine Freundin", "👟", "gefallen", "My girlfriend likes the shoes."],
  ["Nimm bitte ___ Jacke mit!", "deine", "deine Jacke", "🧥", "mitnehmen", "Please take your jacket with you!"],
  ["Wie geht es ___ Hund?", "deinem", "dein Hund", "🐶", "Wie geht es …?", "How is your dog?"]];

/** 🧺 Words that decide the case: [word, D or A, example with the article in *stars*, English]. */
export const CASE_WORDS: readonly (readonly [string, "D" | "A", string, string])[] = [
  ["mit", "D", "Ich fahre mit *dem* Bus.", "I go by bus."], ["nach", "D", "Nach *dem* Essen trinke ich Tee.", "After the meal I drink tea."],
  ["aus", "D", "Er kommt aus *dem* Haus.", "He's coming out of the house."], ["zu", "D", "Ich gehe zu *meinem* Arzt.", "I'm going to my doctor."],
  ["von", "D", "Das Geschenk ist von *meinem* Bruder.", "The present is from my brother."], ["bei", "D", "Sie wohnt bei *ihrem* Opa.", "She lives with her grandpa."],
  ["seit", "D", "Ich lerne seit *einem* Jahr Deutsch.", "I've been learning German for a year."], ["gegenüber", "D", "Das Café ist gegenüber *dem* Bahnhof.", "The café is opposite the station."],
  ["für", "A", "Das Geschenk ist für *den* Arzt.", "The present is for the doctor."], ["ohne", "A", "Er kommt ohne *den* Hund.", "He's coming without the dog."],
  ["durch", "A", "Wir laufen durch *den* Park.", "We're walking through the park."], ["gegen", "A", "Der Ball fliegt gegen *den* Baum.", "The ball flies against the tree."],
  ["um", "A", "Wir sitzen um *den* Tisch.", "We're sitting around the table."],
  ["helfen", "D", "Ich helfe *dem* Kind.", "I'm helping the child."], ["danken", "D", "Ich danke *dem* Mann.", "I thank the man."],
  ["gefallen", "D", "Der Film gefällt *dem* Kind.", "The child likes the film."], ["gehören", "D", "Das Auto gehört *dem* Chef.", "The car belongs to the boss."],
  ["antworten", "D", "Sie antwortet *dem* Lehrer.", "She answers the teacher."], ["gratulieren", "D", "Wir gratulieren *dem* Opa.", "We congratulate Grandpa."],
  ["schmecken", "D", "Der Kuchen schmeckt *dem* Gast.", "The guest likes the cake."], ["folgen", "D", "Der Hund folgt *dem* Mann.", "The dog follows the man."],
  ["zuhören", "D", "Wir hören *dem* Lehrer zu.", "We're listening to the teacher."], ["passen", "D", "Die Jacke passt *dem* Kind.", "The jacket fits the child."],
  ["sehen", "A", "Ich sehe *den* Zug.", "I see the train."], ["haben", "A", "Sie hat *einen* Bruder.", "She has a brother."],
  ["kaufen", "A", "Er kauft *den* Tisch.", "He's buying the table."], ["brauchen", "A", "Ich brauche *einen* Stift.", "I need a pen."],
  ["suchen", "A", "Wir suchen *den* Bahnhof.", "We're looking for the station."], ["hören", "A", "Hörst du *den* Hund?", "Can you hear the dog?"],
  ["kennen", "A", "Kennst du *den* Weg?", "Do you know the way?"], ["besuchen", "A", "Wir besuchen *den* Opa.", "We're visiting Grandpa."],
  ["fragen", "A", "Sie fragt *den* Arzt.", "She asks the doctor."], ["anrufen", "A", "Ich rufe *den* Arzt an.", "I'm calling the doctor."],
  ["nehmen", "A", "Wir nehmen *den* Bus.", "We're taking the bus."], ["abholen", "A", "Er holt *den* Gast ab.", "He's picking up the guest."],
  ["es gibt", "A", "Hier gibt es *einen* Park.", "There's a park here."], ["Wem?", "D", "Wem hilfst du? – *Dem* Kind.", "Who are you helping? – The child."],
  ["Wen?", "A", "Wen siehst du? – *Den* Arzt.", "Who do you see? – The doctor."], ["Wo?", "D", "Das Buch liegt auf *dem* Tisch.", "The book is lying on the table."],
  ["Wohin?", "A", "Ich lege das Buch auf *den* Tisch.", "I put the book on the table."]];

/** 🎁 Geschenke-Party: everyone can get everything. id → [basic form, picture, English] */
export const GIFT_PEOPLE: Record<string, readonly [string, string, string]> = {
  oma: ["die Oma", "👵", "Grandma"], opa: ["der Opa", "👴", "Grandpa"], kind: ["das Kind", "🧒", "the child"], baby: ["das Baby", "👶", "the baby"], mutter: ["die Mutter", "👩", "my mother"], vater: ["der Vater", "👨", "my father"],
  schwester: ["die Schwester", "👧", "my sister"], bruder: ["der Bruder", "👦", "my brother"], lehrerin: ["die Lehrerin", "👩‍🏫", "the teacher"], lehrer: ["der Lehrer", "👨‍🏫", "the teacher"], aerztin: ["die Ärztin", "👩‍⚕️", "the doctor"], koch: ["der Koch", "👨‍🍳", "the cook"], katze: ["die Katze", "🐈", "the cat"], hund: ["der Hund", "🐶", "the dog"] };
export const GIFT_THINGS: Record<string, readonly [string, string, string]> = {
  hut: ["der Hut", "🎩", "the hat"], ball: ["der Ball", "⚽", "the ball"], blume: ["die Blume", "🌸", "the flower"], buch: ["das Buch", "📕", "the book"], uhr: ["die Uhr", "⌚", "the watch"], fahrrad: ["das Fahrrad", "🚲", "the bike"], tasche: ["die Tasche", "👜", "the bag"],
  teddy: ["der Teddy", "🧸", "the teddy bear"], handy: ["das Handy", "📱", "the mobile"], gitarre: ["die Gitarre", "🎸", "the guitar"], schirm: ["der Regenschirm", "☂️", "the umbrella"], apfel: ["der Apfel", "🍎", "the apple"], brief: ["der Brief", "✉️", "the letter"], pizza: ["die Pizza", "🍕", "the pizza"],
  ring: ["der Ring", "💍", "the ring"], brot: ["das Brot", "🍞", "the bread"], kaese: ["der Käse", "🧀", "the cheese"], kamera: ["die Kamera", "📷", "the camera"] };
/** I give, bring, show … : [German, English] */
export const GIFT_VERBS: readonly (readonly [string, string])[] = [["gebe", "give"], ["schenke", "give"], ["bringe", "bring"], ["zeige", "show"], ["kaufe", "buy"]];

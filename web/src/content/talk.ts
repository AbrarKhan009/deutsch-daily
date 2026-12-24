/* ---------- 🗣️ Sprich mit Lena: talk-back chats (features/talk.ts) ----------
   Lena asks, the learner answers in German (typed, tapped or, with a later app version, spoken).
   A turn: bot = Lena's line, ideas = answers to tap (the first one is the model answer), ok = what counts as an answer
   (words or phrases, written without umlauts: ä → a, ö → o, ü → u, ß → ss), re = Lena's reply ({name} = the learner's name).
   Special entries in ok: "#name" a name, "#num" a number, "#free3" any short answer of 1–3 words.
   alt = other replies for some answers ([words, reply, English]); tip = notes for the summary ([pattern, note]). */
export interface TalkTurn { bot: string; en: string; ideas: string[]; model: string; ok: string[]; re: string; reEn: string;
  alt?: [string[], string, string][]; tip?: [string, string][] }
export interface TalkChat { id: string; lvl: string; icon: string; title: string; en: string; who: string; goal: string; sie?: boolean; turns: TalkTurn[] }

const COUNTRIES = ["pakistan", "indien", "bangladesch", "afghanistan", "iran", "nepal", "sri lanka", "deutschland", "osterreich", "schweiz", "england", "grossbritannien",
  "amerika", "usa", "kanada", "turkei", "syrien", "irak", "agypten", "marokko", "nigeria", "china", "japan", "italien", "spanien", "frankreich", "polen", "russland", "ukraine", "dubai", "saudi arabien"];
const LANGS = ["urdu", "hindi", "punjabi", "pandschabi", "englisch", "deutsch", "arabisch", "persisch", "paschtu", "bengalisch", "tamil", "turkisch", "franzosisch", "spanisch", "italienisch", "russisch", "chinesisch", "sindhi", "gujarati", "marathi", "telugu"];
const JOBS = ["student", "studentin", "schuler", "schulerin", "lehrer", "lehrerin", "ingenieur", "ingenieurin", "arzt", "arztin", "krankenpfleger", "krankenschwester", "pflegekraft",
  "verkaufer", "verkauferin", "koch", "kochin", "fahrer", "fahrerin", "programmierer", "programmiererin", "informatiker", "informatikerin", "hausfrau", "hausmann", "arbeitslos", "rentner", "rentnerin", "kaufmann", "kauffrau", "mechaniker", "elektriker", "friseur", "friseurin", "buchhalter", "buchhalterin", "polizist", "polizistin", "ich bin", "arbeite", "studiere", "schule", "beruf", "firma", "job"];
const HOBBIES = ["gern", "gerne", "hobby", "hobbys", "spiele", "lese", "koche", "schwimme", "reise", "tanze", "male", "singe", "laufe", "jogge", "wandere", "fotografiere",
  "fussball", "cricket", "basketball", "tennis", "badminton", "musik", "filme", "lesen", "kochen", "schwimmen", "reisen", "sport", "fitness", "gitarre", "zeichnen"];
const DRINKS = ["kaffee", "tee", "wasser", "cola", "saft", "apfelsaft", "orangensaft", "milch", "kakao", "cappuccino", "espresso", "latte", "limonade", "eistee", "chai"];
const FOOD = ["kuchen", "stuck", "croissant", "brotchen", "sandwich", "muffin", "keks", "kekse", "toast", "brezel", "salat", "suppe", "pizza", "torte", "apfelkuchen"];
const PRODUCE = ["apfel", "bananen", "banane", "tomaten", "tomate", "kartoffeln", "zwiebeln", "gurke", "gurken", "orangen", "erdbeeren", "trauben", "birnen", "karotten",
  "mohren", "paprika", "salat", "eier", "kirschen", "zitronen", "mangos", "mango", "pfirsiche", "knoblauch", "spinat"];
// der-words after "möchte" / "hätte gern" take "einen" (Akkusativ): a gentle note for the summary
const EINEN = "\\b(ein|eine) (kaffee|tee|saft|apfelsaft|orangensaft|kakao|cappuccino|espresso|kuchen|keks|muffin|croissant|toast|salat)\\b";

export const TALK: TalkChat[] = [
  { id: "intro", lvl: "A1", icon: "👋", title: "Stell dich vor", en: "Introduce yourself", who: "Lena, a German student, wants to get to know you.",
    goal: "Answer Lena's questions about you: name, country, city, age, languages, job and hobbies. This is part 1 of the Goethe A1 speaking exam.",
    turns: [
      { bot: "Hallo! Ich bin Lena. Wie heißt du?", en: "Hello! I'm Lena. What's your name?", ideas: ["Ich heiße Ali.", "Mein Name ist Sara."], model: "Ich heiße … / Mein Name ist …",
        ok: ["#name"], re: "Hallo, {name}! Schön, dich kennenzulernen.", reEn: "Hello, {name}! Nice to meet you." },
      { bot: "Woher kommst du?", en: "Where are you from?", ideas: ["Ich komme aus Pakistan.", "Ich komme aus Indien."], model: "Ich komme aus …",
        ok: ["aus", ...COUNTRIES, "#free3"], re: "Interessant! Ich komme aus Hamburg.", reEn: "Interesting! I'm from Hamburg." },
      { bot: "Und wo wohnst du jetzt?", en: "And where do you live now?", ideas: ["Ich wohne in Lahore.", "Ich wohne in Berlin."], model: "Ich wohne in …",
        ok: ["wohne", "in", "#free3"], re: "Schön! Ich wohne jetzt in Berlin.", reEn: "Nice! I live in Berlin now." },
      { bot: "Wie alt bist du?", en: "How old are you?", ideas: ["Ich bin 25 Jahre alt.", "Ich bin 19."], model: "Ich bin … Jahre alt.",
        ok: ["#num", "jahre"], re: "Ah, okay. Ich bin 23.", reEn: "Ah, okay. I'm 23.",
        tip: [["\\bich habe \\w+ jahre", "Age goes with sein in German: Ich bin 25 Jahre alt (not Ich habe 25 Jahre)."]] },
      { bot: "Welche Sprachen sprichst du?", en: "Which languages do you speak?", ideas: ["Ich spreche Urdu und Englisch.", "Ich spreche Hindi, Englisch und ein bisschen Deutsch."],
        model: "Ich spreche … und …", ok: ["spreche", ...LANGS], re: "Toll! Und jetzt lernst du Deutsch.", reEn: "Great! And now you're learning German." },
      { bot: "Was machst du beruflich?", en: "What do you do for a living?", ideas: ["Ich bin Student.", "Ich bin Lehrerin.", "Ich arbeite als Ingenieur."],
        model: "Ich bin … / Ich arbeite als …", ok: [...JOBS, "#free3"], re: "Interessant! Ich bin Studentin.", reEn: "Interesting! I'm a student.",
        tip: [["\\bich bin (ein|eine) (student|studentin|lehrer|lehrerin|ingenieur|ingenieurin|arzt|arztin|koch|kochin|fahrer|fahrerin)\\b", "For jobs, German uses no article: Ich bin Lehrer (not Ich bin ein Lehrer)."]] },
      { bot: "Und was machst du gern in deiner Freizeit?", en: "And what do you like to do in your free time?", ideas: ["Ich spiele gern Cricket.", "Ich lese gern.", "Mein Hobby ist Kochen."],
        model: "Ich … gern. / Mein Hobby ist …", ok: HOBBIES.concat("#free3"), re: "Super! Vielen Dank, {name}. Bis bald!", reEn: "Great! Thank you very much, {name}. See you soon!" },
    ] },
  { id: "cafe", lvl: "A1", icon: "☕", title: "Im Café", en: "At the café", who: "Lena works as a waitress in Café Sonne. You are her guest.", sie: true,
    goal: "Order a drink and something to eat, say if it is for here or to take away, and pay.",
    turns: [
      { bot: "Guten Tag! Was möchten Sie trinken?", en: "Hello! What would you like to drink?", ideas: ["Einen Kaffee, bitte.", "Ich möchte einen Tee.", "Ein Wasser, bitte."],
        model: "Einen …, bitte. / Ich möchte …", ok: DRINKS, re: "Gern.", reEn: "Sure.",
        tip: [[EINEN, "Kaffee and Tee are der-words: say einen Kaffee, einen Tee after möchte (Akkusativ). Das Wasser stays ein Wasser."]] },
      { bot: "Möchten Sie auch etwas essen?", en: "Would you also like something to eat?", ideas: ["Ja, ein Stück Kuchen, bitte.", "Ja, ein Croissant, bitte.", "Nein, danke."],
        model: "Ja, …, bitte. / Nein, danke.", ok: ["ja", "nein", "gern", "gerne", ...FOOD], re: "Sehr gern.", reEn: "With pleasure.",
        alt: [[["nein"], "Kein Problem.", "No problem."]], tip: [[EINEN, "Kuchen is a der-word: einen Kuchen, or ein Stück Kuchen (das Stück)."]] },
      { bot: "Für hier oder zum Mitnehmen?", en: "For here or to take away?", ideas: ["Für hier, bitte.", "Zum Mitnehmen, bitte."], model: "Für hier. / Zum Mitnehmen.",
        ok: ["hier", "mitnehmen", "mit nehmen"], re: "Gut, einen Moment, bitte.", reEn: "Fine, one moment, please." },
      { bot: "So, bitte schön. Sonst noch etwas?", en: "Here you are. Anything else?", ideas: ["Nein, danke. Was kostet das?", "Ich möchte bitte bezahlen."], model: "Nein, danke. Was kostet das?",
        ok: ["nein", "kostet", "bezahlen", "zahlen", "rechnung", "alles", "danke"], re: "Das macht fünf Euro achtzig.", reEn: "That comes to 5.80 euros (fünf Euro achtzig)." },
      { bot: "Zahlen Sie bar oder mit Karte?", en: "Are you paying in cash or by card?", ideas: ["Mit Karte, bitte.", "Bar, bitte."], model: "Bar. / Mit Karte.",
        ok: ["bar", "karte", "kreditkarte", "handy"], re: "Vielen Dank! Einen schönen Tag noch!", reEn: "Thank you very much! Have a nice day!" },
    ] },
  { id: "markt", lvl: "A1", icon: "🍎", title: "Auf dem Markt", en: "At the market", who: "Lena sells fruit and vegetables at the market. You want to buy something.", sie: true,
    goal: "Say what you want and how much, pay, answer about the bag and say goodbye.",
    turns: [
      { bot: "Guten Morgen! Was darf es sein?", en: "Good morning! What would you like?", ideas: ["Ich möchte Äpfel, bitte.", "Ich hätte gern Tomaten."], model: "Ich möchte … / Ich hätte gern …",
        ok: PRODUCE, re: "Gern.", reEn: "Sure." },
      { bot: "Wie viel darf es sein?", en: "How much would you like?", ideas: ["Ein Kilo, bitte.", "Zwei Kilo, bitte.", "500 Gramm, bitte."], model: "Ein Kilo / 500 Gramm, bitte.",
        ok: ["kilo", "gramm", "pfund", "stuck", "#num"], re: "Hier, bitte.", reEn: "Here you are." },
      { bot: "Sonst noch etwas?", en: "Anything else?", ideas: ["Ja, sechs Eier, bitte.", "Nein, danke. Das ist alles."], model: "Ja, … / Nein, danke. Das ist alles.",
        ok: ["ja", "nein", "alles", ...PRODUCE], re: "Kein Problem, bitte schön.", reEn: "No problem, here you are.", alt: [[["nein", "alles"], "Gut.", "Good."]] },
      { bot: "Das macht vier Euro zwanzig.", en: "That comes to 4.20 euros.", ideas: ["Hier, bitte.", "Hier sind fünf Euro."], model: "Hier, bitte.",
        ok: ["hier", "bitte", "euro", "bitteschon", "karte", "bar"], re: "Danke. Und achtzig Cent zurück.", reEn: "Thank you. And 80 cents change." },
      { bot: "Brauchen Sie eine Tüte?", en: "Do you need a bag?", ideas: ["Ja, bitte.", "Nein, danke. Ich habe eine Tasche."], model: "Ja, bitte. / Nein, danke.",
        ok: ["ja", "nein", "tute", "tasche"], re: "Bitte schön.", reEn: "Here you are.", alt: [[["nein"], "Gut, kein Problem.", "Fine, no problem."]] },
      { bot: "Vielen Dank und auf Wiedersehen!", en: "Thank you very much and goodbye!", ideas: ["Auf Wiedersehen!", "Danke, tschüss!"], model: "Auf Wiedersehen!",
        ok: ["wiedersehen", "tschuss", "ciao", "danke", "schonen tag"], re: "Einen schönen Tag noch!", reEn: "Have a nice day!" },
    ] },
];

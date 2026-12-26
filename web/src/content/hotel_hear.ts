/* ---------- 🎧 Listening trainer for the hotel reception: names, sentences and the spelling tables (features/hear.ts) ----------
   {x} is filled in with a new random name, number, date … in every round. Each line is [German, English].
   Phone numbers: only numbers the Bundesnetzagentur keeps free for films and media (Mitteilung 148/2021), they belong to nobody. */
type Line = readonly [string, string];
export type HearLv = "A1" | "A2" | "B1";

/** Letter → [word people have used for a long time, city (DIN 5009 since 2022)]. */
export const SPELL: Record<string, readonly [string, string]> = {
  A: ["Anton", "Aachen"], "Ä": ["Ärger", "Umlaut Aachen"], B: ["Berta", "Berlin"], C: ["Cäsar", "Chemnitz"], D: ["Dora", "Düsseldorf"], E: ["Emil", "Essen"],
  F: ["Friedrich", "Frankfurt"], G: ["Gustav", "Goslar"], H: ["Heinrich", "Hamburg"], I: ["Ida", "Ingelheim"], J: ["Julius", "Jena"], K: ["Kaufmann", "Köln"],
  L: ["Ludwig", "Leipzig"], M: ["Martha", "München"], N: ["Nordpol", "Nürnberg"], O: ["Otto", "Offenbach"], "Ö": ["Ökonom", "Umlaut Offenbach"], P: ["Paula", "Potsdam"],
  Q: ["Quelle", "Quickborn"], R: ["Richard", "Rostock"], S: ["Samuel", "Salzwedel"], "ß": ["Eszett", "Eszett"], T: ["Theodor", "Tübingen"], U: ["Ulrich", "Unna"],
  "Ü": ["Übermut", "Umlaut Unna"], V: ["Viktor", "Völklingen"], W: ["Wilhelm", "Wuppertal"], X: ["Xanthippe", "Xanten"], Y: ["Ypsilon", "Ypsilon"], Z: ["Zacharias", "Zwickau"] };
/** One letter with its word, for reading and for the voice: "K wie Kaufmann" / "Kah wie Kaufmann". table: 0 = words, 1 = cities. */
export function spellOne(c: string, table: 0 | 1 = 0): { text: string; say: string } { const w = SPELL[c]![table];
  if (w === "Eszett" || w === "Ypsilon" || w.startsWith("Umlaut")) return { text: w, say: w };
  return { text: `${c} wie ${w}`, say: `${{ "Ä": "Äh", "Ö": "Öh", "Ü": "Üh" }[c] || LETTER[c]} wie ${w}` }; }
/** How a letter sounds, written so that every German voice says it right ("I." alone can be read as "first"). */
const LETTER: Record<string, string> = { A: "Ah", "Ä": "Ah Umlaut", B: "Beh", C: "Zeh", D: "Deh", E: "Eh", F: "Eff", G: "Geh", H: "Hah", I: "Ih", J: "Jott", K: "Kah", L: "Ell", M: "Emm",
  N: "Enn", O: "Oh", "Ö": "Oh Umlaut", P: "Peh", Q: "Kuh", R: "Err", S: "Ess", "ß": "Eszett", T: "Teh", U: "Uh", "Ü": "Uh Umlaut", V: "Fau", W: "Weh", X: "Ix", Y: "Ypsilon", Z: "Zett" };

export const HEAR_NAMES: Record<HearLv, string[]> = {
  A1: ["Nowak", "Braun", "Costa", "Silva", "Weber", "Rossi", "Khan", "Olsen", "Santos", "Lang", "Ahmed", "Moreau", "Wagner", "Popov", "Kim", "Vogel", "Horvat", "Demir", "Garcia", "Jensen", "Conti", "Haddad"],
  A2: ["Müller", "Schröder", "Jäger", "Yilmaz", "Kowalski", "Fernandez", "Hoffmann", "Krüger", "Becker", "Schmitt", "Özdemir", "Weiß", "Meyer", "Maier", "Nguyen", "Dubois", "Quandt", "Fischer", "Novotny", "Köhler", "Zeller", "Lefevre"],
  B1: ["Szymanski", "Vukovic", "Böhmer", "Yildirim", "Schäfer", "Großmann", "Jankovic", "Quast", "Petrescu", "Wojcik", "Kaczmarek", "Hübner", "Janßen", "Oyelaran", "Xavier", "Lindqvist", "Virtanen", "Dörfler", "Chaudhry", "Zielinski"] };

export const HEAR_LINES: Record<"name" | "room" | "date" | "time" | "price" | "phone" | "code" | "mail", Partial<Record<HearLv, Line[]>>> = {
  name: {
    A1: [["Mein Name ist {x}.", "My name is {x}."], ["Ich heiße {x}.", "My name is {x}."]],
    A2: [["Ich habe auf den Namen {x} reserviert.", "I've booked under the name {x}."], ["Guten Tag, hier spricht {x}.", "Hello, this is {x} speaking."], ["Die Buchung ist auf den Namen {x}.", "The booking is under the name {x}."]],
    B1: [["Mein Nachname ist {x}. Ich buchstabiere es Ihnen gern.", "My surname is {x}. I'm happy to spell it for you."], ["Schreiben Sie bitte {x} auf die Rechnung.", "Please write {x} on the bill."], ["Es müsste eine Reservierung für {x} geben.", "There should be a reservation for {x}."]] },
  room: {
    A1: [["Ich habe Zimmer {x}.", "I have room {x}."], ["Den Schlüssel für Zimmer {x}, bitte.", "The key for room {x}, please."], ["Guten Abend! Zimmer {x}, bitte.", "Good evening! Room {x}, please."]],
    A2: [["Guten Morgen! Ich möchte auschecken, Zimmer {x}.", "Good morning! I'd like to check out, room {x}."], ["Können Sie mich bitte mit Zimmer {x} verbinden?", "Can you put me through to room {x}, please?"], ["In Zimmer {x} fehlen Handtücher.", "There are no towels in room {x}."]],
    B1: [["Entschuldigen Sie die Störung, aber in Zimmer {x} funktioniert die Heizung nicht.", "Sorry to bother you, but the heating in room {x} isn't working."], ["Ich habe mich ausgesperrt und brauche eine neue Karte für Zimmer {x}.", "I've locked myself out and need a new card for room {x}."],
      ["Die Gäste aus Zimmer {x} sind so laut, dass ich nicht schlafen kann.", "The guests from room {x} are so loud that I can't sleep."]] },
  date: {
    A1: [["Ich komme am {x}.", "I'm coming on {x}."], ["Wir möchten ein Zimmer für den {x}.", "We'd like a room for {x}."], ["Mein Geburtstag ist am {x}.", "My birthday is on {x}."]],
    A2: [["Ich möchte vom {x} bis zum {y} ein Zimmer reservieren.", "I'd like to book a room from {x} to {y}."], ["Haben Sie vom {x} bis zum {y} noch etwas frei?", "Do you have anything available from {x} to {y}?"]],
    B1: [["Eigentlich wollten wir am {x} kommen, aber jetzt kommen wir erst am {y}.", "We actually wanted to come on {x}, but now we're not coming until {y}."], ["Ich habe für den {x} gebucht, möchte die Reservierung aber auf den {y} verschieben.", "I've booked for {x} but would like to move it to {y}."]] },
  time: {
    A1: [["Bitte wecken Sie mich um {x}.", "Please wake me at {x}."], ["Ich möchte um {x} frühstücken.", "I'd like to have breakfast at {x}."], ["Ich brauche um {x} ein Taxi.", "I need a taxi at {x}."]],
    A2: [["Können Sie uns bitte für {x} einen Tisch reservieren?", "Can you book a table for {x} for us, please?"], ["Mein Zug fährt um {x}.", "My train leaves at {x}."], ["Wir kommen heute gegen {x} an.", "We're arriving at about {x} today."]],
    B1: [["Unser Flug landet erst um {x}. Ist dann noch jemand an der Rezeption?", "Our flight doesn't land until {x}. Will anyone still be at the reception then?"], ["Könnten Sie mir für {x} ein Taxi bestellen? Ich darf den Zug nicht verpassen.", "Could you order me a taxi for {x}? I mustn't miss the train."],
      ["Der Techniker ist um {x} da. Sagen Sie bitte dem Gast Bescheid.", "The technician will be there at {x}. Please let the guest know."]] },
  price: {
    A1: [["Das Zimmer kostet {x} pro Nacht.", "The room costs {x} per night."], ["Das macht zusammen {x}.", "That's {x} altogether."], ["Das Taxi kostet {x}.", "The taxi costs {x}."]],
    A2: [["Das Abendessen macht {x}.", "The dinner comes to {x}."], ["Ich habe heute Morgen schon {x} bezahlt.", "I already paid {x} this morning."], ["Für die Minibar bekommen wir noch {x}.", "We still get {x} for the minibar."]],
    B1: [["Auf meiner Rechnung stehen {x}, aber ich hatte kein Frühstück.", "My bill says {x}, but I didn't have breakfast."], ["Bitte buchen Sie {x} auf Zimmer zwölf.", "Please charge {x} to room twelve."], ["Mit Kurtaxe kommen wir auf {x}.", "With the tourist tax it comes to {x}."]] },
  phone: {
    A1: [["Meine Telefonnummer ist {x}.", "My phone number is {x}."]],
    A2: [["Sie erreichen mich unter {x}.", "You can reach me on {x}."], ["Bitte rufen Sie mich zurück: {x}.", "Please call me back: {x}."]],
    B1: [["Notieren Sie bitte meine Handynummer: {x}.", "Please note down my mobile number: {x}."], ["Falls es Probleme gibt, bin ich unter {x} erreichbar.", "If there are any problems, I can be reached on {x}."]] },
  code: {
    A1: [["Meine Buchungsnummer ist {x}.", "My booking number is {x}."]],
    A2: [["Ich habe online gebucht. Die Buchungsnummer ist {x}.", "I booked online. The booking number is {x}."]],
    B1: [["In der Bestätigung steht die Nummer {x}.", "The confirmation says number {x}."], ["Ich lese Ihnen die Buchungsnummer vor: {x}.", "I'll read the booking number to you: {x}."]] },
  mail: {
    A2: [["Meine E-Mail-Adresse ist {x}.", "My e-mail address is {x}."]],
    B1: [["Schicken Sie die Rechnung bitte an {x}.", "Please send the bill to {x}."], ["Die Bestätigung geht bitte an {x}.", "Please send the confirmation to {x}."]] } };

/** Area or mobile code, the middle part, and how many free digits follow. */
export const HEAR_PHONES: readonly (readonly [string, string, number])[] = [["030", "23125", 3], ["069", "90009", 3], ["040", "66969", 3], ["0221", "4710", 3], ["089", "99998", 3], ["0171", "39200", 2], ["0176", "040690", 2]];

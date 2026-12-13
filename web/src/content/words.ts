import type { Category } from "../types";
import { expose } from "../core/bridge";

// Deutsch Daily — vocabulary batch 1 (200 words)
// Format per line: type|article|German|plural|English|example DE|example EN|level|related
// type: n=noun v=verb a=adjective/adverb p=phrase · plural "–" = no common plural
// related: "≠ word" = opposite, "= word" = synonym
export const CATEGORIES: Category[] = [
{words: [], id:"daily", name:"Daily Life", de:"Alltag", icon:"☀️", data:`
n|der|Morgen|Morgen|morning|Am Morgen trinke ich Kaffee.|In the morning I drink coffee.|A1|≠ der Abend
n|der|Abend|Abende|evening|Am Abend sehe ich fern.|In the evening I watch TV.|A1|≠ der Morgen
n|die|Nacht|Nächte|night|Die Nacht war sehr kalt.|The night was very cold.|A1|≠ der Tag
n|der|Tag|Tage|day|Heute ist ein schöner Tag.|Today is a beautiful day.|A1|≠ die Nacht
n|die|Woche|Wochen|week|Die Woche hat sieben Tage.|The week has seven days.|A1|
n|das|Wochenende|Wochenenden|weekend|Am Wochenende schlafe ich lange.|At the weekend I sleep in.|A1|
n|die|Uhr|Uhren|clock, watch|Die Uhr hängt an der Wand.|The clock hangs on the wall.|A1|
n|die|Zeit|Zeiten|time|Ich habe heute keine Zeit.|I have no time today.|A1|
n|der|Schlüssel|Schlüssel|key|Wo ist mein Schlüssel?|Where is my key?|A1|
n|das|Handy|Handys|mobile phone|Mein Handy ist kaputt.|My phone is broken.|A1|
n|die|Tasche|Taschen|bag|Die Tasche ist sehr schwer.|The bag is very heavy.|A1|
n|der|Termin|Termine|appointment|Ich habe morgen einen Termin.|I have an appointment tomorrow.|A1|
n|die|Arbeit|Arbeiten|work|Die Arbeit macht mir Spaß.|I enjoy the work.|A1|≠ die Freizeit
n|die|Freizeit|–|free time|In meiner Freizeit lese ich gern.|In my free time I like to read.|A1|≠ die Arbeit
n|das|Frühstück|Frühstücke|breakfast|Das Frühstück ist fertig.|Breakfast is ready.|A1|
n|der|Bus|Busse|bus|Der Bus kommt um neun Uhr.|The bus comes at nine o'clock.|A1|
n|die|Straße|Straßen|street|Die Straße ist sehr laut.|The street is very loud.|A1|
n|das|Wetter|–|weather|Wie ist das Wetter heute?|What is the weather like today?|A1|
n|die|Brille|Brillen|glasses|Ich brauche meine Brille.|I need my glasses.|A2|
n|der|Regenschirm|Regenschirme|umbrella|Der Regenschirm ist im Auto.|The umbrella is in the car.|A2|
n|die|Gewohnheit|Gewohnheiten|habit|Das ist eine schlechte Gewohnheit.|That is a bad habit.|B1|
n|der|Alltag|–|everyday life|Mein Alltag ist oft stressig.|My everyday life is often stressful.|B1|
n|der|Wecker|Wecker|alarm clock|Mein Wecker klingelt um sechs.|My alarm clock rings at six.|A2|
n|das|Geld|–|money|Ich habe kein Geld dabei.|I have no money on me.|A1|
n|die|Pause|Pausen|break|Wir machen eine kurze Pause.|We are taking a short break.|A1|
`},
{words: [], id:"home", name:"Home & Family", de:"Zuhause & Familie", icon:"🏠", data:`
n|die|Wohnung|Wohnungen|flat, apartment|Die Wohnung hat drei Zimmer.|The flat has three rooms.|A1|
n|das|Haus|Häuser|house|Das Haus ist alt, aber schön.|The house is old but nice.|A1|
n|das|Zimmer|Zimmer|room|Mein Zimmer ist klein.|My room is small.|A1|
n|die|Küche|Küchen|kitchen|Die Küche ist sauber.|The kitchen is clean.|A1|
n|das|Bad|Bäder|bathroom|Das Bad ist links.|The bathroom is on the left.|A1|
n|das|Schlafzimmer|Schlafzimmer|bedroom|Das Schlafzimmer ist ruhig.|The bedroom is quiet.|A1|
n|das|Wohnzimmer|Wohnzimmer|living room|Wir sitzen im Wohnzimmer.|We are sitting in the living room.|A1|
n|der|Tisch|Tische|table|Der Tisch ist neu.|The table is new.|A1|
n|der|Stuhl|Stühle|chair|Der Stuhl ist bequem.|The chair is comfortable.|A1|
n|das|Bett|Betten|bed|Das Bett ist zu kurz.|The bed is too short.|A1|
n|die|Tür|Türen|door|Die Tür ist offen.|The door is open.|A1|
n|das|Fenster|Fenster|window|Das Fenster ist groß.|The window is big.|A1|
n|der|Schrank|Schränke|cupboard, wardrobe|Der Schrank ist voll.|The wardrobe is full.|A1|
n|die|Lampe|Lampen|lamp|Die Lampe ist kaputt.|The lamp is broken.|A1|
n|die|Familie|Familien|family|Meine Familie wohnt in Pakistan.|My family lives in Pakistan.|A1|
n|die|Mutter|Mütter|mother|Meine Mutter kocht sehr gut.|My mother cooks very well.|A1|≠ der Vater
n|der|Vater|Väter|father|Mein Vater arbeitet viel.|My father works a lot.|A1|≠ die Mutter
n|der|Sohn|Söhne|son|Ihr Sohn ist fünf Jahre alt.|Her son is five years old.|A1|≠ die Tochter
n|die|Tochter|Töchter|daughter|Die Tochter geht zur Schule.|The daughter goes to school.|A1|≠ der Sohn
n|der|Bruder|Brüder|brother|Mein Bruder wohnt in London.|My brother lives in London.|A1|≠ die Schwester
n|die|Schwester|Schwestern|sister|Meine Schwester ist Ärztin.|My sister is a doctor.|A1|≠ der Bruder
n|das|Kind|Kinder|child|Das Kind spielt im Garten.|The child is playing in the garden.|A1|
n|der|Nachbar|Nachbarn|neighbour (male)|Mein Nachbar ist sehr nett.|My neighbour is very nice.|A1|
n|die|Miete|Mieten|rent|Die Miete ist zu hoch.|The rent is too high.|A2|
n|der|Vermieter|Vermieter|landlord|Der Vermieter repariert die Heizung.|The landlord is repairing the heating.|A2|≠ der Mieter
`},
{words: [], id:"food", name:"Food & Drink", de:"Essen & Trinken", icon:"🥨", data:`
n|das|Brot|Brote|bread|Das Brot ist frisch.|The bread is fresh.|A1|
n|das|Brötchen|Brötchen|bread roll|Ich kaufe vier Brötchen.|I am buying four bread rolls.|A1|
n|der|Käse|–|cheese|Der Käse kommt aus Holland.|The cheese comes from Holland.|A1|
n|die|Milch|–|milk|Die Milch ist im Kühlschrank.|The milk is in the fridge.|A1|
n|das|Wasser|–|water|Das Wasser ist kalt.|The water is cold.|A1|
n|der|Kaffee|–|coffee|Der Kaffee ist zu heiß.|The coffee is too hot.|A1|
n|der|Tee|Tees|tea|Der Tee schmeckt gut.|The tea tastes good.|A1|
n|der|Saft|Säfte|juice|Der Saft ist süß.|The juice is sweet.|A1|
n|der|Apfel|Äpfel|apple|Der Apfel ist rot.|The apple is red.|A1|
n|die|Banane|Bananen|banana|Die Banane ist gelb.|The banana is yellow.|A1|
n|die|Kartoffel|Kartoffeln|potato|Die Kartoffel ist gekocht.|The potato is boiled.|A1|
n|das|Ei|Eier|egg|Das Ei ist zu weich.|The egg is too soft.|A1|
n|der|Reis|–|rice|Der Reis ist fertig.|The rice is ready.|A1|
n|das|Fleisch|–|meat|Das Fleisch ist halal.|The meat is halal.|A1|
n|das|Hähnchen|Hähnchen|chicken (food)|Das Hähnchen ist sehr lecker.|The chicken is very tasty.|A1|
n|der|Fisch|Fische|fish|Der Fisch ist frisch.|The fish is fresh.|A1|
n|das|Gemüse|–|vegetables|Das Gemüse kommt vom Markt.|The vegetables come from the market.|A1|
n|das|Obst|–|fruit|Das Obst ist sehr gesund.|Fruit is very healthy.|A1|
n|der|Zucker|–|sugar|Der Zucker steht im Schrank.|The sugar is in the cupboard.|A1|
n|das|Salz|–|salt|Das Salz steht auf dem Tisch.|The salt is on the table.|A1|
n|die|Suppe|Suppen|soup|Die Suppe ist zu salzig.|The soup is too salty.|A1|
n|der|Kuchen|Kuchen|cake|Der Kuchen ist selbst gemacht.|The cake is homemade.|A1|
n|das|Mittagessen|Mittagessen|lunch|Das Mittagessen ist um eins.|Lunch is at one.|A1|
n|das|Abendessen|Abendessen|dinner|Das Abendessen ist fertig.|Dinner is ready.|A1|
n|die|Rechnung|Rechnungen|bill, invoice|Die Rechnung, bitte!|The bill, please!|A1|
`},
{words: [], id:"shop", name:"Shopping", de:"Einkaufen", icon:"🛒", data:`
n|der|Supermarkt|Supermärkte|supermarket|Der Supermarkt ist am Sonntag zu.|The supermarket is closed on Sunday.|A1|
n|das|Geschäft|Geschäfte|shop, business|Das Geschäft öffnet um neun.|The shop opens at nine.|A1|
n|der|Laden|Läden|store|Der Laden ist klein, aber gut.|The store is small but good.|A2|
n|die|Kasse|Kassen|checkout, till|Bitte zahlen Sie an der Kasse.|Please pay at the checkout.|A1|
n|der|Preis|Preise|price|Der Preis ist gut.|The price is good.|A1|
n|das|Angebot|Angebote|special offer|Das Angebot gilt bis Samstag.|The offer is valid until Saturday.|A2|
n|die|Größe|Größen|size|Welche Größe haben Sie?|What size are you?|A1|
n|die|Farbe|Farben|colour|Die Farbe gefällt mir.|I like the colour.|A1|
n|die|Kleidung|–|clothes|Die Kleidung ist im Angebot.|The clothes are on offer.|A1|
n|die|Hose|Hosen|trousers|Die Hose ist zu lang.|The trousers are too long.|A1|
n|das|Hemd|Hemden|shirt|Das Hemd ist weiß.|The shirt is white.|A1|
n|die|Jacke|Jacken|jacket|Die Jacke ist warm.|The jacket is warm.|A1|
n|der|Schuh|Schuhe|shoe|Der Schuh ist zu klein.|The shoe is too small.|A1|
n|der|Kunde|Kunden|customer (male)|Der Kunde möchte bezahlen.|The customer wants to pay.|A2|
n|die|Quittung|Quittungen|receipt|Brauchen Sie die Quittung?|Do you need the receipt?|A2|
n|das|Wechselgeld|–|change (money)|Das Wechselgeld stimmt nicht.|The change is not correct.|A2|
n|die|Tüte|Tüten|carrier bag|Möchten Sie eine Tüte?|Would you like a bag?|A1|
a||billig||cheap|Das Handy ist sehr billig.|The phone is very cheap.|A1|≠ teuer
a||teuer||expensive|Die Wohnung ist zu teuer.|The flat is too expensive.|A1|≠ billig
v||kaufen||to buy|Ich kaufe heute Brot.|I am buying bread today.|A1|≠ verkaufen
v||verkaufen||to sell|Er verkauft sein Auto.|He is selling his car.|A1|≠ kaufen
v||bezahlen||to pay|Kann ich mit Karte bezahlen?|Can I pay by card?|A1|
v||kosten||to cost|Was kostet die Jacke?|How much is the jacket?|A1|
v||umtauschen||to exchange (an item)|Kann ich die Hose umtauschen?|Can I exchange the trousers?|A2|
v||anprobieren||to try on|Ich möchte die Schuhe anprobieren.|I would like to try on the shoes.|A2|
`},
{words: [], id:"office", name:"Bureaucracy", de:"Behörde", icon:"🏛️", data:`
n|die|Behörde|Behörden|public authority|Die Behörde schickt mir einen Brief.|The authority is sending me a letter.|B1|
n|das|Amt|Ämter|government office|Das Amt ist heute geschlossen.|The office is closed today.|A2|
n|die|Anmeldung|Anmeldungen|registration (of address)|Für die Anmeldung brauche ich einen Termin.|I need an appointment for the registration.|A2|
n|der|Ausweis|Ausweise|ID card|Zeigen Sie bitte Ihren Ausweis.|Please show your ID card.|A1|
n|der|Reisepass|Reisepässe|passport|Mein Reisepass ist abgelaufen.|My passport has expired.|A2|
n|die|Aufenthaltserlaubnis|Aufenthaltserlaubnisse|residence permit|Meine Aufenthaltserlaubnis gilt zwei Jahre.|My residence permit is valid for two years.|B1|
n|der|Aufenthaltstitel|Aufenthaltstitel|residence title|Der Aufenthaltstitel ist eine Plastikkarte.|The residence title is a plastic card.|B1|
n|das|Formular|Formulare|form|Das Formular ist nur auf Deutsch.|The form is only in German.|A1|
n|der|Antrag|Anträge|application|Der Antrag ist noch nicht fertig.|The application is not finished yet.|B1|
n|die|Unterschrift|Unterschriften|signature|Hier fehlt Ihre Unterschrift.|Your signature is missing here.|A2|
n|das|Dokument|Dokumente|document|Das Dokument ist sehr wichtig.|The document is very important.|A2|
n|die|Bescheinigung|Bescheinigungen|certificate, confirmation|Die Bescheinigung kommt per Post.|The certificate comes by post.|B1|
n|die|Gebühr|Gebühren|fee|Die Gebühr beträgt 30 Euro.|The fee is 30 euros.|B1|
n|der|Brief|Briefe|letter|Der Brief ist von der Bank.|The letter is from the bank.|A1|
n|die|Adresse|Adressen|address|Wie ist Ihre Adresse?|What is your address?|A1|
n|das|Bürgeramt|Bürgerämter|citizens' office|Das Bürgeramt ist im Rathaus.|The citizens' office is in the town hall.|A2|
n|die|Ausländerbehörde|Ausländerbehörden|immigration office|Die Ausländerbehörde hat mir geschrieben.|The immigration office has written to me.|B1|
n|die|Versicherung|Versicherungen|insurance|Die Versicherung zahlt alles.|The insurance pays for everything.|A2|
n|die|Steuer|Steuern|tax|Die Steuer ist hoch.|The tax is high.|B1|
n|das|Konto|Konten|bank account|Das Konto ist bei der Sparkasse.|The account is with the Sparkasse.|A2|
n|die|Frist|Fristen|deadline|Die Frist endet am Freitag.|The deadline ends on Friday.|B1|
n|die|Wartenummer|Wartenummern|queue number|Die Wartenummer steht auf dem Bildschirm.|The queue number is on the screen.|A2|
v||ausfüllen||to fill in (a form)|Bitte füllen Sie das Formular aus.|Please fill in the form.|A2|
v||unterschreiben||to sign|Bitte unterschreiben Sie hier.|Please sign here.|A2|
v||beantragen||to apply for|Ich möchte ein Visum beantragen.|I would like to apply for a visa.|B1|
`},
{words: [], id:"verbs", name:"Common Verbs", de:"Verben", icon:"⚡", data:`
v||sein||to be|Ich bin heute sehr müde.|I am very tired today.|A1|
v||haben||to have|Wir haben zwei Kinder.|We have two children.|A1|
v||machen||to do, to make|Was machst du am Wochenende?|What are you doing at the weekend?|A1|
v||gehen||to go (on foot)|Ich gehe jetzt nach Hause.|I am going home now.|A1|≠ kommen
v||kommen||to come|Woher kommst du?|Where do you come from?|A1|≠ gehen
v||sprechen||to speak|Sprechen Sie Englisch?|Do you speak English?|A1|
v||verstehen||to understand|Ich verstehe das nicht.|I don't understand that.|A1|
v||lernen||to learn|Ich lerne jeden Tag Deutsch.|I learn German every day.|A1|
v||arbeiten||to work|Sie arbeitet in einem Büro.|She works in an office.|A1|
v||wohnen||to live (reside)|Wir wohnen in Chemnitz.|We live in Chemnitz.|A1|
v||essen||to eat|Wir essen um sieben Uhr.|We eat at seven o'clock.|A1|
v||trinken||to drink|Ich trinke keinen Alkohol.|I don't drink alcohol.|A1|
v||schlafen||to sleep|Das Baby schläft schon.|The baby is already asleep.|A1|
v||sehen||to see|Ich sehe dich morgen.|I'll see you tomorrow.|A1|
v||hören||to hear, to listen|Hörst du die Musik?|Can you hear the music?|A1|
v||lesen||to read|Er liest jeden Abend ein Buch.|He reads a book every evening.|A1|
v||schreiben||to write|Ich schreibe eine E-Mail.|I am writing an email.|A1|
v||fahren||to drive, to travel|Morgen fahren wir nach Berlin.|Tomorrow we are going to Berlin.|A1|
v||geben||to give|Kannst du mir das Salz geben?|Can you give me the salt?|A1|≠ nehmen
v||nehmen||to take|Ich nehme den Bus.|I am taking the bus.|A1|≠ geben
v||finden||to find|Ich finde meinen Schlüssel nicht.|I can't find my key.|A1|≠ verlieren
v||suchen||to look for|Ich suche eine Wohnung.|I am looking for a flat.|A1|
v||brauchen||to need|Ich brauche einen Termin.|I need an appointment.|A1|
v||wissen||to know (a fact)|Ich weiß es nicht.|I don't know.|A1|
v||helfen||to help|Kannst du mir helfen?|Can you help me?|A1|
`},
{words: [], id:"adj", name:"Adjectives", de:"Adjektive", icon:"🎨", data:`
a||groß||big, tall|Das Zimmer ist sehr groß.|The room is very big.|A1|≠ klein
a||klein||small|Die Küche ist klein.|The kitchen is small.|A1|≠ groß
a||gut||good|Das Essen ist gut.|The food is good.|A1|≠ schlecht
a||schlecht||bad|Das Wetter ist schlecht.|The weather is bad.|A1|≠ gut
a||neu||new|Mein Handy ist neu.|My phone is new.|A1|≠ alt
a||alt||old|Das Auto ist schon alt.|The car is already old.|A1|≠ neu
a||jung||young|Meine Lehrerin ist noch jung.|My teacher is still young.|A1|≠ alt
a||schnell||fast|Der Zug ist sehr schnell.|The train is very fast.|A1|≠ langsam
a||langsam||slow|Bitte sprechen Sie langsam.|Please speak slowly.|A1|≠ schnell
a||warm||warm|Heute ist es warm.|It is warm today.|A1|≠ kalt
a||kalt||cold|Im Winter ist es kalt.|It is cold in winter.|A1|≠ warm
a||schön||beautiful, nice|Die Stadt ist sehr schön.|The city is very beautiful.|A1|≠ hässlich
a||leicht||easy; light|Die Aufgabe ist leicht.|The task is easy.|A1|≠ schwer
a||schwer||difficult; heavy|Deutsch ist nicht so schwer.|German is not that difficult.|A1|≠ leicht
a||müde||tired|Nach der Arbeit bin ich müde.|After work I am tired.|A1|≠ wach
a||glücklich||happy|Sie ist sehr glücklich.|She is very happy.|A2|≠ traurig
a||traurig||sad|Warum bist du traurig?|Why are you sad?|A2|≠ glücklich
a||voll||full|Der Bus ist voll.|The bus is full.|A1|≠ leer
a||leer||empty|Der Kühlschrank ist leer.|The fridge is empty.|A1|≠ voll
a||früh||early|Ich stehe früh auf.|I get up early.|A1|≠ spät
a||spät||late|Es ist schon spät.|It is already late.|A1|≠ früh
a||richtig||correct|Die Antwort ist richtig.|The answer is correct.|A1|≠ falsch
a||falsch||wrong|Die Nummer ist falsch.|The number is wrong.|A1|≠ richtig
a||freundlich||friendly|Die Verkäuferin ist sehr freundlich.|The shop assistant is very friendly.|A1|≠ unfreundlich
a||wichtig||important|Der Termin ist sehr wichtig.|The appointment is very important.|A1|≠ unwichtig
`},
{words: [], id:"phrases", name:"Everyday Phrases", de:"Redewendungen", icon:"💬", data:`
p||Guten Morgen!||Good morning!|Guten Morgen, Frau Schmidt!|Good morning, Mrs Schmidt!|A1|
p||Guten Tag!||Hello! (formal)|Guten Tag, ich habe einen Termin.|Hello, I have an appointment.|A1|
p||Tschüss!||Bye!|Tschüss, bis morgen!|Bye, see you tomorrow!|A1|≠ Hallo!
p||Hallo!||Hello! / Hi!|Hallo, wie geht's?|Hi, how are you?|A1|≠ Tschüss!
p||Auf Wiedersehen!||Goodbye! (formal)|Vielen Dank und auf Wiedersehen!|Thank you very much and goodbye!|A1|
p||Danke schön!||Thank you very much!|Danke schön für Ihre Hilfe!|Thank you very much for your help!|A1|
p||Bitte schön!||You're welcome! / Here you are.|Hier ist Ihr Kaffee. – Bitte schön!|Here is your coffee. – Here you are!|A1|
p||Entschuldigung!||Excuse me! / Sorry!|Entschuldigung, wo ist der Bahnhof?|Excuse me, where is the station?|A1|
p||Wie geht's?||How are you?|Hallo Ali, wie geht's?|Hi Ali, how are you?|A1|
p||Mir geht's gut.||I'm fine.|Danke, mir geht's gut. Und dir?|Thanks, I'm fine. And you?|A1|
p||Ich verstehe nicht.||I don't understand.|Entschuldigung, ich verstehe nicht.|Sorry, I don't understand.|A1|
p||Können Sie das wiederholen?||Can you repeat that?|Können Sie das bitte wiederholen?|Could you please repeat that?|A1|
p||Sprechen Sie Englisch?||Do you speak English?|Entschuldigung, sprechen Sie Englisch?|Excuse me, do you speak English?|A1|
p||Wie bitte?||Pardon? / Sorry?|Wie bitte? Noch einmal, bitte.|Pardon? Once more, please.|A1|
p||Keine Ahnung.||No idea.|Wo ist mein Handy? – Keine Ahnung.|Where is my phone? – No idea.|A2|
p||Alles klar!||Got it! / All right!|Um drei vor dem Kino? – Alles klar!|At three outside the cinema? – All right!|A1|
p||Kein Problem.||No problem.|Danke! – Kein Problem.|Thanks! – No problem.|A1|
p||Bis später!||See you later!|Ich gehe jetzt. Bis später!|I'm going now. See you later!|A1|
p||Bis morgen!||See you tomorrow!|Schönen Abend noch. Bis morgen!|Have a nice evening. See you tomorrow!|A1|
p||Ich hätte gern …||I would like …|Ich hätte gern zwei Brötchen.|I would like two bread rolls.|A1|
p||Wo ist die Toilette?||Where is the toilet?|Entschuldigung, wo ist die Toilette?|Excuse me, where is the toilet?|A1|
p||Ich heiße …||My name is …|Ich heiße Abrar. Und Sie?|My name is Abrar. And you?|A1|
p||Freut mich!||Nice to meet you!|Ich bin Anna. – Freut mich!|I'm Anna. – Nice to meet you!|A1|
p||Schönes Wochenende!||Have a nice weekend!|Tschüss und schönes Wochenende!|Bye and have a nice weekend!|A1|
p||Gute Besserung!||Get well soon!|Du bist krank? Gute Besserung!|You're ill? Get well soon!|A2|
`}
];
// Add words to a category (creates it if new). Later batches use this.
export function cat(id: any, name: any, de: any, icon: any, data: any){
  let c: any = CATEGORIES.find(x => x.id === id);
  if (!c){ c = {id, name, de, icon, data:""}; CATEGORIES.push(c); }
  c!.data += "\n" + data;
}

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ CATEGORIES, cat });

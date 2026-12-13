import { cat } from "./words";

// Batch 12 — Numbers & Quantities, Small Words, Society & Politics, Emergencies & Safety
// type q = number / quantity, w = small word (pronoun, question word, preposition)
cat("numbers","Numbers & Quantities","Zahlen & Mengen","🔢",`
q||null||zero|Es ist null Grad.|It's zero degrees.|A1|
q||eins||one|Eins plus eins ist zwei.|One plus one is two.|A1|
q||zwei||two|Ich habe zwei Kinder.|I have two children.|A1|
q||drei||three|Die Wohnung hat drei Zimmer.|The flat has three rooms.|A1|
q||vier||four|Wir sind vier Personen.|We are four people.|A1|
q||fünf||five|Der Bus kommt in fünf Minuten.|The bus comes in five minutes.|A1|
q||sechs||six|Ich stehe um sechs Uhr auf.|I get up at six o'clock.|A1|
q||sieben||seven|Die Woche hat sieben Tage.|The week has seven days.|A1|
q||acht||eight|Der Kurs beginnt um acht.|The course starts at eight.|A1|
q||neun||nine|Mein Sohn ist neun Jahre alt.|My son is nine years old.|A1|
q||zehn||ten|Das kostet zehn Euro.|That costs ten euros.|A1|
q||elf||eleven|Die Mannschaft hat elf Spieler.|The team has eleven players.|A1|
q||zwölf||twelve|Das Jahr hat zwölf Monate.|The year has twelve months.|A1|
q||dreizehn||thirteen|Sie ist dreizehn Jahre alt.|She is thirteen years old.|A1|
q||sechzehn||sixteen|Sechzehn – ohne „s“ in der Mitte!|Sixteen – without the "s" in the middle!|A1|
q||siebzehn||seventeen|Siebzehn – ohne „en“ in der Mitte!|Seventeen – without the "en" in the middle!|A1|
q||zwanzig||twenty|Ich warte schon zwanzig Minuten.|I've been waiting for twenty minutes.|A1|
q||einundzwanzig||twenty-one|Einundzwanzig: erst die Eins, dann die Zwanzig.|Twenty-one: first the one, then the twenty.|A1|
q||dreißig||thirty|Heute sind es dreißig Grad.|It's thirty degrees today.|A1|
q||vierzig||forty|Der Zug hat vierzig Minuten Verspätung.|The train is forty minutes late.|A1|
q||fünfzig||fifty|Mein Vater ist fünfzig Jahre alt.|My father is fifty years old.|A1|
q||sechzig||sixty|Eine Stunde hat sechzig Minuten.|An hour has sixty minutes.|A1|
q||siebzig||seventy|Meine Oma ist siebzig.|My grandma is seventy.|A1|
q||achtzig||eighty|Auf der Landstraße fahren wir achtzig.|On the country road we drive at eighty.|A1|
q||neunzig||ninety|Das Ticket kostet neunzig Euro.|The ticket costs ninety euros.|A1|
q||hundert||hundred|Das Haus ist hundert Jahre alt.|The house is a hundred years old.|A1|
q||tausend||thousand|Das Auto kostet fünftausend Euro.|The car costs five thousand euros.|A1|
q||zweite||second|Ich wohne im zweiten Stock.|I live on the second floor.|A1|
q||dritte||third|Das ist mein dritter Deutschkurs.|This is my third German course.|A1|
q||siebte||seventh|Heute ist der siebte Mai.|Today is the seventh of May.|A2|
q||zwanzigste||twentieth|Am zwanzigsten Juni habe ich Geburtstag.|My birthday is on the twentieth of June.|A2|
q||einmal||once|Ich war einmal in Berlin.|I was in Berlin once.|A1|
q||zweimal||twice|Ich gehe zweimal pro Woche zum Sport.|I go to sport twice a week.|A1|
q||anderthalb||one and a half|Die Fahrt dauert anderthalb Stunden.|The journey takes one and a half hours.|B1|
q||doppelt||double|Das kostet das Doppelte.|That costs double.|B1|
q||beide||both|Beide Kinder gehen zur Schule.|Both children go to school.|A2|
q||alle||all, everyone|Alle sind schon da.|Everyone is already here.|A1|
q||einige||some, a few|Einige Kollegen kommen später.|Some colleagues are coming later.|A2|
q||mehrere||several|Ich habe mehrere Bewerbungen geschrieben.|I have written several applications.|B1|
q||viele||many|Viele Leute fahren Fahrrad.|Many people cycle.|A1|≠ wenige
q||wenige||few|Nur wenige Leute waren da.|Only a few people were there.|A2|≠ viele
q||weniger||less, fewer|Ich möchte weniger Zucker essen.|I want to eat less sugar.|A2|≠ mehr
q||jeder||every, each|Jeder Schüler bekommt ein Buch.|Every pupil gets a book.|A1|
q||alles||everything|Alles ist gut.|Everything is fine.|A1|≠ nichts
q||ein paar||a few|Ich habe noch ein paar Fragen.|I have a few more questions.|A1|
q||ein bisschen||a little bit|Ich spreche ein bisschen Deutsch.|I speak a little German.|A1|
n|die|Zahl|Zahlen|number, figure|Die Zahl ist sehr hoch.|The number is very high.|A1|
n|die|Million|Millionen|million|Berlin hat fast vier Millionen Einwohner.|Berlin has almost four million inhabitants.|A2|
n|die|Milliarde|Milliarden|billion|Das Projekt kostet eine Milliarde Euro.|The project costs a billion euros.|B1|
n|das|Drittel|Drittel|third (fraction)|Ein Drittel der Kinder hat ein Handy.|A third of the children have a phone.|B1|
n|das|Prozent|Prozente|percent|Das sind zehn Prozent.|That's ten percent.|A2|
n|das|Dutzend|Dutzende|dozen|Ein Dutzend Eier, bitte.|A dozen eggs, please.|B1|
n|der|Meter|Meter|metre|Der Weg ist 500 Meter lang.|The path is 500 metres long.|A1|
n|der|Kilometer|Kilometer|kilometre|Es sind noch zehn Kilometer.|It's another ten kilometres.|A1|
n|der|Zentimeter|Zentimeter|centimetre|Das Bild ist 30 Zentimeter breit.|The picture is 30 centimetres wide.|A2|
n|die|Menge|Mengen|amount, quantity|Die Menge reicht für vier Personen.|The amount is enough for four people.|B1|
n|die|Anzahl|–|number (count)|Die Anzahl der Teilnehmer ist begrenzt.|The number of participants is limited.|B1|
n|die|Ziffer|Ziffern|digit|Die PIN hat vier Ziffern.|The PIN has four digits.|B1|
n|der|Durchschnitt|Durchschnitte|average|Der Durchschnitt liegt bei 2,5.|The average is 2.5.|B1|
p||Wie viel kostet das?||How much does that cost?|Entschuldigung, wie viel kostet das?|Excuse me, how much does that cost?|A1|
p||Wie viele Leute kommen?||How many people are coming?|Wie viele Leute kommen zur Party?|How many people are coming to the party?|A1|
`);
cat("small","Small Words","Kleine Wörter","🧷",`
w||ich||I|Ich heiße Abrar.|My name is Abrar.|A1|
w||du||you (informal)|Du bist sehr nett.|You are very nice.|A1|
w||er||he; it (der-word)|Er kommt aus Polen.|He comes from Poland.|A1|
w||sie||she; they; it (die-word)|Sie arbeitet im Krankenhaus.|She works in the hospital.|A1|
w||es||it|Es regnet.|It's raining.|A1|
w||wir||we|Wir lernen Deutsch.|We are learning German.|A1|
w||ihr||you (plural, informal)|Ihr seid sehr laut!|You are very loud!|A1|
w||Sie||you (formal)|Wie heißen Sie?|What is your name?|A1|
w||mich||me (accusative)|Kannst du mich abholen?|Can you pick me up?|A2|
w||dich||you (accusative)|Ich liebe dich.|I love you.|A2|
w||mir||(to) me (dative)|Kannst du mir helfen?|Can you help me?|A2|
w||dir||(to) you (dative)|Ich gebe dir das Buch.|I'll give you the book.|A2|
w||ihn||him; it (accusative)|Kennst du ihn?|Do you know him?|A2|
w||ihm||(to) him (dative)|Ich helfe ihm.|I'm helping him.|A2|
w||uns||us; (to) us|Besuch uns mal!|Come and visit us!|A2|
w||euch||you all; (to) you all|Ich sehe euch morgen.|I'll see you all tomorrow.|A2|
w||mein||my|Das ist mein Bruder.|This is my brother.|A1|
w||dein||your (informal)|Ist das dein Handy?|Is that your phone?|A1|
w||sein||his; its|Sein Auto ist neu.|His car is new.|A1|
w||unser||our|Unser Haus ist klein.|Our house is small.|A1|
w||euer||your (plural)|Wo ist euer Lehrer?|Where is your teacher?|A2|
w||wer||who|Wer ist das?|Who is that?|A1|
w||was||what|Was machst du?|What are you doing?|A1|
w||wo||where|Wo wohnst du?|Where do you live?|A1|
w||wohin||where (to)|Wohin fährst du?|Where are you going?|A1|
w||woher||where from|Woher kommst du?|Where are you from?|A1|
w||wann||when|Wann beginnt der Film?|When does the film start?|A1|
w||warum||why|Warum lernst du Deutsch?|Why are you learning German?|A1|
w||wie||how|Wie geht es dir?|How are you?|A1|
w||welcher||which|Welcher Bus fährt zum Bahnhof?|Which bus goes to the station?|A1|
w||wie lange||how long|Wie lange dauert der Kurs?|How long does the course last?|A1|
w||wie oft||how often|Wie oft gehst du schwimmen?|How often do you go swimming?|A1|
w||in||in, into|Ich wohne in Chemnitz.|I live in Chemnitz.|A1|
w||an||at, on (vertical)|Das Bild hängt an der Wand.|The picture hangs on the wall.|A1|
w||auf||on (top of)|Das Buch liegt auf dem Tisch.|The book is on the table.|A1|
w||unter||under|Die Katze ist unter dem Bett.|The cat is under the bed.|A1|
w||über||over, above; about|Die Lampe hängt über dem Tisch.|The lamp hangs above the table.|A2|
w||vor||in front of; before; ago|Ich warte vor dem Kino.|I'm waiting in front of the cinema.|A1|
w||hinter||behind|Der Garten ist hinter dem Haus.|The garden is behind the house.|A1|
w||neben||next to|Die Bank ist neben der Post.|The bank is next to the post office.|A1|
w||zwischen||between|Das Café ist zwischen der Bank und dem Kino.|The café is between the bank and the cinema.|A2|
w||mit||with; by (transport)|Ich fahre mit dem Bus.|I go by bus.|A1|
w||ohne||without|Ich trinke Tee ohne Zucker.|I drink tea without sugar.|A1|
w||für||for|Das Geschenk ist für dich.|The present is for you.|A1|
w||gegen||against; around (time)|Wir spielen gegen Leipzig.|We are playing against Leipzig.|A2|
w||um||at (time); around|Der Kurs beginnt um neun Uhr.|The course starts at nine o'clock.|A1|
w||durch||through|Wir gehen durch den Park.|We walk through the park.|A2|
w||bei||at (someone's place); near|Ich wohne bei meinem Bruder.|I'm staying at my brother's.|A1|
w||nach||to (cities, countries); after|Wir fahren nach Berlin.|We are going to Berlin.|A1|
w||von||from; of|Das ist ein Geschenk von meiner Mutter.|This is a present from my mother.|A1|
w||zu||to (people, places)|Ich gehe zum Arzt.|I'm going to the doctor.|A1|
w||aus||from, out of|Ich komme aus Pakistan.|I come from Pakistan.|A1|
w||seit||since, for (time)|Ich wohne seit zwei Jahren hier.|I've lived here for two years.|A1|
w||bis||until|Ich arbeite bis fünf Uhr.|I work until five o'clock.|A1|
w||wegen||because of|Wegen des Regens bleiben wir zu Hause.|Because of the rain we're staying at home.|B1|
w||trotz||despite|Trotz des Regens gehen wir spazieren.|Despite the rain we go for a walk.|B1|
w||außer||except|Alle außer mir waren da.|Everyone except me was there.|B1|
w||gegenüber||opposite|Die Apotheke ist gegenüber vom Bahnhof.|The pharmacy is opposite the station.|A2|
w||ab||from (time on)|Ab Montag arbeite ich Vollzeit.|From Monday I'm working full-time.|A2|
w||pro||per|Das kostet zehn Euro pro Person.|That costs ten euros per person.|A2|
w||ja||yes|Ja, gern!|Yes, gladly!|A1|≠ nein
w||nein||no|Nein, danke.|No, thank you.|A1|≠ ja
w||doch||yes (contradicting a negative)|Kommst du nicht? – Doch!|Aren't you coming? – Yes, I am!|A2|
w||nicht||not|Ich verstehe das nicht.|I don't understand that.|A1|
w||kein||no, not a|Ich habe kein Auto.|I don't have a car.|A1|
w||nichts||nothing|Ich habe nichts gesagt.|I didn't say anything.|A1|≠ alles
w||jemand||someone|Jemand hat angerufen.|Someone called.|A2|≠ niemand
w||niemand||nobody|Niemand ist zu Hause.|Nobody is at home.|A2|≠ jemand
w||man||one, you (people in general)|Hier darf man nicht parken.|You can't park here.|A2|
w||dieser||this|Dieser Pullover ist schön.|This jumper is nice.|A2|
w||selbst||oneself; even|Das habe ich selbst gemacht.|I made that myself.|B1|
w||etwas||something|Möchtest du etwas trinken?|Would you like something to drink?|A1|
`);
cat("society","Society & Politics","Gesellschaft & Politik","🏛",`
n|die|Politik|–|politics|Die Politik interessiert mich nicht.|Politics doesn't interest me.|A2|
n|die|Regierung|Regierungen|government|Die Regierung plant neue Gesetze.|The government is planning new laws.|B1|
n|der|Bundestag|–|German parliament|Der Bundestag ist in Berlin.|The German parliament is in Berlin.|B1|
n|der|Bundeskanzler|Bundeskanzler|Federal Chancellor|Der Bundeskanzler hält eine Rede.|The Chancellor gives a speech.|B1|
n|die|Partei|Parteien|political party|Die Partei hat die Wahl gewonnen.|The party won the election.|B1|
n|die|Wahl|Wahlen|election; choice|Die Wahl ist im September.|The election is in September.|A2|
n|die|Demokratie|Demokratien|democracy|Deutschland ist eine Demokratie.|Germany is a democracy.|B1|
n|der|Staat|Staaten|state|Der Staat zahlt das Kindergeld.|The state pays child benefit.|B1|
n|die|Freiheit|Freiheiten|freedom|Die Freiheit ist sehr wichtig.|Freedom is very important.|B1|
n|die|Gleichberechtigung|–|equal rights|Die Gleichberechtigung von Mann und Frau steht im Grundgesetz.|Equal rights for men and women are in the Basic Law.|B1|
n|das|Grundgesetz|–|Basic Law (German constitution)|Das Grundgesetz ist von 1949.|The Basic Law dates from 1949.|B1|
n|die|Integration|–|integration|Die Integration braucht Zeit.|Integration takes time.|B1|
n|die|Migration|–|migration|Die Migration ist ein großes Thema.|Migration is a big topic.|B1|
n|der|Flüchtling|Flüchtlinge|refugee|Der Flüchtling lernt Deutsch.|The refugee is learning German.|B1|
n|das|Asyl|–|asylum|Er hat Asyl beantragt.|He has applied for asylum.|B1|
n|die|Einwanderung|–|immigration|Die Einwanderung von Fachkräften ist wichtig.|The immigration of skilled workers is important.|B1|
n|die|Wirtschaft|–|economy|Die Wirtschaft wächst langsam.|The economy is growing slowly.|B1|
n|der|Arbeitsmarkt|Arbeitsmärkte|job market|Der Arbeitsmarkt braucht IT-Fachkräfte.|The job market needs IT specialists.|B1|
n|die|Diskussion|Diskussionen|discussion|Die Diskussion war sehr interessant.|The discussion was very interesting.|B1|
n|die|Demonstration|Demonstrationen|demonstration|Die Demonstration ist am Samstag.|The demonstration is on Saturday.|B1|
n|der|Streik|Streiks|strike|Der Streik bei der Bahn dauert zwei Tage.|The rail strike lasts two days.|B1|
n|der|Krieg|Kriege|war|Der Krieg ist endlich vorbei.|The war is finally over.|B1|≠ der Frieden
n|der|Frieden|–|peace|Alle wünschen sich Frieden.|Everyone wishes for peace.|B1|≠ der Krieg
n|die|Armut|–|poverty|Die Armut ist ein großes Problem.|Poverty is a big problem.|B1|≠ der Reichtum
n|der|Reichtum|–|wealth|Der Reichtum ist ungleich verteilt.|Wealth is unevenly distributed.|B1|≠ die Armut
n|die|Bildung|–|education|Die Bildung ist der Schlüssel zum Erfolg.|Education is the key to success.|B1|
n|der|Minister|Minister|minister (male)|Der Minister besucht die Stadt.|The minister is visiting the city.|B1|
n|die|Ministerin|Ministerinnen|minister (female)|Die Ministerin spricht im Fernsehen.|The minister speaks on TV.|B1|
n|der|Präsident|Präsidenten|president|Der Präsident trifft den Kanzler.|The president meets the Chancellor.|B1|
n|die|Europäische Union|–|European Union|Die Europäische Union hat 27 Mitglieder.|The European Union has 27 members.|B1|
n|die|Presse|–|press|Die Presse berichtet über den Streik.|The press is reporting on the strike.|B1|
n|die|Medien|PL|media|Die Medien berichten jeden Tag darüber.|The media report on it every day.|B1|
n|der|Journalist|Journalisten|journalist (male)|Der Journalist schreibt für eine Zeitung.|The journalist writes for a newspaper.|B1|
n|die|Umfrage|Umfragen|survey, poll|Die Umfrage zeigt ein klares Ergebnis.|The survey shows a clear result.|B1|
n|die|Mehrheit|Mehrheiten|majority|Die Mehrheit ist dafür.|The majority is in favour.|B1|≠ die Minderheit
n|die|Minderheit|Minderheiten|minority|Die Minderheit hat auch Rechte.|The minority also has rights.|B1|≠ die Mehrheit
n|die|Tradition|Traditionen|tradition|Die Tradition ist sehr alt.|The tradition is very old.|B1|
n|das|Vorurteil|Vorurteile|prejudice|Das Vorurteil ist falsch.|The prejudice is wrong.|B1|
n|der|Rassismus|–|racism|Der Rassismus ist ein Problem.|Racism is a problem.|B1|
n|die|Diskriminierung|Diskriminierungen|discrimination|Die Diskriminierung ist verboten.|Discrimination is prohibited.|B1|
n|das|Ehrenamt|Ehrenämter|voluntary work|Das Ehrenamt macht mir Freude.|I enjoy the voluntary work.|B1|
n|die|Nachhaltigkeit|–|sustainability|Die Nachhaltigkeit wird immer wichtiger.|Sustainability is becoming more and more important.|B1|
a||politisch||political|Das ist eine politische Frage.|That's a political question.|B1|
a||demokratisch||democratic|Die Wahl war demokratisch.|The election was democratic.|B1|
a||sozial||social|Sie arbeitet in einem sozialen Beruf.|She works in a social profession.|B1|
a||gerecht||fair, just|Das ist nicht gerecht.|That's not fair.|B1|≠ ungerecht
a||ungerecht||unfair, unjust|Die Entscheidung ist ungerecht.|The decision is unfair.|B1|≠ gerecht
a||europäisch||European|Das ist ein europäisches Projekt.|That's a European project.|B1|
a||staatlich||state, public|Die Schule ist staatlich.|The school is state-run.|B1|≠ privat
a||wirtschaftlich||economic|Die wirtschaftliche Lage ist schwierig.|The economic situation is difficult.|B1|
a||nachhaltig||sustainable|Wir wollen nachhaltig leben.|We want to live sustainably.|B1|
v||abstimmen||to vote (on something)|Wir stimmen über den Vorschlag ab.|We are voting on the proposal.|B1|
v||demonstrieren||to demonstrate|Viele Menschen demonstrieren für das Klima.|Many people are demonstrating for the climate.|B1|
v||streiken||to strike|Die Lokführer streiken.|The train drivers are on strike.|B1|
v||regieren||to govern|Die Partei regiert seit vier Jahren.|The party has governed for four years.|B1|
v||diskriminieren||to discriminate|Niemand darf diskriminiert werden.|Nobody may be discriminated against.|B1|
v||sich engagieren||to get involved, to volunteer|Sie engagiert sich für Flüchtlinge.|She is involved in helping refugees.|B1|
v||unterstützen||to support|Wir unterstützen das Projekt.|We support the project.|B1|
v||kritisieren||to criticise|Die Opposition kritisiert die Regierung.|The opposition criticises the government.|B1|
v||fordern||to demand|Die Gewerkschaft fordert mehr Lohn.|The union is demanding higher wages.|B1|
v||sich integrieren||to integrate|Er hat sich gut integriert.|He has integrated well.|B1|
`);
cat("emergency","Emergencies & Safety","Notfall & Sicherheit","🚨",`
n|der|Notruf|Notrufe|emergency call|Der Notruf ist kostenlos.|The emergency call is free.|A2|
n|der|Brand|Brände|fire (blaze)|Der Brand war in der Küche.|The fire was in the kitchen.|B1|
n|der|Rettungsdienst|Rettungsdienste|ambulance service|Der Rettungsdienst ist schnell da.|The ambulance service arrives quickly.|B1|
n|die|Erste Hilfe|–|first aid|Erste Hilfe kann Leben retten.|First aid can save lives.|B1|
n|der|Verletzte|Verletzten|injured person (male)|Der Verletzte liegt im Krankenhaus.|The injured man is in hospital.|B1|
n|der|Dieb|Diebe|thief|Der Dieb ist weggelaufen.|The thief ran away.|B1|
n|der|Diebstahl|Diebstähle|theft|Der Diebstahl war am Bahnhof.|The theft was at the station.|B1|
n|der|Einbruch|Einbrüche|burglary|Der Einbruch war in der Nacht.|The burglary was during the night.|B1|
n|der|Zeuge|Zeugen|witness (male)|Der Zeuge hat alles gesehen.|The witness saw everything.|B1|
n|die|Gefahr|Gefahren|danger|Die Gefahr ist vorbei.|The danger is over.|B1|
n|die|Warnung|Warnungen|warning|Die Warnung kam im Radio.|The warning came on the radio.|B1|
n|der|Alarm|Alarme|alarm|Der Alarm ist sehr laut.|The alarm is very loud.|B1|
n|der|Feuerlöscher|Feuerlöscher|fire extinguisher|Der Feuerlöscher hängt im Flur.|The fire extinguisher hangs in the hallway.|B1|
n|der|Notausgang|Notausgänge|emergency exit|Der Notausgang ist dort hinten.|The emergency exit is back there.|A2|
n|der|Rauch|–|smoke|Der Rauch kommt aus dem Fenster.|The smoke is coming out of the window.|B1|
n|die|Überschwemmung|Überschwemmungen|flood|Die Überschwemmung war schlimm.|The flood was bad.|B1|
n|das|Erdbeben|Erdbeben|earthquake|Das Erdbeben war in der Türkei.|The earthquake was in Turkey.|B1|
n|der|Sanitäter|Sanitäter|paramedic|Der Sanitäter hilft dem Verletzten.|The paramedic helps the injured man.|B1|
n|das|Unglück|Unglücke|accident, disaster|Das Unglück passierte auf der Autobahn.|The accident happened on the motorway.|B1|
n|das|Fundbüro|Fundbüros|lost property office|Das Fundbüro ist im Rathaus.|The lost property office is in the town hall.|B1|
n|der|Verlust|Verluste|loss|Der Verlust der Karte muss gemeldet werden.|The loss of the card must be reported.|B1|
a||bewusstlos||unconscious|Der Mann ist bewusstlos.|The man is unconscious.|B1|
a||gestohlen||stolen|Mein Fahrrad wurde gestohlen.|My bike has been stolen.|B1|
a||verloren||lost|Ich habe meinen Schlüssel verloren.|I have lost my key.|A2|
v||stehlen||to steal|Jemand hat mein Handy gestohlen.|Someone has stolen my phone.|B1|
v||einbrechen||to break in|Diebe sind in die Wohnung eingebrochen.|Thieves broke into the flat.|B1|
v||anzeigen||to report (to the police)|Ich möchte einen Diebstahl anzeigen.|I would like to report a theft.|B1|
v||warnen||to warn|Die Polizei warnt vor Glatteis.|The police are warning of black ice.|B1|
v||evakuieren||to evacuate|Das Gebäude wird evakuiert.|The building is being evacuated.|B1|
v||alarmieren||to alert|Wir alarmieren die Feuerwehr.|We alert the fire brigade.|B1|
p||Rufen Sie die Polizei!||Call the police!|Schnell, rufen Sie die Polizei!|Quick, call the police!|A2|
p||Es brennt!||Fire!|Es brennt! Alle raus!|Fire! Everybody out!|A2|
p||Ich wurde bestohlen.||I've been robbed.|Hilfe, ich wurde bestohlen!|Help, I've been robbed!|B1|
p||Mein Pass ist weg.||My passport is gone.|Mein Pass ist weg. Was soll ich tun?|My passport is gone. What should I do?|A2|
p||Wo ist der Notausgang?||Where is the emergency exit?|Entschuldigung, wo ist der Notausgang?|Excuse me, where is the emergency exit?|A2|
p||Die Notrufnummer ist 112.||The emergency number is 112.|Feuerwehr und Krankenwagen: Die Notrufnummer ist 112.|Fire brigade and ambulance: the emergency number is 112.|A1|
p||Die Polizei erreichen Sie unter 110.||You can reach the police on 110.|Im Notfall: Die Polizei erreichen Sie unter 110.|In an emergency: you can reach the police on 110.|A1|
`);

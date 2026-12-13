import { cat } from "./words";

// Batch 2 — Shopping, Bureaucracy (additions), Work (new)
cat("shop","Shopping","Einkaufen","🛒",`
n|die|Bäckerei|Bäckereien|bakery|Die Bäckerei öffnet um sechs Uhr.|The bakery opens at six o'clock.|A1|
n|der|Markt|Märkte|market|Der Markt ist jeden Samstag.|The market is every Saturday.|A1|
n|das|Kaufhaus|Kaufhäuser|department store|Das Kaufhaus ist in der Innenstadt.|The department store is in the city centre.|A2|
n|das|Einkaufszentrum|Einkaufszentren|shopping centre|Das Einkaufszentrum hat 100 Geschäfte.|The shopping centre has 100 shops.|A2|
n|der|Einkaufswagen|Einkaufswagen|shopping trolley|Der Einkaufswagen braucht einen Euro.|The trolley needs a one-euro coin.|A2|
n|der|Korb|Körbe|basket|Der Korb ist voll mit Obst.|The basket is full of fruit.|A2|
n|die|Packung|Packungen|packet, pack|Eine Packung Reis, bitte.|A packet of rice, please.|A1|
n|die|Dose|Dosen|tin, can|Die Dose ist schwer zu öffnen.|The tin is hard to open.|A2|
n|das|Stück|Stücke|piece|Ein Stück Kuchen, bitte.|A piece of cake, please.|A1|
n|das|Kilo|Kilos|kilo|Ein Kilo Äpfel kostet zwei Euro.|A kilo of apples costs two euros.|A1|
n|das|Gramm|–|gram|Ich hätte gern 200 Gramm Käse.|I would like 200 grams of cheese.|A1|
n|der|Liter|Liter|litre|Ein Liter Milch kostet einen Euro.|A litre of milk costs one euro.|A1|
n|der|Rabatt|Rabatte|discount|Heute gibt es 20 Prozent Rabatt.|There is a 20 percent discount today.|A2|
n|der|Gutschein|Gutscheine|voucher|Der Gutschein ist ein Jahr gültig.|The voucher is valid for one year.|A2|
n|die|Öffnungszeiten|PL|opening hours|Die Öffnungszeiten stehen an der Tür.|The opening hours are on the door.|A2|
n|der|Verkäufer|Verkäufer|shop assistant (male)|Der Verkäufer hilft mir gern.|The shop assistant is happy to help me.|A1|
n|die|Verkäuferin|Verkäuferinnen|shop assistant (female)|Die Verkäuferin packt alles ein.|The shop assistant packs everything.|A1|
n|die|Kundin|Kundinnen|customer (female)|Die Kundin sucht eine Jacke.|The customer is looking for a jacket.|A2|
n|die|Ware|Waren|goods|Die Ware kommt morgen.|The goods arrive tomorrow.|B1|
n|das|Produkt|Produkte|product|Das Produkt ist neu auf dem Markt.|The product is new on the market.|A2|
n|die|Marke|Marken|brand; stamp|Welche Marke ist das?|Which brand is that?|A2|
n|die|Qualität|Qualitäten|quality|Die Qualität ist sehr gut.|The quality is very good.|A2|
n|die|Auswahl|–|selection, choice|Die Auswahl ist riesig.|The selection is huge.|B1|
n|die|Umkleidekabine|Umkleidekabinen|changing room|Die Umkleidekabine ist dort hinten.|The changing room is back there.|A2|
n|das|Pfand|–|deposit (on bottles)|Das Pfand für die Flasche ist 25 Cent.|The deposit on the bottle is 25 cents.|A2|
n|die|Lieferung|Lieferungen|delivery|Die Lieferung kommt am Montag.|The delivery comes on Monday.|A2|
n|der|Flohmarkt|Flohmärkte|flea market|Der Flohmarkt ist am Sonntag.|The flea market is on Sunday.|A2|
n|die|Schlange|Schlangen|queue; snake|Die Schlange an der Kasse ist lang.|The queue at the checkout is long.|A2|
n|der|Kassenbon|Kassenbons|till receipt|Der Kassenbon ist in der Tüte.|The receipt is in the bag.|A2|
a||günstig||cheap, good value|Das Angebot ist sehr günstig.|The offer is very good value.|A1|
a||kostenlos||free (of charge)|Der Eintritt ist kostenlos.|Admission is free.|A2|
a||geöffnet||open|Die Apotheke ist bis 20 Uhr geöffnet.|The pharmacy is open until 8 pm.|A2|≠ geschlossen
a||geschlossen||closed|Am Sonntag ist alles geschlossen.|On Sunday everything is closed.|A2|≠ geöffnet
a||ausverkauft||sold out|Die Schuhe sind leider ausverkauft.|The shoes are sold out, unfortunately.|B1|
a||reduziert||reduced (in price)|Die Jacke ist stark reduziert.|The jacket is heavily reduced.|B1|
a||eng||tight; narrow|Die Hose ist zu eng.|The trousers are too tight.|A2|≠ weit
a||weit||loose, wide; far|Das Kleid ist mir zu weit.|The dress is too loose for me.|A2|≠ eng
a||bequem||comfortable|Die Schuhe sind sehr bequem.|The shoes are very comfortable.|A1|≠ unbequem
v||einkaufen||to go shopping|Am Samstag kaufe ich ein.|I go shopping on Saturday.|A1|
v||zahlen||to pay|Wir zahlen getrennt, bitte.|We'll pay separately, please.|A1|
v||ausgeben||to spend (money)|Ich gebe zu viel Geld aus.|I spend too much money.|A2|
v||zurückgeben||to give back, to return|Ich möchte die Schuhe zurückgeben.|I would like to return the shoes.|A2|
v||liefern||to deliver|Wir liefern auch nach Hause.|We also deliver to your home.|B1|
v||passen||to fit|Die Jacke passt perfekt.|The jacket fits perfectly.|A1|
v||gefallen||to please, to like|Das Kleid gefällt mir.|I like the dress.|A1|
v||vergleichen||to compare|Ich vergleiche die Preise online.|I compare the prices online.|B1|
p||Ich schaue nur.||I'm just looking.|Kann ich Ihnen helfen? – Danke, ich schaue nur.|Can I help you? – Thanks, I'm just looking.|A1|
p||Haben Sie das eine Nummer größer?||Do you have this one size bigger?|Die Schuhe sind zu klein. Haben Sie das eine Nummer größer?|The shoes are too small. Do you have them one size bigger?|A2|
p||Das nehme ich.||I'll take it.|Die Jacke ist schön. Das nehme ich.|The jacket is nice. I'll take it.|A1|
p||Kann ich mit Karte zahlen?||Can I pay by card?|Entschuldigung, kann ich mit Karte zahlen?|Excuse me, can I pay by card?|A1|
`);
cat("office","Bureaucracy","Behörde","🏛️",`
n|das|Rathaus|Rathäuser|town hall|Das Rathaus ist am Marktplatz.|The town hall is on the market square.|A2|
n|die|Meldebescheinigung|Meldebescheinigungen|certificate of registration|Die Meldebescheinigung bekommen Sie sofort.|You get the registration certificate immediately.|B1|
n|das|Visum|Visa|visa|Das Visum ist drei Monate gültig.|The visa is valid for three months.|A2|
n|die|Staatsangehörigkeit|Staatsangehörigkeiten|nationality|Welche Staatsangehörigkeit haben Sie?|What nationality are you?|B1|
n|die|Geburtsurkunde|Geburtsurkunden|birth certificate|Die Geburtsurkunde muss übersetzt werden.|The birth certificate must be translated.|B1|
n|die|Heiratsurkunde|Heiratsurkunden|marriage certificate|Bringen Sie bitte die Heiratsurkunde mit.|Please bring the marriage certificate.|B1|
n|der|Nachweis|Nachweise|proof|Wir brauchen einen Nachweis über Ihr Einkommen.|We need proof of your income.|B1|
n|die|Kopie|Kopien|copy|Die Kopie reicht nicht, wir brauchen das Original.|The copy isn't enough, we need the original.|A2|
n|das|Original|Originale|original|Das Original bekommen Sie zurück.|You get the original back.|A2|
n|das|Passfoto|Passfotos|passport photo|Das Passfoto muss biometrisch sein.|The passport photo must be biometric.|A2|
n|der|Wohnsitz|Wohnsitze|place of residence|Mein Wohnsitz ist in Chemnitz.|My place of residence is in Chemnitz.|B1|
n|die|Steuernummer|Steuernummern|tax number|Die Steuernummer steht auf dem Brief.|The tax number is on the letter.|B1|
n|das|Finanzamt|Finanzämter|tax office|Das Finanzamt hat mir Geld zurückgezahlt.|The tax office has paid me money back.|B1|
n|das|Jobcenter|Jobcenter|job centre|Das Jobcenter hat mir einen Termin gegeben.|The job centre has given me an appointment.|A2|
n|die|Agentur für Arbeit|–|federal employment agency|Die Agentur für Arbeit hilft bei der Jobsuche.|The employment agency helps with the job search.|B1|
n|der|Beamte|Beamten|civil servant (male)|Der Beamte prüft meine Unterlagen.|The civil servant checks my documents.|B1|
n|die|Beamtin|Beamtinnen|civil servant (female)|Die Beamtin war sehr freundlich.|The civil servant was very friendly.|B1|
n|der|Schalter|Schalter|counter (desk)|Gehen Sie bitte zu Schalter drei.|Please go to counter three.|A2|
n|der|Wartebereich|Wartebereiche|waiting area|Bitte warten Sie im Wartebereich.|Please wait in the waiting area.|A2|
n|die|Sprechzeiten|PL|office hours|Die Sprechzeiten sind Montag bis Freitag.|The office hours are Monday to Friday.|A2|
n|die|Abteilung|Abteilungen|department|Die Abteilung ist im zweiten Stock.|The department is on the second floor.|A2|
n|die|Akte|Akten|file (records)|Ihre Akte liegt bei meiner Kollegin.|Your file is with my colleague.|B1|
n|der|Bescheid|Bescheide|official notice, decision|Der Bescheid kommt per Post.|The decision comes by post.|B1|
n|die|Genehmigung|Genehmigungen|permission, permit|Für die Arbeit brauchen Sie eine Genehmigung.|You need a permit for the work.|B1|
n|die|Verlängerung|Verlängerungen|extension|Die Verlängerung kostet 100 Euro.|The extension costs 100 euros.|B1|
n|das|Ablaufdatum|Ablaufdaten|expiry date|Das Ablaufdatum steht auf der Rückseite.|The expiry date is on the back.|B1|
n|die|Pflicht|Pflichten|duty, obligation|Die Anmeldung ist Pflicht.|Registration is compulsory.|B1|
n|das|Recht|Rechte|right; law|Das ist Ihr gutes Recht.|That is your right.|B1|
n|das|Gesetz|Gesetze|law|Das neue Gesetz gilt ab Januar.|The new law applies from January.|B1|
n|die|Strafe|Strafen|fine; punishment|Die Strafe beträgt 50 Euro.|The fine is 50 euros.|B1|
n|die|Polizei|–|police|Die Polizei kommt sofort.|The police are coming right away.|A1|
n|der|Integrationskurs|Integrationskurse|integration course|Der Integrationskurs dauert sechs Monate.|The integration course lasts six months.|A2|
n|das|Zertifikat|Zertifikate|certificate|Das Zertifikat bekommen Sie nach der Prüfung.|You get the certificate after the exam.|B1|
n|die|Bestätigung|Bestätigungen|confirmation|Die Bestätigung kommt per E-Mail.|The confirmation comes by email.|A2|
n|der|Einwohner|Einwohner|inhabitant|Chemnitz hat etwa 250.000 Einwohner.|Chemnitz has about 250,000 inhabitants.|B1|
n|der|Rundfunkbeitrag|–|TV licence fee|Der Rundfunkbeitrag ist für jede Wohnung Pflicht.|The TV licence fee is compulsory for every household.|B1|
n|das|Kindergeld|–|child benefit|Das Kindergeld wird jeden Monat gezahlt.|Child benefit is paid every month.|B1|
n|das|Bürgergeld|–|citizen's allowance (benefit)|Das Bürgergeld beantragt man beim Jobcenter.|You apply for the citizen's allowance at the job centre.|B1|
n|das|Einschreiben|Einschreiben|registered letter|Das Einschreiben muss ich bei der Post abholen.|I have to collect the registered letter at the post office.|B1|
n|der|Familienstand|–|marital status|Familienstand: verheiratet.|Marital status: married.|B1|
n|die|Unterlagen|PL|documents, papers|Die Unterlagen sind vollständig.|The documents are complete.|A2|
a||ledig||single (not married)|Sind Sie ledig oder verheiratet?|Are you single or married?|A2|≠ verheiratet
a||verheiratet||married|Ich bin seit fünf Jahren verheiratet.|I have been married for five years.|A1|≠ ledig
a||geschieden||divorced|Meine Eltern sind geschieden.|My parents are divorced.|A2|
a||gültig||valid|Mein Pass ist noch zwei Jahre gültig.|My passport is valid for two more years.|A2|≠ ungültig
a||ungültig||invalid|Ohne Unterschrift ist das Formular ungültig.|Without a signature the form is invalid.|B1|≠ gültig
a||abgelaufen||expired|Mein Ausweis ist abgelaufen.|My ID card has expired.|A2|
a||zuständig||responsible (in charge)|Wer ist hier für Visa zuständig?|Who is responsible for visas here?|B1|
a||erforderlich||required|Ein Termin ist erforderlich.|An appointment is required.|B1|
a||persönlich||personally, in person|Sie müssen persönlich kommen.|You have to come in person.|A2|
a||amtlich||official|Wir brauchen eine amtliche Übersetzung.|We need an official translation.|B1|
v||sich anmelden||to register|Nach dem Umzug muss ich mich anmelden.|After the move I have to register.|A2|≠ sich abmelden
v||sich abmelden||to deregister|Vor der Ausreise muss man sich abmelden.|Before leaving the country you have to deregister.|B1|≠ sich anmelden
v||einreichen||to submit|Bitte reichen Sie alle Unterlagen ein.|Please submit all documents.|B1|
v||verlängern||to extend|Ich möchte mein Visum verlängern.|I would like to extend my visa.|B1|
v||bestätigen||to confirm|Bitte bestätigen Sie den Termin.|Please confirm the appointment.|A2|
v||vorlegen||to present (documents)|Bitte legen Sie Ihren Pass vor.|Please present your passport.|B1|
v||genehmigen||to approve|Der Antrag wurde genehmigt.|The application was approved.|B1|≠ ablehnen
v||ablehnen||to reject, to decline|Der Antrag wurde leider abgelehnt.|The application was unfortunately rejected.|B1|≠ genehmigen
v||nachweisen||to prove|Sie müssen Ihre Deutschkenntnisse nachweisen.|You must prove your knowledge of German.|B1|
v||kopieren||to copy|Kannst du das bitte kopieren?|Can you copy this, please?|A2|
v||beglaubigen||to certify|Die Kopie muss beglaubigt werden.|The copy must be certified.|B1|
p||Welche Unterlagen brauche ich?||Which documents do I need?|Für den Antrag – welche Unterlagen brauche ich?|For the application – which documents do I need?|A2|
p||Wo muss ich unterschreiben?||Where do I have to sign?|Entschuldigung, wo muss ich unterschreiben?|Excuse me, where do I have to sign?|A2|
p||Wie lange dauert das?||How long does it take?|Wie lange dauert das ungefähr?|About how long does it take?|A1|
p||Ich habe einen Termin um …||I have an appointment at …|Guten Tag, ich habe einen Termin um zehn Uhr.|Hello, I have an appointment at ten o'clock.|A1|
`);
cat("work","Work","Arbeit","💼",`
n|der|Beruf|Berufe|profession, job|Was ist Ihr Beruf?|What is your job?|A1|
n|der|Job|Jobs|job|Der Job macht mir Spaß.|I enjoy the job.|A1|
n|die|Firma|Firmen|company, firm|Die Firma hat 200 Mitarbeiter.|The company has 200 employees.|A1|
n|das|Unternehmen|Unternehmen|enterprise, business|Das Unternehmen ist international.|The business is international.|B1|
n|der|Betrieb|Betriebe|business, plant|Der Betrieb ist im Industriegebiet.|The plant is in the industrial area.|B1|
n|das|Büro|Büros|office|Das Büro ist im dritten Stock.|The office is on the third floor.|A1|
n|der|Chef|Chefs|boss (male)|Der Chef ist heute nicht da.|The boss isn't here today.|A1|
n|die|Chefin|Chefinnen|boss (female)|Die Chefin ist sehr nett.|The boss is very nice.|A1|
n|der|Kollege|Kollegen|colleague (male)|Mein Kollege hilft mir oft.|My colleague often helps me.|A1|
n|die|Kollegin|Kolleginnen|colleague (female)|Die Kollegin ist im Urlaub.|The colleague is on holiday.|A1|
n|der|Mitarbeiter|Mitarbeiter|employee (male)|Der neue Mitarbeiter fängt morgen an.|The new employee starts tomorrow.|A2|
n|die|Mitarbeiterin|Mitarbeiterinnen|employee (female)|Die Mitarbeiterin arbeitet im Lager.|The employee works in the warehouse.|A2|
n|der|Arbeitgeber|Arbeitgeber|employer|Mein Arbeitgeber zahlt pünktlich.|My employer pays on time.|B1|≠ der Arbeitnehmer
n|der|Arbeitnehmer|Arbeitnehmer|employee, worker|Der Arbeitnehmer hat 30 Tage Urlaub.|The employee has 30 days of holiday.|B1|≠ der Arbeitgeber
n|das|Team|Teams|team|Unser Team ist sehr international.|Our team is very international.|A2|
n|die|Besprechung|Besprechungen|meeting|Die Besprechung beginnt um neun.|The meeting starts at nine.|A2|
n|das|Projekt|Projekte|project|Das Projekt ist fast fertig.|The project is almost finished.|A2|
n|das|Gehalt|Gehälter|salary|Das Gehalt kommt am Monatsende.|The salary comes at the end of the month.|A2|
n|der|Lohn|Löhne|wage|Der Lohn ist zu niedrig.|The wage is too low.|B1|
n|der|Arbeitsvertrag|Arbeitsverträge|employment contract|Der Arbeitsvertrag ist unbefristet.|The employment contract is permanent.|B1|
n|der|Vertrag|Verträge|contract|Der Vertrag läuft zwei Jahre.|The contract runs for two years.|A2|
n|der|Urlaub|Urlaube|holiday, leave|Der Urlaub war viel zu kurz.|The holiday was much too short.|A1|
n|der|Feierabend|Feierabende|end of the working day|Um fünf Uhr ist Feierabend.|Work finishes at five o'clock.|A2|
n|die|Schicht|Schichten|shift|Die Schicht beginnt um sechs Uhr.|The shift starts at six o'clock.|A2|
n|die|Überstunde|Überstunden|hour of overtime|Diese Woche mache ich viele Überstunden.|This week I'm doing a lot of overtime.|B1|
n|die|Arbeitszeit|Arbeitszeiten|working hours|Die Arbeitszeit ist flexibel.|The working hours are flexible.|A2|
n|die|Teilzeit|–|part-time|Sie arbeitet in Teilzeit.|She works part-time.|A2|≠ die Vollzeit
n|die|Vollzeit|–|full-time|Ich suche eine Stelle in Vollzeit.|I am looking for a full-time position.|A2|≠ die Teilzeit
n|der|Bericht|Berichte|report|Der Bericht muss bis Freitag fertig sein.|The report must be ready by Friday.|B1|
n|die|Präsentation|Präsentationen|presentation|Die Präsentation war sehr gut.|The presentation was very good.|A2|
n|das|Ziel|Ziele|goal, aim|Mein Ziel ist eine feste Stelle.|My goal is a permanent job.|A2|
n|der|Erfolg|Erfolge|success|Viel Erfolg bei der Arbeit!|Good luck at work!|A2|≠ der Misserfolg
n|die|Fabrik|Fabriken|factory|Die Fabrik produziert Autoteile.|The factory produces car parts.|A2|
n|die|Werkstatt|Werkstätten|workshop, garage|Das Auto ist in der Werkstatt.|The car is at the garage.|A2|
n|das|Lager|Lager|warehouse|Das Lager ist am Stadtrand.|The warehouse is on the edge of town.|B1|
n|die|Kantine|Kantinen|canteen|Die Kantine hat heute Fisch.|The canteen has fish today.|A2|
n|der|Arbeitsplatz|Arbeitsplätze|workplace; job|Mein Arbeitsplatz ist sehr modern.|My workplace is very modern.|A2|
n|die|Kündigung|Kündigungen|notice, dismissal|Die Kündigung kam per Post.|The notice came by post.|B1|
n|die|Probezeit|Probezeiten|probation period|Die Probezeit dauert sechs Monate.|The probation period lasts six months.|B1|
n|die|Gewerkschaft|Gewerkschaften|trade union|Die Gewerkschaft will mehr Lohn.|The union wants higher wages.|B1|
n|der|Auftrag|Aufträge|order, assignment|Der Auftrag ist sehr wichtig.|The order is very important.|B1|
n|die|Konferenz|Konferenzen|conference|Die Konferenz ist in Berlin.|The conference is in Berlin.|B1|
n|die|Dienstreise|Dienstreisen|business trip|Die Dienstreise geht nach Wien.|The business trip is to Vienna.|B1|
n|der|Drucker|Drucker|printer|Der Drucker hat kein Papier.|The printer has no paper.|A2|
n|das|Werkzeug|Werkzeuge|tool|Das Werkzeug liegt im Auto.|The tools are in the car.|B1|
n|die|Maschine|Maschinen|machine|Die Maschine ist kaputt.|The machine is broken.|A2|
n|die|Sicherheit|–|safety, security|Die Sicherheit ist sehr wichtig.|Safety is very important.|B1|
n|die|Verantwortung|–|responsibility|Die Verantwortung liegt beim Chef.|The responsibility lies with the boss.|B1|
n|die|Leistung|Leistungen|performance, achievement|Die Leistung war sehr gut.|The performance was very good.|B1|
n|der|Stress|–|stress|Der Stress bei der Arbeit ist groß.|The stress at work is high.|A2|
n|der|Ingenieur|Ingenieure|engineer (male)|Der Ingenieur arbeitet bei VW.|The engineer works at VW.|A2|
n|die|Ingenieurin|Ingenieurinnen|engineer (female)|Die Ingenieurin plant die Brücke.|The engineer is planning the bridge.|A2|
n|der|Mechaniker|Mechaniker|mechanic|Der Mechaniker repariert die Bremsen.|The mechanic repairs the brakes.|A2|
n|der|Elektriker|Elektriker|electrician|Der Elektriker kommt am Dienstag.|The electrician is coming on Tuesday.|A2|
n|der|Koch|Köche|cook, chef (male)|Der Koch kommt aus Italien.|The cook comes from Italy.|A1|
n|die|Köchin|Köchinnen|cook, chef (female)|Die Köchin macht die beste Suppe.|The cook makes the best soup.|A1|
n|der|Fahrer|Fahrer|driver|Der Fahrer wartet vor dem Haus.|The driver is waiting in front of the house.|A1|
n|der|Polizist|Polizisten|police officer (male)|Der Polizist fragt nach dem Weg.|The police officer is asking for directions.|A1|
n|die|Polizistin|Polizistinnen|police officer (female)|Die Polizistin hilft den Kindern.|The police officer is helping the children.|A1|
n|der|Friseur|Friseure|hairdresser (male)|Der Friseur schneidet mir die Haare.|The hairdresser cuts my hair.|A1|
n|die|Friseurin|Friseurinnen|hairdresser (female)|Die Friseurin hat heute keinen Termin frei.|The hairdresser has no free appointment today.|A1|
n|der|Bäcker|Bäcker|baker|Der Bäcker steht um drei Uhr auf.|The baker gets up at three o'clock.|A1|
n|der|Programmierer|Programmierer|programmer|Der Programmierer arbeitet im Homeoffice.|The programmer works from home.|A2|
n|der|Handwerker|Handwerker|tradesman, craftsman|Der Handwerker kommt morgen früh.|The tradesman is coming tomorrow morning.|B1|
n|der|Buchhalter|Buchhalter|accountant|Der Buchhalter prüft die Rechnungen.|The accountant checks the invoices.|B1|
n|der|Anwalt|Anwälte|lawyer (male)|Der Anwalt hilft mir mit dem Vertrag.|The lawyer is helping me with the contract.|B1|
n|die|Anwältin|Anwältinnen|lawyer (female)|Die Anwältin ist sehr erfahren.|The lawyer is very experienced.|B1|
n|der|Architekt|Architekten|architect|Der Architekt zeichnet das Haus.|The architect is drawing the house.|B1|
n|der|Lagerarbeiter|Lagerarbeiter|warehouse worker|Der Lagerarbeiter fährt einen Gabelstapler.|The warehouse worker drives a forklift.|B1|
n|die|Reinigungskraft|Reinigungskräfte|cleaner|Die Reinigungskraft kommt am Abend.|The cleaner comes in the evening.|B1|
n|der|Techniker|Techniker|technician|Der Techniker installiert das Internet.|The technician is installing the internet.|A2|
n|der|Kaufmann|Kaufleute|businessman, merchant|Mein Vater ist Kaufmann.|My father is a businessman.|B1|
n|der|Unternehmer|Unternehmer|entrepreneur|Der Unternehmer hat drei Firmen.|The entrepreneur has three companies.|B1|
n|der|Azubi|Azubis|trainee, apprentice|Der Azubi lernt schnell.|The trainee learns quickly.|A2|
n|der|Rentner|Rentner|pensioner|Der Rentner arbeitet gern im Garten.|The pensioner likes working in the garden.|A2|
n|die|Rente|Renten|pension|Die Rente reicht nicht zum Leben.|The pension isn't enough to live on.|B1|
a||berufstätig||working, employed|Beide Eltern sind berufstätig.|Both parents are working.|B1|≠ arbeitslos
a||arbeitslos||unemployed|Er ist seit drei Monaten arbeitslos.|He has been unemployed for three months.|A2|≠ berufstätig
a||selbstständig||self-employed; independent|Meine Schwester ist selbstständig.|My sister is self-employed.|B1|
a||fleißig||hard-working|Die neue Kollegin ist sehr fleißig.|The new colleague is very hard-working.|A2|≠ faul
a||faul||lazy|Am Sonntag bin ich gern faul.|On Sundays I like being lazy.|A2|≠ fleißig
a||pünktlich||punctual, on time|Bitte seien Sie pünktlich.|Please be on time.|A1|≠ unpünktlich
a||erfahren||experienced|Wir suchen einen erfahrenen Koch.|We are looking for an experienced cook.|B1|
a||zuverlässig||reliable|Er ist sehr zuverlässig.|He is very reliable.|B1|≠ unzuverlässig
a||beschäftigt||busy; employed|Ich bin gerade sehr beschäftigt.|I am very busy right now.|B1|
a||krankgeschrieben||on sick leave|Sie ist diese Woche krankgeschrieben.|She is on sick leave this week.|B1|
a||befristet||fixed-term|Der Vertrag ist auf ein Jahr befristet.|The contract is fixed-term for one year.|B1|≠ unbefristet
a||unbefristet||permanent (contract)|Endlich habe ich einen unbefristeten Vertrag.|Finally I have a permanent contract.|B1|≠ befristet
v||verdienen||to earn|Wie viel verdienst du?|How much do you earn?|A2|
v||kündigen||to resign; to give notice|Er hat seinen Job gekündigt.|He has quit his job.|B1|
v||beginnen||to begin|Der Kurs beginnt um neun Uhr.|The course begins at nine o'clock.|A1|≠ beenden
v||beenden||to finish, to end|Wir beenden das Meeting um zwölf.|We end the meeting at twelve.|B1|≠ beginnen
v||erledigen||to get done, to deal with|Ich muss noch viel erledigen.|I still have a lot to get done.|B1|
v||organisieren||to organise|Sie organisiert die Weihnachtsfeier.|She is organising the Christmas party.|A2|
v||planen||to plan|Wir planen ein neues Projekt.|We are planning a new project.|A2|
v||leiten||to lead, to manage|Sie leitet die Abteilung.|She manages the department.|B1|
v||drucken||to print|Kannst du das für mich drucken?|Can you print this for me?|A2|
v||unterbrechen||to interrupt|Entschuldigung, dass ich unterbreche.|Sorry to interrupt.|B1|
v||verhandeln||to negotiate|Wir verhandeln über das Gehalt.|We are negotiating the salary.|B1|
v||entscheiden||to decide|Der Chef entscheidet morgen.|The boss decides tomorrow.|B1|
v||erklären||to explain|Kannst du mir das erklären?|Can you explain that to me?|A1|
v||kontrollieren||to check|Der Schaffner kontrolliert die Fahrkarten.|The conductor checks the tickets.|A2|
v||produzieren||to produce|Die Firma produziert Batterien.|The company produces batteries.|B1|
v||schaffen||to manage (to do)|Das schaffe ich heute nicht mehr.|I won't manage that today.|A2|
v||schicken||to send|Ich schicke dir die Datei per E-Mail.|I'll send you the file by email.|A1|
v||besprechen||to discuss|Das besprechen wir morgen.|We'll discuss that tomorrow.|B1|
v||funktionieren||to work, to function|Der Drucker funktioniert nicht.|The printer isn't working.|A2|
v||verbessern||to improve|Ich will mein Deutsch verbessern.|I want to improve my German.|B1|
p||Was sind Sie von Beruf?||What do you do for a living?|Was sind Sie von Beruf? – Ich bin Ingenieur.|What do you do for a living? – I'm an engineer.|A1|
p||Ich arbeite als …||I work as …|Ich arbeite als Techniker bei einer Firma.|I work as a technician at a company.|A1|
p||Schönen Feierabend!||Have a nice evening! (after work)|Tschüss und schönen Feierabend!|Bye and have a nice evening!|A2|
p||Können wir das verschieben?||Can we postpone this?|Ich bin krank. Können wir das verschieben?|I'm ill. Can we postpone this?|B1|
`);

import { cat } from "./words";

// Batch 7 — Housing, Time & Calendar
cat("housing","Housing","Wohnen","🔑",`
n|der|Mieter|Mieter|tenant (male)|Der Mieter zahlt pünktlich.|The tenant pays on time.|A2|≠ der Vermieter
n|die|Mieterin|Mieterinnen|tenant (female)|Die Mieterin hat sich beschwert.|The tenant complained.|A2|
n|die|Vermieterin|Vermieterinnen|landlady|Die Vermieterin wohnt im Erdgeschoss.|The landlady lives on the ground floor.|A2|
n|der|Mietvertrag|Mietverträge|tenancy agreement|Der Mietvertrag ist unbefristet.|The tenancy agreement is open-ended.|B1|
n|die|Kaution|Kautionen|deposit|Die Kaution beträgt drei Monatsmieten.|The deposit is three months' rent.|B1|
n|die|Kaltmiete|Kaltmieten|basic rent (without utilities)|Die Kaltmiete ist 450 Euro.|The basic rent is 450 euros.|B1|≠ die Warmmiete
n|die|Warmmiete|Warmmieten|rent including utilities|Die Warmmiete ist 600 Euro.|The rent including utilities is 600 euros.|B1|≠ die Kaltmiete
n|die|Nebenkosten|PL|utility costs|Die Nebenkosten sind sehr hoch.|The utility costs are very high.|B1|
n|die|Nebenkostenabrechnung|Nebenkostenabrechnungen|utility bill statement|Die Nebenkostenabrechnung kam im März.|The utility statement came in March.|B1|
n|die|Wohngemeinschaft|Wohngemeinschaften|shared flat (WG)|Die Wohngemeinschaft hat vier Zimmer.|The shared flat has four rooms.|A2|
n|der|Mitbewohner|Mitbewohner|flatmate (male)|Mein Mitbewohner kocht jeden Abend.|My flatmate cooks every evening.|A2|
n|die|Mitbewohnerin|Mitbewohnerinnen|flatmate (female)|Die Mitbewohnerin studiert Medizin.|The flatmate is studying medicine.|A2|
n|der|Hausmeister|Hausmeister|caretaker|Der Hausmeister repariert die Heizung.|The caretaker is repairing the heating.|A2|
n|die|Hausverwaltung|Hausverwaltungen|property management|Die Hausverwaltung antwortet nicht.|The property management isn't answering.|B1|
n|die|Hausordnung|Hausordnungen|house rules|Die Hausordnung hängt im Flur.|The house rules hang in the hallway.|B1|
n|der|Umzug|Umzüge|move (house)|Der Umzug ist am Samstag.|The move is on Saturday.|A2|
n|der|Umzugskarton|Umzugskartons|moving box|Der Umzugskarton ist sehr schwer.|The moving box is very heavy.|B1|
n|die|Besichtigung|Besichtigungen|viewing|Die Besichtigung ist um 17 Uhr.|The viewing is at 5 pm.|B1|
n|die|Anzeige|Anzeigen|advert; police report|Die Anzeige ist im Internet.|The advert is on the internet.|A2|
n|der|Makler|Makler|estate agent|Der Makler zeigt uns die Wohnung.|The estate agent shows us the flat.|B1|
n|die|Provision|Provisionen|agent's fee, commission|Die Provision zahlt der Vermieter.|The landlord pays the agent's fee.|B1|
n|das|Erdgeschoss|Erdgeschosse|ground floor|Die Wohnung ist im Erdgeschoss.|The flat is on the ground floor.|A2|
n|das|Stockwerk|Stockwerke|floor, storey|Das Haus hat fünf Stockwerke.|The house has five floors.|A2|
n|der|Aufzug|Aufzüge|lift, elevator|Der Aufzug ist kaputt.|The lift is broken.|A2|
n|das|Treppenhaus|Treppenhäuser|stairwell|Das Treppenhaus wird jede Woche geputzt.|The stairwell is cleaned every week.|B1|
n|der|Eingang|Eingänge|entrance|Der Eingang ist um die Ecke.|The entrance is round the corner.|A1|≠ der Ausgang
n|der|Ausgang|Ausgänge|exit|Der Ausgang ist links.|The exit is on the left.|A1|≠ der Eingang
n|die|Haustür|Haustüren|front door|Die Haustür ist abends abgeschlossen.|The front door is locked in the evenings.|A2|
n|das|Schloss|Schlösser|lock; castle|Das Schloss klemmt.|The lock is stuck.|B1|
n|das|Gas|Gase|gas|Das Gas ist sehr teuer geworden.|Gas has become very expensive.|B1|
n|die|Stromrechnung|Stromrechnungen|electricity bill|Die Stromrechnung ist zu hoch.|The electricity bill is too high.|B1|
n|der|Zähler|Zähler|meter|Der Zähler ist im Keller.|The meter is in the cellar.|B1|
n|die|Steckdose|Steckdosen|socket|Die Steckdose ist hinter dem Sofa.|The socket is behind the sofa.|A2|
n|der|Lichtschalter|Lichtschalter|light switch|Der Lichtschalter ist neben der Tür.|The light switch is next to the door.|B1|
n|die|Glühbirne|Glühbirnen|light bulb|Die Glühbirne ist kaputt.|The light bulb has gone.|B1|
n|der|Rauchmelder|Rauchmelder|smoke detector|Der Rauchmelder piept.|The smoke detector is beeping.|B1|
n|der|Schimmel|–|mould|Der Schimmel ist im Bad.|The mould is in the bathroom.|B1|
n|die|Renovierung|Renovierungen|renovation|Die Renovierung dauert zwei Wochen.|The renovation takes two weeks.|B1|
n|die|Reparatur|Reparaturen|repair|Die Reparatur kostet 200 Euro.|The repair costs 200 euros.|B1|
n|der|Schaden|Schäden|damage|Der Schaden ist nicht groß.|The damage isn't big.|B1|
n|die|Möbel|PL|furniture|Die Möbel sind schon in der Wohnung.|The furniture is already in the flat.|A2|
n|die|Einbauküche|Einbauküchen|fitted kitchen|Die Einbauküche ist inklusive.|The fitted kitchen is included.|B1|
n|die|Mülltonne|Mülltonnen|wheelie bin|Die Mülltonne steht im Hof.|The bin is in the courtyard.|A2|
n|der|Biomüll|–|organic waste|Der Biomüll kommt in die braune Tonne.|Organic waste goes in the brown bin.|B1|
n|das|Altpapier|–|waste paper|Das Altpapier kommt in die blaue Tonne.|Waste paper goes in the blue bin.|B1|
n|der|Restmüll|–|general waste|Der Restmüll wird jeden Dienstag abgeholt.|General waste is collected every Tuesday.|B1|
n|die|Mülltrennung|–|waste separation|Die Mülltrennung ist in Deutschland sehr wichtig.|Waste separation is very important in Germany.|B1|
n|der|Hof|Höfe|courtyard; farm|Der Hof ist hinter dem Haus.|The courtyard is behind the house.|A2|
n|der|Dachboden|Dachböden|attic|Der Dachboden ist voller Kisten.|The attic is full of boxes.|B1|
n|die|Etage|Etagen|floor (level)|Wir wohnen in der dritten Etage.|We live on the third floor.|A2|
n|das|Hochhaus|Hochhäuser|high-rise building|Das Hochhaus hat 20 Stockwerke.|The high-rise has 20 floors.|A2|
n|das|Einfamilienhaus|Einfamilienhäuser|detached house|Das Einfamilienhaus hat einen Garten.|The detached house has a garden.|B1|
n|der|Altbau|Altbauten|old building|Der Altbau hat hohe Decken.|The old building has high ceilings.|B1|≠ der Neubau
n|der|Neubau|Neubauten|new building|Der Neubau ist gut isoliert.|The new building is well insulated.|B1|≠ der Altbau
n|die|Lage|Lagen|location|Die Lage ist perfekt.|The location is perfect.|A2|
n|die|Gegend|Gegenden|area|Die Gegend ist sehr ruhig.|The area is very quiet.|A2|
n|die|Nachbarschaft|Nachbarschaften|neighbourhood|Die Nachbarschaft ist sehr freundlich.|The neighbourhood is very friendly.|B1|
n|der|Quadratmeter|Quadratmeter|square metre|Die Wohnung hat 65 Quadratmeter.|The flat is 65 square metres.|A2|
n|die|Wohnfläche|Wohnflächen|living space|Die Wohnfläche ist 80 Quadratmeter.|The living space is 80 square metres.|B1|
n|die|Eigentumswohnung|Eigentumswohnungen|owner-occupied flat|Die Eigentumswohnung ist sehr teuer.|The flat for sale is very expensive.|B1|
n|die|Wohnungssuche|–|flat hunting|Die Wohnungssuche in München ist schwer.|Flat hunting in Munich is hard.|B1|
a||möbliert||furnished|Das Zimmer ist möbliert.|The room is furnished.|B1|≠ unmöbliert
a||unmöbliert||unfurnished|Die Wohnung wird unmöbliert vermietet.|The flat is let unfurnished.|B1|≠ möbliert
a||renoviert||renovated|Die Küche ist frisch renoviert.|The kitchen is freshly renovated.|B1|
a||zentral||central|Die Wohnung liegt sehr zentral.|The flat is very central.|A2|
a||feucht||damp, humid|Der Keller ist feucht.|The cellar is damp.|B1|≠ trocken
a||barrierefrei||step-free, accessible|Das Gebäude ist barrierefrei.|The building is step-free.|B1|
v||mieten||to rent|Wir mieten eine Wohnung in der Stadt.|We are renting a flat in town.|A2|≠ vermieten
v||vermieten||to let, to rent out|Er vermietet seine Wohnung an Studenten.|He lets his flat to students.|B1|≠ mieten
v||renovieren||to renovate|Wir renovieren das Bad.|We are renovating the bathroom.|B1|
v||streichen||to paint (walls)|Wir streichen die Wände weiß.|We are painting the walls white.|B1|
v||trennen||to separate|In Deutschland trennt man den Müll.|In Germany you separate the rubbish.|B1|
v||heizen||to heat|Im Winter heizen wir viel.|In winter we heat a lot.|B1|
v||lüften||to air (a room)|Bitte lüften Sie zweimal am Tag.|Please air the room twice a day.|B1|
v||klingeln||to ring (the bell)|Es klingelt an der Tür.|Someone is ringing at the door.|A2|
v||bohren||to drill|Am Sonntag darf man nicht bohren.|You're not allowed to drill on Sundays.|B1|
v||einrichten||to furnish|Wir richten die Wohnung neu ein.|We are furnishing the flat anew.|B1|
p||Ist die Wohnung noch frei?||Is the flat still available?|Guten Tag, ist die Wohnung noch frei?|Hello, is the flat still available?|A2|
p||Wie hoch ist die Miete?||How much is the rent?|Wie hoch ist die Miete mit Nebenkosten?|How much is the rent including utilities?|A2|
p||Sind Haustiere erlaubt?||Are pets allowed?|Ich habe eine Katze. Sind Haustiere erlaubt?|I have a cat. Are pets allowed?|B1|
p||Wann kann ich einziehen?||When can I move in?|Wann kann ich einziehen? – Ab dem ersten Mai.|When can I move in? – From the first of May.|A2|
`);
cat("time","Time & Calendar","Zeit & Kalender","📅",`
n|der|Montag|Montage|Monday|Am Montag fängt der Kurs an.|The course starts on Monday.|A1|
n|der|Dienstag|Dienstage|Tuesday|Am Dienstag gehe ich zum Arzt.|On Tuesday I'm going to the doctor.|A1|
n|der|Mittwoch|Mittwoche|Wednesday|Am Mittwoch habe ich frei.|On Wednesday I'm off.|A1|
n|der|Donnerstag|Donnerstage|Thursday|Am Donnerstag kommt meine Schwester.|My sister is coming on Thursday.|A1|
n|der|Freitag|Freitage|Friday|Am Freitag gehen wir in die Moschee.|On Friday we go to the mosque.|A1|
n|der|Samstag|Samstage|Saturday|Am Samstag kaufe ich ein.|On Saturday I go shopping.|A1|
n|der|Sonntag|Sonntage|Sunday|Am Sonntag sind die Geschäfte zu.|On Sunday the shops are closed.|A1|
n|der|Januar|–|January|Der Januar ist sehr kalt.|January is very cold.|A1|
n|der|Februar|–|February|Der Februar hat 28 Tage.|February has 28 days.|A1|
n|der|März|–|March|Im März wird es wärmer.|In March it gets warmer.|A1|
n|der|April|–|April|Im April regnet es oft.|In April it often rains.|A1|
n|der|Mai|–|May|Im Mai ist meine Hochzeit.|My wedding is in May.|A1|
n|der|Juni|–|June|Im Juni sind die Tage lang.|In June the days are long.|A1|
n|der|Juli|–|July|Im Juli fahren wir in den Urlaub.|In July we go on holiday.|A1|
n|der|August|–|August|Im August ist es sehr heiß.|In August it is very hot.|A1|
n|der|September|–|September|Im September beginnt die Schule.|School starts in September.|A1|
n|der|Oktober|–|October|Im Oktober werden die Blätter bunt.|In October the leaves turn colourful.|A1|
n|der|November|–|November|Der November ist oft grau.|November is often grey.|A1|
n|der|Dezember|–|December|Im Dezember gibt es Weihnachtsmärkte.|In December there are Christmas markets.|A1|
n|der|Frühling|Frühlinge|spring|Der Frühling ist meine Lieblingsjahreszeit.|Spring is my favourite season.|A1|
n|der|Sommer|Sommer|summer|Der Sommer war sehr heiß.|The summer was very hot.|A1|≠ der Winter
n|der|Herbst|Herbste|autumn|Im Herbst wird es früh dunkel.|In autumn it gets dark early.|A1|
n|der|Winter|Winter|winter|Der Winter in Chemnitz ist kalt.|Winter in Chemnitz is cold.|A1|≠ der Sommer
n|die|Jahreszeit|Jahreszeiten|season|Welche Jahreszeit magst du am liebsten?|Which season do you like best?|A2|
n|die|Sekunde|Sekunden|second|Eine Minute hat 60 Sekunden.|A minute has 60 seconds.|A1|
n|die|Minute|Minuten|minute|Der Bus kommt in fünf Minuten.|The bus comes in five minutes.|A1|
n|die|Stunde|Stunden|hour|Der Film dauert zwei Stunden.|The film lasts two hours.|A1|
n|die|Viertelstunde|Viertelstunden|quarter of an hour|Ich bin in einer Viertelstunde da.|I'll be there in a quarter of an hour.|A2|
n|der|Monat|Monate|month|Der Kurs dauert sechs Monate.|The course lasts six months.|A1|
n|das|Jahr|Jahre|year|Ich wohne seit drei Jahren hier.|I've lived here for three years.|A1|
n|das|Jahrzehnt|Jahrzehnte|decade|Das ist ein Jahrzehnt her.|That was a decade ago.|B1|
n|das|Jahrhundert|Jahrhunderte|century|Das Haus ist aus dem 19. Jahrhundert.|The house is from the 19th century.|B1|
n|das|Datum|Daten|date|Welches Datum ist heute?|What is the date today?|A1|
n|die|Uhrzeit|Uhrzeiten|time (on the clock)|Welche Uhrzeit passt Ihnen?|What time suits you?|A1|
n|der|Vormittag|Vormittage|morning (before noon)|Der Vormittag ist ruhig.|The morning is quiet.|A1|
n|der|Mittag|Mittage|midday, noon|Zu Mittag esse ich in der Kantine.|At midday I eat in the canteen.|A1|
n|der|Nachmittag|Nachmittage|afternoon|Am Nachmittag gehe ich spazieren.|In the afternoon I go for a walk.|A1|
n|die|Mitternacht|–|midnight|Um Mitternacht beginnt das neue Jahr.|At midnight the new year begins.|A2|
n|der|Feiertag|Feiertage|public holiday|Am Feiertag haben alle frei.|On the public holiday everyone is off.|A2|
n|der|Werktag|Werktage|working day|Die Lieferung dauert drei Werktage.|Delivery takes three working days.|B1|
n|der|Wochentag|Wochentage|day of the week|Welcher Wochentag ist heute?|What day of the week is it today?|A2|
n|die|Zukunft|–|future|Die Zukunft sieht gut aus.|The future looks good.|A2|≠ die Vergangenheit
n|die|Vergangenheit|–|past|Das ist Vergangenheit.|That's in the past.|B1|≠ die Zukunft
n|die|Gegenwart|–|present (time)|Wir leben in der Gegenwart.|We live in the present.|B1|
n|der|Moment|Momente|moment|Einen Moment, bitte!|One moment, please!|A1|
n|der|Augenblick|Augenblicke|moment, instant|Im Augenblick habe ich keine Zeit.|At the moment I don't have time.|B1|
n|das|Viertel|Viertel|quarter; district|Es ist Viertel nach drei.|It's quarter past three.|A1|
n|das|Weihnachten|–|Christmas|Weihnachten feiern wir mit Freunden.|We celebrate Christmas with friends.|A1|
n|das|Ostern|–|Easter|Ostern ist im April.|Easter is in April.|A1|
n|das|Silvester|–|New Year's Eve|Silvester gibt es ein Feuerwerk.|There are fireworks on New Year's Eve.|A2|
n|das|Neujahr|–|New Year's Day|Neujahr ist ein Feiertag.|New Year's Day is a public holiday.|A2|
n|der|Ramadan|–|Ramadan|Der Ramadan beginnt nächste Woche.|Ramadan begins next week.|A2|
n|das|Zuckerfest|–|Eid al-Fitr|Das Zuckerfest feiern wir mit der ganzen Familie.|We celebrate Eid al-Fitr with the whole family.|A2|
n|das|Opferfest|–|Eid al-Adha|Das Opferfest ist im Sommer.|Eid al-Adha is in summer.|B1|
n|der|Zeitpunkt|Zeitpunkte|point in time|Der Zeitpunkt ist schlecht.|The timing is bad.|B1|
n|die|Dauer|–|duration|Die Dauer der Reise ist fünf Stunden.|The duration of the trip is five hours.|B1|
n|der|Zeitraum|Zeiträume|period of time|Der Zeitraum ist zu kurz.|The period is too short.|B1|
a||monatlich||monthly|Die Miete zahle ich monatlich.|I pay the rent monthly.|B1|
a||jährlich||yearly, annual|Die Versicherung wird jährlich bezahlt.|The insurance is paid annually.|B1|
a||zukünftig||future|Meine zukünftige Frau kommt aus Lahore.|My future wife is from Lahore.|B1|
a||rechtzeitig||in time, on time|Bitte melden Sie sich rechtzeitig an.|Please register in time.|B1|
d||zurzeit||at the moment, currently|Zurzeit arbeite ich in Teilzeit.|At the moment I work part-time.|B1|
d||vorhin||a moment ago|Vorhin hat deine Mutter angerufen.|Your mother called a moment ago.|B1|
d||neulich||recently, the other day|Neulich war ich in Berlin.|I was in Berlin the other day.|B1|
d||inzwischen||meanwhile; by now|Inzwischen spreche ich gut Deutsch.|By now I speak good German.|B1|
d||rund um die Uhr||around the clock|Die Tankstelle ist rund um die Uhr geöffnet.|The petrol station is open around the clock.|B1|
p||Wie viel Uhr ist es?||What time is it?|Wie viel Uhr ist es? – Es ist acht Uhr.|What time is it? – It's eight o'clock.|A1|
p||Es ist Viertel nach drei.||It's quarter past three.|Wie spät ist es? – Es ist Viertel nach drei.|What time is it? – It's quarter past three.|A1|
p||Es ist Viertel vor acht.||It's quarter to eight.|Beeil dich, es ist schon Viertel vor acht!|Hurry up, it's already quarter to eight!|A1|
p||Es ist halb zehn.||It's half past nine.|Schon halb zehn? Ich muss los!|Half past nine already? I have to go!|A1|
p||Welcher Tag ist heute?||What day is it today?|Welcher Tag ist heute? – Heute ist Mittwoch.|What day is it today? – Today is Wednesday.|A1|
p||Den Wievielten haben wir heute?||What's the date today?|Den Wievielten haben wir heute? – Den dritten Mai.|What's the date today? – The third of May.|A2|
`);

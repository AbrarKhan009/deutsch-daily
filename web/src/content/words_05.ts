import { cat } from "./words";

// Batch 5 — Everyday Phrases (additions), Travel, Transport
cat("phrases","Everyday Phrases","Redewendungen","💬",`
p||Guten Abend!||Good evening!|Guten Abend, Herr Weber!|Good evening, Mr Weber!|A1|
p||Gute Nacht!||Good night!|Gute Nacht und schlaf gut!|Good night and sleep well!|A1|
p||Moin!||Hi! (northern Germany)|Moin! Alles klar bei dir?|Hi! Everything OK with you?|A2|
p||Grüß Gott!||Hello! (southern Germany, Austria)|Grüß Gott, was darf es sein?|Hello, what can I get you?|A2|
p||Wie heißen Sie?||What is your name? (formal)|Guten Tag! Wie heißen Sie?|Hello! What is your name?|A1|
p||Woher kommen Sie?||Where are you from? (formal)|Woher kommen Sie? – Aus Pakistan.|Where are you from? – From Pakistan.|A1|
p||Ich komme aus …||I come from …|Ich komme aus Pakistan, aus Karachi.|I come from Pakistan, from Karachi.|A1|
p||Ich wohne in …||I live in …|Ich wohne in Chemnitz.|I live in Chemnitz.|A1|
p||Wie alt bist du?||How old are you?|Wie alt bist du? – Ich bin 25.|How old are you? – I'm 25.|A1|
p||Ich bin … Jahre alt.||I am … years old.|Ich bin 36 Jahre alt.|I am 36 years old.|A1|
p||Sprechen Sie bitte langsamer.||Please speak more slowly.|Entschuldigung, sprechen Sie bitte langsamer.|Sorry, please speak more slowly.|A1|
p||Ich spreche nur ein bisschen Deutsch.||I only speak a little German.|Tut mir leid, ich spreche nur ein bisschen Deutsch.|Sorry, I only speak a little German.|A1|
p||Was bedeutet das?||What does that mean?|Was bedeutet das auf Englisch?|What does that mean in English?|A1|
p||Wie sagt man … auf Deutsch?||How do you say … in German?|Wie sagt man „bill“ auf Deutsch?|How do you say "bill" in German?|A1|
p||Wie schreibt man das?||How do you spell that?|Wie schreibt man das? Mit „ie“ oder „i“?|How do you spell that? With "ie" or "i"?|A1|
p||Kann ich Ihnen helfen?||Can I help you?|Guten Tag, kann ich Ihnen helfen?|Hello, can I help you?|A1|
p||Können Sie mir helfen?||Can you help me?|Entschuldigung, können Sie mir helfen?|Excuse me, can you help me?|A1|
p||Einen Moment, bitte.||One moment, please.|Einen Moment, bitte. Ich hole meinen Chef.|One moment, please. I'll get my boss.|A1|
p||Ich weiß es nicht.||I don't know.|Wo ist der Schlüssel? – Ich weiß es nicht.|Where is the key? – I don't know.|A1|
p||Das stimmt.||That's right.|Deutsch ist schwer. – Das stimmt.|German is difficult. – That's right.|A1|≠ Das stimmt nicht.
p||Das stimmt nicht.||That's not right.|Das stimmt nicht, ich war gestern hier.|That's not right, I was here yesterday.|A1|≠ Das stimmt.
p||Genau!||Exactly!|Also treffen wir uns um acht? – Genau!|So we meet at eight? – Exactly!|A1|
p||Ich bin dafür.||I'm in favour.|Wollen wir grillen? – Ich bin dafür!|Shall we have a barbecue? – I'm in favour!|B1|≠ Ich bin dagegen.
p||Ich bin dagegen.||I'm against it.|Ein neues Auto? Ich bin dagegen.|A new car? I'm against it.|B1|≠ Ich bin dafür.
p||Meiner Meinung nach …||In my opinion …|Meiner Meinung nach ist das zu teuer.|In my opinion that is too expensive.|B1|
p||Ich finde, …||I think …|Ich finde, der Film war super.|I think the film was great.|A2|
p||Ich glaube schon.||I think so.|Kommt er heute? – Ich glaube schon.|Is he coming today? – I think so.|A2|≠ Ich glaube nicht.
p||Ich glaube nicht.||I don't think so.|Regnet es heute? – Ich glaube nicht.|Is it raining today? – I don't think so.|A2|≠ Ich glaube schon.
p||Das ist mir egal.||I don't mind. / I don't care.|Pizza oder Döner? – Das ist mir egal.|Pizza or doner? – I don't mind.|A2|
p||Das macht nichts.||It doesn't matter.|Entschuldigung! – Das macht nichts.|Sorry! – It doesn't matter.|A1|
p||Es tut mir leid.||I'm sorry.|Es tut mir leid, ich bin zu spät.|I'm sorry, I'm late.|A1|
p||Keine Sorge!||Don't worry!|Keine Sorge, das schaffen wir!|Don't worry, we'll manage!|A2|
p||Viel Glück!||Good luck!|Morgen ist deine Prüfung? Viel Glück!|Your exam is tomorrow? Good luck!|A1|
p||Viel Spaß!||Have fun!|Ihr geht ins Kino? Viel Spaß!|You're going to the cinema? Have fun!|A1|
p||Herzlichen Glückwunsch!||Congratulations!|Herzlichen Glückwunsch zur neuen Stelle!|Congratulations on the new job!|A1|
p||Alles Gute zum Geburtstag!||Happy birthday!|Alles Gute zum Geburtstag, Ali!|Happy birthday, Ali!|A1|
p||Frohe Weihnachten!||Merry Christmas!|Frohe Weihnachten und schöne Feiertage!|Merry Christmas and happy holidays!|A1|
p||Frohes neues Jahr!||Happy New Year!|Frohes neues Jahr! Alles Gute für 2027!|Happy New Year! All the best for 2027!|A1|
p||Herzlich willkommen!||Welcome!|Herzlich willkommen in unserer Firma!|Welcome to our company!|A1|
p||Kommen Sie herein!||Come in! (formal)|Guten Tag, kommen Sie herein!|Hello, come in!|A2|
p||Setz dich!||Sit down!|Komm rein und setz dich!|Come in and sit down!|A2|
p||Mach's gut!||Take care!|Tschüss, mach's gut!|Bye, take care!|A2|
p||Bis bald!||See you soon!|Danke für alles. Bis bald!|Thanks for everything. See you soon!|A1|
p||Bis dann!||See you then!|Um acht am Bahnhof? Bis dann!|At eight at the station? See you then!|A1|
p||Bis gleich!||See you in a bit!|Ich bin in fünf Minuten da. Bis gleich!|I'll be there in five minutes. See you in a bit!|A1|
p||Schönen Tag noch!||Have a nice day!|Danke und schönen Tag noch!|Thank you and have a nice day!|A1|
p||Gleichfalls!||Same to you!|Schönes Wochenende! – Danke, gleichfalls!|Have a nice weekend! – Thanks, same to you!|A2|
p||Wie spät ist es?||What time is it?|Entschuldigung, wie spät ist es?|Excuse me, what time is it?|A1|
p||Wann treffen wir uns?||When shall we meet?|Wann treffen wir uns morgen?|When shall we meet tomorrow?|A1|
p||Hast du Zeit?||Do you have time?|Hast du am Samstag Zeit?|Do you have time on Saturday?|A1|
p||Hast du Lust?||Do you feel like it?|Ich gehe schwimmen. Hast du Lust?|I'm going swimming. Do you feel like it?|A2|
p||Gute Idee!||Good idea!|Wollen wir zusammen kochen? – Gute Idee!|Shall we cook together? – Good idea!|A1|
p||Klar!||Sure!|Kannst du mir helfen? – Klar!|Can you help me? – Sure!|A1|
p||Wirklich?||Really?|Ich habe im Lotto gewonnen. – Wirklich?|I've won the lottery. – Really?|A1|
p||Ach so!||I see! / Oh, right!|Der Laden ist heute zu. – Ach so!|The shop is closed today. – Oh, I see!|A2|
p||Oh nein!||Oh no!|Oh nein, ich habe den Bus verpasst!|Oh no, I've missed the bus!|A1|
p||Schade!||What a pity!|Du kannst nicht kommen? Schade!|You can't come? What a pity!|A1|
p||Super!||Great!|Wir haben die Wohnung bekommen! – Super!|We got the flat! – Great!|A1|
p||Moment mal!||Wait a minute!|Moment mal, das stimmt nicht!|Wait a minute, that's not right!|A2|
p||Vorsicht!||Careful! / Watch out!|Vorsicht, der Boden ist nass!|Careful, the floor is wet!|A1|
p||Hilfe!||Help!|Hilfe! Ich brauche einen Arzt!|Help! I need a doctor!|A1|
p||Ich habe mich verlaufen.||I'm lost.|Entschuldigung, ich habe mich verlaufen.|Excuse me, I'm lost.|A2|
p||Ist hier noch frei?||Is this seat free?|Entschuldigung, ist hier noch frei?|Excuse me, is this seat free?|A1|
p||Darf ich?||May I?|Darf ich? – Ja, bitte.|May I? – Yes, please.|A1|
p||Gern geschehen.||You're welcome.|Danke für die Hilfe! – Gern geschehen.|Thanks for the help! – You're welcome.|A2|
p||Nichts zu danken.||Don't mention it.|Vielen Dank! – Nichts zu danken.|Thank you very much! – Don't mention it.|A2|
p||Wie war dein Tag?||How was your day?|Hallo Schatz, wie war dein Tag?|Hi darling, how was your day?|A1|
p||Was ist los?||What's wrong? / What's up?|Du siehst traurig aus. Was ist los?|You look sad. What's wrong?|A2|
p||Was gibt's Neues?||What's new?|Hallo Ali! Was gibt's Neues?|Hi Ali! What's new?|A2|
p||Alles in Ordnung?||Is everything OK?|Du bist so still. Alles in Ordnung?|You're so quiet. Is everything OK?|A2|
p||Mir ist kalt.||I'm cold.|Kannst du das Fenster zumachen? Mir ist kalt.|Can you close the window? I'm cold.|A1|≠ Mir ist warm.
p||Mir ist warm.||I'm warm.|Mir ist warm, ich ziehe die Jacke aus.|I'm warm, I'm taking off my jacket.|A1|≠ Mir ist kalt.
p||Mir ist schlecht.||I feel sick.|Halt bitte an, mir ist schlecht.|Please stop, I feel sick.|A2|
p||Du bist dran.||It's your turn.|Ich habe gewürfelt, jetzt bist du dran.|I've rolled the dice, now it's your turn.|A2|
p||Wie geht es Ihnen?||How are you? (formal)|Guten Tag, Frau Klein! Wie geht es Ihnen?|Hello, Mrs Klein! How are you?|A1|
p||Sehr gut, danke.||Very well, thank you.|Wie geht's? – Sehr gut, danke.|How are you? – Very well, thank you.|A1|
p||Es geht.||So-so.|Wie geht's dir? – Es geht.|How are you? – So-so.|A1|
p||Nicht so gut.||Not so good.|Wie geht's? – Nicht so gut, ich bin krank.|How are you? – Not so good, I'm ill.|A1|
p||Auf geht's!||Let's go!|Alle fertig? Auf geht's!|Is everyone ready? Let's go!|A2|
p||Ich muss los.||I have to go.|Oh, schon so spät! Ich muss los.|Oh, it's so late already! I have to go.|A2|
p||Alles Gute!||All the best!|Alles Gute für die Zukunft!|All the best for the future!|A1|
p||Gesundheit!||Bless you! (after a sneeze)|Hatschi! – Gesundheit! – Danke.|Atishoo! – Bless you! – Thanks.|A1|
p||Noch einmal, bitte.||Once more, please.|Das habe ich nicht verstanden. Noch einmal, bitte.|I didn't understand that. Once more, please.|A1|
p||Ich bin neu hier.||I'm new here.|Hallo, ich bin neu hier. Ich heiße Abrar.|Hi, I'm new here. My name is Abrar.|A1|
p||Ich verstehe.||I understand.|Ach so, jetzt verstehe ich.|Oh, now I understand.|A1|
p||Kein Thema!||No problem! (casual)|Danke fürs Fahren! – Kein Thema!|Thanks for driving! – No problem!|B1|
p||Lass uns gehen!||Let's go!|Es ist spät. Lass uns gehen!|It's late. Let's go!|A2|
p||Echt?||Really? (casual)|Er hat gekündigt. – Echt?|He has quit. – Really?|A2|
p||Na und?||So what?|Ich bin zu spät. – Na und?|I'm late. – So what?|B1|
p||Ich habe keine Ahnung.||I have no idea.|Wann kommt der Bus? – Ich habe keine Ahnung.|When is the bus coming? – I have no idea.|A2|
p||Das ist nett von Ihnen.||That's kind of you.|Sie tragen meinen Koffer? Das ist nett von Ihnen.|You're carrying my suitcase? That's kind of you.|A2|
p||Wie war das Wochenende?||How was the weekend?|Guten Morgen! Wie war das Wochenende?|Good morning! How was the weekend?|A1|
p||Ich freue mich!||I'm happy! / I'm looking forward to it!|Du kommst zu Besuch? Ich freue mich!|You're coming to visit? I'm looking forward to it!|A2|
p||Bitte nicht!||Please don't!|Bitte nicht rauchen!|Please don't smoke!|A1|
p||Ruhe, bitte!||Quiet, please!|Ruhe, bitte! Der Film fängt an.|Quiet, please! The film is starting.|A2|
p||Viel Erfolg!||Good luck! (for success)|Viel Erfolg beim Vorstellungsgespräch!|Good luck at the interview!|A2|
`);
cat("travel","Travel","Reisen","✈️",`
n|die|Reise|Reisen|trip, journey|Die Reise nach Italien war toll.|The trip to Italy was great.|A1|
n|die|Ferien|PL|holidays (school)|Die Ferien beginnen im Juli.|The holidays start in July.|A1|
n|das|Hotel|Hotels|hotel|Das Hotel liegt direkt am Strand.|The hotel is right on the beach.|A1|
n|die|Reservierung|Reservierungen|reservation|Die Reservierung ist für zwei Personen.|The reservation is for two people.|A2|
n|der|Koffer|Koffer|suitcase|Der Koffer ist zu schwer.|The suitcase is too heavy.|A1|
n|das|Gepäck|–|luggage|Das Gepäck ist noch nicht da.|The luggage isn't here yet.|A2|
n|der|Rucksack|Rucksäcke|backpack|Der Rucksack ist sehr praktisch.|The backpack is very practical.|A2|
n|der|Flughafen|Flughäfen|airport|Der Flughafen ist weit weg.|The airport is far away.|A1|
n|der|Flug|Flüge|flight|Der Flug dauert acht Stunden.|The flight takes eight hours.|A1|
n|das|Flugzeug|Flugzeuge|aeroplane|Das Flugzeug landet um zehn.|The plane lands at ten.|A1|
n|das|Ticket|Tickets|ticket|Das Ticket habe ich online gekauft.|I bought the ticket online.|A1|
n|die|Bordkarte|Bordkarten|boarding pass|Die Bordkarte ist auf meinem Handy.|The boarding pass is on my phone.|A2|
n|der|Abflug|Abflüge|departure (flight)|Der Abflug ist um 14 Uhr.|Departure is at 2 pm.|A2|≠ die Landung
n|die|Landung|Landungen|landing|Die Landung war sehr ruhig.|The landing was very smooth.|B1|≠ der Abflug
n|der|Zoll|–|customs|Am Zoll muss man warten.|You have to wait at customs.|B1|
n|die|Grenze|Grenzen|border|Die Grenze zu Polen ist nah.|The border with Poland is close.|B1|
n|das|Ausland|–|abroad, foreign countries|Er arbeitet im Ausland.|He works abroad.|A2|≠ das Inland
n|das|Land|Länder|country; countryside|Deutschland ist ein schönes Land.|Germany is a beautiful country.|A1|
n|der|Tourist|Touristen|tourist (male)|Der Tourist macht viele Fotos.|The tourist takes lots of photos.|A2|
n|die|Touristin|Touristinnen|tourist (female)|Die Touristin fragt nach dem Weg.|The tourist asks for directions.|A2|
n|die|Sehenswürdigkeit|Sehenswürdigkeiten|sight, attraction|Die größte Sehenswürdigkeit ist der Dom.|The biggest sight is the cathedral.|A2|
n|der|Stadtplan|Stadtpläne|city map|Der Stadtplan ist kostenlos.|The city map is free.|A2|
n|der|Reiseführer|Reiseführer|travel guide (book)|Der Reiseführer empfiehlt das Museum.|The travel guide recommends the museum.|B1|
n|die|Jugendherberge|Jugendherbergen|youth hostel|Die Jugendherberge ist sehr billig.|The youth hostel is very cheap.|A2|
n|die|Pension|Pensionen|guesthouse, B&B|Die Pension ist klein und gemütlich.|The guesthouse is small and cosy.|B1|
n|der|Campingplatz|Campingplätze|campsite|Der Campingplatz liegt am See.|The campsite is by the lake.|A2|
n|das|Zelt|Zelte|tent|Das Zelt ist für vier Personen.|The tent is for four people.|A2|
n|der|Ausflug|Ausflüge|day trip, excursion|Der Ausflug nach Dresden war schön.|The trip to Dresden was nice.|A2|
n|das|Reisebüro|Reisebüros|travel agency|Das Reisebüro hat günstige Angebote.|The travel agency has cheap offers.|A2|
n|die|Pauschalreise|Pauschalreisen|package holiday|Die Pauschalreise ist inklusive Flug.|The package holiday includes the flight.|B1|
n|die|Stadtrundfahrt|Stadtrundfahrten|city tour|Die Stadtrundfahrt dauert zwei Stunden.|The city tour takes two hours.|B1|
n|die|Führung|Führungen|guided tour|Die Führung ist auf Englisch.|The guided tour is in English.|B1|
n|das|Souvenir|Souvenirs|souvenir|Das Souvenir ist für meine Mutter.|The souvenir is for my mother.|A2|
n|die|Postkarte|Postkarten|postcard|Die Postkarte ist aus Berlin.|The postcard is from Berlin.|A1|
n|das|Einzelzimmer|Einzelzimmer|single room|Das Einzelzimmer kostet 80 Euro.|The single room costs 80 euros.|A2|≠ das Doppelzimmer
n|das|Doppelzimmer|Doppelzimmer|double room|Das Doppelzimmer hat einen Balkon.|The double room has a balcony.|A2|≠ das Einzelzimmer
n|die|Rezeption|Rezeptionen|reception|Die Rezeption ist 24 Stunden geöffnet.|Reception is open 24 hours.|A2|
n|die|Halbpension|–|half board|Die Halbpension ist inklusive.|Half board is included.|B1|
n|die|Sonnencreme|Sonnencremes|sun cream|Die Sonnencreme ist im Koffer.|The sun cream is in the suitcase.|A2|
n|die|Sonnenbrille|Sonnenbrillen|sunglasses|Die Sonnenbrille ist neu.|The sunglasses are new.|A2|
n|die|Kamera|Kameras|camera|Die Kamera macht gute Fotos.|The camera takes good photos.|A2|
n|die|Botschaft|Botschaften|embassy; message|Die Botschaft ist in Berlin.|The embassy is in Berlin.|B1|
n|die|Sprache|Sprachen|language|Deutsch ist eine schöne Sprache.|German is a beautiful language.|A1|
n|der|Ausländer|Ausländer|foreigner (male)|Der Ausländer braucht ein Visum.|The foreigner needs a visa.|A2|
n|die|Heimat|–|home country, homeland|Meine Heimat ist Pakistan.|My home country is Pakistan.|B1|
n|das|Heimweh|–|homesickness|Am Anfang hatte ich oft Heimweh.|At the beginning I was often homesick.|B1|
n|die|Kultur|Kulturen|culture|Die Kultur ist hier ganz anders.|The culture is very different here.|A2|
n|das|Abenteuer|Abenteuer|adventure|Die Reise war ein echtes Abenteuer.|The trip was a real adventure.|B1|
n|die|Aussicht|Aussichten|view|Die Aussicht vom Turm ist toll.|The view from the tower is great.|B1|
n|die|Unterkunft|Unterkünfte|accommodation|Die Unterkunft ist schon gebucht.|The accommodation is already booked.|B1|
n|der|Aufenthalt|Aufenthalte|stay|Der Aufenthalt war sehr angenehm.|The stay was very pleasant.|B1|
n|die|Übernachtung|Übernachtungen|overnight stay|Eine Übernachtung kostet 60 Euro.|One night costs 60 euros.|A2|
a||ausgebucht||fully booked|Das Hotel ist leider ausgebucht.|Unfortunately the hotel is fully booked.|B1|
a||sehenswert||worth seeing|Die Altstadt ist sehr sehenswert.|The old town is well worth seeing.|B1|
a||inklusive||included|Das Frühstück ist inklusive.|Breakfast is included.|A2|
a||touristisch||touristy|Die Gegend ist sehr touristisch.|The area is very touristy.|B1|
v||buchen||to book|Ich buche den Flug online.|I am booking the flight online.|A2|
v||reservieren||to reserve|Ich möchte einen Tisch reservieren.|I would like to reserve a table.|A2|
v||übernachten||to stay overnight|Wir übernachten im Hotel.|We are staying overnight at the hotel.|A2|
v||besichtigen||to visit (a sight)|Wir besichtigen das Schloss.|We are visiting the castle.|A2|
v||landen||to land|Das Flugzeug landet pünktlich.|The plane lands on time.|A2|≠ starten
v||starten||to take off; to start|Das Flugzeug startet in zehn Minuten.|The plane takes off in ten minutes.|A2|≠ landen
v||einchecken||to check in|Wir checken um 15 Uhr ein.|We check in at 3 pm.|A2|≠ auschecken
v||auschecken||to check out|Bis wann müssen wir auschecken?|By when do we have to check out?|A2|≠ einchecken
v||verreisen||to go away (travelling)|Im Sommer verreisen wir.|In summer we are going away.|B1|
v||erleben||to experience|Wir haben viel erlebt.|We experienced a lot.|B1|
v||entdecken||to discover|Ich entdecke gern neue Städte.|I like discovering new cities.|B1|
v||zelten||to camp|Im Sommer zelten wir am See.|In summer we camp by the lake.|A2|
p||Gute Reise!||Have a good trip!|Tschüss und gute Reise!|Bye and have a good trip!|A1|
p||Ich habe ein Zimmer reserviert.||I have reserved a room.|Guten Abend, ich habe ein Zimmer reserviert.|Good evening, I have reserved a room.|A2|
p||Haben Sie noch ein Zimmer frei?||Do you have a room available?|Haben Sie noch ein Zimmer frei für heute Nacht?|Do you have a room available for tonight?|A2|
p||Ist das Frühstück inklusive?||Is breakfast included?|Ist das Frühstück im Preis inklusive?|Is breakfast included in the price?|A2|
p||Wie komme ich zum …?||How do I get to the …?|Entschuldigung, wie komme ich zum Bahnhof?|Excuse me, how do I get to the station?|A1|
`);
cat("transport","Transport","Verkehr","🚆",`
n|das|Auto|Autos|car|Das Auto steht in der Garage.|The car is in the garage.|A1|
n|der|Zug|Züge|train|Der Zug hat Verspätung.|The train is delayed.|A1|
n|die|Bahn|Bahnen|railway; train|Die Bahn ist heute pünktlich.|The train is on time today.|A1|
n|die|U-Bahn|U-Bahnen|underground, metro|Die U-Bahn fährt alle fünf Minuten.|The underground runs every five minutes.|A1|
n|die|S-Bahn|S-Bahnen|suburban train|Die S-Bahn fährt zum Flughafen.|The suburban train goes to the airport.|A2|
n|die|Straßenbahn|Straßenbahnen|tram|Die Straßenbahn hält vor dem Haus.|The tram stops in front of the house.|A1|
n|das|Taxi|Taxis|taxi|Das Taxi kommt in zehn Minuten.|The taxi is coming in ten minutes.|A1|
n|das|Fahrrad|Fahrräder|bicycle|Das Fahrrad ist neu.|The bicycle is new.|A1|
n|das|Motorrad|Motorräder|motorbike|Das Motorrad ist sehr laut.|The motorbike is very loud.|A2|
n|das|Schiff|Schiffe|ship|Das Schiff fährt nach Norwegen.|The ship goes to Norway.|A2|
n|die|Fähre|Fähren|ferry|Die Fähre fährt jede Stunde.|The ferry goes every hour.|B1|
n|der|Lkw|Lkw|lorry, truck|Der Lkw blockiert die Straße.|The lorry is blocking the road.|B1|
n|die|Haltestelle|Haltestellen|stop (bus, tram)|Die Haltestelle ist gleich da vorne.|The stop is just up ahead.|A1|
n|der|Bahnhof|Bahnhöfe|station|Der Bahnhof ist in der Stadtmitte.|The station is in the city centre.|A1|
n|der|Hauptbahnhof|Hauptbahnhöfe|main station|Der Hauptbahnhof ist sehr groß.|The main station is very big.|A1|
n|das|Gleis|Gleise|platform, track|Der Zug fährt von Gleis fünf ab.|The train leaves from platform five.|A1|
n|die|Fahrkarte|Fahrkarten|ticket (travel)|Die Fahrkarte kostet zehn Euro.|The ticket costs ten euros.|A1|
n|der|Fahrplan|Fahrpläne|timetable|Der Fahrplan hängt an der Haltestelle.|The timetable hangs at the stop.|A2|
n|der|Fahrkartenautomat|Fahrkartenautomaten|ticket machine|Der Fahrkartenautomat nimmt keine Scheine.|The ticket machine doesn't take notes.|A2|
n|die|Monatskarte|Monatskarten|monthly ticket|Die Monatskarte gilt für alle Busse.|The monthly ticket is valid for all buses.|A2|
n|das|Deutschlandticket|Deutschlandtickets|Germany-wide transport ticket|Das Deutschlandticket gilt im ganzen Land.|The Deutschlandticket is valid across the country.|A2|
n|die|Abfahrt|Abfahrten|departure|Die Abfahrt ist um 8:15 Uhr.|Departure is at 8:15.|A2|≠ die Ankunft
n|die|Ankunft|Ankünfte|arrival|Die Ankunft ist um 12 Uhr.|Arrival is at 12 o'clock.|A2|≠ die Abfahrt
n|die|Verspätung|Verspätungen|delay|Der Zug hat 20 Minuten Verspätung.|The train is 20 minutes late.|A2|
n|die|Ampel|Ampeln|traffic light|Die Ampel ist rot.|The traffic light is red.|A1|
n|die|Kreuzung|Kreuzungen|crossroads, junction|An der Kreuzung links abbiegen.|Turn left at the crossroads.|A2|
n|der|Verkehr|–|traffic|Der Verkehr ist morgens sehr stark.|The traffic is very heavy in the morning.|A2|
n|der|Stau|Staus|traffic jam|Der Stau ist zehn Kilometer lang.|The traffic jam is ten kilometres long.|A2|
n|der|Unfall|Unfälle|accident|Der Unfall war auf der Autobahn.|The accident was on the motorway.|A2|
n|der|Führerschein|Führerscheine|driving licence|Der Führerschein ist hier sehr teuer.|The driving licence is very expensive here.|A2|
n|die|Tankstelle|Tankstellen|petrol station|Die Tankstelle ist rund um die Uhr offen.|The petrol station is open around the clock.|A2|
n|das|Benzin|–|petrol|Das Benzin ist wieder teurer.|Petrol is more expensive again.|A2|
n|der|Parkplatz|Parkplätze|parking space; car park|Der Parkplatz ist kostenlos.|The car park is free.|A1|
n|das|Parkhaus|Parkhäuser|multi-storey car park|Das Parkhaus ist voll.|The car park is full.|B1|
n|die|Garage|Garagen|garage|Die Garage ist zu klein für das Auto.|The garage is too small for the car.|A2|
n|der|Fahrgast|Fahrgäste|passenger|Der Fahrgast hat keine Fahrkarte.|The passenger has no ticket.|B1|
n|der|Kontrolleur|Kontrolleure|ticket inspector|Der Kontrolleur prüft die Fahrkarten.|The inspector checks the tickets.|B1|
n|der|Sitzplatz|Sitzplätze|seat|Der Sitzplatz ist reserviert.|The seat is reserved.|A2|
n|der|Reifen|Reifen|tyre|Der Reifen ist platt.|The tyre is flat.|B1|
n|die|Panne|Pannen|breakdown|Das Auto hatte eine Panne.|The car broke down.|B1|
n|das|Navi|Navis|satnav|Das Navi zeigt den Weg.|The satnav shows the way.|A2|
n|der|Helm|Helme|helmet|Der Helm ist Pflicht.|The helmet is compulsory.|B1|
n|der|Radweg|Radwege|cycle path|Der Radweg führt am Fluss entlang.|The cycle path runs along the river.|A2|
n|der|Fußgänger|Fußgänger|pedestrian|Der Fußgänger wartet an der Ampel.|The pedestrian is waiting at the lights.|B1|
n|der|Zebrastreifen|Zebrastreifen|zebra crossing|Der Zebrastreifen ist vor der Schule.|The zebra crossing is in front of the school.|B1|
n|die|Autobahn|Autobahnen|motorway|Die Autobahn ist heute frei.|The motorway is clear today.|A2|
n|der|Kreisverkehr|Kreisverkehre|roundabout|Im Kreisverkehr nehmen Sie die zweite Ausfahrt.|At the roundabout take the second exit.|B1|
n|die|Geschwindigkeit|Geschwindigkeiten|speed|Die Geschwindigkeit ist hier begrenzt.|The speed is limited here.|B1|
n|die|Verbindung|Verbindungen|connection|Die Verbindung nach Berlin ist gut.|The connection to Berlin is good.|A2|
n|der|Anschluss|Anschlüsse|connection (train)|Ich habe den Anschluss verpasst.|I missed the connection.|B1|
n|die|Richtung|Richtungen|direction|Der Bus fährt in Richtung Zentrum.|The bus goes towards the centre.|A2|
n|die|Linie|Linien|line, route|Die Linie 5 fährt zum Bahnhof.|Line 5 goes to the station.|A2|
n|die|Endstation|Endstationen|last stop, terminus|Die Endstation ist am Flughafen.|The last stop is at the airport.|B1|
n|die|Umleitung|Umleitungen|diversion|Die Umleitung dauert länger.|The diversion takes longer.|B1|
n|die|Baustelle|Baustellen|roadworks, building site|Die Baustelle macht viel Lärm.|The building site makes a lot of noise.|B1|
n|die|Fahrt|Fahrten|journey, ride|Die Fahrt dauert eine Stunde.|The journey takes an hour.|A2|
n|die|Strecke|Strecken|route, distance|Die Strecke ist 300 Kilometer lang.|The route is 300 kilometres long.|B1|
a||verspätet||delayed|Der Flug ist verspätet.|The flight is delayed.|B1|
a||direkt||direct|Gibt es einen direkten Zug?|Is there a direct train?|A2|
v||parken||to park|Hier dürfen Sie nicht parken.|You are not allowed to park here.|A2|
v||tanken||to fill up (with fuel)|Ich muss noch tanken.|I still need to fill up.|A2|
v||überholen||to overtake|Hier darf man nicht überholen.|Overtaking is not allowed here.|B1|
v||bremsen||to brake|Der Fahrer bremst plötzlich.|The driver brakes suddenly.|B1|
v||halten||to stop; to hold|Hält dieser Zug in Zwickau?|Does this train stop in Zwickau?|A2|
v||verpassen||to miss (bus, train)|Ich habe den Bus verpasst.|I missed the bus.|A2|
v||mitfahren||to ride along, to get a lift|Kann ich bei dir mitfahren?|Can I get a lift with you?|A2|
v||ausfallen||to be cancelled|Der Zug fällt heute aus.|The train is cancelled today.|B1|
p||Eine Fahrkarte nach …, bitte.||A ticket to …, please.|Eine Fahrkarte nach Dresden, bitte.|A ticket to Dresden, please.|A1|
p||Wann fährt der nächste Zug nach …?||When is the next train to …?|Wann fährt der nächste Zug nach Leipzig?|When is the next train to Leipzig?|A1|
p||Hält dieser Bus am Bahnhof?||Does this bus stop at the station?|Entschuldigung, hält dieser Bus am Bahnhof?|Excuse me, does this bus stop at the station?|A2|
p||Einfach oder hin und zurück?||Single or return?|Einfach oder hin und zurück? – Hin und zurück, bitte.|Single or return? – Return, please.|A2|
`);

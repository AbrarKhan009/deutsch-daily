import { cat } from "./words";

// Batch 11 — City & Places, Hobbies & Free Time, Animals
cat("city","City & Places","Stadt & Orte","🏙️",`
n|die|Stadt|Städte|town, city|Die Stadt hat viele Parks.|The city has many parks.|A1|≠ das Dorf
n|das|Dorf|Dörfer|village|Das Dorf ist sehr klein.|The village is very small.|A1|≠ die Stadt
n|die|Großstadt|Großstädte|big city|Die Großstadt ist laut und hektisch.|The big city is loud and hectic.|A2|≠ die Kleinstadt
n|die|Kleinstadt|Kleinstädte|small town|Die Kleinstadt ist sehr ruhig.|The small town is very quiet.|A2|≠ die Großstadt
n|die|Hauptstadt|Hauptstädte|capital city|Die Hauptstadt von Deutschland ist Berlin.|The capital of Germany is Berlin.|A1|
n|die|Innenstadt|Innenstädte|city centre|Die Innenstadt ist am Samstag voll.|The city centre is full on Saturdays.|A2|
n|das|Zentrum|Zentren|centre|Das Zentrum ist zehn Minuten entfernt.|The centre is ten minutes away.|A1|
n|der|Stadtteil|Stadtteile|district (of a city)|Der Stadtteil ist sehr beliebt.|The district is very popular.|B1|
n|der|Stadtrand|Stadtränder|outskirts|Der Stadtrand ist ruhiger.|The outskirts are quieter.|B1|
n|der|Platz|Plätze|square; place, seat|Der Platz ist voller Menschen.|The square is full of people.|A1|
n|der|Marktplatz|Marktplätze|market square|Der Marktplatz ist sehr schön.|The market square is very beautiful.|A2|
n|der|Park|Parks|park|Der Park ist direkt hinter dem Haus.|The park is right behind the house.|A1|
n|der|Spielplatz|Spielplätze|playground|Der Spielplatz ist voller Kinder.|The playground is full of children.|A2|
n|die|Kirche|Kirchen|church|Die Kirche ist sehr alt.|The church is very old.|A1|
n|die|Moschee|Moscheen|mosque|Die Moschee ist nicht weit.|The mosque isn't far.|A1|
n|der|Dom|Dome|cathedral|Der Dom ist das Wahrzeichen der Stadt.|The cathedral is the city's landmark.|A2|
n|das|Museum|Museen|museum|Das Museum ist montags geschlossen.|The museum is closed on Mondays.|A1|
n|das|Theater|Theater|theatre|Das Theater spielt heute ein Drama.|The theatre is showing a drama today.|A1|
n|das|Kino|Kinos|cinema|Das Kino hat zehn Säle.|The cinema has ten screens.|A1|
n|die|Oper|Opern|opera house; opera|Die Oper ist ausverkauft.|The opera is sold out.|B1|
n|der|Zoo|Zoos|zoo|Der Zoo hat zwei Elefanten.|The zoo has two elephants.|A1|
n|das|Stadion|Stadien|stadium|Das Stadion ist voll.|The stadium is full.|A2|
n|das|Schwimmbad|Schwimmbäder|swimming pool|Das Schwimmbad ist im Sommer offen.|The swimming pool is open in summer.|A1|
n|das|Fitnessstudio|Fitnessstudios|gym|Das Fitnessstudio ist 24 Stunden offen.|The gym is open 24 hours.|A2|
n|die|Postfiliale|Postfilialen|post office|Die Postfiliale ist im Supermarkt.|The post office is in the supermarket.|A2|
n|die|Polizeiwache|Polizeiwachen|police station|Die Polizeiwache ist am Bahnhof.|The police station is at the train station.|B1|
n|die|Feuerwehr|Feuerwehren|fire brigade|Die Feuerwehr kommt sofort.|The fire brigade is coming right away.|A2|
n|die|Brücke|Brücken|bridge|Die Brücke führt über den Fluss.|The bridge leads over the river.|A2|
n|der|Turm|Türme|tower|Der Turm ist 100 Meter hoch.|The tower is 100 metres high.|A2|
n|das|Gebäude|Gebäude|building|Das Gebäude ist sehr modern.|The building is very modern.|A2|
n|das|Denkmal|Denkmäler|monument|Das Denkmal ist berühmt.|The monument is famous.|B1|
n|der|Brunnen|Brunnen|fountain; well|Der Brunnen steht in der Mitte des Platzes.|The fountain is in the middle of the square.|B1|
n|der|Friedhof|Friedhöfe|cemetery|Der Friedhof ist sehr ruhig.|The cemetery is very quiet.|B1|
n|der|Bürgersteig|Bürgersteige|pavement|Der Bürgersteig ist sehr schmal.|The pavement is very narrow.|B1|
n|die|Fußgängerzone|Fußgängerzonen|pedestrian zone|Die Fußgängerzone hat viele Geschäfte.|The pedestrian zone has many shops.|A2|
n|der|Weg|Wege|way, path|Der Weg zum Bahnhof ist kurz.|The way to the station is short.|A1|
n|die|Hausnummer|Hausnummern|house number|Die Hausnummer ist 12.|The house number is 12.|A1|
n|die|Postleitzahl|Postleitzahlen|postcode|Die Postleitzahl ist 09111.|The postcode is 09111.|A1|
n|die|Nähe|–|vicinity|Die Nähe zum Bahnhof ist praktisch.|Being close to the station is practical.|A2|
n|die|Umgebung|Umgebungen|surroundings, area|Die Umgebung ist sehr grün.|The surroundings are very green.|B1|
n|das|Industriegebiet|Industriegebiete|industrial area|Das Industriegebiet ist am Stadtrand.|The industrial area is on the outskirts.|B1|
n|das|Bundesland|Bundesländer|federal state|Sachsen ist ein Bundesland im Osten.|Saxony is a federal state in the east.|A2|
n|die|Metzgerei|Metzgereien|butcher's shop|Die Metzgerei verkauft Halal-Fleisch.|The butcher's sells halal meat.|A2|
n|der|Kiosk|Kioske|kiosk|Der Kiosk hat bis Mitternacht offen.|The kiosk is open until midnight.|A2|
n|der|Waschsalon|Waschsalons|launderette|Der Waschsalon ist um die Ecke.|The launderette is round the corner.|B1|
n|die|Reinigung|Reinigungen|dry cleaner's; cleaning|Der Anzug ist in der Reinigung.|The suit is at the dry cleaner's.|B1|
n|die|Synagoge|Synagogen|synagogue|Die Synagoge ist sehr alt.|The synagogue is very old.|B1|
n|das|Gefängnis|Gefängnisse|prison|Das Gefängnis ist außerhalb der Stadt.|The prison is outside the city.|B1|
n|das|Gericht|Gerichte|court; dish (meal)|Das Gericht entscheidet nächste Woche.|The court decides next week.|B1|
n|die|Messe|Messen|trade fair|Die Messe ist in Leipzig.|The trade fair is in Leipzig.|B1|
n|der|Hafen|Häfen|harbour, port|Der Hafen in Hamburg ist riesig.|The port in Hamburg is huge.|A2|
n|die|Burg|Burgen|castle (fortress)|Die Burg liegt auf einem Berg.|The castle is on a mountain.|A2|
n|die|Altstadt|Altstädte|old town|Die Altstadt ist sehr romantisch.|The old town is very romantic.|A2|
n|der|Bürger|Bürger|citizen|Der Bürger hat Rechte und Pflichten.|The citizen has rights and duties.|B1|
n|der|Bürgermeister|Bürgermeister|mayor (male)|Der Bürgermeister eröffnet das Fest.|The mayor opens the festival.|B1|
n|die|Bürgermeisterin|Bürgermeisterinnen|mayor (female)|Die Bürgermeisterin hält eine Rede.|The mayor gives a speech.|B1|
a||ländlich||rural|Die Gegend ist sehr ländlich.|The area is very rural.|B1|≠ städtisch
a||städtisch||urban; municipal|Das ist ein städtisches Schwimmbad.|That's a municipal swimming pool.|B1|≠ ländlich
a||historisch||historic(al)|Das Gebäude ist historisch.|The building is historic.|B1|
a||belebt||busy, lively|Die Straße ist sehr belebt.|The street is very busy.|B1|
v||sich auskennen||to know one's way around|Kennst du dich in Leipzig aus?|Do you know your way around Leipzig?|B1|
v||sich orientieren||to find one's way|In der neuen Stadt kann ich mich noch nicht orientieren.|I can't find my way around the new city yet.|B1|
v||überqueren||to cross|Überqueren Sie die Straße an der Ampel.|Cross the road at the lights.|B1|
v||entlanggehen||to walk along|Gehen Sie die Straße entlang.|Walk along the street.|B1|
p||Die zweite Straße links.||The second street on the left.|Wo ist die Post? – Die zweite Straße links.|Where is the post office? – The second street on the left.|A1|
p||Wo ist die nächste Apotheke?||Where is the nearest pharmacy?|Entschuldigung, wo ist die nächste Apotheke?|Excuse me, where is the nearest pharmacy?|A1|
p||Ist das weit von hier?||Is it far from here?|Der Bahnhof – ist das weit von hier?|The station – is it far from here?|A1|
p||Das ist gleich um die Ecke.||It's just round the corner.|Der Supermarkt? Das ist gleich um die Ecke.|The supermarket? It's just round the corner.|A2|
p||Gehen Sie immer geradeaus.||Keep going straight ahead.|Gehen Sie immer geradeaus bis zur Ampel.|Keep going straight ahead to the traffic lights.|A1|
`);
cat("hobbies","Hobbies & Free Time","Hobbys & Freizeit","⚽",`
n|das|Hobby|Hobbys|hobby|Mein Hobby ist Kochen.|My hobby is cooking.|A1|
n|der|Sport|–|sport|Sport ist gut für die Gesundheit.|Sport is good for your health.|A1|
n|der|Fußball|Fußbälle|football|Fußball ist in Deutschland sehr beliebt.|Football is very popular in Germany.|A1|
n|das|Tennis|–|tennis|Tennis spiele ich am Wochenende.|I play tennis at the weekend.|A1|
n|das|Tischtennis|–|table tennis|Tischtennis macht mir Spaß.|I enjoy table tennis.|A2|
n|der|Volleyball|–|volleyball|Volleyball spielen wir am Strand.|We play volleyball on the beach.|A2|
n|der|Basketball|–|basketball|Basketball ist sein Lieblingssport.|Basketball is his favourite sport.|A2|
n|das|Cricket|–|cricket|Cricket ist in Pakistan sehr beliebt.|Cricket is very popular in Pakistan.|A2|
n|das|Yoga|–|yoga|Yoga hilft mir beim Entspannen.|Yoga helps me relax.|A2|
n|das|Training|Trainings|training, practice|Das Training ist dienstags und donnerstags.|Training is on Tuesdays and Thursdays.|A2|
n|die|Mannschaft|Mannschaften|team (sport)|Die Mannschaft hat gewonnen.|The team won.|A2|
n|das|Spiel|Spiele|game, match|Das Spiel beginnt um 18 Uhr.|The match starts at 6 pm.|A1|
n|der|Spieler|Spieler|player (male)|Der Spieler hat zwei Tore geschossen.|The player scored two goals.|A2|
n|das|Tor|Tore|goal; gate|Das Tor war fantastisch!|The goal was fantastic!|A2|
n|der|Ball|Bälle|ball|Der Ball ist im Garten.|The ball is in the garden.|A1|
n|der|Verein|Vereine|club, association|Der Verein hat 300 Mitglieder.|The club has 300 members.|A2|
n|das|Mitglied|Mitglieder|member|Ich bin Mitglied im Fußballverein.|I'm a member of the football club.|B1|
n|die|Musik|–|music|Die Musik ist zu laut.|The music is too loud.|A1|
n|das|Lied|Lieder|song|Das Lied ist sehr schön.|The song is very beautiful.|A1|
n|das|Konzert|Konzerte|concert|Das Konzert war super.|The concert was great.|A1|
n|das|Instrument|Instrumente|instrument|Spielst du ein Instrument?|Do you play an instrument?|A2|
n|die|Gitarre|Gitarren|guitar|Die Gitarre ist neu.|The guitar is new.|A1|
n|das|Klavier|Klaviere|piano|Das Klavier steht im Wohnzimmer.|The piano is in the living room.|A2|
n|der|Film|Filme|film|Der Film war sehr spannend.|The film was very exciting.|A1|
n|die|Serie|Serien|series|Die Serie hat drei Staffeln.|The series has three seasons.|A2|
n|der|Roman|Romane|novel|Der Roman hat 500 Seiten.|The novel has 500 pages.|B1|
n|das|Videospiel|Videospiele|video game|Das Videospiel ist für Kinder ab zwölf.|The video game is for children aged twelve and up.|A2|
n|das|Brettspiel|Brettspiele|board game|Das Brettspiel spielen wir mit der Familie.|We play the board game with the family.|B1|
n|das|Schach|–|chess|Schach ist ein schwieriges Spiel.|Chess is a difficult game.|A2|
n|die|Wanderung|Wanderungen|hike|Die Wanderung dauert vier Stunden.|The hike takes four hours.|A2|
n|der|Tanz|Tänze|dance|Der Tanz ist sehr schwer.|The dance is very difficult.|A2|
n|der|Freizeitpark|Freizeitparks|theme park|Der Freizeitpark ist am Wochenende voll.|The theme park is full at the weekend.|B1|
n|das|Picknick|Picknicks|picnic|Das Picknick machen wir im Park.|We're having the picnic in the park.|A2|
n|das|Fernsehen|–|television|Das Fernsehen bringt heute ein Fußballspiel.|There's a football match on TV today.|A1|
n|die|Sendung|Sendungen|programme (TV, radio)|Die Sendung beginnt um 20 Uhr.|The programme starts at 8 pm.|A2|
n|das|Radio|Radios|radio|Das Radio ist zu laut.|The radio is too loud.|A1|
n|die|Zeitschrift|Zeitschriften|magazine|Die Zeitschrift erscheint jede Woche.|The magazine comes out every week.|A2|
n|der|Podcast|Podcasts|podcast|Der Podcast ist auf Deutsch.|The podcast is in German.|A2|
n|der|Eintritt|–|admission, entry|Der Eintritt kostet fünf Euro.|Admission costs five euros.|A2|
n|die|Eintrittskarte|Eintrittskarten|ticket (event)|Die Eintrittskarte ist online günstiger.|The ticket is cheaper online.|A2|
n|die|Veranstaltung|Veranstaltungen|event|Die Veranstaltung ist kostenlos.|The event is free.|B1|
n|die|Ausstellung|Ausstellungen|exhibition|Die Ausstellung ist sehr interessant.|The exhibition is very interesting.|B1|
n|das|Festival|Festivals|festival|Das Festival dauert drei Tage.|The festival lasts three days.|A2|
n|der|Wettbewerb|Wettbewerbe|competition|Der Wettbewerb ist für Kinder.|The competition is for children.|B1|
n|die|Meisterschaft|Meisterschaften|championship|Die Meisterschaft ist im Sommer.|The championship is in summer.|B1|
n|der|Fan|Fans|fan|Der Fan trägt ein Trikot.|The fan is wearing a jersey.|A2|
n|die|Freizeitbeschäftigung|Freizeitbeschäftigungen|leisure activity|Lesen ist meine liebste Freizeitbeschäftigung.|Reading is my favourite leisure activity.|B1|
v||wandern||to hike|Am Sonntag wandern wir im Erzgebirge.|On Sunday we're hiking in the Ore Mountains.|A1|
v||joggen||to jog|Ich jogge jeden Morgen im Park.|I jog in the park every morning.|A2|
v||Rad fahren||to cycle|Ich fahre gern Rad.|I like cycling.|A1|
v||angeln||to fish|Mein Vater angelt am See.|My father fishes at the lake.|B1|
v||zuschauen||to watch|Wir schauen beim Fußball zu.|We're watching the football.|A2|
v||trainieren||to train|Er trainiert dreimal pro Woche.|He trains three times a week.|A2|
v||entspannen||to relax|Am Wochenende entspanne ich.|At the weekend I relax.|B1|
v||faulenzen||to laze around|Im Urlaub faulenze ich nur.|On holiday I just laze around.|B1|
v||basteln||to do crafts|Die Kinder basteln Sterne.|The children are making stars.|B1|
v||stricken||to knit|Meine Oma strickt einen Schal.|My grandma is knitting a scarf.|B1|
a||aktiv||active|Sie ist sehr aktiv.|She is very active.|B1|
a||unterhaltsam||entertaining|Die Show war sehr unterhaltsam.|The show was very entertaining.|B1|
p||Was machst du in deiner Freizeit?||What do you do in your free time?|Was machst du in deiner Freizeit? – Ich spiele Cricket.|What do you do in your free time? – I play cricket.|A1|
p||Ich spiele gern Fußball.||I like playing football.|Ich spiele gern Fußball mit meinen Freunden.|I like playing football with my friends.|A1|
p||Wer hat gewonnen?||Who won?|Wer hat gestern gewonnen?|Who won yesterday?|A2|
p||Gehen wir ins Kino?||Shall we go to the cinema?|Es regnet. Gehen wir ins Kino?|It's raining. Shall we go to the cinema?|A1|
p||Ich bin Fan von …||I'm a fan of …|Ich bin Fan von Borussia Dortmund.|I'm a fan of Borussia Dortmund.|A2|
`);
cat("animals","Animals","Tiere","🐾",`
n|das|Tier|Tiere|animal|Das Tier ist sehr scheu.|The animal is very shy.|A1|
n|der|Hund|Hunde|dog|Der Hund bellt die ganze Nacht.|The dog barks all night.|A1|
n|die|Katze|Katzen|cat|Die Katze schläft auf dem Sofa.|The cat sleeps on the sofa.|A1|
n|der|Vogel|Vögel|bird|Der Vogel singt am Morgen.|The bird sings in the morning.|A1|
n|das|Pferd|Pferde|horse|Das Pferd ist sehr schnell.|The horse is very fast.|A1|
n|die|Kuh|Kühe|cow|Die Kuh gibt Milch.|The cow gives milk.|A1|
n|das|Schaf|Schafe|sheep|Das Schaf ist auf der Wiese.|The sheep is in the meadow.|A2|
n|die|Ziege|Ziegen|goat|Die Ziege frisst alles.|The goat eats everything.|A2|
n|das|Huhn|Hühner|chicken (animal)|Das Huhn legt jeden Tag ein Ei.|The chicken lays an egg every day.|A2|
n|der|Hahn|Hähne|rooster|Der Hahn kräht um fünf Uhr.|The rooster crows at five o'clock.|B1|
n|die|Ente|Enten|duck|Die Ente schwimmt im See.|The duck is swimming in the lake.|A2|
n|das|Schwein|Schweine|pig|Das Schwein lebt auf dem Bauernhof.|The pig lives on the farm.|A2|
n|die|Ratte|Ratten|rat|Die Ratte lebt im Keller.|The rat lives in the cellar.|B1|
n|der|Hase|Hasen|hare|Der Hase läuft über das Feld.|The hare runs across the field.|A2|
n|das|Kaninchen|Kaninchen|rabbit|Das Kaninchen frisst Karotten.|The rabbit eats carrots.|A2|
n|der|Bär|Bären|bear|Der Bär lebt im Wald.|The bear lives in the forest.|A2|
n|der|Löwe|Löwen|lion|Der Löwe ist der König der Tiere.|The lion is the king of the animals.|A2|
n|der|Tiger|Tiger|tiger|Der Tiger ist sehr gefährlich.|The tiger is very dangerous.|A2|
n|der|Elefant|Elefanten|elephant|Der Elefant ist sehr groß.|The elephant is very big.|A1|
n|der|Affe|Affen|monkey|Der Affe klettert auf den Baum.|The monkey climbs the tree.|A2|
n|die|Giraffe|Giraffen|giraffe|Die Giraffe hat einen langen Hals.|The giraffe has a long neck.|A2|
n|das|Kamel|Kamele|camel|Das Kamel lebt in der Wüste.|The camel lives in the desert.|A2|
n|der|Wolf|Wölfe|wolf|Der Wolf ist zurück in Sachsen.|The wolf is back in Saxony.|B1|
n|der|Fuchs|Füchse|fox|Der Fuchs ist sehr schlau.|The fox is very clever.|B1|
n|das|Reh|Rehe|deer|Das Reh steht am Waldrand.|The deer is standing at the edge of the forest.|B1|
n|das|Eichhörnchen|Eichhörnchen|squirrel|Das Eichhörnchen sammelt Nüsse.|The squirrel collects nuts.|B1|
n|der|Igel|Igel|hedgehog|Der Igel schläft im Winter.|The hedgehog sleeps in winter.|B1|
n|die|Biene|Bienen|bee|Die Biene macht Honig.|The bee makes honey.|A2|
n|die|Fliege|Fliegen|fly|Die Fliege nervt mich.|The fly is annoying me.|B1|
n|die|Mücke|Mücken|mosquito|Die Mücke hat mich gestochen.|The mosquito bit me.|B1|
n|die|Spinne|Spinnen|spider|Die Spinne ist im Bad.|The spider is in the bathroom.|A2|
n|die|Ameise|Ameisen|ant|Die Ameise ist sehr stark.|The ant is very strong.|B1|
n|der|Schmetterling|Schmetterlinge|butterfly|Der Schmetterling ist bunt.|The butterfly is colourful.|A2|
n|der|Frosch|Frösche|frog|Der Frosch sitzt am Teich.|The frog is sitting by the pond.|B1|
n|die|Schildkröte|Schildkröten|turtle, tortoise|Die Schildkröte ist 50 Jahre alt.|The tortoise is 50 years old.|B1|
n|der|Delfin|Delfine|dolphin|Der Delfin ist sehr intelligent.|The dolphin is very intelligent.|B1|
n|der|Wal|Wale|whale|Der Wal ist das größte Tier.|The whale is the largest animal.|B1|
n|der|Hai|Haie|shark|Der Hai schwimmt sehr schnell.|The shark swims very fast.|B1|
n|der|Papagei|Papageien|parrot|Der Papagei kann sprechen.|The parrot can talk.|B1|
n|die|Taube|Tauben|pigeon, dove|Die Taube sitzt auf dem Dach.|The pigeon is sitting on the roof.|B1|
n|der|Adler|Adler|eagle|Der Adler fliegt sehr hoch.|The eagle flies very high.|B1|
n|die|Eule|Eulen|owl|Die Eule jagt in der Nacht.|The owl hunts at night.|B1|
n|das|Haustier|Haustiere|pet|Das Haustier ist eine Katze.|The pet is a cat.|A2|
n|der|Tierarzt|Tierärzte|vet|Der Tierarzt impft den Hund.|The vet vaccinates the dog.|A2|
n|das|Tierheim|Tierheime|animal shelter|Das Tierheim sucht ein Zuhause für den Hund.|The shelter is looking for a home for the dog.|B1|
n|das|Futter|–|animal food|Das Futter ist für die Katze.|The food is for the cat.|B1|
n|der|Käfig|Käfige|cage|Der Käfig ist zu klein.|The cage is too small.|B1|
n|die|Leine|Leinen|lead, leash|Hunde müssen hier an die Leine.|Dogs must be on a lead here.|B1|
n|der|Bauernhof|Bauernhöfe|farm|Der Bauernhof hat viele Tiere.|The farm has many animals.|A2|
v||füttern||to feed|Die Kinder füttern die Enten.|The children are feeding the ducks.|A2|
v||bellen||to bark|Der Hund bellt laut.|The dog barks loudly.|B1|
v||beißen||to bite|Beißt der Hund?|Does the dog bite?|B1|
v||streicheln||to stroke, to pet|Darf ich die Katze streicheln?|May I stroke the cat?|B1|
v||Gassi gehen||to walk the dog|Ich gehe jeden Abend mit dem Hund Gassi.|I walk the dog every evening.|B1|
a||wild||wild|Das ist ein wildes Tier.|That is a wild animal.|B1|≠ zahm
a||zahm||tame|Das Pferd ist sehr zahm.|The horse is very tame.|B1|≠ wild
a||niedlich||cute|Der kleine Hund ist so niedlich!|The little dog is so cute!|B1|
`);

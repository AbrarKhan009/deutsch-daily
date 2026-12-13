import { cat } from "./words";

// Batch 8 — Weather & Nature, Kitchen & Household, Clothes, Colours & Shapes
cat("weather","Weather & Nature","Wetter & Natur","🌦️",`
n|die|Sonne|Sonnen|sun|Die Sonne scheint heute.|The sun is shining today.|A1|
n|der|Regen|–|rain|Der Regen hört nicht auf.|The rain won't stop.|A1|
n|der|Schnee|–|snow|Der Schnee ist sehr tief.|The snow is very deep.|A1|
n|der|Wind|Winde|wind|Der Wind ist sehr stark.|The wind is very strong.|A1|
n|die|Wolke|Wolken|cloud|Die Wolke sieht aus wie ein Herz.|The cloud looks like a heart.|A1|
n|das|Gewitter|Gewitter|thunderstorm|Das Gewitter kommt am Abend.|The thunderstorm is coming in the evening.|A2|
n|der|Blitz|Blitze|lightning|Der Blitz war sehr hell.|The lightning was very bright.|B1|
n|der|Donner|–|thunder|Der Donner war sehr laut.|The thunder was very loud.|B1|
n|der|Nebel|–|fog|Der Nebel ist heute dicht.|The fog is thick today.|A2|
n|das|Glatteis|–|black ice|Das Glatteis ist sehr gefährlich.|Black ice is very dangerous.|B1|
n|der|Sturm|Stürme|storm|Der Sturm hat Bäume umgeworfen.|The storm knocked trees over.|A2|
n|die|Temperatur|Temperaturen|temperature|Die Temperatur liegt bei null Grad.|The temperature is around zero degrees.|A2|
n|das|Grad|–|degree|Heute sind es 30 Grad.|It's 30 degrees today.|A1|
n|die|Hitze|–|heat|Die Hitze ist kaum auszuhalten.|The heat is almost unbearable.|A2|≠ die Kälte
n|die|Kälte|–|cold|Die Kälte ist im Januar am schlimmsten.|The cold is worst in January.|A2|≠ die Hitze
n|das|Klima|–|climate|Das Klima in Deutschland ist mild.|The climate in Germany is mild.|A2|
n|die|Wettervorhersage|Wettervorhersagen|weather forecast|Die Wettervorhersage sagt Regen.|The weather forecast says rain.|A2|
n|der|Himmel|–|sky|Der Himmel ist blau.|The sky is blue.|A1|
n|die|Luft|–|air|Die Luft ist hier sehr frisch.|The air is very fresh here.|A2|
n|die|Natur|–|nature|Die Natur ist hier wunderschön.|The nature here is beautiful.|A2|
n|die|Umwelt|–|environment|Die Umwelt ist uns wichtig.|The environment is important to us.|A2|
n|der|Baum|Bäume|tree|Der Baum ist sehr alt.|The tree is very old.|A1|
n|die|Blume|Blumen|flower|Die Blume riecht gut.|The flower smells nice.|A1|
n|das|Blatt|Blätter|leaf; sheet (of paper)|Das Blatt ist gelb.|The leaf is yellow.|A2|
n|das|Gras|Gräser|grass|Das Gras ist nass.|The grass is wet.|A2|
n|der|Wald|Wälder|forest|Der Wald ist sehr groß.|The forest is very big.|A1|
n|die|Wiese|Wiesen|meadow|Die Kinder spielen auf der Wiese.|The children play in the meadow.|A2|
n|der|Berg|Berge|mountain|Der Berg ist 2000 Meter hoch.|The mountain is 2,000 metres high.|A1|
n|der|Hügel|Hügel|hill|Der Hügel ist nicht sehr hoch.|The hill isn't very high.|B1|
n|der|Fluss|Flüsse|river|Der Fluss fließt durch die Stadt.|The river flows through the city.|A1|
n|der|See|Seen|lake|Der See ist im Sommer warm.|The lake is warm in summer.|A1|
n|das|Meer|Meere|sea|Das Meer ist ganz ruhig.|The sea is very calm.|A1|
n|der|Strand|Strände|beach|Der Strand ist voller Menschen.|The beach is full of people.|A1|
n|die|Küste|Küsten|coast|Die Küste ist sehr schön.|The coast is very beautiful.|B1|
n|die|Insel|Inseln|island|Die Insel liegt in der Nordsee.|The island is in the North Sea.|A2|
n|der|Sand|–|sand|Der Sand ist heiß.|The sand is hot.|A2|
n|der|Stein|Steine|stone|Der Stein ist sehr schwer.|The stone is very heavy.|A2|
n|die|Erde|–|earth; soil|Die Erde dreht sich um die Sonne.|The earth turns around the sun.|A2|
n|die|Welt|Welten|world|Die Welt ist klein.|It's a small world.|A2|
n|der|Mond|Monde|moon|Der Mond ist heute voll.|The moon is full tonight.|A2|
n|der|Stern|Sterne|star|Der Stern leuchtet hell.|The star shines brightly.|A2|
n|das|Feuer|Feuer|fire|Das Feuer ist aus.|The fire is out.|A2|
n|die|Pflanze|Pflanzen|plant|Die Pflanze braucht viel Licht.|The plant needs a lot of light.|A2|
n|die|Landschaft|Landschaften|landscape|Die Landschaft im Erzgebirge ist toll.|The landscape in the Ore Mountains is great.|B1|
n|der|Regenbogen|Regenbögen|rainbow|Der Regenbogen ist wunderschön.|The rainbow is beautiful.|B1|
n|der|Sonnenaufgang|Sonnenaufgänge|sunrise|Der Sonnenaufgang ist um sechs Uhr.|Sunrise is at six o'clock.|B1|≠ der Sonnenuntergang
n|der|Sonnenuntergang|Sonnenuntergänge|sunset|Der Sonnenuntergang am Meer ist toll.|The sunset at the sea is great.|B1|≠ der Sonnenaufgang
n|der|Umweltschutz|–|environmental protection|Der Umweltschutz geht alle an.|Environmental protection concerns everyone.|B1|
n|der|Klimawandel|–|climate change|Der Klimawandel ist ein großes Problem.|Climate change is a big problem.|B1|
n|die|Energie|Energien|energy|Die Energie kommt aus Wind und Sonne.|The energy comes from wind and sun.|B1|
n|der|Schatten|Schatten|shade, shadow|Wir sitzen im Schatten.|We are sitting in the shade.|A2|
n|der|Frost|Fröste|frost|Der Frost hat die Blumen kaputt gemacht.|The frost has damaged the flowers.|B1|
a||sonnig||sunny|Morgen wird es sonnig.|Tomorrow will be sunny.|A1|≠ regnerisch
a||regnerisch||rainy|Der Herbst ist oft regnerisch.|Autumn is often rainy.|A2|≠ sonnig
a||bewölkt||cloudy|Heute ist es bewölkt.|It's cloudy today.|A2|≠ wolkenlos
a||wolkenlos||cloudless|Der Himmel ist wolkenlos.|The sky is cloudless.|B1|≠ bewölkt
a||windig||windy|Am Meer ist es oft windig.|It's often windy at the sea.|A1|
a||neblig||foggy|Am Morgen ist es neblig.|It's foggy in the morning.|A2|
a||stürmisch||stormy|Das Wetter ist stürmisch.|The weather is stormy.|B1|
a||mild||mild|Der Winter war sehr mild.|The winter was very mild.|B1|≠ scharf
a||schwül||humid, muggy|Heute ist es sehr schwül.|It's very muggy today.|B1|
a||umweltfreundlich||environmentally friendly|Das Fahrrad ist umweltfreundlich.|The bicycle is environmentally friendly.|B1|
v||regnen||to rain|Es regnet seit Stunden.|It's been raining for hours.|A1|
v||schneien||to snow|Es schneit!|It's snowing!|A1|
v||scheinen||to shine; to seem|Die Sonne scheint.|The sun is shining.|A1|
v||wehen||to blow (wind)|Der Wind weht kalt.|The wind blows cold.|B1|
v||blitzen||to flash (lightning)|Es blitzt und donnert.|There's thunder and lightning.|B1|
v||gießen||to water (plants); to pour|Ich gieße die Blumen.|I'm watering the flowers.|A2|
v||pflanzen||to plant|Wir pflanzen einen Baum.|We are planting a tree.|B1|
v||schützen||to protect|Wir müssen die Umwelt schützen.|We must protect the environment.|B1|
v||recyceln||to recycle|Wir recyceln Glas und Papier.|We recycle glass and paper.|B1|
p||Wie ist das Wetter?||What's the weather like?|Wie ist das Wetter in Karachi?|What's the weather like in Karachi?|A1|
p||Es sind 20 Grad.||It's 20 degrees.|Heute sind es 20 Grad und sonnig.|Today it's 20 degrees and sunny.|A1|
p||Was für ein schönes Wetter!||What lovely weather!|Was für ein schönes Wetter! Lass uns rausgehen.|What lovely weather! Let's go out.|A2|
p||Es ist glatt draußen.||It's slippery outside.|Fahr vorsichtig, es ist glatt draußen.|Drive carefully, it's slippery outside.|B1|
`);
cat("kitchen","Kitchen & Household","Küche & Haushalt","🍳",`
n|der|Kühlschrank|Kühlschränke|fridge|Der Kühlschrank ist fast leer.|The fridge is almost empty.|A1|
n|der|Herd|Herde|cooker, stove|Der Herd ist noch heiß.|The cooker is still hot.|A2|
n|der|Backofen|Backöfen|oven|Der Backofen braucht zehn Minuten zum Vorheizen.|The oven needs ten minutes to preheat.|A2|
n|die|Mikrowelle|Mikrowellen|microwave|Die Mikrowelle ist kaputt.|The microwave is broken.|A2|
n|die|Spülmaschine|Spülmaschinen|dishwasher|Die Spülmaschine ist voll.|The dishwasher is full.|A2|
n|die|Waschmaschine|Waschmaschinen|washing machine|Die Waschmaschine steht im Bad.|The washing machine is in the bathroom.|A2|
n|der|Trockner|Trockner|tumble dryer|Der Trockner ist sehr laut.|The dryer is very loud.|B1|
n|der|Staubsauger|Staubsauger|vacuum cleaner|Der Staubsauger ist im Schrank.|The vacuum cleaner is in the cupboard.|A2|
n|das|Bügeleisen|Bügeleisen|iron|Das Bügeleisen ist heiß.|The iron is hot.|B1|
n|der|Topf|Töpfe|pot, saucepan|Der Topf ist zu klein.|The pot is too small.|A2|
n|die|Pfanne|Pfannen|frying pan|Die Pfanne ist sehr heiß.|The pan is very hot.|A2|
n|der|Deckel|Deckel|lid|Der Deckel passt nicht.|The lid doesn't fit.|B1|
n|der|Wasserkocher|Wasserkocher|kettle|Der Wasserkocher ist schnell.|The kettle is fast.|A2|
n|die|Kaffeemaschine|Kaffeemaschinen|coffee machine|Die Kaffeemaschine ist neu.|The coffee machine is new.|A2|
n|der|Toaster|Toaster|toaster|Der Toaster ist kaputt.|The toaster is broken.|A2|
n|das|Schneidebrett|Schneidebretter|chopping board|Das Schneidebrett ist aus Holz.|The chopping board is made of wood.|B1|
n|das|Geschirr|–|dishes, crockery|Das Geschirr ist noch schmutzig.|The dishes are still dirty.|A2|
n|das|Besteck|–|cutlery|Das Besteck liegt in der Schublade.|The cutlery is in the drawer.|A2|
n|die|Serviette|Servietten|napkin|Die Serviette liegt neben dem Teller.|The napkin is next to the plate.|A2|
n|die|Tischdecke|Tischdecken|tablecloth|Die Tischdecke ist weiß.|The tablecloth is white.|B1|
n|die|Spüle|Spülen|kitchen sink|Die Spüle ist voll mit Geschirr.|The sink is full of dishes.|B1|
n|der|Wasserhahn|Wasserhähne|tap|Der Wasserhahn tropft.|The tap is dripping.|B1|
n|die|Schublade|Schubladen|drawer|Die Schublade klemmt.|The drawer is stuck.|B1|
n|der|Mülleimer|Mülleimer|bin|Der Mülleimer ist unter der Spüle.|The bin is under the sink.|A2|
n|der|Müllbeutel|Müllbeutel|bin bag|Der Müllbeutel ist voll.|The bin bag is full.|B1|
n|das|Spülmittel|Spülmittel|washing-up liquid|Das Spülmittel ist alle.|The washing-up liquid is used up.|B1|
n|das|Waschmittel|Waschmittel|washing powder|Das Waschmittel riecht gut.|The washing powder smells nice.|B1|
n|der|Schwamm|Schwämme|sponge|Der Schwamm ist alt.|The sponge is old.|B1|
n|der|Besen|Besen|broom|Der Besen steht in der Ecke.|The broom is in the corner.|B1|
n|der|Eimer|Eimer|bucket|Der Eimer ist voll Wasser.|The bucket is full of water.|B1|
n|das|Handtuch|Handtücher|towel|Das Handtuch ist nass.|The towel is wet.|A2|
n|die|Seife|Seifen|soap|Die Seife riecht nach Rosen.|The soap smells of roses.|A2|
n|das|Shampoo|Shampoos|shampoo|Das Shampoo ist fast leer.|The shampoo is almost empty.|A2|
n|die|Zahnbürste|Zahnbürsten|toothbrush|Die Zahnbürste ist neu.|The toothbrush is new.|A2|
n|die|Zahnpasta|Zahnpasten|toothpaste|Die Zahnpasta ist alle.|The toothpaste is used up.|A2|
n|das|Toilettenpapier|–|toilet paper|Das Toilettenpapier ist im Schrank.|The toilet paper is in the cupboard.|A2|
n|das|Taschentuch|Taschentücher|tissue, handkerchief|Hast du ein Taschentuch?|Do you have a tissue?|A2|
n|die|Kerze|Kerzen|candle|Die Kerze brennt.|The candle is burning.|A2|
n|das|Streichholz|Streichhölzer|match|Das Streichholz ist nass.|The match is wet.|B1|
n|das|Feuerzeug|Feuerzeuge|lighter|Das Feuerzeug funktioniert nicht.|The lighter isn't working.|B1|
n|die|Schere|Scheren|scissors|Die Schere ist sehr scharf.|The scissors are very sharp.|A2|
n|die|Nadel|Nadeln|needle|Die Nadel ist sehr klein.|The needle is very small.|B1|
n|der|Hammer|Hämmer|hammer|Der Hammer liegt im Keller.|The hammer is in the cellar.|B1|
n|der|Nagel|Nägel|nail|Der Nagel ist zu kurz.|The nail is too short.|B1|
n|die|Schraube|Schrauben|screw|Die Schraube ist locker.|The screw is loose.|B1|
n|die|Leiter|Leitern|ladder|Die Leiter ist im Keller.|The ladder is in the cellar.|B1|
n|die|Taschenlampe|Taschenlampen|torch|Die Taschenlampe braucht neue Batterien.|The torch needs new batteries.|B1|
n|der|Kleiderbügel|Kleiderbügel|coat hanger|Der Kleiderbügel ist aus Holz.|The coat hanger is made of wood.|B1|
n|die|Kiste|Kisten|box, crate|Die Kiste ist voller Bücher.|The box is full of books.|A2|
n|der|Karton|Kartons|cardboard box|Der Karton ist leer.|The box is empty.|A2|
n|der|Föhn|Föhne|hairdryer|Der Föhn ist im Bad.|The hairdryer is in the bathroom.|B1|
n|der|Haushalt|Haushalte|household; housework|Der Haushalt macht viel Arbeit.|The housework is a lot of work.|B1|
n|die|Hausarbeit|–|housework|Die Hausarbeit teilen wir uns.|We share the housework.|B1|
n|die|Ordnung|–|order, tidiness|Ordnung ist mir wichtig.|Tidiness is important to me.|B1|
n|der|Staub|–|dust|Der Staub liegt überall.|There is dust everywhere.|B1|
v||spülen||to wash up; to rinse|Ich spüle das Geschirr.|I'm washing the dishes.|A2|
v||abtrocknen||to dry (dishes)|Kannst du bitte abtrocknen?|Can you dry up, please?|B1|
v||bügeln||to iron|Ich bügle meine Hemden.|I'm ironing my shirts.|B1|
v||staubsaugen||to vacuum|Am Samstag sauge ich Staub.|On Saturday I vacuum.|B1|
v||wischen||to wipe, to mop|Ich wische den Boden.|I'm mopping the floor.|B1|
v||fegen||to sweep|Er fegt die Straße.|He sweeps the street.|B1|
v||aufhängen||to hang up|Ich hänge die Wäsche auf.|I'm hanging up the washing.|B1|
v||aufwärmen||to warm up, to reheat|Ich wärme das Essen in der Mikrowelle auf.|I'm reheating the food in the microwave.|B1|
v||umrühren||to stir|Bitte die Suppe ab und zu umrühren.|Please stir the soup now and then.|B1|
v||schälen||to peel|Ich schäle die Kartoffeln.|I'm peeling the potatoes.|B1|
`);
cat("clothes","Clothes","Kleidung","👕",`
n|das|Kleid|Kleider|dress|Das Kleid ist sehr elegant.|The dress is very elegant.|A1|
n|der|Rock|Röcke|skirt|Der Rock ist zu kurz.|The skirt is too short.|A1|
n|das|T-Shirt|T-Shirts|T-shirt|Das T-Shirt ist aus Baumwolle.|The T-shirt is made of cotton.|A1|
n|der|Pullover|Pullover|jumper, sweater|Der Pullover ist schön warm.|The jumper is nice and warm.|A1|
n|die|Bluse|Blusen|blouse|Die Bluse ist weiß.|The blouse is white.|A1|
n|der|Mantel|Mäntel|coat|Der Mantel ist für den Winter.|The coat is for the winter.|A1|
n|der|Anzug|Anzüge|suit|Der Anzug ist für die Hochzeit.|The suit is for the wedding.|A2|
n|die|Krawatte|Krawatten|tie|Die Krawatte passt nicht zum Hemd.|The tie doesn't go with the shirt.|A2|
n|der|Gürtel|Gürtel|belt|Der Gürtel ist zu lang.|The belt is too long.|A2|
n|die|Socke|Socken|sock|Die Socke hat ein Loch.|The sock has a hole.|A1|
n|die|Strumpfhose|Strumpfhosen|tights|Die Strumpfhose ist schwarz.|The tights are black.|B1|
n|die|Unterwäsche|–|underwear|Die Unterwäsche ist im Schrank.|The underwear is in the wardrobe.|A2|
n|der|Schlafanzug|Schlafanzüge|pyjamas|Der Schlafanzug ist neu.|The pyjamas are new.|A2|
n|der|Badeanzug|Badeanzüge|swimsuit|Der Badeanzug ist blau.|The swimsuit is blue.|A2|
n|die|Badehose|Badehosen|swimming trunks|Die Badehose ist im Rucksack.|The swimming trunks are in the backpack.|A2|
n|die|Mütze|Mützen|woolly hat, cap|Die Mütze ist schön warm.|The hat is nice and warm.|A1|
n|der|Hut|Hüte|hat|Der Hut steht dir gut.|The hat suits you.|A2|
n|der|Schal|Schals|scarf|Der Schal ist aus Wolle.|The scarf is made of wool.|A1|
n|der|Handschuh|Handschuhe|glove|Der Handschuh ist weg.|The glove is gone.|A2|
n|der|Stiefel|Stiefel|boot|Der Stiefel ist zu eng.|The boot is too tight.|A2|
n|die|Sandale|Sandalen|sandal|Die Sandalen sind bequem.|The sandals are comfortable.|A2|
n|der|Turnschuh|Turnschuhe|trainer, sneaker|Der Turnschuh ist schmutzig.|The trainer is dirty.|A2|
n|der|Hausschuh|Hausschuhe|slipper|Die Hausschuhe stehen im Flur.|The slippers are in the hallway.|A2|
n|das|Kopftuch|Kopftücher|headscarf|Das Kopftuch ist aus Seide.|The headscarf is made of silk.|A2|
n|die|Jeans|Jeans|jeans|Die Jeans ist zu lang.|The jeans are too long.|A1|
n|die|Handtasche|Handtaschen|handbag|Die Handtasche ist aus Leder.|The handbag is made of leather.|A2|
n|der|Ring|Ringe|ring|Der Ring ist aus Gold.|The ring is made of gold.|A2|
n|die|Kette|Ketten|necklace; chain|Die Kette ist ein Geschenk.|The necklace is a present.|A2|
n|der|Ohrring|Ohrringe|earring|Der Ohrring ist verloren.|The earring is lost.|B1|
n|der|Knopf|Knöpfe|button|Der Knopf ist ab.|The button has come off.|A2|
n|der|Reißverschluss|Reißverschlüsse|zip|Der Reißverschluss ist kaputt.|The zip is broken.|B1|
n|der|Stoff|Stoffe|fabric, material|Der Stoff ist sehr weich.|The fabric is very soft.|B1|
n|die|Baumwolle|–|cotton|Die Baumwolle kommt aus Ägypten.|The cotton comes from Egypt.|B1|
n|die|Wolle|–|wool|Die Wolle kratzt.|The wool is scratchy.|B1|
n|das|Leder|–|leather|Das Leder ist echt.|The leather is real.|B1|
n|die|Mode|Moden|fashion|Die Mode ändert sich schnell.|Fashion changes quickly.|A2|
n|die|Kleidergröße|Kleidergrößen|clothing size|Welche Kleidergröße haben Sie?|What clothing size are you?|A2|
a||gestreift||striped|Das Hemd ist blau-weiß gestreift.|The shirt is blue and white striped.|B1|
a||kariert||checked|Er trägt ein kariertes Hemd.|He's wearing a checked shirt.|B1|
a||elegant||elegant|Sie sieht sehr elegant aus.|She looks very elegant.|A2|
a||schick||smart, chic|Du siehst heute schick aus!|You look smart today!|A2|
a||modisch||fashionable|Die Jacke ist sehr modisch.|The jacket is very fashionable.|B1|
v||anhaben||to have on, to wear|Was hast du heute an?|What are you wearing today?|A2|
v||aufsetzen||to put on (a hat, glasses)|Setz die Mütze auf, es ist kalt!|Put your hat on, it's cold!|B1|
v||nähen||to sew|Meine Oma näht meine Hose.|My grandma is sewing my trousers.|B1|
p||Das steht dir gut.||That suits you.|Die neue Brille steht dir gut.|The new glasses suit you.|A2|
p||Kann ich das anprobieren?||Can I try this on?|Entschuldigung, kann ich das anprobieren?|Excuse me, can I try this on?|A1|
`);
cat("colours","Colours & Shapes","Farben & Formen","🌈",`
a||rot||red|Die Ampel ist rot.|The traffic light is red.|A1|
a||blau||blue|Der Himmel ist blau.|The sky is blue.|A1|
a||grün||green|Das Gras ist grün.|The grass is green.|A1|
a||gelb||yellow|Die Banane ist gelb.|The banana is yellow.|A1|
a||schwarz||black|Mein Auto ist schwarz.|My car is black.|A1|≠ weiß
a||weiß||white|Der Schnee ist weiß.|The snow is white.|A1|≠ schwarz
a||grau||grey|Der Himmel ist heute grau.|The sky is grey today.|A1|
a||braun||brown|Er hat braune Augen.|He has brown eyes.|A1|
a||orange||orange|Die Jacke ist orange.|The jacket is orange.|A1|
a||lila||purple|Sie mag lila Blumen.|She likes purple flowers.|A1|
a||rosa||pink|Das Baby trägt ein rosa Kleid.|The baby is wearing a pink dress.|A1|
a||bunt||colourful|Die Blumen sind sehr bunt.|The flowers are very colourful.|A1|
a||golden||golden|Der Ring ist golden.|The ring is golden.|B1|
a||silbern||silver|Das Auto ist silbern.|The car is silver.|B1|
a||türkis||turquoise|Das Meer ist türkis.|The sea is turquoise.|B1|
a||beige||beige|Die Wände sind beige.|The walls are beige.|B1|
a||dunkelblau||dark blue|Der Anzug ist dunkelblau.|The suit is dark blue.|A2|≠ hellblau
a||hellblau||light blue|Das Hemd ist hellblau.|The shirt is light blue.|A2|≠ dunkelblau
a||eckig||angular, square|Der Tisch ist eckig.|The table is square.|B1|≠ rund
a||oval||oval|Der Spiegel ist oval.|The mirror is oval.|B1|
n|die|Form|Formen|shape, form|Die Form ist rund.|The shape is round.|A2|
n|der|Kreis|Kreise|circle|Zeichne einen Kreis.|Draw a circle.|A2|
n|das|Quadrat|Quadrate|square|Das Quadrat hat vier gleiche Seiten.|The square has four equal sides.|A2|
n|das|Dreieck|Dreiecke|triangle|Das Dreieck hat drei Ecken.|The triangle has three corners.|A2|
n|das|Rechteck|Rechtecke|rectangle|Das Rechteck ist lang und schmal.|The rectangle is long and narrow.|B1|
n|der|Punkt|Punkte|dot, point; full stop|Am Ende kommt ein Punkt.|A full stop comes at the end.|A1|
n|der|Streifen|Streifen|stripe|Der Streifen ist rot.|The stripe is red.|B1|
n|das|Muster|Muster|pattern|Das Muster ist sehr schön.|The pattern is very nice.|B1|
n|die|Ecke|Ecken|corner|Die Bäckerei ist an der Ecke.|The bakery is on the corner.|A1|
n|die|Seite|Seiten|side; page|Das Buch hat 300 Seiten.|The book has 300 pages.|A1|
`);

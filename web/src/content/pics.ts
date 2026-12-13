// Deutsch Daily — picture quiz: one emoji per word, matched by hand
// Format per line: emoji article word #group …   (article + word must exist exactly once as a noun in the vocabulary)
// Words that share a #group are never shown as options in the same question, because their pictures could be confused.
// Left out on purpose: general words (das Obst, das Tier) and words whose picture is not clear (die Jacke, die Straßenbahn).
export const PICTURES = `
🍞 das Brot #bread
🧀 der Käse
🥛 die Milch
☕ der Kaffee #cup
🍵 der Tee #cup
🍎 der Apfel
🍌 die Banane
🥔 die Kartoffel
🥚 das Ei
🍚 der Reis
🍗 das Hähnchen #meat
🥩 das Fleisch #meat
🐟 der Fisch
🍲 die Suppe #soup
🍰 der Kuchen
🍅 die Tomate
🥒 die Gurke
🧅 die Zwiebel
🧄 der Knoblauch
🥕 die Karotte
🥗 der Salat
🌽 der Mais
🍊 die Orange
🍋 die Zitrone
🍓 die Erdbeere
🍇 die Traube
🍐 die Birne
🍒 die Kirsche
🍉 die Wassermelone
🥭 die Mango
🥜 die Nuss
🍯 der Honig
🍫 die Schokolade
🍦 das Eis
🍪 der Keks
🍕 die Pizza
🍟 die Pommes
🥪 das Sandwich #bread
🧈 die Butter
🧂 das Salz
🥄 der Löffel
🔪 das Messer
🐕 der Hund
🐈 die Katze
🐦 der Vogel #bird
🐎 das Pferd
🐄 die Kuh
🐑 das Schaf #goat
🐐 die Ziege #goat
🐔 das Huhn #bird #meat
🦆 die Ente #bird
🐖 das Schwein
🐇 das Kaninchen
🐻 der Bär
🦁 der Löwe
🐅 der Tiger
🐘 der Elefant
🐒 der Affe
🦒 die Giraffe
🐫 das Kamel
🐝 die Biene
🕷️ die Spinne
🦋 der Schmetterling
👁️ das Auge
👂 das Ohr
👃 die Nase
👄 der Mund #mouth
👅 die Zunge #mouth
🦷 der Zahn #mouth
🦵 das Bein #leg
🦶 der Fuß #leg
✋ die Hand #hand
👍 der Daumen #hand
💪 der Arm #hand
❤️ das Herz
👖 die Hose
👕 das T-Shirt #shirt
👗 das Kleid
🧥 der Mantel
🧦 die Socke
🧣 der Schal
🧤 der Handschuh
👟 der Turnschuh #shoe
👢 der Stiefel #shoe
👡 die Sandale #shoe
🎩 der Hut
👜 die Handtasche #bag
🎒 der Rucksack
👓 die Brille #glasses
🕶️ die Sonnenbrille #glasses
💍 der Ring
🏠 das Haus #building
🛏️ das Bett
🚪 die Tür
🛋️ das Sofa
🪑 der Stuhl
🚿 die Dusche
🚽 die Toilette
📺 der Fernseher
🔑 der Schlüssel
⏰ der Wecker #clock
⌚ die Uhr #clock
☂️ der Regenschirm
🕯️ die Kerze
✂️ die Schere
🧻 das Toilettenpapier
🧼 die Seife
🔋 die Batterie
🎁 das Geschenk #party
📕 das Buch
✏️ der Bleistift #pen
📏 das Lineal
📰 die Zeitung
✉️ der Brief #post
📦 das Paket #post
📷 die Kamera
🗑️ der Mülleimer
🧺 der Korb
🛒 der Einkaufswagen
🌡️ das Thermometer #fever
💊 die Tablette
📅 der Kalender
🧳 der Koffer
⛺ das Zelt #tent
💻 der Laptop #computer
📱 das Handy #phone
☎️ das Telefon #phone
🖨️ der Drucker
🎧 der Kopfhörer
📻 das Radio
💳 die Kreditkarte
🚗 das Auto #car
🚕 das Taxi #car
🚑 der Krankenwagen #car
🚌 der Bus #bus
🚆 der Zug
🚲 das Fahrrad
🏍️ das Motorrad
🚢 das Schiff #ship
✈️ das Flugzeug
🚦 die Ampel
☀️ die Sonne
🌧️ der Regen #cloud
☁️ die Wolke #cloud
❄️ der Schnee
🌳 der Baum #tree
🌷 die Blume #plant
⛰️ der Berg
🏝️ die Insel #tree #sea
🌙 der Mond #moon
⭐ der Stern
🔥 das Feuer
🌍 die Erde
🏥 das Krankenhaus #building
⛪ die Kirche #building
🕌 die Moschee #building
🏭 die Fabrik #building
🏟️ das Stadion #building
🌉 die Brücke #moon
⚽ der Fußball
🏀 der Basketball
🏐 der Volleyball
🎸 die Gitarre
🎹 das Klavier
👶 das Baby
💰 das Geld
🖊️ der Stift #pen
📄 das Papier
🎉 die Party #party
🎂 der Geburtstag #party
💒 die Hochzeit #party
🪟 das Fenster
🪞 der Spiegel
🔔 die Klingel
📫 der Briefkasten #post
👨‍👩‍👧 die Familie
👩 die Frau
👨 der Mann #man
👦 der Junge #kid
👧 das Mädchen #kid
👴 der Opa #old
👵 die Oma #old
💧 das Wasser
🧃 der Saft
🫑 die Paprika
🫘 die Bohne
🍝 die Nudel
🥣 die Schüssel #soup
🥫 die Dose
🛍️ die Tüte #bag
👔 das Hemd #shirt
👞 der Schuh #shoe
🧾 die Rechnung
🏪 der Supermarkt #building
🏬 das Kaufhaus #building
🪪 der Ausweis
✍️ die Unterschrift
👮 der Polizist #man
🧑‍🍳 der Koch #man
👨‍🔧 der Mechaniker #man
👨‍💻 der Programmierer #man #computer
👨‍⚕️ der Arzt #man
👨‍🏫 der Lehrer #man
🧰 das Werkzeug
🏨 das Hotel #building
🛃 der Zoll
🏕️ der Campingplatz #tent
🎫 die Fahrkarte
🚇 die U-Bahn #train
⛴️ die Fähre #ship
🚚 der Lkw #car
🚏 die Haltestelle #bus
🚉 der Bahnhof #train
⛽ die Tankstelle
🅿️ der Parkplatz
🚧 die Baustelle
🛞 der Reifen
🛣️ die Autobahn
🚶 der Fußgänger
🩹 das Pflaster
🤒 das Fieber #fever
💉 die Spritze
🤧 die Erkältung #fever
🐭 die Maus
🐸 der Frosch
🐍 die Schlange
🦊 der Fuchs
🐺 der Wolf
🐢 die Schildkröte
🐬 der Delfin #sea
🐳 der Wal #sea
🐜 die Ameise
🐓 der Hahn #bird
🦉 die Eule #bird
🌊 das Meer #sea
🌲 der Wald #tree
🏖️ der Strand #sea
🌈 der Regenbogen
⚡ der Blitz #cloud
⛈️ das Gewitter #cloud
🧹 der Besen
🪣 der Eimer
🔨 der Hammer
🪜 die Leiter
🖥️ der Computer #computer
⌨️ die Tastatur #computer
🎤 das Mikrofon
🦽 der Rollstuhl
🧠 das Gehirn
🪥 die Zahnbürste
🚰 der Wasserhahn
🪴 die Pflanze #plant
🍁 das Blatt #plant
🗼 der Turm
🏰 die Burg
⛲ der Brunnen
🏫 die Schule #building
🏦 die Bank #building
🏛️ das Museum #building
🏢 das Büro #building
🎓 der Abschluss
📚 die Bibliothek
🎬 der Film
🎨 die Farbe
♟️ das Schach
`;

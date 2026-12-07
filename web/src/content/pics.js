// Deutsch Daily — picture quiz: one emoji per word, matched by hand
// Format per line: emoji article word #group …   (article + word must exist exactly once as a noun in the vocabulary)
// Words that share a #group are never shown as options in the same question, because their pictures could be confused.
// Left out on purpose: general words (das Obst, das Tier) and words whose picture is not clear (die Jacke, die Straßenbahn).
const PICTURES = `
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
🍲 die Suppe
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
👕 das T-Shirt
👗 das Kleid
🧥 der Mantel
🧦 die Socke
🧣 der Schal
🧤 der Handschuh
👟 der Turnschuh
👢 der Stiefel
👡 die Sandale
🎩 der Hut
👜 die Handtasche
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
🎁 das Geschenk
📕 das Buch
✏️ der Bleistift
📏 das Lineal
📰 die Zeitung
✉️ der Brief
📦 das Paket
📷 die Kamera
🗑️ der Mülleimer
🧺 der Korb
🛒 der Einkaufswagen
🌡️ das Thermometer
💊 die Tablette
📅 der Kalender
🧳 der Koffer
⛺ das Zelt
💻 der Laptop
📱 das Handy #phone
☎️ das Telefon #phone
🖨️ der Drucker
🎧 der Kopfhörer
📻 das Radio
💳 die Kreditkarte
🚗 das Auto #car
🚕 das Taxi #car
🚑 der Krankenwagen #car
🚌 der Bus
🚆 der Zug
🚲 das Fahrrad
🏍️ das Motorrad
🚢 das Schiff
✈️ das Flugzeug
🚦 die Ampel
☀️ die Sonne
🌧️ der Regen #cloud
☁️ die Wolke #cloud
❄️ der Schnee
🌳 der Baum #tree
🌷 die Blume
⛰️ der Berg
🏝️ die Insel #tree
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
`;

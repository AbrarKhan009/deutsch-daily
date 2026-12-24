import { cat } from "./words";

// Batch 34 (content v55): a 🏨 Hotel & Reception section for reception work. It lists the hotel words of every section in the order
// of a reception shift. A line "@section:word" shows a word of another section here too: same id, so its progress, stars and review are shared.

cat("office","Bureaucracy","Behörde","🏛️",`
n|der|Nachname|Nachnamen|surname, last name|Wie ist Ihr Nachname, bitte?|What is your surname, please?|A1|`);
cat("home","Home & Family","Zuhause & Familie","🏠",`
n|das|Doppelbett|Doppelbetten|double bed|Das Zimmer hat ein Doppelbett und einen Balkon.|The room has a double bed and a balcony.|A2|
n|das|Einzelbett|Einzelbetten|single bed|Im Zweibettzimmer stehen zwei Einzelbetten.|In the twin room there are two single beds.|A2|`);
cat("kitchen","Kitchen & Household","Küche & Haushalt","🍳",`
n|der|Haartrockner|Haartrockner|hair dryer|Einen Haartrockner finden Sie im Bad.|You'll find a hair dryer in the bathroom.|A2|`);
cat("money","Money & Bank","Geld & Bank","💶",`
n|die|Rückerstattung|Rückerstattungen|refund|Nach der Stornierung bekommen Sie eine Rückerstattung.|After the cancellation you get a refund.|B1|
v||erstatten||to refund, to pay back|Wir erstatten Ihnen den vollen Preis.|We'll refund you the full price.|B1|`);
cat("transport","Transport","Verkehr","🚆",`
n|die|Parkgebühr|Parkgebühren|parking fee|Die Parkgebühr für die Tiefgarage zahlen Sie bei der Abreise.|You pay the parking fee for the underground car park when you leave.|B1|`);
cat("emergency","Emergencies & Safety","Notfall & Sicherheit","🚨",`
n|der|Feueralarm|Feueralarme|fire alarm|Bei Feueralarm benutzen Sie bitte nicht den Aufzug.|In case of a fire alarm, please don't use the lift.|B1|`);
cat("b1","Key B1 Words","Wichtige B1-Wörter","⭐",`
n|die|Bewertung|Bewertungen|review, rating|Viele Gäste schreiben im Internet eine Bewertung über das Hotel.|Many guests write a review of the hotel online.|B1|`);

cat("hotel","Hotel & Reception","Hotel & Rezeption","🏨",`
@phrases:Herzlich willkommen!
p||Wie kann ich Ihnen helfen?||How can I help you?|Guten Morgen! Wie kann ich Ihnen helfen?|Good morning! How can I help you?|A1|
@phrases:Haben Sie eine Reservierung?
@travel:Ich habe ein Zimmer reserviert.
@phrases:Auf welchen Namen, bitte?
@travel:Haben Sie noch ein Zimmer frei?
p||Für wie viele Personen?||For how many people?|Ein Zimmer für heute Nacht? Für wie viele Personen?|A room for tonight? For how many people?|A1|
p||Für wie viele Nächte?||For how many nights?|Wir haben noch ein Doppelzimmer frei. Für wie viele Nächte?|We still have a double room available. For how many nights?|A2|
p||Leider sind wir ausgebucht.||Unfortunately we are fully booked.|Es tut mir leid, für heute haben wir kein Zimmer mehr. Leider sind wir ausgebucht.|I'm sorry, we have no more rooms for today. Unfortunately we are fully booked.|A2|
@phrases:Darf ich Ihren Ausweis sehen?
p||Unterschreiben Sie bitte hier.||Please sign here.|Das ist der Meldeschein. Unterschreiben Sie bitte hier.|This is the registration form. Please sign here.|A2|
p||Hier ist Ihr Schlüssel.||Here is your key.|Sie haben Zimmer 12. Hier ist Ihr Schlüssel.|You have room 12. Here is your key.|A1|
@travel:Ist das Frühstück inklusive?
p||Das Frühstück ist im Preis inbegriffen.||Breakfast is included in the price.|Das Frühstück ist im Preis inbegriffen. Das Abendessen kostet 25 Euro extra.|Breakfast is included in the price. Dinner costs 25 euros extra.|B1|
@phrases:Einen Moment, bitte.
@phrases:Einen schönen Aufenthalt!
p||Ich möchte mich beschweren.||I'd like to make a complaint.|Ich möchte mich beschweren. Im Zimmer nebenan ist es sehr laut.|I'd like to make a complaint. It's very loud in the room next door.|B1|
@phrases:Es tut mir leid.
p||Ich kümmere mich sofort darum.||I'll take care of it right away.|Die Heizung funktioniert nicht? Das tut mir leid. Ich kümmere mich sofort darum.|The heating isn't working? I'm sorry. I'll take care of it right away.|B1|
p||Der Check-out ist bis elf Uhr.||Check-out is until eleven o'clock.|Der Check-out ist bis elf Uhr. Ihr Gepäck können Sie danach gern bei uns lassen.|Check-out is until eleven o'clock. After that you're welcome to leave your luggage with us.|A2|
p||Hatten Sie einen schönen Aufenthalt?||Did you have a nice stay?|Guten Morgen, Frau Novak! Hatten Sie einen schönen Aufenthalt?|Good morning, Ms Novak! Did you have a nice stay?|A2|
p||Wie möchten Sie bezahlen?||How would you like to pay?|Das macht 240 Euro. Wie möchten Sie bezahlen?|That's 240 euros. How would you like to pay?|A2|
p||Brauchen Sie eine Quittung?||Do you need a receipt?|Hier ist Ihre Karte zurück. Brauchen Sie eine Quittung?|Here is your card back. Do you need a receipt?|A2|
p||Soll ich Ihnen ein Taxi rufen?||Shall I call you a taxi?|Ihr Zug fährt um acht Uhr? Soll ich Ihnen ein Taxi rufen?|Your train leaves at eight o'clock? Shall I call you a taxi?|A2|
@travel:Gute Reise!
@phrases:Gute Nacht!
@travel:Rezeption
@travel:Rezeptionist
@travel:Rezeptionistin
@travel:Hotelfachmann
@travel:Hotelfachfrau
n|der|Nachtportier|Nachtportiers|night porter|Der Nachtportier ist die ganze Nacht an der Rezeption.|The night porter is at the reception all night.|B1|
@work:Schicht
@work:Frühschicht
@work:Spätschicht
@work:Nachtschicht
@work:Reinigungskraft
@housing:Hausmeister
@work:Kollege
@work:Kollegin
@work:Chef
@work:Chefin
@daily:Gast
@travel:Hotelgast
n|der|Stammgast|Stammgäste|regular guest|Herr Weber ist ein Stammgast, er kommt jedes Jahr zu uns.|Mr Weber is a regular guest; he comes to us every year.|B1|
@travel:willkommen
@travel:Hotel
@travel:Pension
@travel:Jugendherberge
@travel:Ferienwohnung
@travel:Unterkunft
@travel:Reservierung
@travel:reservieren
@travel:buchen
@travel:Buchung
@travel:Buchungsnummer
@travel:Buchungsbestätigung
@travel:Reservierungsnummer
@travel:Verfügbarkeit
@travel:belegt
@travel:ausgebucht
n|die|Warteliste|Wartelisten|waiting list|Wir sind ausgebucht, aber ich setze Sie gern auf die Warteliste.|We are fully booked, but I'll gladly put you on the waiting list.|B1|
@travel:stornieren
@travel:Stornierung
n|die|Stornogebühr|Stornogebühren|cancellation fee|Bis drei Tage vor der Anreise gibt es keine Stornogebühr.|Up to three days before arrival there is no cancellation fee.|B1|
@office:verlängern
@office:Verlängerung
@travel:Saison
n|die|Hauptsaison|Hauptsaisons|high season, peak season|In der Hauptsaison sind die Zimmer teurer.|In the high season the rooms are more expensive.|B1|
n|die|Nebensaison|Nebensaisons|low season, off-season|In der Nebensaison ist das Hotel ruhig und günstig.|In the low season the hotel is quiet and cheap.|B1|
@travel:Anreise
@travel:anreisen
@transport:Ankunft
@travel:Check-in
@travel:einchecken
@office:Ausweis
@amt:Personalausweis
@office:Reisepass
@travel:Pass
@travel:Meldeschein
@office:Formular
@office:ausfüllen
@office:unterschreiben
@office:Unterschrift
@office:Vorname
@office:Nachname
@office:Familienname
@verbs:buchstabieren
@office:Geburtsdatum
@office:Staatsangehörigkeit
@office:Kopie
n|die|Zimmerkategorie|Zimmerkategorien|room category, room type|Welche Zimmerkategorie möchten Sie, Standard oder Komfort?|Which room category would you like, standard or comfort?|B1|
@travel:Einzelzimmer
@travel:Doppelzimmer
@travel:Zweibettzimmer
@travel:Familienzimmer
@travel:Suite
@travel:Nichtraucherzimmer
@travel:Hotelzimmer
@travel:Zimmernummer
@travel:Zimmerschlüssel
@travel:Zimmerkarte
@travel:Zimmerpreis
@travel:Übernachtung
@travel:übernachten
@daily:Nacht
@travel:Aufenthalt
@home:Doppelbett
@home:Einzelbett
@travel:Zustellbett
@travel:Kinderbett
@home:Balkon
@travel:Aussicht
@travel:Meerblick
@housing:Stock
@housing:Stockwerk
@housing:Erdgeschoss
@housing:Aufzug
@travel:Fahrstuhl
@home:Treppe
@housing:barrierefrei
@home:Bad
@home:Dusche
@housing:Badewanne
@kitchen:Handtuch
@kitchen:Föhn
@kitchen:Haartrockner
@home:Bettwäsche
@home:Kopfkissen
@home:Decke
@housing:Klimaanlage
@home:Heizung
@home:Fernseher
@home:Fernbedienung
@travel:Minibar
@travel:Safe
@travel:Kleiderschrank
@kitchen:Kleiderbügel
@housing:Steckdose
@kitchen:Wasserkocher
@phone:WLAN
@phone:Passwort
@daily:Wecker
@travel:Raucher
@people:Nichtraucher
@animals:Haustier
@daily:Frühstück
@food:frühstücken
@travel:Frühstücksbuffet
@travel:Frühstücksraum
@travel:Speisesaal
@food:Restaurant
@food:Mittagessen
@food:Abendessen
@travel:Halbpension
@travel:Vollpension
@travel:inklusive
@adj:inbegriffen
@food:Speisekarte
@food:Menü
@food:Vorspeise
@food:Hauptgericht
@food:Nachtisch
@food:Getränk
@food:vegetarisch
@cooking:vegan
@travel:glutenfrei
@travel:laktosefrei
@health:Allergie
@travel:Schweinefleisch
@food:Tischreservierung
@travel:Lobby
@travel:Hotelbar
@city:Sauna
@city:Schwimmbad
@travel:Fitnessraum
@travel:Wellnessbereich
@travel:Fahrradverleih
@transport:Parkplatz
@travel:Tiefgarage
@transport:Garage
@transport:Parkgebühr
@travel:Shuttlebus
n|der|Tagungsraum|Tagungsräume|conference room, meeting room|Der Tagungsraum ist für morgen von neun bis zwölf Uhr reserviert.|The conference room is reserved for tomorrow from nine to twelve.|B1|
@travel:Zimmerservice
@travel:Zimmerreinigung
@travel:Wäscheservice
@travel:Weckruf
@travel:Gepäckaufbewahrung
@verbs:aufbewahren
@travel:Gepäck
@travel:Koffer
n|der|Gepäckwagen|Gepäckwagen|luggage trolley|Für Ihre Koffer können Sie gern den Gepäckwagen nehmen.|You're welcome to take the luggage trolley for your suitcases.|B1|
@travel:Sonderwunsch
@b1:Wunsch
@time:rund um die Uhr
@shop:Öffnungszeiten
@transport:Taxi
@transport:Haltestelle
@travel:Stadtplan
n|die|Wegbeschreibung|Wegbeschreibungen|directions (how to get somewhere)|Hier ist eine Wegbeschreibung zum Bahnhof.|Here are directions to the station.|B1|
@travel:Sehenswürdigkeit
@travel:Ausflug
@shop:Prospekt
@verbs:empfehlen
@b1:Empfehlung
@letters:Beschwerde
@refl:sich beschweren
@daily:Problem
@adj:kaputt
@work:funktionieren
@daily:reparieren
@adj:schmutzig
@adj:sauber
@adj:laut
@daily:Lärm
@adj:ruhig
@refl:sich entschuldigen
@refl:sich kümmern
@shop:Fundsache
@emergency:Fundbüro
@emergency:Notausgang
@emergency:Feueralarm
@housing:Rauchmelder
@health:Notfall
@health:Notarzt
@travel:Abreise
@travel:abreisen
@travel:Check-out
@travel:auschecken
@food:Rechnung
@shop:Quittung
@office:Beleg
@shop:bezahlen
@money:bar
@travel:Barzahlung
@travel:Kartenzahlung
@money:Kreditkarte
@travel:EC-Karte
@money:PIN
@money:Geheimzahl
@travel:kontaktlos
@travel:Kartenlesegerät
@travel:Anzahlung
@travel:Vorauszahlung
@housing:Kaution
@travel:Aufpreis
@money:Zuschlag
@travel:Ermäßigung
@shop:Rabatt
@shop:Gutschein
@shop:kostenlos
@adj:kostenpflichtig
@travel:Kurtaxe
@money:Mehrwertsteuer
@money:Betrag
@money:Rückerstattung
@money:erstatten
@food:Trinkgeld
@b1:Bewertung`);

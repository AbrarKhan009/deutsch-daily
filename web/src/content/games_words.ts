/** Wortfabrik: long words and the two words they are made of. "Zahn+Bürste=Zahnbürste": all three are in the word list
    (tests/test_games2.py checks it), a verb as the first word is written in the infinitive (warten+Zimmer=Wartezimmer).
    Chosen by hand: only words whose parts really are the origin of the word (not Bahn+Teig for Bahnsteig) and
    only last words with one article, because the last word decides der, die or das. */
export const COMPOUNDS: readonly string[] = `
Abend+Essen=Abendessen Apfel+Kuchen=Apfelkuchen Apfel+Saft=Apfelsaft baden+Zimmer=Badezimmer Bank+Konto=Bankkonto Bus+Haltestelle=Bushaltestelle
fahren+Karte=Fahrkarte fahren+Rad=Fahrrad Familie+Name=Familienname Geburt+Tag=Geburtstag Handy+Nummer=Handynummer Haus+Aufgabe=Hausaufgabe Haus+Nummer=Hausnummer
Kleid+Schrank=Kleiderschrank Kind+Garten=Kindergarten Bahn+Hof=Bahnhof Flug+Hafen=Flughafen Fuß+Ball=Fußball Geburt+Datum=Geburtsdatum Geburt+Ort=Geburtsort
halten+Stelle=Haltestelle parken+Platz=Parkplatz Post+Karte=Postkarte Sprache+Kurs=Sprachkurs Stadt+Zentrum=Stadtzentrum Telefon+Nummer=Telefonnummer
Tomate+Soße=Tomatensoße Zahn+Arzt=Zahnarzt
Arbeit+Tag=Arbeitstag Arbeit+Zeit=Arbeitszeit baden+Hose=Badehose Brief+Kasten=Briefkasten Brot+Dose=Brotdose Bürger+Amt=Bürgeramt fahren+Plan=Fahrplan fahren+Schule=Fahrschule
fahren+Stuhl=Fahrstuhl Familie+Zimmer=Familienzimmer Ferien+Wohnung=Ferienwohnung Garten+Arbeit=Gartenarbeit Geld+Automat=Geldautomat Gemüse+Brühe=Gemüsebrühe Halle+Bad=Hallenbad
Hand+Schuh=Handschuh Hand+Tasche=Handtasche Haus+Arzt=Hausarzt Haus+Schuh=Hausschuh Haus+Tier=Haustier Haus+Tür=Haustür Holz+Haus=Holzhaus Hotel+Zimmer=Hotelzimmer hören+Buch=Hörbuch
Jahr+Zeit=Jahreszeit Kaffee+Maschine=Kaffeemaschine Kartoffel+Salat=Kartoffelsalat Kartoffel+Suppe=Kartoffelsuppe kaufen+Haus=Kaufhaus Kind+Arzt=Kinderarzt Kind+Bett=Kinderbett
Kind+Wagen=Kinderwagen Kleid+Größe=Kleidergröße Küche+Tisch=Küchentisch liegen+Stuhl=Liegestuhl Mittag+Pause=Mittagspause Mutter+Sprache=Muttersprache
Nacht+Schicht=Nachtschicht Pfanne+Kuchen=Pfannkuchen Regen+Jacke=Regenjacke Regen+Schirm=Regenschirm Reise+Pass=Reisepass Reise+Tasche=Reisetasche Schokolade+Kuchen=Schokoladenkuchen
schreiben+Tisch=Schreibtisch Sonne+Brille=Sonnenbrille Spielzeug+Laden=Spielzeugladen Tag+Karte=Tageskarte Tasche+Geld=Taschengeld Tasche+Tuch=Taschentuch trinken+Geld=Trinkgeld warten+Zeit=Wartezeit
warten+Zimmer=Wartezimmer Woche+Tag=Wochentag Zimmer+Karte=Zimmerkarte Zimmer+Preis=Zimmerpreis Zimmer+Schlüssel=Zimmerschlüssel
Arzt+Praxis=Arztpraxis Auge+Arzt=Augenarzt Auto+Bahn=Autobahn baden+Anzug=Badeanzug baden+Mantel=Bademantel Bild+Schirm=Bildschirm Blume+Kohl=Blumenkohl Blume+Topf=Blumentopf
Buchung+Nummer=Buchungsnummer Eintritt+Karte=Eintrittskarte Erde+Nuss=Erdnuss Fahrkarte+Automat=Fahrkartenautomat Fahrrad+Schloss=Fahrradschloss Fahrrad+Weg=Fahrradweg Feuer+Werk=Feuerwerk
Frühstück+Buffet=Frühstücksbuffet Frühstück+Raum=Frühstücksraum Fußgänger+Zone=Fußgängerzone Geburtstag+Feier=Geburtstagsfeier Geschirr+Tuch=Geschirrtuch Gesundheit+Karte=Gesundheitskarte Haar+Bürste=Haarbürste
Haar+Trockner=Haartrockner Hals+Kette=Halskette Hand+Gepäck=Handgepäck Hand+Tuch=Handtuch heizen+Körper=Heizkörper Hotel+Gast=Hotelgast Karte+Spiel=Kartenspiel Klasse+Lehrerin=Klassenlehrerin
kochen+Löffel=Kochlöffel Koffer+Raum=Kofferraum Kopf+Hörer=Kopfhörer Kopf+Kissen=Kopfkissen Kredit+Karte=Kreditkarte Land+Karte=Landkarte liefern+Dienst=Lieferdienst Markt+Platz=Marktplatz
mieten+Wagen=Mietwagen Monat+Karte=Monatskarte Motor+Rad=Motorrad Möbel+Stück=Möbelstück Müll+Eimer=Mülleimer Müll+Tonne=Mülltonne Nudel+Salat=Nudelsalat Pass+Kontrolle=Passkontrolle Pfand+Flasche=Pfandflasche
putzen+Mittel=Putzmittel Rad+Tour=Radtour Reise+Büro=Reisebüro Reservierung+Nummer=Reservierungsnummer Sand+Kasten=Sandkasten Schiff+Fahrt=Schiffsfahrt Schlaf+Anzug=Schlafanzug Schlaf+Sack=Schlafsack
Schnee+Mann=Schneemann Schule+Hof=Schulhof sitzen+Platz=Sitzplatz Sonne+Brand=Sonnenbrand Sonne+Creme=Sonnencreme spielen+Platz=Spielplatz Sport+Verein=Sportverein Sprache+Nachricht=Sprachnachricht
spülen+Maschine=Spülmaschine Stadt+Führung=Stadtführung Stadt+Plan=Stadtplan stecken+Dose=Steckdose Stunde+Plan=Stundenplan tanken+Stelle=Tankstelle Tier+Arzt=Tierarzt Tier+Park=Tierpark Toilette+Papier=Toilettenpapier
treffen+Punkt=Treffpunkt Video+Anruf=Videoanruf wandern+Weg=Wanderweg waschen+Maschine=Waschmaschine Weihnachten+Markt=Weihnachtsmarkt Winter+Mantel=Wintermantel Wort+Schatz=Wortschatz Zahn+Bürste=Zahnbürste Zug+Ticket=Zugticket
Arbeit+Unfall=Arbeitsunfall Arbeit+Vertrag=Arbeitsvertrag Aufenthalt+Erlaubnis=Aufenthaltserlaubnis Benutzer+Konto=Benutzerkonto Brief+Tasche=Brieftasche Eltern+Abend=Elternabend Ersatz+Schlüssel=Ersatzschlüssel
fahren+Gast=Fahrgast Familie+Mitglied=Familienmitglied Geld+Schein=Geldschein Geschäft+Reise=Geschäftsreise Haus+Ordnung=Hausordnung Hotel+Küche=Hotelküche Husten+Saft=Hustensaft Kündigung+Frist=Kündigungsfrist
Land+Straße=Landstraße Nacht+Ruhe=Nachtruhe parken+Gebühr=Parkgebühr parken+Haus=Parkhaus Reise+Versicherung=Reiseversicherung Steuer+Erklärung=Steuererklärung Strom+Rechnung=Stromrechnung Tasche+Dieb=Taschendieb
Tasche+Lampe=Taschenlampe Tisch+Decke=Tischdecke Tisch+Reservierung=Tischreservierung Treppe+Haus=Treppenhaus Urlaub+Antrag=Urlaubsantrag Wasser+Hahn=Wasserhahn Zimmer+Reinigung=Zimmerreinigung
Abfall+Eimer=Abfalleimer Abschluss+Prüfung=Abschlussprüfung Alter+Heim=Altersheim Auge+Blick=Augenblick Ausbildung+Platz=Ausbildungsplatz backen+Papier=Backpapier Baum+Wolle=Baumwolle bauen+Stelle=Baustelle
Bedienung+Anleitung=Bedienungsanleitung Benutzer+Name=Benutzername Beruf+Erfahrung=Berufserfahrung Beruf+Schule=Berufsschule bestellen+Nummer=Bestellnummer Blut+Druck=Blutdruck bohren+Maschine=Bohrmaschine
Buchung+Bestätigung=Buchungsbestätigung Bürger+Meister=Bürgermeister Dach+Boden=Dachboden Dienst+Reise=Dienstreise Dienst+Wagen=Dienstwagen Fehler+Meldung=Fehlermeldung Feuer+Alarm=Feueralarm Finger+Nagel=Fingernagel
Gebrauch+Anweisung=Gebrauchsanweisung Geburt+Urkunde=Geburtsurkunde Gepäck+Wagen=Gepäckwagen gießen+Kanne=Gießkanne Hand+Gelenk=Handgelenk Hilfe+Mittel=Hilfsmittel Hochzeit+Reise=Hochzeitsreise Höhe+Punkt=Höhepunkt
impfen+Pass=Impfpass Kontakt+Linse=Kontaktlinse Konzert+Halle=Konzerthalle Kraft+Werk=Kraftwerk Kreis+Verkehr=Kreisverkehr Kunst+Stoff=Kunststoff Licht+Schalter=Lichtschalter Meer+Blick=Meerblick mieten+Vertrag=Mietvertrag
Mitglied+Beitrag=Mitgliedsbeitrag Müll+Trennung=Mülltrennung Nudel+Holz=Nudelholz Ohr+Ring=Ohrring Personal+Abteilung=Personalabteilung Recht+Anwalt=Rechtsanwalt Regen+Bogen=Regenbogen Rente+Alter=Rentenalter
schließen+Fach=Schließfach Schmerz+Mittel=Schmerzmittel Schnee+Besen=Schneebesen Schule+Abschluss=Schulabschluss Sicherheit+Kontrolle=Sicherheitskontrolle spülen+Mittel=Spülmittel Stadt+Rand=Stadtrand Stadt+Rundfahrt=Stadtrundfahrt
Stelle+Anzeige=Stellenanzeige Strafe+Zettel=Strafzettel streichen+Holz=Streichholz suchen+Maschine=Suchmaschine Tier+Heim=Tierheim Umwelt+Schutz=Umweltschutz Umzug+Karton=Umzugskarton Unfall+Ort=Unfallort
Verkehr+Mittel=Verkehrsmittel Verlängerung+Kabel=Verlängerungskabel Vorstellung+Gespräch=Vorstellungsgespräch Wald+Brand=Waldbrand warten+Liste=Warteliste waschen+Mittel=Waschmittel wecken+Ruf=Weckruf
Weg+Beschreibung=Wegbeschreibung Welt+Meister=Weltmeister Wetter+Bericht=Wetterbericht Wind+Rad=Windrad`.trim().split(/\s+/);
/** What a part means inside the long word, where the word list gives another meaning first (die Linse = lentil, but Kontaktlinse = lens).
    "Stellenanzeige:Stelle" is for one word only. */
export const PART_EN: Record<string, string> = {
  Stelle: "place", "Stellenanzeige:Stelle": "job", Hahn: "tap", Linse: "lens", Bogen: "arch, bow", Bedienung: "use, operation", Kasten: "box", Konto: "account", Fach: "compartment", Stoff: "material",
  Ruf: "call", Beitrag: "contribution", Meldung: "message", Reinigung: "cleaning", Vorstellung: "introduction", Schalter: "switch", Platz: "place, space", Hof: "yard", Kleid: "dress; plural: clothes",
  Karte: "card, ticket", Wagen: "car, cart", Punkt: "point", Mittel: "means, product", Erklärung: "declaration", Geschäft: "business", Ordnung: "order, rules", Schein: "note, certificate",
  Tasche: "bag, pocket", Decke: "cover, blanket", Ausbildung: "training", Meister: "master", Pass: "passport, pass", Trockner: "dryer", Kette: "chain", Kredit: "credit", Rad: "wheel, bike", "Windrad:Rad": "wheel",
  "Motorrad:Rad": "bike", "Fahrrad:Rad": "wheel", Werk: "work, plant", streichen: "to strike, to stroke", Dose: "tin, box", Brand: "fire, burn", Blick: "look, view", Land: "land, country", Recht: "law",
  "Abschlussprüfung:Abschluss": "final, completion", Schirm: "umbrella, screen", Bad: "bath, pool", baden: "to bathe, to swim", stecken: "to plug in", Gemeinschaft: "community", Hörer: "listener, receiver",
  "Taschentuch:Tasche": "pocket", "Taschengeld:Tasche": "pocket", "Taschenlampe:Tasche": "pocket", "Taschendieb:Tasche": "pocket", Kohl: "cabbage", Automat: "machine", fahren: "to go, to drive", Zettel: "slip of paper",
  Garten: "garden", Dienst: "service, duty", Amt: "office", Gelenk: "joint", Boden: "floor", Mitglied: "member", Wechsel: "change", Holz: "wood", Kreis: "circle", Kunst: "art; künstlich = artificial",
  Umzug: "moving house", Verlängerung: "extension", halten: "to stop", Führung: "guided tour", Gebühr: "fee", Kraft: "power", Urlaub: "holiday", Aufenthalt: "stay", Kündigung: "notice", Reise: "trip, travel" };
/** Parts that mean nearly the same or go together too well: never offered next to each other, so only one answer is right. */
export const PART_ALIKE: readonly (readonly string[])[] = [["Rad", "Fahrrad", "Motor", "Tour"], ["Zimmer", "Raum", "Halle", "Küche"], ["Karte", "Ticket", "Plan", "Schein", "Pass"], ["Wagen", "Auto", "Bus", "Rad", "Zug"], ["Haus", "Heim", "Wohnung", "Hotel"],
  ["Platz", "Ort", "Stelle", "Hof", "Park", "Zentrum", "Punkt", "Markt"], ["Reise", "Fahrt", "Tour", "Urlaub", "Ferien", "fahren", "Rundfahrt", "Flug"], ["Dienst", "Geschäft", "Arbeit", "Beruf", "Ausbildung"], ["Eimer", "Tonne", "Kasten", "Dose", "Topf", "Schrank"],
  ["Müll", "Abfall"], ["Zeit", "Tag", "Frist", "Datum", "Jahr", "Stunde", "Woche", "Monat"], ["Arzt", "Praxis", "impfen"], ["Weg", "Straße", "Bahn", "wandern"], ["baden", "waschen", "spülen", "putzen", "Reinigung", "Mittel"], ["Jacke", "Mantel", "Anzug", "Hose", "Kleid"],
  ["Geld", "Bank", "Konto", "Kredit", "Preis", "Gebühr", "Rechnung"], ["Buffet", "Essen", "Frühstück", "Abend", "Mittag", "Nacht"], ["Saft", "Brühe", "Suppe", "Soße"], ["Kuchen", "Schokolade", "backen", "Pfanne"], ["Sprache", "Wort", "Kurs", "Schule", "Klasse"],
  ["Nummer", "Telefon", "Handy", "Anruf", "Ruf"], ["Tasche", "Koffer", "Sack", "Gepäck"], ["Schirm", "Bild", "Video"], ["Buchung", "Reservierung", "Bestätigung", "bestellen"], ["Regen", "Schnee", "Winter", "Wetter", "Wind"], ["Feuer", "Brand", "Alarm"],
  ["Garten", "Baum", "Wald", "Blume"], ["Hand", "Finger", "Kopf", "Hals", "Haar"], ["Feier", "Geburtstag", "Hochzeit", "Weihnachten"], ["Tisch", "Stuhl", "sitzen", "liegen", "Bett", "Schlaf"], ["Kind", "Familie", "Eltern", "Mutter", "Gast"],
  ["Anzeige", "Beschreibung", "Anweisung", "Anleitung", "Erklärung", "Meldung", "Nachricht", "Bericht"], ["Unfall", "Schmerz", "Versicherung"], ["Prüfung", "Abschluss"], ["Verkehr", "Auto", "parken"], ["Strom", "Kraft", "Licht", "Lampe"]];

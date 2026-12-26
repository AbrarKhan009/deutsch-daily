/* ---------- how the offline voices have to read a word (core/spoken.ts) ----------
   word=spelling for the voice. Only words the voice engine gets wrong by itself: wrong sound (Chemnitz), wrong stress (Hotel) or wrong length (Handtuch).
   Tested with the sounds the engine makes (tools/voice_sounds.py), compared with Wiktionary; names and abbreviations by hand. The learner never sees these spellings. */
export const SPOKEN = `
Abendessen=Abend-Essen Abenteuer=Aabenteuer abgeholt=abgehohlt Abitur=Aabitur Ablaufdatum=Ablauf-Daatumm Abo=Aboh Abschlussfest=Abschlussfesst Absender=Absänder Action=Äctschonn
Adjektive=Atjektiwe Adler=Aadler Adventszeit=Atvents-Zeit Afghanistan=Afghaanistan AG=A-Geh Agentur=Agäntur Aha=Ah-Hah Ahmad=Achmad Ahmadi=Achmadi Ahmads=Achmads Ahmed=Achmed
Akkusativ=Akkusatif Aktivität=Aktiwität Alkohol=Alko-Hol alleinerziehend=allein-Erziehend Allergie=Allärgie Allergien=Allärgien allergisch=allärgisch alternativ=altärnativ
alternative=altärnative Alternativen=Altärnativen altmodisch=alt-Modisch Altpapier=Altpapir Altstadt=Alt-Stadt Alufolie=Aalufolihe Ameise=Aameise Ameisen=Aameisen Amina=Amihna
Amir=Amihr Amira=Amihra Amiras=Amihras Ana=Ahna Ananas=Annanass Anas=Ahnas anbei=an-Bei anderthalb=andert-Halb angeblich=angéblich angeln=angln angelt=anglt
Anmeldegebühr=Anmelde-Gebühr Anmeldegebühren=Anmelde-Gebühren annehmen=ann-Nehmen Annonce=An-Onsse Annoncen=An-Onssen Anrufbeantworter=Anruf-Beantworter anstatt=an-Statt
Antibiotika=Antibjotika Antibiotikum=Antibjotikum Antwortbogen=Antwortbohgen anwenden=anwennden Anzeigetafel=Annzeige-Taafel Anzeigetafeln=Annzeige-Taafeln Apartment=App-Artmennt
Apartments=App-Artmennts Apfelkuchen=Apfelkouchen Apfelmus=Apfelmuhs App=Äpp Appetit=Appe-Tiet Applaus=App-Laus Apps=Äpps Aprikose=Apri-Kose Aprikosen=Apri-Kosen April=App-Rill
Aquarien=Aquaarien Aquarium=Aquaarium arabisch=araabisch Arbeiterinnen=Arbeiterrinnen Arbeitsstelle=Arbeitsställe Arbeitsstellen=Arbeitsställen Arbeitssuche=Arbeitsssuche
Arbeitsunfall=Arbeitssunfall Arbeitsunfähigkeitsbescheinigung=Arbeitssunfähigkeits-Bescheinigung Arbeitsunfähigkeitsbescheinigungen=Arbeitssunfähigkeits-Bescheinigungen
Arbeitsunfälle=Arbeitssunfälle Arbeitsvertrag=Arbeits-Vertrag Arbeitsverträge=Arbeits-Verträge Architekt=Archi-Tekt Architekten=Archi-Tekten Arzttermin=Aarzt-Termin Asyl=Aa-Syl
atmen=aatmen Au-pair=Oo-pär Au-pairs=Oo-pärs Auberginen=Aubärschinen Aufenthaltserlaubnis=Aufenthalts-Erlaupnis Aufenthaltserlaubnisse=Aufenthalts-Erlaupnisse aufgehört=aufgehöhrt
aufgewachsen=aufgewakssen aufhört=aufhöhrt aufwachsen=aufwakssen Ausbildungsvergütung=Ausbildungs-Vergütung Ausbildungsvergütungen=Ausbildungs-Vergütungen auschecken=austschecken
auseinander=aus-Einander ausgelöst=ausgelöhst Ausländerbehörde=Ausländer-Behöhrde Ausländerbehörden=Ausländer-Behöhrden Ausländerinnen=Auslände-Rinnen Autohaus=Auto-Haus
Autorin=Au-Torin Autorinnen=Autorienen außergewöhnlich=außer-Gewöhnlich Azubis=Aazubies Babys=Babyss Bachelor=Bätschelorr Bachelors=Bätschelorrs Backpapier=Backpapir
Backstube=Back-Stube Backup=Bäckapp Backups=Bäckapps Badeanzug=Bade-Annzug Badeanzüge=Bade-Annzüge Badehose=Bade-Hose Badehosen=Bade-Hosen Bademantel=Bade-Mantel
Bademäntel=Bade-Mäntel Badetuch=Bade-Thouch Badewanne=Bade-Wanne Badewannen=Bade-Wannen Badezimmer=Bade-Zimmer Badezimmertür=Bade-Zimmertür Badminton=Bätmintonn
Bahnhofstraße=Bahnhof-Straße Bahnsteig=Bahn-Steig Bahnsteige=Bahn-Steige baldmöglichst=bald-Möhklichßt Ballaststoffe=Ballastschtoffe Bangladesch=Banggla-Desch
Bankkonten=Banggkkonten Bankkonto=Bank-Konto barfuß=baarfuß Bargeld=Bar-Geld Bart=Baart Barzahlung=Bar-Zahlung Barzahlungen=Bar-Zahlungen Basilikum=Basil-Ikum
Bauchschmerzen=Bauch-Schmerzen Beach=Bietsch begrüßt=begrühßt Ben=Benn Benachrichtigung=Benaachrichtigung Benachrichtigungen=Benaachrichtigungen bengalisch=bengaalisch
Benutzerkonto=Benutzerkontoh Benzinpreis=Benzin-Preis Benzinpreise=Benzin-Preise Beratung=Beraatung Beratungen=Beraatungen Bergstraße=Bergschtraße
Berufsausbildung=Berufs-Aus-Bildung Berufschancen=Berufs-Chancen Berufserfahrung=Berufs-Erfahrung Berufsfeuerwehr=Beruhfsfeuerwehr Berufslebens=Beruhfslebens
Berufsschule=Berufs-Schule Berufsschulen=Berufs-Schulen berufstätig=berufs-Tätig berücksichtigen=berück-Sichtigen bestraft=bestraaft betet=bétet betont=betohnt
Betriebsrat=Betriebsraat bewerten=bewérten Bewertung=Bewértung Bewertungen=Bewértungen bewusstlos=bewustlos Bikini=Bikihni Bikinis=Bi-Kinis biometrisch=bieométrisch
biometrisches=bieométrisches Biomüll=Bieomüll Biotonne=Bieotonne Biryani=Birjahni Bleistift=Blei-Stift Bleistifte=Bleischtifte Blog=Blogg Blogs=Bloggs Blume=Bluhme Blumen=Bluhmen
Blumenstrauß=Blumenschtrauß Bluse=Bluhse Blusen=Bluhsen Blutdruck=Blut-Druck Body=Boddy Bohrmaschine=Bohrmaschiene Bohrmaschinen=Bohrmaschienen Bonbon=Bongbong Bonbons=Bongbongs
Borussia=Borussja Botschaften=Bohtschaften Bowling=Bohwling Branche=Brangshe Branchen=Brangshen Bratwurst=Brat-Wurrst Bratwürste=Braatwürrste Braunglas=Braun-Glas Bremse=Bremmse
bremsen=bremmsen Bronchitis=Bron-Chitis Broschüre=Bro-Schüre Broschüren=Bro-Schüren Brotdose=Brot-Dose Brotdosen=Brohtdosen Buchgeschäft=Buch-Geschäft Buchhalter=Buch-Halter
Buchhandlung=Buch-Handlung Buchhandlungen=Buch-Handlungen Buchung=Bouchung Buchungen=Bouchungen Buchungsbestätigung=Bouchungsbestätigung
Buchungsbestätigungen=Bouchungsbestätigungen Buchungsnummer=Bouchungsnummer Buchungsnummern=Bouchungsnummern Budget=Buddsché Budgets=Buddschés Buffet=Büffé Buffets=Büffés
Bushaltestelle=Bushalte-Stelle Bushaltestellen=Bushalte-Stellen Bärte=Bährte bügle=bühgle Bürgersteig=Bürgerschteig Bürgersteige=Bürgerschteige Bürgerversammlung=Bürger-Versammlung
Bürgerversammlungen=Bürger-Versammlungen Bürokauffrau=Büro-Kauffrau Bürokauffrauen=Büro-Kauffrauen Bürste=Bürrste Bürsten=Bürrsten Cafeteria=Cafetérja Cafeterien=Cafeterieen
Callcenter=Col-Center Camila=Camihla Camilas=Camihlas campen=cämpen Campingplatz=Cämpingplatz Campingplätze=Cämpingplätze CDs=Zeh-Dehs Chaos=Kaaoss Charaktere=Charaktäre
Chat=Tschätt Chatroom=Tschätroom Chats=Tschätts chatten=tschätten Chaudhry=Tschaudri Check-in=Tscheck-in Check-ins=Tscheck-ins Check-out=Tscheck-out checke=tschecke
checken=tschecken Chefin=Sheffin Chefinnen=Sheffinnen Chemnitz=Kemnitz chic=shik Chili=Tschili Chilis=Tschilis Chipkarte=Chip-Karte circa=zirca Citys=Sitties clever=clevr
Cloud=Claud Club=Clupp Clubs=Clubbs coach=cohtsch Comic=Commik Comics=Commiks Computerkurs=Computerkurrs Concierge=Kongßjärsch Container=Kontäner Containern=Kontänern
Couchs=Cautschs Cousin=Ku-Säng Cousins=Ku-Sängs Cricketverein=Cricket-Verein Croissant=Kroa-ßang Croissants=Kroa-ßangs Croutons=Krutongs Curry=Cörry Cäsar=Zäsar daher=da-Her
damals=daamals Damenfahrrad=Daamenfahrrad Damenfahrräder=Daamenfahrräder danach=da-Nach Daniel=Daaniäll Daniels=Daaniälls darstellen=daarstellen Darstellung=Daarstellung
Darstellungen=Daarstellungen Darts=Daarts Dativ=Daatif Datum=Daatumm Debatten=De-Batten Defibrillator=Defibrillahtor Delfin=Dell-Fin Dessert=Dessär Desserts=Dessärs
Deutschkenntnisse=Deutsch-Kenntnisse Deutschkurs=Deutschkurrs Deutschlandticket=Deutschland-Ticket Deutschlernen=Deutsch-Lernen Dienstagvormittag=Dienstag-Vormittag
Dienstplan=Dienst-Plan Displays=Displäis Distanz=Diss-Tanz Distanzen=Diss-Tanzen Diät=Dih-Ät Diäten=Dih-Äten Doktorin=Doktorien Doktorinnen=Dokk-Torinnen
Donnerstagnachmittag=Donnerstag-Naachmittag Doppelbett=Doppelbätt Doppelbetten=Doppelbätten Drama=Draama dran=drann Dresden=Drésden drin=drinn Drogerien=Drogerrieen
Druckerpatrone=Drucker-Patrone Dubois=Dü-Boa durcheinander=durch-Einander Durchfall=Durrchfall Durst=Durrst Duschgel=Duschgél duzte=duhzte DVDs=Deh-Fau-Dehs E-Mail=Ieh-Mail
E-Mail-Adresse=Ieh-Mail-Adresse E-Mail-Adressen=Ieh-Mail-Adressen E-Mails=Ieh-Mails Einbahnstraße=Einbahnschtraße Einbahnstraßen=Einbahnschtraßen einchecken=eintschecken
eingecheckt=eingetscheckt Einkaufszentrum=Einkaufs-Zentrum Einweihung=Einweiung Einweihungen=Einweiungen Einweihungsparty=Einweiungspaarti Einzelbett=Ainzelbett
Einzelbetten=Ainzel-Betten Einzelhandel=Ainzelhandel Einzelheit=Ainzelheit Einzelheiten=Ainzelheiten einzeln=ainzeln einzelne=ainzelne einzelnen=ainzelnen einzelner=ainzelner
einzelnes=ainzelnes Einzelzimmer=Ainzelzimmer Eishockey=Eishocky ekle=ékle Elektroniker=Elekt-Roniker Ellbogen=Ellbohgen Elterngeld=Eltern-Geld Emil=Emiel Emojis=Em-Ohddschis
Energien=Enärgien Energieverbrauch=Energie-Verbrauch Enkelin=Enkelinn enorm=en-Orm entgegengekommen=entgegenge-Kommen entgegenkommen=entgégenkommen entweder=enntweder Erbse=Ärbsse
Erbsen=Erbssen Erdbeben=Értbeben Erdbeere=Értbeere Erdbeeren=Értbeeren Erdgeschoss=Erd-Geschos Erdgeschosse=Erd-Geschosse Erdkunde=Érdkunde Erdnuss=Értnuss Erdnüsse=Értnüsse
erholt=erhohlt erklärt=erklährt erklärte=erklährte ermöglicht=ermöhklicht Erntehelfer=Ernte-Helfer Erste-Hilfe-Kurs=Erste-Hilfe-Kurrs erwachsen=erwakssen Erwachsene=Erwakssene
Erwachsenen=Erwakssenen Erwachsener=Erwakssener Essensreste=Essensresste Etage=Eh-Taasche Etagen=Eh-Taaschen EU=E-Uh eventuell=eväntuell Experte=Ex-Perte Experten=Ex-Perten
Expertin=Ex-Pertin Expertinnen=Ex-Pertinnen Export=Ex-Port Exporte=Ex-Porte Fahrkartenautomat=Fahrkarten-Automat Fahrplan=Fahrplaan Fahrrads=Fahr-Raads
Fahrradverleih=Fahrrad-Verleih Fahrradverleihe=Fahrrad-Verleihe Fahrradweg=Fahrrad-Weg Fahrradwerkstatt=Fahrrad-Werkschtatt Familienkalender=Familien-Kalender
Familienname=Familien-Name Familiennamen=Familien-Namen Familienstand=Familienschtand Fan=Fänn Fans=Fänns Fastenmonat=Fastenmonatt Fatima=Fahtima Fatimas=Fahtimas
faulenze=faulennze faulenzen=faulennzen Fax=Facks Faxe=Fackse faxen=faxenn Februar=Fébruar Feedback=Fiedbäck Feierabend=Feier-Abend Fernandez=Fernandes ferngesehen=fern-Gesehen
Fernglas=Fern-Glas Ferngläser=Fern-Gläser fernseher=fernsseher Finanzamt=Fi-Nanz-Amt Finanzämter=Fi-Nanzämter Finish=Finnish fit=fitt Fitnessstudio=Fitnesstudio
Fitnessstudios=Fitnessstuhdjos Fladenbrot=Flaadenbrot Flatrate=Fläträt flirten=flierten flirtet=fliertet Follower=Follohuer Food=Fud Foodtruck=Fud-Track Foodtrucks=Fud-Tracks
formal=forr-Mal Fotoapparat=Fotoapparaat Fotoapparate=Fotoapparaate Fotograf=Foto-Graf Fotografen=Fotogr-Afen Fotografien=Fotografieen Fotokurs=Fotokurrs Freitagabend=Freitag-Abend
Freitagnachmittag=Freitag-Naachmittag Freiwilligenagentur=Freiwilligen-Agäntur Freizeitangebot=Freizeit-Angebot Freizeitangebote=Freizeit-Angebote
Freizeitbeschäftigung=Freizeit-Beschäftigung Freizeitbeschäftigungen=Freizeit-Beschäftigungen Frischhaltefolie=Frischhalte-Folie Friseurin=Fri-Sörin Friseurinnen=Fri-Sörinnen
Frühstücksbuffet=Frühstücks-Büffé Frühstücksbuffets=Frühstücks-Büffés Fuchs=Fuchss Fußball=Fuß-Ball Fußballspiel=Fuhßballspiel Fußballtraining=Fuhßballträning
Fußballverein=Fuhßball-Verein Fußbälle=Fuhßbälle Fußgänger=Fuhßgänger Fußgängerzone=Fuhßgängerzohne Fußgängerzonen=Fuhßgängerzohnen fünfundvierzig=fünfundfirzig
Gabelstapler=Gabelstahpler Galerien=Galerrieen Gans=Ganns Garagen=Garaschen Garcia=Garßiha Garderobe=Garde-Robe Garderoben=Garde-Roben Garnele=Garr-Nele Garnelen=Garr-Nelen
Gartenstraße=Gartenschtraße Gasthaus=Gast-Haus Gasthäuser=Gast-Häuser Gebetsteppich=Gebétstepp-Ich Gebrauchsanweisung=Gebrauchssanweisung Gebrauchsanweisungen=Gebrauchssanweisungen
Geburtsdaten=Gebuhrts-Daten Geburtsdatum=Gebuhrts-Daatumm Geburtsort=Gebuhrtsort Geburtsorte=Gebuhrtsorte Geburtstagsfeier=Gebuhrtstagsfeiher Geburtstagsparty=Gebuhrtstaks-Party
Geburtsurkunde=Geburts-Urkunde Geburtsurkunden=Geburtssuhrkunden Gegensatz=Gégensatz gegenseitig=gégenseitig Gegensätze=Gégensätze Gegenteil=Gégenteil Gegenteile=Gégenteile
Gegenwart=Gégenwart gehagelt=gehaagelt Gehaltsabrechnung=Gehalts-Ab-Rechnung Gehaltserhöhung=Gehalts-Erhöhung Gehaltserhöhungen=Gehalts-Erhöhungen geholt=gehohlt Gehweg=Géweg
Gehwege=Géwege gehört=gehöhrt gehörte=gehöhrte geirrt=ge-Irrt Geldautomat=Geld-Automat Geldautomaten=Geld-Automaten gelöst=gelöhst gemalt=gemaalt Gemüselasagne=Gemüse-La-Sanje
Gemüselasagnen=Gemüse-La-Sanjen Gemüsereste=Gemüse-Reste genervt=genärvt Genitiv=Génitif geplant=geplaant geplante=geplaante geplantes=geplaantes
Gepäckaufbewahrung=Gepäck-Aufbewahrung Gepäckaufbewahrungen=Gepäck-Aufbewahrungen geradeaus=gerade-Aus geregnet=gerégnet Geschirrtuch=Geschirrthouch Geschirrtücher=Geschirrtühcher
Gesprächstermin=Gesprächs-Termin gewachsen=gewakssen gewalttätig=gewalt-Tätig Gips=Gipps Gipse=Gipsse Giraffe=Girr-Affe Giraffen=Gi-Raffen Girokarte=Schiro-Karte
Girokarten=Schiro-Karten Girokonten=Schirokonten Girokonto=Schirokontoh Gitarren=Gi-Tarren Giulia=Dschulia Giulias=Dschulias Glascontainer=Glaascontäiner glutenfreies=glu-Ténfreies
Goethe=Goete Goethestraße=Goete-Straße goldgelb=gold-Gelb Goldmedaille=Gold-Medaille googeln=gugeln Goslar=Goss-Lar Grafik=Graafik Grafiken=Graafiken Granatapfel=Granat-Apfel
Granatäpfel=Granat-Äpfel gratis=graatis Grillpartys=Grill-Paarties Großstadt=Groß-Stadt Grundgesetz=Grund-Gesetz grundsätzlich=gruntsätzlich Gruppenchat=Gruppen-Tschätt
Gruppenchats=Gruppentschätts Gruppengespräch=Gruppen-Gespräch größte=gröhßte größten=gröhßten Grünglas=Grün-Glas Guthaben=Gut-Haben Gutschein=Gut-Schein Gutscheine=Gut-Scheine
guttun=gut-Tun Gymnasien=Gymn-Asien Gymnasium=Gymnaasium Gästebett=Gäste-Bett Gästebetten=Gäste-Betten Gästeliste=Gäste-Liste Haarbürste=Haarbürrste Haarbürsten=Haarbürrsten
Hackbraten=Hack-Braten Hafenarbeiter=Haafenarbeiter Hafenstraße=Hahfenschtraaße Haferflocken=Haaferflocken Haftpflichtversicherung=Haftpflicht-Versicherung Hagel=Haagel
hageln=haageln halal=ha-Lal Halal-Fleisch=Ha-Lal-fleisch Halbpension=Halb-Pangsion Halloumi=Halluhmi Hals=Halls Halsketten=Halls-Ketten Halsschmerzen=Halls-Schmerzen
Haltestelle=Halte-Stelle Haltestellen=Halte-Stellen Hamster=Hammster Hamza=Hamsa Handarbeit=Hantarbeit Handarbeiten=Hantarbeiten Handtuch=Handthouch Handtücher=Handtühcher
Handyhülle=Handy-Hülle Handyhüllen=Handy-Hüllen Handynummer=Handy-Nummer Handynummern=Händinummern Handys=Händies Handyverbot=Handy-Verbot Handyvertrag=Handy-Vertrag
Handyverträge=Handy-Verträge Hashtag=Häshtägg Hassan=Hassann Hauptspeise=Haupt-Speise Hauptstadt=Haupt-Stadt Heiligabend=Heilik-Abend heiraten=heiraaten heiratet=heiraatet
Heiratsurkunde=Heiraats-Urkunde Heiratsurkunden=Heiratssuhrkunden Herkunft=Her-Kunft Herkunftsland=Hérkunftsland herstellen=her-Stellen Hersteller=Hérsteller
Herstellung=Her-Stellung herzustellen=hérzustellen heutzutage=heuttzutage Hey=Hej hierher=hier-Her hinlegen=hin-Legen Hintergrund=Hinntergrund Hintergründe=Hinntergründe
hinterher=hinterhér Hit=Hitt Hits=Hitts Hitzewelle=Hitze-Welle Hitzewellen=Hitze-Wellen Hobbys=Hobbies Hofflohmarkt=Hof-Flohmarkt holt=hohlt Homeoffice=Hommoffis
Homepages=Hohmpädsches Horizonte=Hori-Zonte Hotel=Hotell Hotelbar=Hotell-Bar Hotelfachfrau=Hotell-Fachfrau Hotelfachmann=Hotell-Fachmann Hotelgast=Hotell-Gast
Hotelgäste=Hotell-Gäste Hotelküche=Hotell-Küche Hotelküchen=Hotell-Küchen Hotels=Hotells Hotelzimmer=Hotell-Zimmer humorvoll=humor-Voll hungrig=hungrich hupt=huhpt
Hustensaft=Huhstensaft Hustensäfte=Huhstensäfte hustet=huhstet höchsten=höhchßten höchstens=höhchßtens Hörbuch=Höhrbouch Hörbücher=Höhrbücher Hörsaal=Höhrsaal Hörsäle=Höhrsäle
hört=höhrt hörte=höhrte hörten=höhrten Hörtext=Höhrtext Hörtexte=Höhrtexte Hübner=Hühbner IBAN=IBANn ICE=I-Zeh-Eh illegal=illégaal Imam=Im-Aam Imame=Im-Aame
Immobilienportal=Immobilien-Portal Immobilienportale=Immobilien-Portale Immobilienportalen=Immobilien-Portalen Import=Im-Port Importe=Im-Porte Industriegebiet=Industrie-Gebiet
Industriegebiete=Industrie-Gebiete Influencer=Influensser Informatik=Informaatik Informationstafel=Informations-Taafel Ingenieur=Inschén-Jöhr Ingenieure=Inschén-Jöhre
Ingenieurin=Inschén-Jöhrin Ingenieurinnen=Inschén-Jöhrinnen Innenstadt=Innenschtadt Institut=Insti-Tut Institute=Insti-Tute Integrationskurs=Integrations-Kurrs
intelligent=intälligent Intelligenz=Intälligenz Intensivkurs=Intensiv-Kurrs Interview=Interwju Interviews=Interwjus irgendein=irgen-Tein irgendwann=irgend-Wann irgendwie=irgentwie
irgendwo=irgend-Woh IT=Ei-Tie IT-Support=Ei-Tie-Support IT-Techniker=Ei-Tie-Techniker Jahrtausend=Jahr-Tausend Jahrtausende=Jahr-Tausende Jahrzehnt=Jahr-Zehnt
Jahrzehnte=Jahr-Zehnte Jana=Jahna Janas=Jahnas Jankovic=Jankowitsch Japanisch=Japaanisch Jeans=Dschins jedoch=je-Doch jobben=dschobben jobbt=dschobbt Jobbörse=Job-Börse
Jobbörsen=Dschopbörsen Jobcenter=Job-Center Jobs=Dschobbs Jobsuche=Dschopsuche jogge=dschogge joggen=dschoggen Jogginghose=Dschogginghose Joghurt=Jogurt Joghurts=Jogurts
Jollof-Reis=Dscholloff-Reis Journal=Schurnal Journalist=Schurnalist Journalisten=Dschurnalisten Journalistin=Dschurna-Listin Journalistinnen=Dschurna-Listinnen Jubiläen=Jubi-Läen
Jugendherberge=Jugendhärberge Jugendherbergen=Jugendhärbergen Kabel=Kaabel kabellos=Kaabel-Los Kaczmarek=Katschmarek Kaffeehaus=Kafféehaus Kaffeehäuser=Kafféehäuser
Kaffeemaschine=Kaffee-Maschine Kaffeemaschinen=Kaffee-Maschinen Kakao=Kakahho Kamillentee=Ka-Millen-Tee Kaninchen=Ka-Ninchen Kapitel=Ka-Pittel kaputt=ka-Putt kaputte=ka-Putte
kaputten=ka-Putten kaputtgegangen=ka-Puttgegangen kaputtgehen=ka-Puttgehen kaputtgemacht=ka-Puttgemacht kaputtmachen=ka-Puttmachen Karachi=Karatschi Karim=Ka-Rihm Karotte=Ka-Rotte
Karotten=Ka-Rotten Kartoffelsalat=Kartoffel-Salat Kartoffelsalate=Kartoffelsalaate Karton=Karr-Ton Kartons=Karr-Tons Kassiererin=Kassiere-Rinn Kassiererinnen=Kassiere-Rinnen
Katastrophe=Katast-Rophe Katastrophen=Katast-Rophen Kekse=Kéksse kennengelernt=kennen-Gelernt kennenlernen=kennenlärnen kennenzulernen=kennenzulärnen Khan=Kahn
Kichererbse=Kiche-Rerbsse Kichererbsen=Kiche-Rerbssen Kim=Kimm Kinderarzt=Kinder-Aarzt Kinderbetreuung=Kinder-Betreuung Kinderbett=Kinderbätt Kinderbetten=Kinderbätten
Kinderbuch=Kinderbouch Kinderärzte=Kinder-Ährzte Kinderärztin=Kinder-Ährztin Kinderärztinnen=Kinder-Ährztinnen Kiosk=Kieosk Kioske=Kieoske Kirchen=Kirrchen
Kleidertauschparty=Kleidertausch-Party Kleidertauschpartys=Kleidertausch-Partys Kleinstadt=Klein-Stadt Klimaanlage=Klimaaanlage Klimaanlagen=Klimaaanlagen Knoblauch=Knohplauch
knusprig=knussprig Kochbuch=Koch-Buch Koffein=Koffé-Ien Komfort=Komm-For Kommode=Komm-Ode Kommoden=Komm-Oden Kompromiss=Kompro-Miss Kompromisse=Kompro-Misse Konfitüre=Konfi-Türe
Konfitüren=Konfi-Türen Konjunktiv=Konn-Junktiv Kontoauszug=Konto-Auszug Kontoauszüge=Konto-Auszüge Kontonummer=Konto-Nummer Kontonummern=Konto-Nummern Kopfschmerzen=Kopf-Schmerzen
Kopftuch=Kopfthouch Kopftücher=Kopftühcher Koriander=Kori-Ander Kostüm=Koss-Tüm Kostüme=Koss-Tüme Krankenpfleger=Kranken-Pfleger Krankenschwester=Kranken-Schwester
Krankenschwestern=Kranken-Schwestern Krankenversicherung=Kranken-Versicherung Krankenversicherungen=Kranken-Versicherungen Krawatte=Kra-Watte Krawatten=Kra-Watten
Kreativität=Kreatiwität Kreditkarte=Kredit-Karte Kreditkarten=Kredit-Karten Kreisverkehr=Kreis-Verkehr Kreisverkehre=Kreis-Verkehre Kriminalpolizei=Kriminal-Polizei
Kritik=Kritt-Iek Kritiken=Kri-Tieken Kundenservice=Kunden-Sörvis Kundensupport=Kunden-Support Kunststoff=Kunst-Stoff Kunststoffe=Kunstschtoffe Kurs=Kurrs Kurtaxe=Kuhrtackße
Kurtaxen=Kuhrtackßen Kuscheltier=Kuscheltierr Kuscheltiere=Kuscheltierre Kündigungsfrist=Kündigungsfrisst Kündigungsfristen=Kündigungsfrissten Künste=Künnste
Kürbissuppe=Kürbisssuppe Labor=Laabor Lachs=Lakks Lachse=Laksse Ladegerät=Lade-Gerät Ladegeräte=Lade-Geräte Ladekabel=Lade-Kaabel Lagerarbeiter=Lager-Arbeiter
Lagerfeuer=Laagerfeuer Lagern=Lahgern Lahore=La-Hor Landstraße=Landstraaße Laptop=Läptop Laptops=Läptops Lasagne=La-Sanje Lebensgefahr=Lebens-Gefahr Lebkuchen=Lebkouchen
Lefevre=Lö-Fähwer leidtun=leittun leiht=leit lest=lést Leuchtturm=Leucht-Turm Leuchttürme=Leucht-Türme Lieblingsband=Lieplingsbänd Lieblingsessen=Lieplingssessen
Lieferservice=Liefer-Sörvis Likes=Laiks Limette=Li-Mette Limit=Límmit Limonade=Limon-Ade Limonaden=Limo-Naden Lindenstraße=Lindenschtraße Literatur=Litterratur Lobbys=Lobbies
Location=Lo-Käischen Logistikfirma=Logistik-Firma Lorenz=Lorennz losfahren=los-Fahren losgegangen=los-Gegangen losgehen=los-Gehen losging=lohsging Luftballons=Luftballongs
lädt=lähdt Mailboxen=Mail-Boxen maile=mejle mailen=mejlen Makler=Maakler Malerei=Male-Rei Malereien=Male-Reien malt=maalt Mango=Manggo Mangos=Manggos Marias=Marie-As
Marmelade=Marmel-Ade Marmeladen=Marme-Laden Maschinenbau=Maschinen-Bau Master=Maaster Materialien=Materiaalien Matratze=Matt-Ratze Matratzen=Matt-Ratzen Max=Macks
Mayonnaise=Majo-Näse Maßnahme=Maaßnahme Maßnahmen=Maaßnahmen Mechaniker=Mechan-Iker Mechanikerin=Mechan-Ikkerin Medaillen=Me-Daljen Meeting=Mieting Mehrwertsteuer=Mehrwert-Steuer
Meldebescheinigung=Melde-Bescheinigung Meldeschein=Melde-Schein Meldescheine=Melde-Scheine Melodien=Mellodieen Memory=Memmory Menüs=Me-Nüs Mikrowelle=Miekrowälle
Mikrowellen=Miekrowällen Milliarde=Mill-Jarde Milliarden=Mill-Jarden Mindesthaltbarkeitsdatum=Mindest-Haltbarkeitsdaatumm Mineralwasser=Mineral-Wasser Mineralwässer=Mineral-Wässer
Minibar=Minnibar Minijob=Minni-Job minimal=mini-Mal Ministerin=Mi-Nisterin Ministerinnen=Ministe-Rinnen Misserfolg=Missärfolg Missverständnis=Miss-Verstäntnis
Missverständnisse=Miss-Verstäntnisse Mitarbeiterinnen=Mitarbeiterrinnen Mittagessen=Mittag-Essen mittlerweile=mittler-Weile Mobilität=Mobielität Mobiltelefon=Mobil-Telefon
Mobiltelefone=Mobil-Telefone modal=mo-Dal Modeindustrie=Mode-Industrie Moderator=Moderaator Module=Mo-Dule Moin=Meun Monatsende=Monatts-Ende Monatsvertrag=Monatts-Vertrag
Monatsverträge=Monatts-Verträge Monde=Mohnde Montage=Mohntage Montagmorgen=Montag-Morgen Montagvormittag=Montag-Vormittag Moreau=Morooh Motoren=Mohtoren Mountainbike=Mauntänbaik
Muhammad=Mu-Hammad Muse=Muhse Musiker=Musieker Musikerin=Muhsikkerin Muskelkater=Muskelkaater Muslime=Mus-Lime Muslimin=Mus-Liminn Musliminnen=Mus-Liminnen
Möglichkeiten=Möhglichkeiten möglichst=möhklichßt Mückenstich=Mückenschtich Mückenstiche=Mückenschtiche Mülltrennung=Müll-Trennung Münster=Münnster Müsli=Mühsli Müslis=Mühslis
Nachbar=Nachbaar nachdenken=naachdenken Nachfrage=Naachfrage nachfragen=naachfragen nachgeschaut=naachgeschaut nachhaltig=naachhaltig Nachhaltigkeit=Naachhaltigkeit
nachhaltigsten=naachhaltigsten nachher=naachhér Nachhilfe=Naachhilfe Nachmittag=Naachmittag Nachmittage=Naachmittage Nachmittags=Naachmittags nachmittags=naachmittags
Nachname=Naachname Nachnamen=Naachnamen nachreichen=naachreichen Nachricht=Naachricht Nachrichten=Naachrichten nachschauen=naachschauen nachschlagen=naachschlagen
nachsehen=naachsehen Nachspeise=Naach-Speise Nachspeisen=Naach-Speisen nachsprechen=naachsprechen Nachteil=Naachteil Nachteile=Naachteile Nachtisch=Naachtisch
Nachtische=Naachtische Nachtportier=Nachtportierr Nachtportiers=Nachtportierrs Nachweis=Naachweis Nachweise=Naachweise nachweisen=naachweisen Nachwuchs=Naachwuks Nadel=Naadel
Nadeln=Naadeln Nagel=Naagel Nagellack=Naagel-Lack Nagellacke=Naagel-Lacke naiv=nah-Iv naive=nah-Ive Namensschild=Nahmens-Schild Narkose=Narr-Kose Narkosen=Narr-Kosen
Nationalfeiertag=National-Feiertag Nationalfeiertage=National-Feiertage Nationalität=Nationallität nebenan=neben-An nebenbei=nebbenbei Nebenjob=Nebendschob Nebenjobs=Nebendschobbs
Nebenkostenabrechnung=Nebenkostenaprechnung nerve=nerfe Nerven=Nerfen nervös=nerr-Vös nervöser=nerr-Vöser Neugier=Neugierr neunundneunzig=neunund-Neunzig Nguyen=Nu-Jenn
nirgendwo=nirgentwoh Niveaus=Ni-Voos Nominativ=Nominatif Norddeutschland=Nortdeutschland Nordpol=Nord-Pol normalerweise=normaler-Weise Notdienst=Not-Dienst Notfall=Not-Fall
Notfälle=Nohtfälle Notiz=No-Tiz Notizen=No-Tizen Notruf=Not-Ruf Notrufe=Nohtrufe Notrufnummer=Nohtruhfnummer Novotny=Nowottni Nudelsalat=Nudel-Salat nächst=nähchßt nächste=nähchßte
nächsten=nähchßten nächster=nähchßter nächstes=nähchßtes Nähkurs=Näh-Kurrs oberflächlich=ohberflächlich Obergeschoss=Ober-Geschos Obergeschosse=Ober-Geschosse
Oberkörper=Ober-Körper Oberschenkel=Ohberschenkel Obstschale=Ohbstschale okay=oh-Kay Olivenöl=Ol-Ivenöl Online-Kurs=Online-Kurrs Onlinebanking=Online-Bängking Opferfest=Opferfesst
Orange=Oh-Rangsche orange=oh-Rangsch Orangen=Oh-Rangschen orangen=oh-Rangschen Orangensaft=Oh-Rangschen-Saft Orangensäfte=Oh-Rangschen-Säfte Orangensäften=Oh-Rangschen-Säften
Organisatorin=Organisa-Torin Osterferien=Oster-Fehrien oval=of-Al Ozean=Ozeaan Ozeane=Ozeaane Paketstation=Paket-Station Pakistan=Paakistan Pakistaner=Pakiestaner
Pakistanerin=Pakis-Taanerin Pakistani=Pakistanni Panik=Paanik Papagei=Papa-Gai Papageien=Papa-Gaien Paracetamol=Parazettamol Parfüm=Parr-Füm Parfüms=Parr-Füms Paris=Paaris
Parkhotel=Park-Hotell Partizip=Parti-Zip Partys=Paarties Patientin=Patient-In Patientinnen=Patient-Innen Pauschalreise=Pauschahl-Reise Pauschalreisen=Pauschahl-Reisen
Pazifik=Paazifik PCs=Peh-Zehs Pedal=Pe-Dahl Pedale=Pe-Dahle Penicillin=Penizillin Pension=Pangsion Pensionen=Pangsionen Personalabteilung=Personal-Ab-Teilung
Personalabteilungen=Personal-Abteilungen Personalausweis=Personal-Ausweis Personalausweise=Personal-Ausweise Petrov=Petroff Pfannenwender=Pfannenwennder Pfannkuchen=Pfankouchen
Pfefferminztee=Pfefferminz-Tee Pflaumenkuchen=Pflaumenkouchen Pflegedienst=Pflege-Dienst Pflegehelfer=Pflege-Helfer Pilot=Pi-Lot Piloten=Pi-Loten PIN=Pinn Pinguine=Pinguihne
PINs=Pinns plant=plaant Planung=Plaanung Planungen=Plaanungen Plastikkarte=Plastikk-Karte Plural=Pluraal Politiker=Pohlitiker Polizeiwache=Polizei-Wache
Polizeiwachen=Polizei-Wachen Polizistin=Poli-Zistin Polizistinnen=Poli-Zistinnen Portemonnaies=Portmonnäs Poster=Pohster Postfiliale=Postfiljale Postleitzahl=Postleittzahl
Postleitzahlen=Postleittzahlen Praktikantin=Prakti-Kantin Praktikantinnen=Prakti-Kantinnen Praxen=Praxenn Prepaidkarte=Prepäidkarte Professorin=Profess-Orin
Professorinnen=Profess-Orinnen Profi=Proh-Fi Profilbild=Profil-Bild Profis=Prof-Is Profisportler=Profi-Sportler Prost=Prohst Präsens=Präsenns Präsentation=Präsäntation
Präsentationen=Präsäntationen präsentiere=präsäntiere präsentieren=präsäntieren Präteritum=Prä-Teritumm Publikum=Puhblikum Pullover=Pull-Over Punktzahl=Punkt-Zahl
Punktzahlen=Punkt-Zahlen Puzzle=Passel Puzzles=Passels Quadratmeter=Quadrat-Meter Quadratmetern=Quadrat-Metern Quiz=Quiss Rabatt=Ra-Batt Rabatte=Ra-Batte Radfahren=Rad-Fahren
Radfahrer=Rad-Fahrer Radfahrerin=Raadfahrerin Radiergummi=Radier-Gummi Radiergummis=Radier-Gummis Radieschen=Ra-Dieschen Radio=Raadjo Radios=Raadjos Radtour=Rad-Tour Radweg=Rad-Weg
Radwege=Raatwege Rasenmäher=Raasenmäher Ratenzahlung=Raatenzahlung Rathaus=Rat-Haus Rathäuser=Rat-Häuser Ratschlag=Rat-Schlag Ratschläge=Raatschläge Realität=Reallität
Realschulabschluss=Real-Schulabschluss Realschulabschlüsse=Real-Schulabschlüsse Realschule=Real-Schule Recherche=Re-Schersche Recherchen=Re-Scherschen Rechtsanwalt=Rechtssanwalt
Rechtsanwälte=Rechtssanwälte rechtzeitig=recht-Zeitich recyceln=rie-ßaikeln Recycling=Rie-ßaikling Reform=Re-Form Reformen=Re-Formen Regenbogen=Regenbohgen
Regionalexpress=Regjonal-Express Regionalzug=Regjonal-Zug Regionalzüge=Regjonal-Züge Regisseur=Reschisseur Regisseure=Reschisseure regnen=régnen regnerisch=régnerisch regnet=régnet
regnete=régnete Reihenfolge=Reienfolge Reihenfolgen=Reienfolgen Reinigungsfirma=Reinigungs-Firma Reisebüro=Reise-Büro Reisebüros=Reise-Büros Reiseversicherung=Reise-Versicherung
Reißverschluss=Reiß-Verschluss Reißverschlüsse=Reiß-Verschlüsse Reklame=Rek-Lame Reklamen=Rek-Lamen Rekord=Re-Kord Rekorde=Re-Korde Rentenversicherung=Renten-Versicherung
Rentenversicherungen=Renten-Versicherungen Reportage=Reporr-Taasche Reportagen=Reporr-Taaschen Reporter=Re-Porter Reporterin=Re-Porterin Reporterinnen=Re-Porterinnen Retoure=Reture
rezeptfrei=rezept-Frei Rezeptionistin=Rezepzjo-Nistin Rezeptionistinnen=Rezepzjo-Nistinnen Rezeptionsbuch=Rezeptions-Buch Roth=Rot Rufnummer=Ruf-Nummer Rufnummern=Ruhfnummern
ruft=ruhft Rückenschmerzen=Rückenschmärzen Rückerstattung=Rückärschtattung Rückerstattungen=Rückärschtattungen Rücksicht=Rück-Sicht Rührei=Rühreih Sabines=Sabihnes Samir=Sa-Mier
Samira=Samihra Samiras=Samihras Samstagabend=Samstag-Abend Samstagabende=Samstag-Abende Samstagnachmittag=Samstag-Naachmittag Samstagvormittag=Samstag-Vormittag Sandale=San-Dale
Sandalen=San-Dalen Sandwich=Säntwitsch Sandwiches=Säntwitsches Sanitätern=Sani-Tähtern Sara=Sahra Saras=Sahras Saudi-Arabien=Saudi-Araabien Saunabesuch=Sauna-Besuch scannen=scännen
Scanner=Scänner Schauspielerinnen=Schauspielerrinnen Schlafanzug=Schlaafanzug Schlafanzüge=Schlaafanzüge Schlafengehen=Schlaafengehen Schlafexperten=Schlaafexperten
Schlafprobleme=Schlaafprobleme Schlafproblemen=Schlaafproblemen Schlafsack=Schlaf-Sack Schlafsäcke=Schlaafsäcke Schlafzimmer=Schlaf-Zimmer Schlagzeug=Schlag-Zeug
Schlagzeuge=Schlag-Zeuge schläft=schlähft schnarchen=schnarrchen Schneidebrett=Schneide-Brett Schokoladenkuchen=Schokoladen-Kuchen Schriftstellerinnen=Schriftstelle-Rinnen
Schublade=Schub-Lade Schubladen=Schub-Laden schubsen=schubssen Schulfest=Schuhl-Fest Schulte=Schullte Schultes=Schulltes schält=schählt seitdem=seit-Dém Sekretärin=Sekretährin
Sekretärinnen=Sekré-Tärinnen Selfie=Selfi Sellerie=Selle-Rie Semester=Se-Mester Seminar=Semi-Nar Seminare=Semi-Nare Senioren=Senjoren Serien=Sérien Service=Sörvis
Serviette=Servih-Ette Servietten=Servieetten Shuttle=Schattel Shuttlebus=Schattel-Bus Sicherheitsschuhe=Sicherheitssschuhe Silvester=Sill-Vester SIM=Simm SIM-Karte=Simm-Karte
Singular=Sinn-Gular Skier=Ski-er Skifahren=Ski-Fahren Smartphone=Smartphon Smoothie=Smuhsi Smoothies=Smuhsis sobald=so-Bald Software=Softwähr Softwareentwickler=Softwärentwickler
Softwarefirma=Software-Firma solange=so-Lange Solaranlage=Solar-An-Lage Sommerfest=Sommerfesst Sonderangebot=Sonder-An-Gebot Sonderangebote=Sonder-An-Gebote Songs=Songss
Sonnencreme=Sonnencräm Sonnencremes=Sonnencräms Sonntagabend=Sonntag-Abend Souvenir=Souvennier Souvenirs=Souvenniers soviel=so-Viel sowieso=so-Wie-so Sozialarbeiter=Sozial-Arbeiter
Sozialarbeiterin=Sozial-Arbeiterin Sozialarbeiterinnen=Sozial-Arbeiterrinnen Sozialkunde=Sozial-Kunde Sozialversicherung=Sozial-Versicherung
Sozialversicherungen=Sozial-Versicherungen Spanien=Spaanien spanisch=spaanisch spanischen=spaanischen Sparkasse=Spaarkasse Sparpreis=Spaar-Preis Sparpreise=Spaar-Preise
spart=spaart Spaziergang=Spazier-Gang Spaziergänge=Spazier-Gänge Spezialistin=Spezja-Listin Spiegelei=Spiegeleih Spiegeleier=Spiegeleiher Sportverein=Sport-Verein
Sprachkurs=Sprachkurrs Sprachniveau=Sprach-Niveau Sprachwissenschaftler=Sprach-Wissenschaftler Sprechstunde=Sprech-Stunde Sprechstunden=Sprech-Stunden sprichst=sprichßt
Spätschicht=Spät-Schicht Spätschichten=Spähtschichten Spülmaschine=Spühlmaschiene Spülmaschinen=Spühlmaschienen Spülmittel=Spühlmittel Staatsangehörigkeit=Staats-An-Gehörigkeit
Staatsangehörigkeiten=Staats-An-Gehörigkeiten Stadien=Staadien Stadion=Staadjonn Stadtplan=Stadt-Plan Stadtteil=Stadt-Teil Stadtteile=Stadt-Teile Stadtverwaltung=Stadt-Verwaltung
Stadtverwaltungen=Stadt-Verwaltungen Stadtzentrum=Stadt-Zentrum Standesamt=Standes-Amt Standesämter=Standessämter stattdessen=statt-Dessen Steak=Stäk Steaks=Stäks
Stellplatz=Stell-Platz Stellplätze=Stell-Plätze Steuererklärung=Steuer-Erklärung Steuererklärungen=Steuer-Erklärungen Stornogebühr=Storno-Gebühr Stornogebühren=Storno-Gebühren
Strafzettel=Straafzettel Straßenbahn=Straaßenbahn Straßenbahnen=Straaßenbahnen Straßenbahnlinie=Straaßenbahnlinie Straßenfest=Straßen-Fest Straßenverkehr=Straßen-Verkehr
streamen=strimen Strohhalm=Stroh-Halm Strohhalme=Stroh-Halme Stromrechnung=Strom-Rechnung Stromrechnungen=Strom-Rechnungen Studentenwohnheim=Studenten-Wohnheim Studentin=Stu-Dentin
Studentinnen=Stu-Dentinnen Studiengang=Studien-Gang Studiengänge=Studien-Gänge Stundenplan=Stundenplaan stört=stöhrt Suchmaschine=Suchmaschiene Suchmaschinen=Suchmaschienen
Suite=Swiet Suiten=Swieten Surfbrett=Söhrfbrätt Surfbretter=Söhrfbrätter surfen=söhrfen surft=söhrft Swimmingpools=Swimmingpoolss Szymanski=Schimanski Südamerika=Süd-Amerika
T-Shirt=Tie-Schört T-Shirts=Tie-Schörts Tablet=Täblet Tablette=Tabl-Ette Tafel=Taafel Tafeln=Taafeln Tagesablauf=Tages-Ablauf Tagesabläufe=Tages-Abläufe Tagesausflug=Tages-Ausflug
Tageskarte=Tages-Karte Tagesmutter=Tages-Mutter Tagesmütter=Taagesmütter Tagessuppe=Tages-Suppe Tageszeit=Tages-Zeit Tageszeiten=Taageszeiten tagsüber=taagssüber
Tagungsraum=Taagungsraum Tagungsräume=Taagungsräume Tanzkurs=Tanzkurrs Tapete=Ta-Pete Tapeten=Ta-Peten Tarif=Ta-Rif Tarife=Ta-Rife Taschentuch=Taschenthouch
Taschentücher=Taschentühcher Tastenkombination=Tastenkombinationn Tatsache=Tat-Sache Tatsachen=Taatsachen tatsächlich=taatsächlich Teamarbeit=Team-Arbeit teamfähig=team-Fähig
teamfähigen=tiemfähigen Teams=Tims Teilnehmerinnen=Teilnehmerrinnen Telefongespräch=Telefon-Gespräch Telefonnummer=Telefon-Nummer Telefonnummern=Telefon-Nummern Terminal=Törminäll
Terminals=Töhrminälls Terminkalender=Termin-Kalender Terminvorschlag=Termin-Vorschlag Terrasse=Terr-Asse Terrassen=Terr-Assen Theaterstück=Theater-Stück Thunfisch=Thuhnfisch
Thunfische=Thuhnfische Tiefgaragen=Tiefgaraschen Tierarzt=Tieer-Aarzt Tierärzte=Tierährzte Tischreservierung=Tisch-Reservierung Tischtennis=Tisch-Tennis Toast=Tohst Toaster=Tohster
Toasts=Tohsts Toilette=Toa-Lette Toiletten=Tohletten Toilettenpapier=Toaletten-Papier Toilettenspülung=Tohletten-Spülung Toilettenspülungen=Toa-Lettenschpülungen Toleranz=Tole-Ranz
Tomatensoße=Tomaten-Soße Tomatensoßen=Tomaten-Soßen Tomatensuppe=Tomaten-Suppe Tomatensuppen=Tomaten-Suppen Toms=Tomms Touristin=Tou-Ristin Touristinnen=Tou-Ristinnen
Trainerin=Tränerin Trainerinnen=Tränerrinnen Training=Träning Trainings=Tränings Trainingsgerät=Träningsgerät Trainingsgeräte=Träningsgeräte Trainingsplan=Träningsplaan
Trainingspläne=Träningspläne Transport=Tranns-Port Transporte=Tranns-Porte Transporter=Tranns-Porter Trikot=Trikko Trikots=Trikkos trösten=tröhsten tröstet=tröhstet Tuch=Thouch
Tücher=Tühcher türkis=türr-Kies TÜV=Tüff Ultraschall=Ulltraschall umarmen=um-Armen umarmt=um-Armt Umbuchung=Umbouchung Umbuchungen=Umbouchungen umsonst=um-Sonst
Umzugsauto=Umzugssauto unabhängig=unaabhängig Untergeschoss=Unnter-Geschos Untergeschosse=Unnter-Geschosse Unterhose=Unnter-Hose Unterhosen=Unnter-Hosen Unterkunft=Unnter-Kunft
Unterkünfte=Unnter-Künfte Unterlagen=Unnter-Lagen Untermiete=Unnter-Miete Unterricht=Unnter-Richt Unterschied=Unnter-Schied Unterschiede=Unnter-Schiede
unterschiedlich=unnter-Schiedlich unterschiedliche=unnter-Schiedliche unterschiedlichen=unnter-Schiedlichen Untertasse=Unnter-Tasse Untertassen=Unnter-Tassen
Untertitel=Unnter-Titel Untertiteln=Unnter-Titeln unterwegs=unterrwegs Unterwäsche=Unnter-Wäsche Urlaubsantrag=Urlaupsantrag Urlaubsanträge=Urlaupsanträge Ursache=Uhrsache
Ursachen=Uhrsachen ursprünglich=uhrsprünglich USA=U-Ess-Ah USB=U-Ess-Beh Vanille=Va-Nille vegetarisch=vegetaarisch vegetarische=vegetaarische vegetarisches=vegetaarisches Verb=Värb
Verben=Värben Verbrauchsdatum=Verbrauchs-Daatumm Verbs=Värbs Vereinsheim=Vereinssheim vergeblich=vergéblich vergesse=vergässe verheiratet=verheiraatet
Verlängerungskabel=Verlängerungs-Kaabel verschlafener=verschlaafener verschreibungspflichtig=verschreibbungspflichtig Versichertenkarte=Versicherten-Karte
Versicherungskarte=Versicherungs-Karte verursachen=veruhrsachen Verursacher=Veruhrsacher verursacht=veruhrsacht Verzeihung=Verzeiung Videokonferenz=Video-Konferenz
Videokonferenzen=Video-Konferenzen viertel=firtel Viertelstunde=Firtelschtunde Viertelstunden=Firtelschtunden vierzehn=firzehn vierzehnte=firzehnte vierzehnten=firzehnten
vierzig=firzig Visitenkarte=Vi-Sitenkarte Visitenkarten=Vi-Sitenkarten Volleyball=Wolläibball Vollkornbrot=Volkornbrot Vollpension=Voll-Pangsion voneinander=von-Einander
vorher=vorhér Vorname=For-Name Vornamen=Fohrnamen Voucher=Wautscher Vukovic=Wukowitsch Vögel=Fögel wachsen=wakssen Wagner=Waagner wahrscheinliche=wahr-Scheinliche
Warmmiete=Warm-Miete Warnemünde=Warne-Münde Warteliste=Wartelisste Wartelisten=Wartelissten WCs=Weh-Zehs Wechselkurs=Wechselkurrs Wechselstube=Wechselstuhbe
Wegbeschreibung=Wek-Beschreibung Wegbeschreibungen=Wek-Beschreibungen weggelaufen=wekgelaufen weggerutscht=weg-Gerutscht weggeworfen=weg-Geworfen weglegen=weg-Legen
wegwerfen=weg-Werfen Weihnachten=Weinachten Weihnachtsfeier=Weinachtsfeiher Weihnachtsmann=Weinachtsmann Weihnachtsmarkt=Weinachtsmarkt Weihnachtsmänner=Weinachtsmänner
Weihnachtsmärkte=Weinachtsmärkte werde=wérde werden=wérden Werkstatt=Werk-Statt Werkstudent=Werk-Student wertlos=wértlos Wertstoffhof=Wértschtoffhof Wertstoffhöfe=Wértschtoffhöfe
wertvoll=wértvoll wertvolle=wértvolle wertvollen=wértvollen weshalb=wess-Halb westafrikanisches=westafrikaanisches Wettbewerb=Wett-Bewerb Wettbewerbe=Wett-Bewerbe
Wettervorhersage=Wetter-Vorhersage Wettervorhersagen=Wetter-Vorhersagen WGs=Weh-Gehs widerspreche=wiederspreche widersprechen=wiedersprechen wiederbekommen=wieder-Bekommen
wiederholt=wiederhohlt wiederholte=wiederhohlte Wiederhören=Wiedderhören wiederkommen=wiedderkommen wiedersehen=wieddersehen wieso=wie-So woanders=wo-anders Wochenende=Wochenennde
Wochenenden=Wochenennden wofür=wo-Für wohin=wohinn Wohngeld=Wohn-Geld Wohngemeinschaft=Wohn-Gemeinschaft Wohngemeinschaften=Wohn-Gemeinschaften
Wohnungsgeberbestätigung=Wohnungsgeber-Bestätigung Wohnungsgeberbestätigungen=Wohnungsgeber-Bestätigungen Wohnungssuche=Wohnungsssuche Wohnungstür=Wohnungs-Tür Wojcik=Weutschick
Wow=Wau wozu=wo-Zu wunderschön=wunder-Schön Wuppertal=Wupper-Tal Wurst=Wurrst Wäscheservice=Wäsche-Sörvis Wörterbuch=Wörterbouch Würste=Würrste Wüste=Wühste Wüsten=Wühsten
Xanthippe=Xanth-Ippe Yilmaz=Jilmas Zahnbürste=Zahnbürrste Zahnbürsten=Zahnbürrsten Zahnpasta=Zahn-Pasta Zahnschmerzen=Zahn-Schmerzen zart=zaart Zebra=Zébra Zebras=Zébras
Zebrastreifen=Zébraschtreifen Zeitungsartikel=Zeitungs-Artikel zerstört=zerstöhrt Zielinski=Zie-Linski Zigarette=Ziga-Rette Zimmerkategorie=Zimmer-Kategorie
Zimmerservice=Zimmer-Sörvis zubereiten=zuh-Bereiten zubereitet=zuh-Bereitet Zucchini=Zuccini Zuckerfest=Zuckerfesst Zufall=Zuh-Fall Zufälle=Zuh-Fälle zufällig=zuh-Fällig
zugehört=zuh-Gehöhrt zuhören=zuh-Hören Zuhörer=Zuh-Hörer Zuhörern=Zuh-Hörern Zukunft=Zuh-Kunft Zukunftsplanung=Zukunfts-Plaanung zukünftig=zuh-Künftig zukünftige=zuh-Künftige
zulassen=zuh-Lassen zumachen=zuh-Machen zunehmen=zuh-Nehmen zunimmt=zuh-Nimmt zunächst=zunähchßt zurecht=zuh-Recht zurücksenden=zurücksennden Zusage=Zuh-Sage zusagen=zuh-Sagen
zuschauen=zuh-Schauen Zuschauer=Zuh-Schauer Zuschlag=Zuh-Schlag Zuschläge=Zuh-Schläge zusehen=zuh-Sehen Zustellbett=Zuh-Stellbett Zustellbetten=Zuh-Stellbetten
zustellen=zuh-Stellen zustimmen=zuh-Stimmen Zustimmung=Zuh-Stimmung Zustimmungen=Zuh-Stimmungen zuständig=zuh-Ständig zusätzlich=zuh-Sätzlich zusätzliche=zuh-Sätzliche
zusätzliches=zuh-Sätzliches Zutat=Zuh-Tat Zutaten=Zuh-Taten zuverlässig=zuh-Verlässig Zuverlässigkeit=Zuh-Verlässigkeit Zuwanderer=Zuh-Wanderer zuwinken=zuh-Winken
Zuzahlung=Zuh-Zahlung Zweizimmerwohnung=Zwei-Zimmerwohnung Ägypten=Äh-Gypten ärztliche=ährztliche ärztlichen=ährztlichen Überblick=Ühberblick Überblicke=Ühberblicke
Übergabe=Ühbergabe Übergabebuch=Ühbergabebouch überglücklich=ühberglücklich übermorgen=ühbermorgen Übermut=Ühbermut Übersicht=Ühbersicht Übersichten=Ühbersichten
Überstunde=Ühber-Stunde Überstunden=Ühber-Stunden Überweisungsschein=Überweisungssschein Überweisungsscheine=Überweisungssscheine
`;

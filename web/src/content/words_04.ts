import { cat } from "./words";

// Batch 4 — Adjectives (additions), Adverbs, Linking Words
// type d = adverb, c = linking word (connector)
cat("adj","Adjectives","Adjektive","🎨",`
a||hässlich||ugly|Das Gebäude ist ziemlich hässlich.|The building is quite ugly.|A2|≠ schön
a||lang||long|Der Weg ist sehr lang.|The way is very long.|A1|≠ kurz
a||kurz||short|Der Film war kurz.|The film was short.|A1|≠ lang
a||hoch||high, tall|Der Berg ist sehr hoch.|The mountain is very high.|A1|≠ niedrig
a||niedrig||low|Die Preise sind niedrig.|The prices are low.|A2|≠ hoch
a||tief||deep|Der See ist sehr tief.|The lake is very deep.|A2|
a||breit||wide, broad|Die Straße ist sehr breit.|The street is very wide.|A2|≠ schmal
a||schmal||narrow|Der Weg ist schmal.|The path is narrow.|B1|≠ breit
a||dick||thick; fat|Das Buch ist sehr dick.|The book is very thick.|A1|≠ dünn
a||dünn||thin|Die Wand ist sehr dünn.|The wall is very thin.|A1|≠ dick
a||stark||strong|Der Kaffee ist sehr stark.|The coffee is very strong.|A1|≠ schwach
a||schwach||weak|Ich fühle mich schwach.|I feel weak.|A2|≠ stark
a||laut||loud, noisy|Die Musik ist zu laut.|The music is too loud.|A1|≠ leise
a||leise||quiet, soft|Bitte sprich leise, das Baby schläft.|Please speak quietly, the baby is asleep.|A1|≠ laut
a||hell||bright, light|Das Zimmer ist schön hell.|The room is nice and bright.|A1|≠ dunkel
a||dunkel||dark|Im Winter ist es früh dunkel.|In winter it gets dark early.|A1|≠ hell
a||sauber||clean|Die Küche ist sauber.|The kitchen is clean.|A1|≠ schmutzig
a||schmutzig||dirty|Deine Schuhe sind schmutzig.|Your shoes are dirty.|A2|≠ sauber
a||nass||wet|Meine Haare sind noch nass.|My hair is still wet.|A2|≠ trocken
a||trocken||dry|Die Wäsche ist trocken.|The laundry is dry.|A2|≠ nass
a||heiß||hot|Im Sommer ist es sehr heiß.|In summer it is very hot.|A1|≠ kalt
a||kühl||cool|Der Abend ist kühl.|The evening is cool.|A2|
a||weich||soft|Das Kissen ist schön weich.|The pillow is nice and soft.|A2|≠ hart
a||hart||hard|Das Bett ist zu hart.|The bed is too hard.|A2|≠ weich
a||rund||round|Der Tisch ist rund.|The table is round.|A2|
a||schwierig||difficult|Die Prüfung war schwierig.|The exam was difficult.|A2|≠ einfach
a||einfach||easy, simple|Die Frage ist einfach.|The question is easy.|A1|≠ schwierig
a||möglich||possible|Ist das möglich?|Is that possible?|A2|≠ unmöglich
a||unmöglich||impossible|Das ist unmöglich!|That's impossible!|A2|≠ möglich
a||sicher||safe; sure|Bist du sicher?|Are you sure?|A2|≠ gefährlich
a||gefährlich||dangerous|Die Straße ist gefährlich.|The road is dangerous.|A2|≠ sicher
a||ruhig||quiet, calm|Unsere Straße ist sehr ruhig.|Our street is very quiet.|A1|≠ laut
a||interessant||interesting|Der Film ist sehr interessant.|The film is very interesting.|A1|≠ langweilig
a||langweilig||boring|Der Vortrag war langweilig.|The talk was boring.|A1|≠ interessant
a||lustig||funny|Mein Kollege ist sehr lustig.|My colleague is very funny.|A1|≠ ernst
a||ernst||serious|Das ist ein ernstes Problem.|That is a serious problem.|B1|≠ lustig
a||nett||nice, kind|Die Nachbarn sind sehr nett.|The neighbours are very nice.|A1|≠ unfreundlich
a||unfreundlich||unfriendly|Der Kellner war unfreundlich.|The waiter was unfriendly.|A2|≠ freundlich
a||höflich||polite|Er ist immer sehr höflich.|He is always very polite.|B1|≠ unhöflich
a||unhöflich||rude, impolite|Das war sehr unhöflich.|That was very rude.|B1|≠ höflich
a||ehrlich||honest|Sei bitte ehrlich.|Please be honest.|A2|
a||klug||clever|Das Kind ist sehr klug.|The child is very clever.|A2|≠ dumm
a||dumm||stupid|Das war eine dumme Idee.|That was a stupid idea.|A2|≠ klug
a||reich||rich|Er ist sehr reich.|He is very rich.|A2|≠ arm
a||arm||poor|Viele Menschen sind arm.|Many people are poor.|A2|≠ reich
a||gleich||same, equal|Wir haben das gleiche Handy.|We have the same phone.|A2|≠ verschieden
a||verschieden||different, various|Die Geschwister sind sehr verschieden.|The siblings are very different.|B1|≠ gleich
a||ähnlich||similar|Die Wörter sind ähnlich.|The words are similar.|B1|
a||anders||different(ly)|Hier ist alles anders.|Everything is different here.|A2|
a||fertig||ready, finished|Das Essen ist fertig.|The food is ready.|A1|
a||bereit||ready, prepared|Ich bin bereit.|I am ready.|B1|
a||frei||free, available|Ist dieser Platz frei?|Is this seat free?|A1|≠ besetzt
a||besetzt||occupied, taken|Die Toilette ist besetzt.|The toilet is occupied.|A2|≠ frei
a||offen||open|Die Tür ist offen.|The door is open.|A1|≠ zu
a||kaputt||broken|Die Waschmaschine ist kaputt.|The washing machine is broken.|A1|
a||ganz||whole, entire|Ich habe den ganzen Tag gearbeitet.|I worked the whole day.|A2|
a||halb||half|Ich nehme ein halbes Brot.|I'll take half a loaf.|A2|
a||nah||near, close|Der Bahnhof ist ganz nah.|The station is very close.|A2|≠ fern
a||fern||far, distant|Das liegt in ferner Zukunft.|That lies in the distant future.|B1|≠ nah
a||fremd||foreign, strange|Ich bin fremd hier.|I'm a stranger here.|A2|≠ bekannt
a||bekannt||known, well-known|Die Stadt ist für ihr Museum bekannt.|The city is known for its museum.|A2|≠ unbekannt
a||berühmt||famous|Er ist ein berühmter Sänger.|He is a famous singer.|A2|
a||beliebt||popular|Das Café ist sehr beliebt.|The café is very popular.|B1|
a||typisch||typical|Das ist typisch deutsch!|That's typically German!|A2|
a||normal||normal|Das ist ganz normal.|That's completely normal.|A2|
a||besonders||special; especially|Das ist ein besonderer Tag.|This is a special day.|A2|
a||wunderbar||wonderful|Das Wetter ist wunderbar.|The weather is wonderful.|A2|≠ schrecklich
a||toll||great|Die Party war toll!|The party was great!|A1|
a||schrecklich||terrible|Der Unfall war schrecklich.|The accident was terrible.|A2|≠ wunderbar
a||perfekt||perfect|Dein Deutsch ist fast perfekt.|Your German is almost perfect.|A2|
a||modern||modern|Die Wohnung ist sehr modern.|The flat is very modern.|A2|≠ altmodisch
a||altmodisch||old-fashioned|Die Möbel sind altmodisch.|The furniture is old-fashioned.|B1|≠ modern
a||praktisch||practical|Die Tasche ist sehr praktisch.|The bag is very practical.|A2|≠ unpraktisch
a||nützlich||useful|Das Wörterbuch ist sehr nützlich.|The dictionary is very useful.|B1|≠ nutzlos
a||wertvoll||valuable|Der Ring ist sehr wertvoll.|The ring is very valuable.|B1|
a||echt||real, genuine|Ist das echtes Gold?|Is that real gold?|A2|≠ falsch
a||klar||clear|Alles klar?|All clear?|A1|≠ unklar
a||deutlich||clear, distinct|Bitte sprechen Sie deutlich.|Please speak clearly.|B1|
a||genau||exact, precise|Was ist die genaue Uhrzeit?|What is the exact time?|A2|
a||ordentlich||tidy, neat|Sein Zimmer ist immer ordentlich.|His room is always tidy.|B1|≠ unordentlich
a||unordentlich||untidy, messy|Mein Schreibtisch ist unordentlich.|My desk is messy.|B1|≠ ordentlich
a||gemütlich||cosy|Das Café ist sehr gemütlich.|The café is very cosy.|A2|≠ ungemütlich
a||privat||private|Das ist eine private Frage.|That is a private question.|B1|≠ öffentlich
a||öffentlich||public|Das ist ein öffentlicher Parkplatz.|That is a public car park.|B1|≠ privat
a||international||international|Die Firma ist international.|The company is international.|A2|
a||ausländisch||foreign|Viele ausländische Studenten studieren hier.|Many foreign students study here.|B1|
a||wach||awake|Bist du schon wach?|Are you awake yet?|A2|≠ müde
a||lebendig||alive, lively|Die Stadt ist sehr lebendig.|The city is very lively.|B1|≠ tot
a||tot||dead|Der Fisch ist tot.|The fish is dead.|B1|≠ lebendig
a||schlank||slim|Sie ist groß und schlank.|She is tall and slim.|A2|≠ dick
a||hübsch||pretty|Das Kleid ist sehr hübsch.|The dress is very pretty.|A2|
a||blond||blond|Das Kind hat blonde Haare.|The child has blond hair.|A2|
a||schüchtern||shy|Mein Sohn ist etwas schüchtern.|My son is a bit shy.|B1|
a||mutig||brave|Das war sehr mutig von dir.|That was very brave of you.|B1|
a||neugierig||curious|Kinder sind neugierig.|Children are curious.|B1|
a||geduldig||patient|Die Lehrerin ist sehr geduldig.|The teacher is very patient.|B1|≠ ungeduldig
a||ungeduldig||impatient|Sei nicht so ungeduldig!|Don't be so impatient!|B1|≠ geduldig
a||vorsichtig||careful|Sei vorsichtig, die Straße ist glatt.|Be careful, the road is slippery.|A2|
a||großzügig||generous|Mein Onkel ist sehr großzügig.|My uncle is very generous.|B1|≠ geizig
a||geizig||stingy, mean|Er ist zu geizig für ein Geschenk.|He is too stingy for a present.|B1|≠ großzügig
a||stolz||proud|Ich bin stolz auf dich.|I am proud of you.|B1|
a||verboten||forbidden|Parken ist hier verboten.|Parking is forbidden here.|A2|≠ erlaubt
a||erlaubt||allowed|Ist Fotografieren erlaubt?|Is taking photos allowed?|A2|≠ verboten
a||notwendig||necessary|Ist das wirklich notwendig?|Is that really necessary?|B1|
a||nötig||necessary|Das ist nicht nötig.|That's not necessary.|B1|
a||letzte||last|Das ist der letzte Bus.|This is the last bus.|A2|≠ erste
a||nächste||next|Wir steigen an der nächsten Haltestelle aus.|We get off at the next stop.|A1|
a||erste||first|Das ist mein erster Tag.|This is my first day.|A1|≠ letzte
a||einzig||only, single|Das ist die einzige Lösung.|That is the only solution.|B1|
a||eigen||own|Ich möchte eine eigene Wohnung.|I would like my own flat.|B1|
a||kompliziert||complicated|Das Formular ist sehr kompliziert.|The form is very complicated.|A2|≠ einfach
a||flexibel||flexible|Die Arbeitszeiten sind flexibel.|The working hours are flexible.|B1|
a||sympathisch||likeable, pleasant|Der neue Kollege ist sympathisch.|The new colleague is likeable.|A2|≠ unsympathisch
a||sportlich||sporty|Meine Schwester ist sehr sportlich.|My sister is very sporty.|A2|
a||kreativ||creative|Sie ist sehr kreativ.|She is very creative.|B1|
a||spannend||exciting|Das Buch ist sehr spannend.|The book is very exciting.|A2|≠ langweilig
a||peinlich||embarrassing|Das war mir sehr peinlich.|That was very embarrassing for me.|B1|
a||komisch||strange, funny|Das Essen schmeckt komisch.|The food tastes strange.|A2|
a||seltsam||strange, odd|Das ist eine seltsame Geschichte.|That is a strange story.|B1|
a||fair||fair|Das ist nicht fair!|That's not fair!|A2|≠ unfair
a||gemeinsam||together, joint|Wir kochen gemeinsam.|We cook together.|B1|
a||aktuell||current, up to date|Das sind die aktuellen Nachrichten.|That is the current news.|B1|
a||digital||digital|Alles wird digital.|Everything is becoming digital.|B1|
a||elektrisch||electric|Das Auto ist elektrisch.|The car is electric.|B1|
a||weiblich||female|Bitte Geschlecht angeben: weiblich oder männlich.|Please state your gender: female or male.|A2|≠ männlich
a||männlich||male|Das Wort ist männlich: der Tisch.|The word is masculine: der Tisch.|A2|≠ weiblich
a||alleinerziehend||single (parent)|Sie ist alleinerziehend mit zwei Kindern.|She is a single mother of two children.|B1|
a||ausgezeichnet||excellent|Das Essen war ausgezeichnet.|The food was excellent.|B1|
a||schlimm||bad, serious|Das ist nicht so schlimm.|That's not so bad.|A2|
a||ideal||ideal|Die Wohnung ist ideal für uns.|The flat is ideal for us.|B1|
a||kostenpflichtig||subject to a charge|Das Parken ist kostenpflichtig.|Parking is subject to a charge.|B1|≠ kostenlos
`);
cat("adv","Adverbs","Adverbien","⏱️",`
d||heute||today|Heute habe ich frei.|Today I have the day off.|A1|
d||morgen||tomorrow|Morgen fahre ich nach Leipzig.|Tomorrow I'm going to Leipzig.|A1|≠ gestern
d||gestern||yesterday|Gestern war ich beim Arzt.|Yesterday I was at the doctor's.|A1|≠ morgen
d||übermorgen||the day after tomorrow|Übermorgen ist Feiertag.|The day after tomorrow is a public holiday.|A2|≠ vorgestern
d||vorgestern||the day before yesterday|Vorgestern hat es geschneit.|It snowed the day before yesterday.|A2|≠ übermorgen
d||jetzt||now|Ich habe jetzt keine Zeit.|I don't have time now.|A1|
d||sofort||immediately|Kommen Sie bitte sofort!|Please come immediately!|A1|
d||gleich||in a moment; right away|Ich komme gleich.|I'm coming in a moment.|A1|
d||bald||soon|Bis bald!|See you soon!|A1|
d||später||later|Ich rufe dich später an.|I'll call you later.|A1|≠ früher
d||früher||earlier; in the past|Früher habe ich in Karachi gewohnt.|I used to live in Karachi.|A2|≠ später
d||immer||always|Er kommt immer zu spät.|He always comes late.|A1|≠ nie
d||oft||often|Ich gehe oft ins Fitnessstudio.|I often go to the gym.|A1|≠ selten
d||manchmal||sometimes|Manchmal koche ich pakistanisch.|Sometimes I cook Pakistani food.|A1|
d||selten||rarely|Ich esse selten Fast Food.|I rarely eat fast food.|A2|≠ oft
d||nie||never|Ich trinke nie Kaffee.|I never drink coffee.|A1|≠ immer
d||meistens||mostly, usually|Meistens fahre ich mit dem Fahrrad.|Usually I go by bike.|A2|
d||normalerweise||normally|Normalerweise stehe ich um sieben auf.|Normally I get up at seven.|A2|
d||schon||already|Bist du schon fertig?|Are you finished already?|A1|≠ noch nicht
d||noch||still; yet|Ich bin noch im Büro.|I am still at the office.|A1|
d||erst||only (not until); first|Er kommt erst um zehn Uhr.|He isn't coming until ten o'clock.|A2|
d||wieder||again|Ich bin wieder zu Hause.|I'm home again.|A1|
d||endlich||finally|Endlich ist Wochenende!|Finally it's the weekend!|A2|
d||plötzlich||suddenly|Plötzlich hat es geregnet.|Suddenly it rained.|B1|
d||zuerst||first (of all)|Zuerst trinke ich einen Tee.|First I drink a tea.|A2|≠ zuletzt
d||dann||then|Dann gehen wir einkaufen.|Then we go shopping.|A1|
d||danach||afterwards|Danach essen wir zusammen.|Afterwards we eat together.|A2|≠ vorher
d||zuletzt||lastly, last|Zuletzt waren wir im Museum.|Last we were at the museum.|B1|≠ zuerst
d||vorher||before(hand)|Ruf mich vorher an.|Call me beforehand.|B1|≠ nachher
d||nachher||afterwards, later|Bis nachher!|See you later!|A2|≠ vorher
d||damals||back then|Damals war alles anders.|Back then everything was different.|B1|
d||heutzutage||nowadays|Heutzutage hat jeder ein Handy.|Nowadays everyone has a phone.|B1|
d||hier||here|Ich wohne hier.|I live here.|A1|≠ dort
d||dort||there|Dort ist der Bahnhof.|The station is over there.|A1|≠ hier
d||da||there; here|Ist Herr Müller da?|Is Mr Müller there?|A1|
d||oben||up, upstairs|Das Bad ist oben.|The bathroom is upstairs.|A2|≠ unten
d||unten||down, downstairs|Die Küche ist unten.|The kitchen is downstairs.|A2|≠ oben
d||vorne||at the front|Bitte vorne einsteigen.|Please get on at the front.|A2|≠ hinten
d||hinten||at the back|Die Toiletten sind hinten links.|The toilets are at the back on the left.|A2|≠ vorne
d||links||left, on the left|Gehen Sie hier links.|Go left here.|A1|≠ rechts
d||rechts||right, on the right|Die Apotheke ist rechts.|The pharmacy is on the right.|A1|≠ links
d||geradeaus||straight ahead|Gehen Sie immer geradeaus.|Keep going straight ahead.|A1|
d||drinnen||inside|Wir essen heute drinnen.|We are eating inside today.|A2|≠ draußen
d||draußen||outside|Die Kinder spielen draußen.|The children are playing outside.|A2|≠ drinnen
d||überall||everywhere|Ich habe überall gesucht.|I have looked everywhere.|A2|≠ nirgends
d||nirgends||nowhere|Ich finde meine Brille nirgends.|I can't find my glasses anywhere.|B1|≠ überall
d||irgendwo||somewhere|Mein Handy ist irgendwo hier.|My phone is somewhere here.|B1|
d||weg||away, gone|Mein Fahrrad ist weg!|My bike is gone!|A2|
d||zurück||back|Ich bin um sechs zurück.|I'll be back at six.|A1|
d||sehr||very|Das ist sehr nett.|That is very kind.|A1|
d||ziemlich||quite, rather|Es ist ziemlich kalt heute.|It's quite cold today.|A2|
d||zu||too|Der Kaffee ist zu heiß.|The coffee is too hot.|A1|
d||fast||almost|Ich bin fast fertig.|I am almost finished.|A2|
d||etwas||a little, somewhat|Ich spreche etwas Deutsch.|I speak a little German.|A1|
d||viel||a lot, much|Er arbeitet viel.|He works a lot.|A1|≠ wenig
d||wenig||little, not much|Ich schlafe zu wenig.|I sleep too little.|A2|≠ viel
d||genug||enough|Wir haben genug Zeit.|We have enough time.|A2|
d||mehr||more|Ich möchte mehr lernen.|I want to learn more.|A1|≠ weniger
d||nur||only|Ich habe nur zehn Euro.|I only have ten euros.|A1|
d||auch||also, too|Ich komme auch mit.|I'm coming too.|A1|
d||sogar||even|Er spricht sogar Japanisch.|He even speaks Japanese.|B1|
d||vielleicht||maybe|Vielleicht komme ich später.|Maybe I'll come later.|A1|
d||wahrscheinlich||probably|Es regnet wahrscheinlich morgen.|It will probably rain tomorrow.|B1|
d||bestimmt||certainly, surely|Das klappt bestimmt.|That will surely work.|A2|
d||natürlich||of course|Natürlich helfe ich dir.|Of course I'll help you.|A1|
d||leider||unfortunately|Leider habe ich keine Zeit.|Unfortunately I don't have time.|A1|
d||gern||gladly, like to|Ich lese gern.|I like reading.|A1|
d||lieber||rather, prefer|Ich trinke lieber Tee.|I prefer tea.|A2|
d||am liebsten||most of all|Am liebsten esse ich Biryani.|Most of all I like eating biryani.|A2|
d||zusammen||together|Wir lernen zusammen.|We study together.|A1|≠ allein
d||allein||alone|Ich wohne allein.|I live alone.|A1|≠ zusammen
d||wirklich||really|Das ist wirklich gut!|That is really good!|A1|
d||eigentlich||actually|Eigentlich habe ich keine Lust.|Actually I don't feel like it.|A2|
d||ungefähr||about, approximately|Das kostet ungefähr 20 Euro.|That costs about 20 euros.|A2|
d||morgens||in the mornings|Morgens trinke ich Tee.|In the mornings I drink tea.|A1|≠ abends
d||abends||in the evenings|Abends lese ich ein Buch.|In the evenings I read a book.|A1|≠ morgens
d||nachts||at night|Nachts ist es hier sehr ruhig.|At night it is very quiet here.|A2|
d||mittags||at midday|Mittags esse ich in der Kantine.|At midday I eat in the canteen.|A2|
d||nachmittags||in the afternoons|Nachmittags gehe ich spazieren.|In the afternoons I go for a walk.|A2|
d||vormittags||in the mornings (before noon)|Vormittags arbeite ich im Büro.|In the mornings I work in the office.|A2|
d||täglich||daily|Ich lerne täglich zehn Wörter.|I learn ten words daily.|A2|
d||wöchentlich||weekly|Der Kurs findet wöchentlich statt.|The course takes place weekly.|B1|
d||hoffentlich||hopefully|Hoffentlich regnet es nicht.|Hopefully it won't rain.|A2|
d||gerade||just now, at the moment|Ich esse gerade.|I am eating at the moment.|A2|
d||bisher||so far, until now|Bisher habe ich keine Antwort.|So far I have no answer.|B1|
d||sonst||otherwise; else|Sonst noch etwas?|Anything else?|A2|
d||übrigens||by the way|Übrigens, ich habe eine neue Arbeit.|By the way, I have a new job.|B1|
d||unbedingt||absolutely, definitely|Du musst das unbedingt probieren!|You absolutely must try it!|B1|
d||kaum||hardly|Ich habe kaum geschlafen.|I hardly slept.|B1|
d||ganz||quite, completely|Das ist ganz einfach.|That's quite easy.|A2|
`);
cat("link","Linking Words","Konnektoren","🔗",`
c||und||and|Ich trinke Tee und esse ein Brot.|I drink tea and eat some bread.|A1|
c||oder||or|Möchtest du Tee oder Kaffee?|Would you like tea or coffee?|A1|
c||aber||but|Das Auto ist alt, aber gut.|The car is old but good.|A1|
c||denn||because (main clause)|Ich bleibe zu Hause, denn ich bin krank.|I'm staying at home because I'm ill.|A2|
c||sondern||but (rather)|Er kommt nicht heute, sondern morgen.|He isn't coming today, but tomorrow.|A2|
c||weil||because (verb at end)|Ich lerne Deutsch, weil ich in Deutschland lebe.|I'm learning German because I live in Germany.|A2|
c||dass||that (verb at end)|Ich glaube, dass er recht hat.|I think that he is right.|A2|
c||wenn||if; when(ever)|Wenn es regnet, bleibe ich zu Hause.|If it rains, I stay at home.|A2|
c||als||when (once, in the past)|Als ich ein Kind war, wohnte ich in Lahore.|When I was a child, I lived in Lahore.|B1|
c||ob||whether, if|Ich weiß nicht, ob er kommt.|I don't know whether he is coming.|B1|
c||obwohl||although|Obwohl es regnet, gehen wir spazieren.|Although it is raining, we go for a walk.|B1|
c||damit||so that|Ich spreche langsam, damit du mich verstehst.|I speak slowly so that you understand me.|B1|
c||bevor||before|Bevor ich schlafe, lese ich ein bisschen.|Before I sleep, I read a little.|B1|
c||nachdem||after|Nachdem ich gegessen hatte, ging ich spazieren.|After I had eaten, I went for a walk.|B1|
c||während||while|Während ich koche, hört er Musik.|While I cook, he listens to music.|B1|
c||bis||until|Warte, bis ich zurück bin.|Wait until I'm back.|B1|
c||seit||since|Seit ich in Chemnitz wohne, fahre ich Rad.|Since I've lived in Chemnitz, I cycle.|B1|
c||deshalb||that's why, therefore|Ich bin müde, deshalb gehe ich ins Bett.|I'm tired, that's why I'm going to bed.|A2|
c||deswegen||that's why|Es regnet, deswegen nehme ich den Bus.|It's raining, that's why I'm taking the bus.|B1|
c||darum||that's why|Ich habe Hunger, darum koche ich.|I'm hungry, that's why I'm cooking.|B1|
c||trotzdem||nevertheless, still|Es ist kalt, trotzdem gehe ich joggen.|It's cold, but I'm still going jogging.|B1|
c||außerdem||besides, in addition|Die Wohnung ist groß, außerdem ist sie billig.|The flat is big, and besides, it's cheap.|B1|
c||also||so, therefore|Es ist spät, also gehen wir.|It's late, so let's go.|A2|
c||entweder … oder||either … or|Entweder kommst du mit, oder du bleibst hier.|Either you come along or you stay here.|B1|
c||weder … noch||neither … nor|Ich habe weder Zeit noch Geld.|I have neither time nor money.|B1|
c||sowohl … als auch||both … and|Sie spricht sowohl Englisch als auch Deutsch.|She speaks both English and German.|B1|
c||nicht nur … sondern auch||not only … but also|Er ist nicht nur nett, sondern auch klug.|He is not only nice but also clever.|B1|
c||zum Beispiel||for example|Ich mag Obst, zum Beispiel Äpfel.|I like fruit, for example apples.|A1|
c||zum Schluss||finally, in the end|Zum Schluss möchte ich mich bedanken.|Finally, I would like to say thank you.|B1|
c||erstens||firstly|Erstens ist es zu teuer.|Firstly, it is too expensive.|B1|
c||zweitens||secondly|Zweitens ist es zu weit weg.|Secondly, it is too far away.|B1|
c||einerseits||on the one hand|Einerseits ist die Stadt schön, …|On the one hand the city is nice, …|B1|≠ andererseits
c||andererseits||on the other hand|… andererseits ist sie sehr teuer.|… on the other hand it is very expensive.|B1|≠ einerseits
c||falls||in case, if|Falls du Hilfe brauchst, ruf mich an.|In case you need help, call me.|B1|
c||sobald||as soon as|Ich rufe dich an, sobald ich zu Hause bin.|I'll call you as soon as I'm home.|B1|
c||solange||as long as|Solange du hier wohnst, gelten meine Regeln.|As long as you live here, my rules apply.|B1|
c||indem||by (doing)|Man lernt eine Sprache, indem man viel spricht.|You learn a language by speaking a lot.|B1|
c||sodass||so that (result)|Es regnete stark, sodass wir zu Hause blieben.|It rained heavily, so that we stayed at home.|B1|
c||je … desto||the … the|Je mehr du übst, desto besser wirst du.|The more you practise, the better you get.|B1|
c||zwar … aber||it's true … but|Das Auto ist zwar alt, aber es fährt gut.|The car may be old, but it runs well.|B1|
c||stattdessen||instead|Ich trinke keinen Kaffee, stattdessen trinke ich Tee.|I don't drink coffee; instead I drink tea.|B1|
c||jedoch||however|Das Angebot ist gut, jedoch zu teuer.|The offer is good, but too expensive.|B1|
c||allerdings||however, though|Die Wohnung ist schön, allerdings sehr klein.|The flat is nice, though very small.|B1|
c||nämlich||namely; you see|Ich komme nicht, ich bin nämlich krank.|I'm not coming – I'm ill, you see.|B1|
c||dennoch||nonetheless|Es war schwer, dennoch hat er es geschafft.|It was hard; nonetheless he managed it.|B1|
c||schließlich||after all; finally|Schließlich haben wir eine Wohnung gefunden.|Finally we found a flat.|B1|
c||wie||as, like; how|Er ist so groß wie sein Vater.|He is as tall as his father.|A2|
c||als ob||as if|Er tut so, als ob er nichts weiß.|He acts as if he knows nothing.|B1|
c||ohne dass||without (+ clause)|Er ging, ohne dass ich es merkte.|He left without me noticing.|B1|
c||anstatt||instead of|Anstatt zu lernen, sieht er fern.|Instead of studying, he watches TV.|B1|
`);

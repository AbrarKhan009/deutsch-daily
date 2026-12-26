/* ---------- who speaks in the stories (features/reading.ts → core/speech.ts) ----------
   One entry per story: "<teller> <one letter per „quote“>".
   teller: f / m = the story is about a woman / a man, or she / he wrote it; n = nobody (notices, articles, lists): the learner's main voice.
   quotes, in order: f / m = a woman / a man says it; - = not spoken by a person (a sign, a name, a title), it stays with the teller.
   "names" = a conversation with "Name: text" lines: the voices follow the names (nameGender in core/speech.ts).
   tests/test_auto_voices.py checks that every story is here and that the number of letters fits. */
export const STORY_VOICES: Record<string, string> = {
  "r-morgen": "m", "r-supermarkt": "f fmff", "r-familie": "n", "r-cafe": "f mmmf", "r-arzt": "m fff", "r-zug": "f -", "r-party": "m -m", "r-kurs": "m",
  "r-wohnung": "m", "r-muell": "n", "r-gespraech": "f -", "r-ostsee": "m f",
  "x-email-anna": "f", "x-anzeigen": "m mm", "x-formular": "m -ff", "x-schilder": "f ---f-----", "x-nachricht": "m f", "x-vorstellen": "f", "x-absage": "m",
  "x-aushang": "n", "x-kurse": "f", "x-termin": "f mfmfmfmfmfmfmfmf", "x-weg": "n mmfmfmffmfmmf", "x-wochenende": "n",
  "t-jonas": "m", "t-oeffnung": "n", "t-speisekarte": "n", "t-postkarte": "f", "t-heizung": "m", "t-arbeitstag": "m", "t-elternbrief": "f", "t-gleis": "names",
  "t-forum": "f", "t-fahrrad": "n", "t-homeoffice": "names", "t-hausordnung": "n",
  "a-umzug": "m", "a-flohmarkt": "f ff", "a-buergeramt": "m m", "a-land": "f", "a-fitness": "n", "a-bodensee": "m", "a-unfall": "f mff", "a-wohnungen": "names",
  "a-rezept": "n", "a-hochzeit": "f -", "a-weihnachtsmarkt": "n -", "a-paket": "m fmfmfmfmfmff",
  "b-ehrenamt": "n mmfmm", "b-handy": "names", "b-lebensmittel": "n", "b-reise": "f -", "b-ausbildung": "n -", "b-schlaf": "n", "b-aupair": "f --",
  "b-secondhand": "n fff", "b-interview": "m ffffff", "b-sprachen": "n -ffm", "b-stellen": "names", "b-leserbrief": "f -",
  "g-wochenende": "names", "g-restaurant": "names", "g-umzug": "names", "g-grillen": "names", "g-bewerbung": "names", "g-foodtruck": "names",
  "t-schluessel": "names", "t-urlaub": "names", "t-sprechstunde": "names", "t-geburtstag": "names", "t-reklamation": "names", "t-nachbarn": "names",
  "h-checkin": "names", "h-ohne": "names", "h-abend": "names", "h-problem": "names",
  "h-schluessel": "names", "h-spaet": "names", "h-anruf": "names", "h-krank": "names", "h-rechnung": "names", "h-gruppe": "f mmfmmm", "h-nacht": "m ffmfm", "h-uebergabe": "m",
  "h-wlan": "names", "h-ersttag": "m fffmfmfffm", "h-hund": "names", "h-karte": "names", "h-ueberbucht": "names", "h-daten": "names", "h-uhr": "names", "h-notruf": "names", "h-party": "m ffmmmmmmmmffmm",
  "h-storno": "names", "h-respekt": "m -mmmmmmffffmfm",
};

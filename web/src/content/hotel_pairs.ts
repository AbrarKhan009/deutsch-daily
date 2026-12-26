/* Hotel job: which story and which chat show the same situation. The story ends with a button to act it out,
   the chat offers the story first (features/reading.ts, features/talk.ts). [story, chat] */
const PAIRS: readonly (readonly [string, string])[] = [["h-checkin", "rez-ankunft"], ["h-ohne", "rez-ohne"], ["h-wlan", "rez-wuensche"], ["h-abend", "rez-online"], ["h-anruf", "rez-telefon"], ["h-krank", "rez-krank"],
  ["h-ersttag", "rez-kollege"], ["h-hund", "rez-regeln"], ["h-karte", "rez-karte"], ["h-ueberbucht", "rez-ueberbucht"], ["h-daten", "rez-daten"], ["h-uhr", "rez-diebstahl"], ["h-notruf", "rez-notruf"],
  ["h-party", "rez-laut"], ["h-storno", "rez-storno"], ["h-respekt", "rez-wuetend"]];
export const chatOfStory = (id: string): string => PAIRS.find(p => p[0] === id)?.[1] || "";
export const storyOfChat = (id: string): string => PAIRS.find(p => p[1] === id)?.[0] || "";
/** Trouble at the reception: listed under "Difficult situations" on the Hotel job page. */
export const HOTEL_HARD: ReadonlySet<string> = new Set(["h-problem", "h-ueberbucht", "h-daten", "h-uhr", "h-notruf", "h-party", "h-storno", "h-respekt",
  "rez-beschwerde", "rez-ueberbucht", "rez-daten", "rez-diebstahl", "rez-notruf", "rez-laut", "rez-storno", "rez-wuetend"]);

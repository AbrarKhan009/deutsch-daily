/* ---------- German numbers in words ---------- */
const ONES = ["null", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf", "dreizehn", "vierzehn", "fünfzehn", "sechzehn", "siebzehn", "achtzehn", "neunzehn"];
const TENS = ["", "", "zwanzig", "dreißig", "vierzig", "fünfzig", "sechzig", "siebzig", "achtzig", "neunzig"];
export const MONTHS = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"];
/** 0–999 in words: 21 → einundzwanzig, 312 → dreihundertzwölf. */
export function num(n: number): string {
  if (n < 20) return ONES[n]!;
  if (n < 100) return (n % 10 ? (n % 10 === 1 ? "ein" : ONES[n % 10]!) + "und" : "") + TENS[Math.floor(n / 10)]!;
  const h = Math.floor(n / 100); return (h === 1 ? "ein" : ONES[h]!) + "hundert" + (n % 100 ? num(n % 100) : ""); }
/** "am dritten", "am einundzwanzigsten" */
export const ord = (n: number): string => n === 1 ? "ersten" : n === 3 ? "dritten" : n === 7 ? "siebten" : n === 8 ? "achten" : num(n) + (n < 20 ? "ten" : "sten");

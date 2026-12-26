import { APP } from "./config";
import { $, esc } from "./dom";
import { native } from "./native";
import { forVoice } from "./spoken";
import { cur, render } from "./router";
import { S, save } from "./state";
import { openSheet, toast } from "./ui";
import { expose, exposeVar } from "./bridge";
import { act } from "./act";

/* ---------- German text-to-speech ---------- */
const KERSTIN = "dd-kerstin", THORSTEN = "dd-thorsten";
const offlineName = (name?: string) => name === KERSTIN ? "Kerstin" : name === THORSTEN ? "Thorsten" : "";
function hasPack(): boolean {
  try { return !!(native?.speakOffline && native.stopOfflineVoice && native.hasOfflineVoices?.()); }
  catch { return false; }
}
/** The learner's main voice (words, examples, neutral texts). With the voice pack only Kerstin and Thorsten count; an older choice of a phone voice stays saved but isn't used. */
function mainVoice(): string { const v = S().voice || "";
  return hasPack() ? offlineName(v) ? v : KERSTIN : offlineName(v) ? "" : v; }
let serial = 0;
let offline: {token: number; finish: (ok: boolean) => void} | undefined;
window.onOfflineEnd = (token, ok) => {
  if (offline?.token !== token) return;
  const request = offline;
  offline = undefined;
  request.finish(ok);
};
function cancelOffline(){
  if (!offline) return;
  offline = undefined;
  native?.stopOfflineVoice?.();
}
function androidLine(text: string, name: string, rate: number, next?: () => void){
  cancelOffline();
  const phone = () => {
    const ms = speechMs(text, rate);
    native?.speakWith?.(text, offlineName(name) ? "" : name, rate);
    TURNS.busy = Date.now() + ms;
    if (next) TURNS.timer = setTimeout(next, ms);
  };
  if (!offlineName(name) || !hasPack()) return phone();
  TURNS.busy = 0;
  const token = ++serial;
  offline = {token, finish(ok){
    if (ok) { next?.(); return; }
    toast("Offline voice unavailable. Using the phone voice.");
    phone();
  }};
  try { native!.speakOffline!(forVoice(text) || text, name, rate, token); }
  catch { window.onOfflineEnd?.(token, false); }
}
export function speakDe(text: any){ stopTurns(true);
  if (native && native.speakWith){ androidLine(text, mainVoice(), +S().rate || 0.9); return; }
  if (native && native.speak){ native.speak(text); return; }
  if (window.speechSynthesis && window.SpeechSynthesisUtterance){ const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = +S().rate || .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u); return; }
  toast(native ? "Update the app to hear words" : "Speech isn't available here"); }
/* ---------- conversations and listening texts: one voice per person, women and men sound different ----------
   turns = [{text, who}], who = "f1", "f2" … (women), "m1", "m2" … (men) or "n" (narrator, the main voice).
   With the voice pack (offline voices in the app) every woman speaks with Kerstin and every man with Thorsten.
   Without it: Android doesn't say which voice is a man's: voice names that say so are used, and the learner can pick one
   (Settings → Voice → Man's voice, S().voiceM). App 1.3.0 can't tell us when a sentence ends (the next one starts after an
   estimated time) and can't pause: Pause stops the sentence, Weiter starts that sentence again. */
export interface Turn { text: string; who: string; rate?: number; pause?: number }   // rate: 0.75 = slower than the learner's speed; pause: ms after the line
export let TURNS: any = {id: 0, timer: null, key: "", list: null, pos: 0, playing: false, busy: 0};
const HUSH = "\u200b";
   // an invisible character: speaking it stops the voice (the app ignores empty text)
function hush(){ cancelOffline(); if (native && native.speakWith){ if (Date.now() < TURNS.busy) native?.speakWith?.(HUSH, offlineName(S().voice) ? "" : S().voice || "", +S().rate || 0.9); }
  else if (!native && window.speechSynthesis) speechSynthesis.cancel();
  TURNS.busy = 0; }
export function stopTurns(keepSound?: any){ TURNS.id++; clearTimeout(TURNS.timer); if (!keepSound) hush();
  if (TURNS.key){ TURNS.key = ""; TURNS.playing = false; TURNS.pos = 0; playUi(); } }
const speechMs = (t: any, rate: any) => Math.round(t.length * 78 / rate) + 650;
const saysMale = (n: any) => /(^|[^e])male|smtm\d/i.test(n);
export function voicePool(){ const list: any = VOICES?.length ? VOICES : (VOICES = voiceList()) || [], local = list.filter((v: any) => v.local); return (local.length >= 2 ? local : list).map((v: any) => v.name); }
export function manVoice(pool: any){ if (hasPack()) return THORSTEN;
  const m = S().voiceM;
  return m && pool.includes(m) ? m : (pool.find(saysMale) || ""); }
function voiceFor(who: any, pool: any){ const rate = +S().rate || 0.9, g = who[0], k = +who.slice(1) || 1;
  if (hasPack()) return {name: g === "m" ? THORSTEN : g === "f" ? KERSTIN : mainVoice(), rate};
  const main = S().voice && pool.includes(S().voice) && S().voice !== S().voiceM ? S().voice : (pool.find((n: any) => !saysMale(n) && n !== S().voiceM) || pool[0] || S().voice || "");
  const man = manVoice(pool) !== main ? manVoice(pool) : "", others = pool.filter((n: any) => n !== main && n !== man && !saysMale(n));
  if (g === "m"){ if (man) return {name: man, rate: rate * [1, 0.88, 1.1][(k - 1) % 3]};
    return {name: others[others.length - 1] || main, rate: rate * [0.86, 0.8, 0.95][(k - 1) % 3]}; }   // no man's voice known: another voice, slower
  if (g === "f" && k > 1) return others[k - 2] && (man || others.length > 1) ? {name: others[k - 2], rate} : {name: main, rate: rate * [1.12, 0.94, 1.06][(k - 2) % 3]};
  return {name: main, rate}; }
/** One line in one person's voice ("f1" = the main woman's voice), e.g. Lena in the talk-back chats. */
export function speakAs(text: string, who = "f1"){ stopTurns(true); hush(); const v = voiceFor(who, voicePool());
  if (native && native.speakWith){ androidLine(text, v.name, v.rate); return; }
  speakDe(text); }
/** A spelled name (N wie Nordpol, O wie Otto, …): every letter becomes a line of its own, a little slower and with a pause.
    The offline voices run letters together (five in one second), and a letter without a word can't be understood at all. */
const SPELLED = /(?:^|[ :])(?:[A-ZÄÖÜ]|[AÄBCDEFGHIJKLMNOÖPRSTUÜVWXZ]\p{Ll}{1,4}) wie \p{Lu}\p{Ll}+|(?:Ypsilon|Eszett)(?=,)/gu;
function letterTurns(t: Turn): Turn[] {
  return (t.text.match(SPELLED) || []).length < 2 ? [t] : t.text.replace(/\.$/, "").split(/, /).map(x => ({ ...t, text: x + ",", rate: (t.rate || 1) * 0.9, pause: t.pause ?? 350 })); }
/* play / pause / continue: key = which text (one button per text, data-play="key") */
export function playTurns(key: any, list: Turn[], from?: any){ stopTurns(true); hush(); const turns = list.flatMap(letterTurns);
  TURNS.key = key; TURNS.list = turns; TURNS.pos = from || 0; TURNS.playing = true; const id = TURNS.id, pool = voicePool();
  if (!(native && native.speakWith) && !(window.speechSynthesis && !native)){ TURNS.key = ""; TURNS.playing = false; speakDe(turns.map((t: any) => t.text).join(" … ")); return; }
  const end = () => { TURNS.key = ""; TURNS.playing = false; TURNS.pos = 0; TURNS.busy = 0; playUi(); };
  const next = () => { if (id !== TURNS.id) return; if (TURNS.pos >= turns.length) return end();
    const t = turns[TURNS.pos], voice = voiceFor(t.who, pool), v = {name: voice.name, rate: voice.rate * (t.rate || 1)}, go = () => { if (id !== TURNS.id) return; TURNS.pos++; if (t.pause && TURNS.pos < turns.length) TURNS.timer = setTimeout(next, t.pause); else next(); };
    if (native){ androidLine(t.text, v.name, v.rate, go); return; }
    const u = new SpeechSynthesisUtterance(t.text), de = speechSynthesis.getVoices().filter(x => /^de/i.test(x.lang)); u.lang = "de-DE"; u.rate = v.rate;
    if (de.length) u.voice = de[(pool.indexOf(v.name) + 1) % de.length]; u.pitch = t.who[0] === "m" ? 0.7 : t.who === "f2" ? 1.35 : 1; u.onend = go; speechSynthesis.speak(u); };
  next(); playUi(); }
function pauseTurns(){ if (!TURNS.key) return; TURNS.id++; clearTimeout(TURNS.timer); hush(); TURNS.playing = false; playUi(); }
const playAgain = (key: string, make: () => Turn[]) => playTurns(key, make());
function playToggle(key: any, make: any){ if (TURNS.key === key && TURNS.playing) return pauseTurns();
  if (TURNS.key === key && TURNS.list) return playTurns(key, TURNS.list, TURNS.pos);
  playTurns(key, make()); }
export function playBtn(key: any, label: any, make: any, cls?: any){ const on = TURNS.key === key;
  return `<button class="btn ${cls || "gold"}" data-play="${key}" data-label="${label}" ${act("click", ["playToggle", String(key), make])}>${on && TURNS.playing ? "⏸ Pause" : on ? "▶ Weiter" : label}</button>
    <button class="btn ghost small" data-replay="${key}" ${on ? "" : "hidden"} ${act("click", ["playAgain", String(key), make])} aria-label="Start again">↺</button>`; }
function playUi(){ document.querySelectorAll<HTMLElement>("[data-play]").forEach((b: any) => { const on = TURNS.key === b.dataset.play;
    b.textContent = on && TURNS.playing ? "⏸ Pause" : on ? "▶ Weiter" : b.dataset.label; });
  document.querySelectorAll<HTMLElement>("[data-replay]").forEach(b => b.hidden = TURNS.key !== b.dataset.replay); }
document.addEventListener("visibilitychange", () => { if (document.hidden) stopTurns(); });
   // app closed or phone locked: stop talking
// "A – B – A" (exam listening texts): sp = one tag per turn, e.g. ["f1","m1","f1"] (default: a woman and a man take turns)
export const dashTurns = (s: any, sp: any) => s.split(/ – /).map((text: any, i: any) => ({text, who: sp ? sp[i % sp.length] : ["f1", "m1"][i % 2]}));
// one speaker: sentence by sentence, so Pause and Weiter work ("am 12. März", "Dr. Berg" and "1.150 Euro" stay together)
export function sentTurns(s: string, who = "n"): Turn[] {
  const out: Turn[] = []; let open = "";
  for (const part of s.match(/[^.!?]*[.!?]+[“”"]?\s*|[^.!?]+$/g) || [s]){ open += part;
    if (/(\d|\b(Dr|Nr|Str|ca|bzw|z|B))\.\s*$/.test(open)) continue;
    out.push({text: open.trim(), who}); open = ""; }
  if (open.trim()) out.push({text: open.trim(), who});
  return out.filter(t => t.text); }
/** A told story: the teller's voice, and each „quote“ in the voice of the person who says it (say: one letter per quote, content/story_voices.ts). */
function quoteTurns(s: string, teller: string, say = ""): Turn[] {
  const who = (g: string) => g === "n" ? "n" : g + "1", out: Turn[] = []; let told = "", k = 0;
  const flush = () => { if (/[\p{L}\d]/u.test(told)) out.push(...sentTurns(told.replace(/^[\s,.–-]+/, ""), who(teller))); told = ""; };
  for (const part of s.split(/(„[^“]*“)/)){ const g = part.startsWith("„") ? say[k++] || "-" : "-";
    if (g === "-" || g === teller) told += part;
    else { flush(); const line = part.slice(1, -1); out.push(...sentTurns(/[.!?…]$/.test(line) ? line : line.replace(/,$/, "") + ".", who(g))); } }
  flush(); return out; }
/** The turns of a story: voices = its entry in content/story_voices.ts. */
export function storyTurns(lines: string[], voices: string): Turn[] {
  const [teller = "n", say] = voices.split(" ");
  return teller === "names" ? nameTurns(lines) : quoteTurns(lines.map(l => /[\p{L}\d]$/u.test(l) ? l + "." : l).join(" "), teller, say); }   // a heading or a date line ends with a pause
// "Name: text" lines (conversation stories): women and men by name, one voice per person
const NAMES_F = /^(Frau|Lena|Amira|Sara|Maria|Jana|Leyla|Sophie|Claudia|Elif|Sabine|Leonie|Anna|Julia|Lisa|Laura|Emma|Mia|Nina|Eva|Hanna|Sandra|Petra|Aylin|Fatma|Fatima|Nadia|Elena|Camila|Samira|Sofia|Lea|Marie|Olga|Katrin|Gerda)\b|(in|innen)$/;
const NAMES_M = /^(Dr\. |(Herr|Mehmet|Murat|Tom|Ali|Jonas|Karim|Kofi|Daniel|Ben|Markus|Jan|Frank|Max|Paul|Lukas|Felix|Peter|Thomas|Stefan|Ahmed|Ahmad|Omar|Hamza|Hamid|Tarek|Imran|Tim|Luca|Klaus|Moussa|Kellner|Kunde|Hausmeister|Verkäufer|Lehrer|Arzt|Chef)\b)/;
const NAMES_N = /^(Durchsage|Thema der Woche|Anzeige|Person|Situation|Tipp|Alle|In unserem Forum)\b/;
/** f, m, n (no person) or "" (unknown). "Dr. Petra Hahn" is a woman, "Dr. Schulz" counts as a man. */
const nameGender = (name: string): string => NAMES_N.test(name) ? "n" : NAMES_F.test(name.replace(/^Dr\. /, "")) ? "f" : NAMES_M.test(name) ? "m" : "";
function nameTurns(lines: string[]): Turn[] { const tag: Record<string, string> = {}, n: Record<string, number> = {f: 0, m: 0}; let alt = 0;
  return lines.map(l => { const m = l.match(/^([^:„]{1,34}):\s/); if (!m) return {text: l, who: "n"};
    const name = m[1]!.replace(/,.*$/, "").trim();
    if (!(name in tag)){ const g = nameGender(name) || ["f", "m"][alt++ % 2]!;
      tag[name] = g === "n" ? "n" : g + (n[g] = (n[g] || 0) + 1); }
    return {text: l, who: tag[name]!}; }); }
/** Who reads the listening texts (shown next to the play button). */
export const voiceNote = (): string => hasPack() ? "read by the app's offline voices" : "read by your phone's German voice";
window.onTtsError = (msg: any) => toast(msg || "German voice not available on this phone");
/* ---------- choosing the German voice (needs app 1.3.0: AndroidApp.ttsVoices / speakWith) ----------
   Android does not say whether a voice is male or female, so the person listens (▶) and picks. */
let VOICES: any = null, VOICE_TRIES = 0;
const VOICE_SAMPLE = "Guten Tag! Ich heiße Max. Ich spreche Deutsch.";
function voiceList(){ if (!(native && native.ttsVoices)) return null;
  try { const v = JSON.parse(native.ttsVoices() || "[]"); return v.length ? v : null; } catch (e) { return null; } }
/** Kerstin and Thorsten: who made them and which free software speaks (Settings → About). */
export const voiceCredit = (): string => hasPack() ? `<div class="set"><div class="l"><b>Offline voices</b><span>Kerstin and Thorsten · eSpeak NG (GPL-3.0) and sherpa-onnx</span></div><span class="link" ${act("click", ["voiceAbout"])}>Details</span></div>` : "";
function voiceAbout(): void { const link = (url: string, text: string): string => `<span class="link" ${act("click", ["openUrl", url])}>${text}</span>`;
  openSheet(`<h3>Offline voices</h3>
  <ul class="dSrc"><li><b>Kerstin</b> and <b>Thorsten</b> are voices of the Piper project, made smaller for this app. The recordings are free (CC0): Kerstin from the OHF-Voice datasets, Thorsten-Voice by Thorsten Müller. Kerstin was trained on top of a model from the Hi-Fi TTS dataset (${link("https://creativecommons.org/licenses/by/4.0/", "CC BY 4.0")}).</li>
  <li><b>eSpeak NG</b> turns text into sounds: ${link("https://www.gnu.org/licenses/gpl-3.0.html", "GPL-3.0 or later")}.</li>
  <li><b>sherpa-onnx</b> (Apache-2.0), <b>ONNX Runtime</b> and <b>piper-phonemize</b> (MIT) and the <b>Kotlin library</b> (Apache-2.0) run the voices.</li></ul>
  <p class="sub">Source code of every part and all licence texts: ${link(APP.github + "/blob/main/android/voices/NOTICE.txt", "NOTICE on GitHub")}. The licence texts are also in the app file.</p>`); }
export function voiceLabel(){
  if (hasPack()) return offlineName(mainVoice()) + " · works offline";
  if (!S().voice || offlineName(S().voice)) return "Phone default";
  const v: any = VOICES || voiceList() || [], i = v.findIndex((x: any) => x.name === S().voice); return i >= 0 ? "Voice " + (i + 1) : "Chosen voice"; }
/* the app with its own voices: only these two. The choice is the main voice; people always get the voice that fits them */
const PACK = [[KERSTIN, "Kerstin", "Female"], [THORSTEN, "Thorsten", "Male"]] as const;
function packSheet(): void {
  const row = ([name, label, sex]: (typeof PACK)[number]) => { const on = mainVoice() === name;
    return `<div class="item voiceRow ${on ? "on" : ""}"><button class="spk" ${act("click", ["voiceTry", name])} aria-label="Listen to ${label}">▶</button>
      <div class="grow" style="cursor:pointer" ${act("click", ["voicePick", name])}><div class="t">${label}${on ? " ✓" : ""}</div><div class="d">${sex} · works offline</div></div>
      <button class="btn small ${on ? "" : "ghost"}" ${act("click", ["voicePick", name])}>${on ? "Chosen" : "Use"}</button></div>`; };
  openSheet(`<h3>🗣️ Choose a voice</h3><p class="sub">Tap ▶ to listen. The voice you choose reads words, examples and neutral texts.</p>
    <div class="list" style="margin-top:10px">${PACK.map(row).join("")}</div>
    <div class="tip" style="margin-top:12px"><b>Women and men: automatic</b>In stories, listening texts and chats a woman speaks with Kerstin and a man with Thorsten. You don't have to change anything.</div>`); }
function voiceSheet(){
  if (hasPack()) return packSheet();
  if (!(native && native.ttsVoices)) { openSheet(`<h3>🗣️ Voice</h3><p class="sub">${native ? "Update the app (version 1.3.0 or newer) to choose a voice. Settings → About → Check for updates." : "Choosing a voice works in the Android app."}</p>`); return; }
  VOICES = voiceList();
  if (!VOICES){ openSheet(`<h3>🗣️ Voice</h3><p class="sub">Loading the German voices on your phone…</p>`);
    if (VOICE_TRIES++ < 12) setTimeout(() => { if ($(".sheet")) voiceSheet(); }, 450);
    else $(".sheet .sub").textContent = "No German voices found. Install one in your phone's Settings → Text-to-speech, then try again.";
    return; }
  VOICE_TRIES = 0;
  const row = (name: any, label: any, sub: any) => { const on = (S().voice || "") === name;
    return `<div class="item voiceRow ${on ? "on" : ""}"><button class="spk" ${act("click", ["voiceTry", String(name)])} aria-label="Listen to ${esc(label)}">▶</button>
      <div class="grow" style="cursor:pointer" ${act("click", ["voicePick", String(name)])}><div class="t">${esc(label)}${on ? " ✓" : ""}</div><div class="d">${sub}</div></div>
      <button class="btn small ${on ? "" : "ghost"}" ${act("click", ["voicePick", String(name)])}>${on ? "Chosen" : "Use"}</button></div>`; };
  openSheet(`<h3>🗣️ Choose a voice</h3><p class="sub">Tap ▶ to listen. Choose the voice that sounds clearest to you.</p>
    <div class="list" style="margin-top:10px">${row("", "Phone default", "The voice your phone normally uses")}
    ${VOICES.map((v: any, i: any) => row(v.name, "Voice " + (i + 1), `${v.local ? "Works offline" : "Needs internet"} · <span style="opacity:.7">${esc(v.name)}</span>`)).join("")}</div>
    <button class="btn ghost full" style="margin-top:12px" ${act("click", ["manVoiceSheet"])}>♂ Man's voice in conversations: ${manVoiceLabel()} ›</button>
    ${native.ttsSettings ? `<button class="btn ghost full" style="margin-top:12px" ${act("click", ["native.ttsSettings"])}>More voices: phone text-to-speech settings ›</button>` : ""}`); }
function manVoiceLabel(){ const pool = voicePool(), m = manVoice(pool), i: any = (VOICES || []).findIndex((x: any) => x.name === m);
  return m ? (S().voiceM ? "" : "auto · ") + "Voice " + (i + 1) : "not chosen"; }
const MAN_SAMPLE = "Hallo, ich bin Murat. Ich komme aus Berlin.";
function voiceSample(name: string){ stopTurns(true); androidLine(MAN_SAMPLE, name, +S().rate || 0.9); }
function manVoiceSheet(){ if (hasPack()) return packSheet(); VOICES = voiceList(); if (!VOICES) return voiceSheet();
  const row = (v: any, i: any) => { const on = S().voiceM === v.name, title = "Voice " + (i + 1);
    return `<div class="item voiceRow ${on ? "on" : ""}"><button class="spk" ${act("click", ["voiceSample", String(v.name)])} aria-label="Listen to ${esc(title)}">▶</button>
      <div class="grow" style="cursor:pointer" ${act("click", ["manVoicePick", String(v.name)])}><div class="t">${esc(title)}${on ? " ✓" : ""}</div><div class="d">${v.local ? "Works offline" : "Needs internet"} · <span style="opacity:.7">${esc(v.name)}</span></div></div>
      <button class="btn small ${on ? "" : "ghost"}" ${act("click", ["manVoicePick", String(v.name)])}>${on ? "Chosen" : "Man"}</button></div>`; };
  openSheet(`<h3>♂ Man's voice</h3><p class="sub">Choose the voice for male speakers in listening texts and conversations.</p>
    <div class="list" style="margin-top:10px">${VOICES.map(row).join("")}</div>
    ${VOICES.length < 2 ? `<p class="sub" style="margin-top:10px">Your phone has only one German voice. Men will speak more slowly so you can tell them apart. More voices: phone text-to-speech settings.</p>` : ""}
    ${S().voiceM ? `<button class="btn ghost full" style="margin-top:10px" ${act("click", ["manVoicePick", ""])}>Choose automatically</button>` : ""}
    ${native!.ttsSettings ? `<button class="btn ghost full" style="margin-top:8px" ${act("click", ["native.ttsSettings"])}>More voices: phone text-to-speech settings ›</button>` : ""}`); }
function manVoicePick(name: any){ S().voiceM = name; save(); if (name) voiceSample(name); manVoiceSheet(); }
function voiceTry(name: any){ stopTurns(true); androidLine(VOICE_SAMPLE, name, +S().rate || 0.9); }
function voicePick(name: any){ S().voice = name; save(); voiceSheet(); if (cur().s === "settings") render(); voiceTry(name); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ voiceAbout, speakDe, speakAs, forVoice, HUSH, stopTurns, playTurns, playToggle, playAgain, voiceSample, sentTurns, quoteTurns, storyTurns, nameTurns, letterTurns, nameGender, voiceSheet, manVoiceSheet, manVoicePick, voiceTry, voicePick });
exposeVar("TURNS", () => TURNS, (v: any) => { TURNS = v; });

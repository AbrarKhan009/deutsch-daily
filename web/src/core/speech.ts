import { $, esc } from "./dom";
import { native } from "./native";
import { cur, render } from "./router";
import { S, save } from "./state";
import { openSheet, toast } from "./ui";
import { expose, exposeVar } from "./bridge";
import { act } from "./act";

/* ---------- German text-to-speech ---------- */
export function speakDe(text: any){ stopTurns(true);
  if (native && native.speakWith){ native?.speakWith?.(text, S().voice || "", +S().rate || 0.9); TURNS.busy = Date.now() + speechMs(text, +S().rate || 0.9); return; }
  if (native && native.speak){ native.speak(text); return; }
  if (window.speechSynthesis && window.SpeechSynthesisUtterance){ const u = new SpeechSynthesisUtterance(text); u.lang = "de-DE"; u.rate = +S().rate || .9;
    speechSynthesis.cancel(); speechSynthesis.speak(u); return; }
  toast(native ? "Update the app to hear words" : "Speech isn't available here"); }
/* ---------- conversations and listening texts: one voice per person, women and men sound different ----------
   turns = [{text, who}], who = "f1", "f2" … (women), "m1", "m2" … (men) or "n" (narrator, the main voice).
   Android doesn't say which voice is a man's: voice names that say so are used, and the learner can pick one
   (Settings → Voice → Man's voice, S().voiceM). App 1.3.0 can't tell us when a sentence ends (the next one starts after an
   estimated time) and can't pause: Pause stops the sentence, Weiter starts that sentence again. */
export let TURNS: any = {id: 0, timer: null, key: "", list: null, pos: 0, playing: false, busy: 0};
const HUSH = "\u200b";
   // an invisible character: speaking it stops the voice (the app ignores empty text)
function hush(){ if (native && native.speakWith){ if (Date.now() < TURNS.busy) native?.speakWith?.(HUSH, S().voice || "", +S().rate || 0.9); }
  else if (!native && window.speechSynthesis) speechSynthesis.cancel();
  TURNS.busy = 0; }
export function stopTurns(keepSound?: any){ TURNS.id++; clearTimeout(TURNS.timer); if (!keepSound) hush();
  if (TURNS.key){ TURNS.key = ""; TURNS.playing = false; TURNS.pos = 0; playUi(); } }
const speechMs = (t: any, rate: any) => Math.round(t.length * 78 / rate) + 650;
const saysMale = (n: any) => /(^|[^e])male|smtm\d/i.test(n);
export function voicePool(){ const list: any = VOICES || (VOICES = voiceList()) || [], local = list.filter((v: any) => v.local); return (local.length >= 2 ? local : list).map((v: any) => v.name); }
export function manVoice(pool: any){ const m = S().voiceM; return m && pool.includes(m) ? m : (pool.find(saysMale) || ""); }
function voiceFor(who: any, pool: any){ const rate = +S().rate || 0.9, g = who[0], k = +who.slice(1) || 1;
  const main = S().voice && pool.includes(S().voice) && S().voice !== S().voiceM ? S().voice : (pool.find((n: any) => !saysMale(n) && n !== S().voiceM) || pool[0] || S().voice || "");
  const man = manVoice(pool) !== main ? manVoice(pool) : "", others = pool.filter((n: any) => n !== main && n !== man && !saysMale(n));
  if (g === "m"){ if (man) return {name: man, rate: rate * [1, 0.88, 1.1][(k - 1) % 3]};
    return {name: others[others.length - 1] || main, rate: rate * [0.86, 0.8, 0.95][(k - 1) % 3]}; }   // no man's voice known: another voice, slower
  if (g === "f" && k > 1) return others[k - 2] && (man || others.length > 1) ? {name: others[k - 2], rate} : {name: main, rate: rate * [1.12, 0.94, 1.06][(k - 2) % 3]};
  return {name: main, rate}; }
/** One line in one person's voice ("f1" = the main woman's voice), e.g. Lena in the talk-back chats. */
export function speakAs(text: string, who = "f1"){ stopTurns(true); hush(); const v = voiceFor(who, voicePool());
  if (native && native.speakWith){ native.speakWith(text, v.name, v.rate); TURNS.busy = Date.now() + speechMs(text, v.rate); return; }
  speakDe(text); }
/* play / pause / continue: key = which text (one button per text, data-play="key") */
function playTurns(key: any, turns: any, from?: any){ stopTurns(true); hush();
  TURNS.key = key; TURNS.list = turns; TURNS.pos = from || 0; TURNS.playing = true; const id = TURNS.id, pool = voicePool();
  if (!(native && native.speakWith) && !(window.speechSynthesis && !native)){ TURNS.key = ""; TURNS.playing = false; speakDe(turns.map((t: any) => t.text).join(" … ")); return; }
  const end = () => { TURNS.key = ""; TURNS.playing = false; TURNS.pos = 0; TURNS.busy = 0; playUi(); };
  const next = () => { if (id !== TURNS.id) return; if (TURNS.pos >= turns.length) return end();
    const t = turns[TURNS.pos], v = voiceFor(t.who, pool), go = () => { if (id === TURNS.id){ TURNS.pos++; next(); } };
    if (native){ const ms = speechMs(t.text, v.rate); native?.speakWith?.(t.text, v.name, v.rate); TURNS.busy = Date.now() + ms; TURNS.timer = setTimeout(go, ms); return; }
    const u = new SpeechSynthesisUtterance(t.text), de = speechSynthesis.getVoices().filter(x => /^de/i.test(x.lang)); u.lang = "de-DE"; u.rate = v.rate;
    if (de.length) u.voice = de[(pool.indexOf(v.name) + 1) % de.length]; u.pitch = t.who[0] === "m" ? 0.7 : t.who === "f2" ? 1.35 : 1; u.onend = go; speechSynthesis.speak(u); };
  next(); playUi(); }
function pauseTurns(){ if (!TURNS.key) return; TURNS.id++; clearTimeout(TURNS.timer); hush(); TURNS.playing = false; playUi(); }
const playAgain = (key: string, make: () => unknown) => playTurns(key, make());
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
// one speaker: sentence by sentence, so Pause and Weiter work
export const sentTurns = (s: any) => (s.match(/[^.!?]+[.!?]+[“”"]?\s*|[^.!?]+$/g) || [s]).map((text: any) => ({text: text.trim(), who: "n"})).filter((t: any) => t.text);
// "Name: text" lines (conversation stories): women and men by name, one voice per person
const NAMES_F = /^(Frau|Lena|Amira|Sara|Maria|Jana|Leyla|Sophie|Claudia|Elif|Sabine|Leonie|Anna|Julia|Lisa|Laura|Emma|Mia|Nina|Eva|Hanna|Sandra|Petra|Aylin|Fatma)\b|(in|innen)$/;
const NAMES_M = /^(Dr\. |(Herr|Mehmet|Murat|Tom|Ali|Jonas|Karim|Kofi|Daniel|Ben|Markus|Jan|Frank|Max|Paul|Lukas|Felix|Peter|Thomas|Stefan|Ahmed|Omar|Kellner|Kunde|Hausmeister|Verkäufer|Lehrer|Arzt|Chef)\b)/;
const NAMES_N = /^(Durchsage|Thema der Woche|Anzeige|Person|Situation|Tipp|Alle)\b/;
export function nameTurns(lines: any){ const tag: any = {}, n: any = {f: 0, m: 0}; let alt = 0;
  return lines.map((l: any) => { const m = l.match(/^([^:]{1,20}):\s/); if (!m) return {text: l, who: "n"};
    const name = m[1].replace(/,.*$/, "").trim();
    if (!(name in tag)){ const g = NAMES_N.test(name) ? "n" : NAMES_F.test(name) ? "f" : NAMES_M.test(name) ? "m" : ["f", "m"][alt++ % 2];
      tag[name] = g === "n" ? "n" : g + (++n[g]); }
    return {text: l, who: tag[name]}; }); }
window.onTtsError = (msg: any) => toast(msg || "German voice not available on this phone");
/* ---------- choosing the German voice (needs app 1.3.0: AndroidApp.ttsVoices / speakWith) ----------
   Android does not say whether a voice is male or female, so the person listens (▶) and picks. */
let VOICES: any = null, VOICE_TRIES = 0;
const VOICE_SAMPLE = "Guten Tag! Ich heiße Max. Ich spreche Deutsch.";
function voiceList(){ if (!(native && native.ttsVoices)) return null;
  try { const v = JSON.parse(native.ttsVoices() || "[]"); return v.length ? v : null; } catch (e) { return null; } }
export function voiceLabel(){ if (!S().voice) return "Phone default";
  const v: any = VOICES || voiceList() || [], i = v.findIndex((x: any) => x.name === S().voice); return i >= 0 ? "Voice " + (i + 1) : "Chosen voice"; }
function voiceSheet(){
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
  openSheet(`<h3>🗣️ Choose a voice</h3><p class="sub">Tap ▶ to listen. Android doesn't say which voices are male or female, so pick the one that sounds clearest to you.</p>
    <div class="list" style="margin-top:10px">${row("", "Phone default", "The voice your phone normally uses")}
    ${VOICES.map((v: any, i: any) => row(v.name, "Voice " + (i + 1), `${v.local ? "Works offline" : "Needs internet"} · <span style="opacity:.7">${esc(v.name)}</span>`)).join("")}</div>
    <button class="btn ghost full" style="margin-top:12px" ${act("click", ["manVoiceSheet"])}>♂ Man's voice in conversations: ${manVoiceLabel()} ›</button>
    ${native.ttsSettings ? `<button class="btn ghost full" style="margin-top:12px" ${act("click", ["native.ttsSettings"])}>More voices: phone text-to-speech settings ›</button>` : ""}`); }
function manVoiceLabel(){ const pool = voicePool(), m = manVoice(pool), i: any = (VOICES || []).findIndex((x: any) => x.name === m);
  return m ? (S().voiceM ? "" : "auto · ") + "Voice " + (i + 1) : "not chosen"; }
const MAN_SAMPLE = "Hallo, ich bin Murat. Ich komme aus Berlin.";
const voiceSample = (name: string) => native?.speakWith?.(MAN_SAMPLE, name, +S().rate || 0.9);
function manVoiceSheet(){ VOICES = voiceList(); if (!VOICES) return voiceSheet();
  const row = (v: any, i: any) => { const on = S().voiceM === v.name;
    return `<div class="item voiceRow ${on ? "on" : ""}"><button class="spk" ${act("click", ["voiceSample", String(v.name)])} aria-label="Listen to voice ${i + 1}">▶</button>
      <div class="grow" style="cursor:pointer" ${act("click", ["manVoicePick", String(v.name)])}><div class="t">Voice ${i + 1}${on ? " ✓" : ""}</div><div class="d">${v.local ? "Works offline" : "Needs internet"} · <span style="opacity:.7">${esc(v.name)}</span></div></div>
      <button class="btn small ${on ? "" : "ghost"}" ${act("click", ["manVoicePick", String(v.name)])}>${on ? "Chosen" : "Man"}</button></div>`; };
  openSheet(`<h3>♂ Man's voice</h3><p class="sub">In listening texts and conversations, men speak with this voice and women with your main voice. Tap ▶ and choose the voice that sounds like a man.</p>
    <div class="list" style="margin-top:10px">${VOICES.map(row).join("")}</div>
    ${VOICES.length < 2 ? `<p class="sub" style="margin-top:10px">Your phone has only one German voice. Men will speak more slowly so you can tell them apart. More voices: phone text-to-speech settings.</p>` : ""}
    ${S().voiceM ? `<button class="btn ghost full" style="margin-top:10px" ${act("click", ["manVoicePick", ""])}>Choose automatically</button>` : ""}
    ${native!.ttsSettings ? `<button class="btn ghost full" style="margin-top:8px" ${act("click", ["native.ttsSettings"])}>More voices: phone text-to-speech settings ›</button>` : ""}`); }
function manVoicePick(name: any){ S().voiceM = name; save(); if (name) native?.speakWith?.(MAN_SAMPLE, name, +S().rate || 0.9); manVoiceSheet(); }
function voiceTry(name: any){ native?.speakWith?.(VOICE_SAMPLE, name, +S().rate || 0.9); }
function voicePick(name: any){ S().voice = name; save(); voiceTry(name); voiceSheet(); if (cur().s === "settings") render(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ speakDe, speakAs, HUSH, playTurns, playToggle, playAgain, voiceSample, sentTurns, nameTurns, voiceSheet, manVoiceSheet, manVoicePick, voiceTry, voicePick });
exposeVar("TURNS", () => TURNS, (v: any) => { TURNS = v; });

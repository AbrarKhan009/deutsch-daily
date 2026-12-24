import { TALK, type TalkChat, type TalkTurn } from "../content/talk";
import { $, esc, shuffle } from "../core/dom";
import { native } from "../core/native";
import { addXP } from "../core/points";
import { cur, render } from "../core/router";
import { SFX } from "../core/sound";
import { speakAs, stopTurns } from "../core/speech";
import { ST, save, todayStr } from "../core/state";
import { markDay } from "../core/streak";
import { header } from "../core/ui";
import { canSpeak } from "./pictures";
import { addWrong, dropWrong } from "./quiz/quiz";
import { expose } from "../core/bridge";
import { EVENT, THIS, act } from "../core/act";

/* ---------- 🗣️ Sprich mit Lena: talk-back chats ----------
   Lena asks (spoken with a woman's voice), the learner answers in German: by voice (app 1.5.0: native.listen, Android's
   speech recognizer, events in window.talkHeard), typed, or by tapping an idea. Older apps and browsers don't show the mic.
   Answers are understood by simple rules (content/talk.ts): key words, a name, a number or a short free answer. Accent and
   small mistakes don't matter, only whether the answer fits. Nothing is sent anywhere.
   Progress: ST.talk[id] = {at, ok, of, day} (synced). A question that needed help goes to the wrong answers (key talk:chat:turn). */
const PTS_FIRST = 20, PTS_AGAIN = 5;
const CH: Record<string, TalkChat> = Object.fromEntries(TALK.map(c => [c.id, c]));

// ---------- understanding an answer ----------
/** lower case, ß → ss, umlauts → plain vowels, no punctuation: "Tschüß!" → "tschuss" */
const tNorm = (s: string): string => s.toLowerCase().replace(/ß/g, "ss").normalize("NFD").replace(/[\u0300-\u036f]/g, "")
  .replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
const dist = (a: string, b: string): number => { if (Math.abs(a.length - b.length) > 2) return 3;
  let p = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++){ const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j]! + 1, q[j - 1]! + 1, p[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; }
  return p[b.length]!; };
// a small typo is fine in longer words (Kafee, Tommaten)
const wordHit = (w: string, k: string): boolean => w === k || (k.length >= 5 && dist(w, k) <= (k.length >= 8 ? 2 : 1));
const has = (text: string, k: string): boolean => k.includes(" ") ? ` ${text} `.includes(` ${k} `) : text.split(" ").some(w => wordHit(w, k));
const NUM = /\b\d{1,3}\b|\b(\w*und)?(zwanzig|dreissig|vierzig|funfzig|sechzig|siebzig|achtzig|neunzig)\b|\b(eins|ein|zwei|drei|vier|funf|sechs|sieben|acht|neun|zehn|elf|zwolf|dreizehn|vierzehn|funfzehn|sechzehn|siebzehn|achtzehn|neunzehn|hundert)\b/;
const REPEAT = ["wie bitte", "noch einmal", "nochmal", "noch mal", "wiederholen", "langsam", "langsamer", "bitte was", "was"];
const HELP = ["ich weiss nicht", "weiss nicht", "keine ahnung", "hilfe", "help", "ich verstehe nicht", "verstehe nicht"];
const EN = new Set(["my", "name", "is", "i", "im", "from", "live", "the", "years", "speak", "work", "like", "want", "please", "thank", "thanks", "you", "coffee", "tea", "yes", "what", "how", "and", "a"]);
const FILLER = new Set(["ja", "nein", "ok", "okay", "danke", "bitte", "hallo", "hi", "gut", "und"]);   // not an answer on their own
const NOT_NAME = new Set(["ich", "hallo", "hi", "mein", "name", "ist", "heisse", "bin", "und", "ja", "nein", "danke", "bitte", "guten", "tag"]);
/** The learner's name from "Ich heiße Ali", "Mein Name ist Sara Khan", "Ich bin Ali" or just "Ali". */
function tName(text: string): string {
  const t = text.replace(/[^\p{L}\s'-]/gu, " ").replace(/\s+/g, " ").trim(), m = t.match(/(?:ich hei(?:ß|ss)e|mein name ist|ich bin|ich heise)\s+([\p{L}'-]+)/iu);
  const w = m ? m[1]! : t.split(" ").length <= 3 ? t.split(" ").find(x => !NOT_NAME.has(tNorm(x))) || "" : "";
  return w && !NOT_NAME.has(tNorm(w)) && !EN.has(tNorm(w)) ? (w[0]!.toUpperCase() + w.slice(1)).slice(0, 20) : ""; }
interface TalkCheck { ok: boolean; why?: "repeat" | "help" | "english" | "unclear"; name?: string; alt?: [string, string]; tips: string[] }
/** Does this answer fit the question? Several guesses (from speech recognition later) can be checked one by one. */
function talkCheck(t: TalkTurn, said: string): TalkCheck {
  const n = tNorm(said), words = n ? n.split(" ") : [], tips = (t.tip || []).filter(([re]) => new RegExp(re).test(n)).map(([, note]) => note);
  if (!n) return { ok: false, why: "unclear", tips };
  const short = words.length <= 4, enN = words.filter(w => EN.has(w)).length;
  if (short && HELP.some(k => has(n, k))) return { ok: false, why: "help", tips };
  if (short && REPEAT.some(k => n === k || (k.includes(" ") && has(n, k)))) return { ok: false, why: "repeat", tips };
  if (enN >= 2 && enN * 2 >= words.length) return { ok: false, why: "english", tips };   // "I am from Pakistan": mostly English
  let ok = false, name = "";
  for (const k of t.ok){
    if (k === "#name"){ name = tName(said); if (name){ ok = true; break; } }
    else if (k === "#num"){ if (NUM.test(n)){ ok = true; break; } }
    else if (k === "#free3"){ if (words.length <= 3 && !words.every(w => EN.has(w) || FILLER.has(w))){ ok = true; break; } }
    else if (has(n, k)){ ok = true; break; } }
  if (!ok) return { ok: false, why: enN >= 2 ? "english" : "unclear", tips };
  const a = (t.alt || []).find(([ks]) => ks.some(k => has(n, k)));
  return { ok: true, name, alt: a ? [a[1], a[2]] : undefined, tips }; }

// ---------- a chat ----------
interface Msg { who: "bot" | "me"; de: string; en?: string; note?: boolean; mic?: boolean }
interface Chat { s: string; id: string; i: number; log: Msg[]; tries: number; res: { ok: boolean; said: string }[]; name: string; tips: string[]; done: boolean; en?: boolean; y?: number }
const chat = (): Chat => cur() as unknown as Chat;
const fill = (s: string, c: Chat): string => s.replace(/\{name\}/g, c.name || "");
// the partner of the open chat: Lena, or a hotel guest with a voice of their own
const voiceOf = (id: string): string => CH[id]?.voice || "f1";
const say = (text: string): void => { if (canSpeak()) speakAs(text, voiceOf(chat().id)); };
// the microphone: phase "" off · "wait" starting · "listen" · "think" (the phone turns the voice into text); err = the last problem
const MIC = { phase: "", err: "", off: false, timer: 0 };
const canListen = (): boolean => !!(native && native.listen) && !MIC.off;

export function talkCard(): string { const done = TALK.filter(c => ST.talk?.[c.id]).length;
  return `<div class="card tkCard" ${act("click", ["go", "talk"])} role="button" style="cursor:pointer"><div class="row"><div class="ico">🗣️</div><div class="grow">
    <div style="font-weight:800">Sprich mit Lena</div><div class="sub">Speaking practice in German · ${TALK.length} chats${done ? ` · ${done} done` : ""}</div></div><span class="chev">›</span></div></div>`; }

export function vTalk(): string {
  return header("🗣️ Sprich mit Lena", "Speaking practice · answer in German") + `<div class="wrap">
    <div class="tip"><b>How it works</b>${canListen()
      ? "Lena asks a question, you answer in German: tap 🎤 and say it, or write it. Your own name, city and job are welcome. Any accent and small mistakes are fine: if your phone understands you, Lena does too."
      : "Lena asks a question, you answer in German. Write your answer or tap an idea, and say it out loud too: that is the speaking practice. Your own name, city and job are welcome. Small mistakes are fine."}</div>
    ${SECS.map(sc => { const list = TALK.filter(c => (c.sec || "") === sc.id); if (!list.length) return "";
      return `<div class="sec">${sc.title}</div>${sc.sub ? `<p class="sub tkSecSub">${sc.sub}</p>` : ""}` + list.map(c => { const d = ST.talk?.[c.id];
      return `<div class="card rdItem" ${act("click", ["go", "chat", { id: c.id }])}><div class="row"><div class="ico">${c.icon}</div><div class="grow">
        <div class="t">${esc(c.title)}</div><div class="sub">${c.lvl} · ${esc(c.en)} · ${c.turns.length} questions</div></div>
        ${d ? `<span class="rdDone">✓ ${d.ok}/${d.of}</span>` : `<span class="chev">›</span>`}</div></div>`; }).join(""); }).join("")}
    <p class="dCredit">More chats will follow. Chats written for Deutsch Daily.</p></div>`; }
// the parts of the chat list (TalkChat.sec)
const SECS = [{ id: "", title: "Everyday chats with Lena", sub: "" },
  { id: "rez", title: "🏨 At the hotel reception", sub: "You work at the reception of Hotel Lindenhof. The guests talk to you: answer them with Sie." }];

export function vChat(s: unknown): string { const c = s as Chat, ch = CH[c.id];
  if (!ch) return header("Sprich mit Lena") + `<div class="wrap"><div class="empty">Not found.</div></div>`;
  if (!c.log){ Object.assign(c, { i: 0, log: [{ who: "bot", de: ch.turns[0]!.bot, en: ch.turns[0]!.en }], tries: 0, res: [], name: "", tips: [], done: false });
    setTimeout(() => say(ch.turns[0]!.bot), 250); }
  const t = ch.turns[c.i], av = ch.av || "👩", msgs = c.log.map(m => `<div class="tkMsg ${m.who}${m.note ? " note" : ""}">${m.who === "bot" ? `<span class="tkAv" aria-hidden="true">${av}</span>` : ""}
    <div class="tkBub"><div>${m.mic ? `<span class="tkMicTag" title="Said with the microphone">🎤</span> ` : ""}${esc(m.de)}</div>${c.en && m.en ? `<div class="tkEn">${esc(m.en)}</div>` : ""}</div>
    ${m.who === "bot" && !m.note && canSpeak() ? `<button class="spk tkSpk" ${act("click", ["speakAs", m.de, voiceOf(c.id)])} aria-label="Listen">🔊</button>` : ""}</div>`).join("");
  return header(`${ch.icon} ${ch.title}`, `${ch.lvl} · ${ch.en}`) + `<div class="wrap tkWrap">
    <div class="card tkGoal"><div class="typ">The situation</div><div>${esc(ch.who)}</div><div class="sub" style="margin-top:4px">🎯 ${esc(ch.goal)}${ch.sie ? " Use Sie (formal)." : ""}</div>
      <button class="btn ${c.en ? "" : "ghost"} small" style="margin-top:10px" ${act("click", ["talkEn"])}>${c.en ? "Hide" : "Show"} English</button></div>
    <div class="tkLog" id="tkLog">${msgs}</div>
    ${c.done ? summary(c, ch) : t ? composer(c, t) : ""}</div>`; }
function composer(c: Chat, t: TalkTurn): string {
  const hint = c.tries >= 1 ? `<div class="tkHint">💡 Try: <b>${esc(t.model)}</b>${c.en ? `<br><span class="sub">${esc(t.en)}</span>` : ""}</div>` : "";
  const mic = canListen();
  return `<div class="card tkBox">${hint}${mic ? micBox() : micNote()}
    <div class="sub tkIdeas">${mic ? "Ideas: say one, tap one, or answer in your own words" : "Ideas: tap one, or write your own answer"}</div>
    <div class="tkChips">${t.ideas.map(x => `<button class="tkChip" ${act("click", ["talkSend", x])}>${esc(x)}</button>`).join("")}</div>
    <div class="tkRow"><input id="tkIn" type="text" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="send" maxlength="160" placeholder="Answer in German…" ${act("keydown", ["talkKey", EVENT, THIS])}>
      <button class="btn tkSend" ${act("click", ["talkSendIn"])} aria-label="Send">➤</button></div>
    <div class="tkMore">${canSpeak() ? `<span class="link" ${act("click", ["talkAgain"])}>🔊 Hear ${esc(CH[c.id]?.name || "Lena")} again</span>` : ""}${c.tries >= 2 ? `<span class="link" ${act("click", ["talkSend", t.ideas[0]!])}>Use the example answer</span>` : ""}</div></div>`; }
function summary(c: Chat, ch: TalkChat): string {
  const first = c.res.filter(r => r.ok).length, d = ST.talk?.[ch.id], next = TALK[TALK.indexOf(ch) + 1];
  return `<div class="card tkEnd"><div class="rdScore">🎉 Gut gemacht!</div><div class="sub">${first} of ${ch.turns.length} answers understood at the first try${first < ch.turns.length ? ". The others are in your wrong answers to practise" : ""}.</div>
    <div class="tkSum">${ch.turns.map((t, i) => `<div class="tkSumRow"><span>${c.res[i]?.ok ? "✓" : "💡"}</span><div class="grow"><div class="sub">${esc(t.bot)}</div><b>${esc(c.res[i]?.said || "")}</b></div></div>`).join("")}</div>
    ${c.tips.length ? `<div class="tkTips"><b>📝 Tips</b>${c.tips.map(x => `<div>${esc(x)}</div>`).join("")}</div>` : ""}
    ${d && d.gained ? `<div class="xpGain">+${d.gained} points</div>` : ""}
    <div class="tkEndBtns">${next ? `<button class="btn gold full" ${act("click", ["talkNext", next.id])}>Next chat: ${esc(next.title)} ›</button>` : ""}
    <button class="btn full${next ? " ghost" : ""}" ${act("click", ["talkRestart"])}>Practise again</button>
    <button class="btn ghost full" ${act("click", ["appBack"])}>Back to the chats</button></div></div>`; }

/** One answer: typed, tapped or heard by the phone (mic). */
function talkSend(text: string, mic?: boolean): void { const c = chat(), ch = CH[c.id]; if (!ch || c.done) return;
  const t = ch.turns[c.i]; if (!t) return; text = String(text || "").trim().slice(0, 160); if (!text) return;
  MIC.err = ""; const r = talkCheck(t, text); c.log.push(mic ? { who: "me", de: text, mic: true } : { who: "me", de: text });
  if (!r.ok){
    if (r.why === "repeat"){ c.log.push({ who: "bot", de: t.bot, en: t.en }); say(t.bot); }
    else { c.tries++; SFX.wrong();
      const m = r.why === "english" ? ["Bitte auf Deutsch! 🙂", "In German, please!"] : r.why === "help" ? ["Kein Problem! Zum Beispiel so:", "No problem! For example like this:"] : ["Wie bitte? Noch einmal, bitte.", "Pardon? Once more, please."];
      c.log.push({ who: "bot", de: m[0]!, en: m[1], note: true }); say(m[0]!.replace(" 🙂", "")); }
    return draw(); }
  if (r.name) c.name = r.name;
  r.tips.forEach(x => { if (!c.tips.includes(x)) c.tips.push(x); });
  c.res[c.i] = { ok: c.tries === 0, said: text };
  const reply = fill(r.alt ? r.alt[0] : t.re, c), replyEn = fill(r.alt ? r.alt[1] : t.reEn, c), nx = ch.turns[c.i + 1];
  c.log.push({ who: "bot", de: reply, en: replyEn }); if (nx) c.log.push({ who: "bot", de: nx.bot, en: nx.en });
  SFX.right(); say(nx ? `${reply} ${nx.bot}` : reply);
  c.i++; c.tries = 0;
  if (!nx) finish(c, ch);
  draw(); }
function finish(c: Chat, ch: TalkChat): void {
  c.done = true; const first = c.res.filter(r => r.ok).length, old = ST.talk?.[ch.id], today = todayStr();
  const gained = !old ? PTS_FIRST : old.day !== today ? PTS_AGAIN : 0;
  ST.talk = ST.talk || {}; ST.talk[ch.id] = { at: Date.now(), ok: Math.max(first, old?.ok || 0), of: ch.turns.length, day: today, gained };
  if (gained) addXP(gained);
  ch.turns.forEach((t, i) => { const key = `talk:${ch.id}:${i}`;
    if (c.res[i]?.ok) dropWrong(key); else addWrong(turnQ(ch, t, i)); });
  markDay(); save(); SFX.celebrate(); }
// a question that needed help becomes a wrong answer to practise: choose the best answer to Lena's question
function turnQ(ch: TalkChat, t: TalkTurn, i: number){ const others = shuffle(ch.turns.filter(x => x !== t).map(x => x.ideas[0]!)).slice(0, 2);
  return { key: `talk:${ch.id}:${i}`, kind: "mc", sub: `Sprich mit Lena · ${ch.title}: the best answer?`, q: t.bot, hint: t.en, options: shuffle([t.ideas[0]!, ...others]), a: t.ideas[0]!,
    explain: `“${t.bot}” = ${t.en} You can answer: ${t.model}`, src: { s: "chat", id: ch.id } }; }
// the newest messages and the answer box stay in view: the page scrolls to its end (it has room for the bottom bar)
function draw(): void { render(); requestAnimationFrame(() => { const e = $(".tkEnd"), top = $(".top");
  window.scrollTo(0, e ? e.getBoundingClientRect().top + window.scrollY - (top ? top.offsetHeight : 0) - 10 : document.documentElement.scrollHeight); }); }
function talkSendIn(): void { const i = $<HTMLInputElement>("#tkIn"); if (!i) return; const v = i.value; i.value = ""; talkSend(v); setTimeout(() => $<HTMLInputElement>("#tkIn")?.focus(), 60); }
function talkKey(ev: KeyboardEvent): void { if (ev.key === "Enter"){ ev.preventDefault(); talkSendIn(); } }
function talkAgain(): void { const c = chat(), t = CH[c.id]?.turns[c.i]; if (t) say(t.bot); }
function talkEn(): void { const c = chat(); c.en = !c.en; const y = window.scrollY; render(); window.scrollTo(0, y); }
function talkRestart(): void { micCancel(); const c = chat(); delete (c as Partial<Chat>).log; c.en = c.en || false; render(true); }
function talkNext(id: string): void { micCancel(); const c = chat(); c.id = id; delete (c as Partial<Chat>).log; render(true); }

// ---------- answering with the voice (app 1.5.0) ----------
// The phone listens (Android's speech recognizer, German) and sends up to five guesses; the first guess that fits counts.
// Nothing heard or a problem: a friendly note, never a miss. The app doesn't record the voice.
const MIC_LABEL: Record<string, string> = { "": "🎤 Speak your answer", wait: "🎤 Starting the microphone…", listen: "● Listening… tap when you're done", think: "… One moment" };
const MIC_ERR: Record<string, string> = {
  nomatch: "I didn't catch that. Tap 🎤 and speak again, or write your answer.",
  denied: "Deutsch Daily needs the microphone to hear you. Tap 🎤 and allow it, or write your answer.",
  blocked: "The microphone is switched off for Deutsch Daily. Allow it in the settings, or write your answer.",
  network: "Speech needs the internet on this phone. Check your connection, or write your answer.",
  lang: "German speech isn't available on this phone yet: add German to your phone's voice typing languages, or write your answer.",
  none: "This phone has no speech service for German. Write your answer instead.",
  other: "The microphone didn't work this time. Tap 🎤 to try again, or write your answer." };
function micBox(): string {
  return `<button class="btn full tkMicBtn${MIC.phase ? " on" : ""}" id="tkMic" ${act("click", ["talkMic"])}>${MIC_LABEL[MIC.phase] || MIC_LABEL[""]}</button>
    ${micNote()}
    ${!ST.flags.micInfo ? `<div class="sub tkPriv">🔒 Your phone's speech service (usually Google) turns your voice into text. Deutsch Daily doesn't record or keep your voice.</div>` : ""}`; }
// the last problem, also when the mic button is gone (no speech service)
const micNote = (): string => MIC.err ? `<div class="tkMicErr" role="status">${esc(MIC_ERR[MIC.err] || MIC_ERR.other!)}${MIC.err === "blocked" ? ` <span class="link" ${act("click", ["talkMicSettings"])}>Open settings</span>` : ""}</div>` : "";
function micUi(): void { const b = $("#tkMic"); if (!b) return; b.textContent = MIC_LABEL[MIC.phase] || MIC_LABEL[""]!; b.classList.toggle("on", !!MIC.phase); }
function micDone(): void { MIC.phase = ""; clearTimeout(MIC.timer); }
function micCancel(): void { if (MIC.phase) native?.cancelListen?.(); micDone(); }
function talkMic(): void { const c = chat(), t = CH[c.id]?.turns[c.i]; if (!t || c.done || !native?.listen) return;
  if (MIC.phase === "listen"){ native.stopListen?.(); MIC.phase = "think"; return micUi(); }   // tapped again: done speaking
  if (MIC.phase) return;
  stopTurns(); MIC.err = ""; MIC.phase = "wait"; draw();
  clearTimeout(MIC.timer); MIC.timer = window.setTimeout(() => { if (MIC.phase){ micCancel(); MIC.err = "other"; draw(); } }, 25000);   // never stuck
  native.listen(JSON.stringify({ lang: "de-DE", hints: t.ideas })); }
function talkMicSettings(): void { native?.micSettings?.(); }
window.talkHeard = (json: string): void => {
  let e: { ev?: unknown; text?: unknown; guesses?: unknown; code?: unknown } = {};
  try { e = (JSON.parse(json) as typeof e) || {}; } catch { return; }
  const c = chat(), t = cur().s === "chat" ? CH[c.id]?.turns[c.i] : undefined;
  if (!MIC.phase || !t || c.done){ if (e.ev === "start" || e.ev === "partial") native?.cancelListen?.(); micDone(); return; }   // not waiting for it (any more)
  if (e.ev === "start"){ MIC.phase = "listen"; return micUi(); }
  if (e.ev === "end"){ MIC.phase = "think"; return micUi(); }
  if (e.ev === "partial"){ const i = $<HTMLInputElement>("#tkIn"); if (i && typeof e.text === "string") i.value = e.text.slice(0, 160); return; }
  micDone();
  if (e.ev === "result"){ const list = (Array.isArray(e.guesses) ? e.guesses : []).filter((x): x is string => typeof x === "string" && !!x.trim()).slice(0, 5);
    if (!list.length){ MIC.err = "nomatch"; return draw(); }
    if (!ST.flags.micInfo){ ST.flags.micInfo = 1; save(); }
    const i = $<HTMLInputElement>("#tkIn"); if (i) i.value = "";
    return talkSend(list.find(x => talkCheck(t, x).ok) || list[0]!, true); }
  const code = typeof e.code === "string" ? e.code : "other";
  if (code === "none") MIC.off = true;
  if (code !== "stopped") MIC.err = MIC_ERR[code] ? code : "other";
  draw(); };

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ talkSend, talkSendIn, talkKey, talkAgain, talkEn, talkRestart, talkNext, talkMic, talkMicSettings, talkCheck, tNorm, tName, TALK });

import { TALK, type TalkChat, type TalkTurn } from "../content/talk";
import { $, esc, shuffle } from "../core/dom";
import { native } from "../core/native";
import { addXP } from "../core/points";
import { cur, render } from "../core/router";
import { SFX } from "../core/sound";
import { speakAs } from "../core/speech";
import { ST, save, todayStr } from "../core/state";
import { markDay } from "../core/streak";
import { header, toast } from "../core/ui";
import { canSpeak } from "./pictures";
import { addWrong, dropWrong } from "./quiz/quiz";
import { expose } from "../core/bridge";
import { EVENT, THIS, act } from "../core/act";

/* ---------- 🗣️ Sprich mit Lena: talk-back chats ----------
   Lena asks (spoken with a woman's voice), the learner answers in German: typed, by tapping an idea, or later by voice
   (a new app version will add the microphone: native.listen; until then the mic button is hidden).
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
interface Msg { who: "bot" | "me"; de: string; en?: string; note?: boolean }
interface Chat { s: string; id: string; i: number; log: Msg[]; tries: number; res: { ok: boolean; said: string }[]; name: string; tips: string[]; done: boolean; en?: boolean; y?: number }
const chat = (): Chat => cur() as unknown as Chat;
const fill = (s: string, c: Chat): string => s.replace(/\{name\}/g, c.name || "");
const say = (text: string): void => { if (canSpeak()) speakAs(text, "f1"); };
const canListen = (): boolean => !!(native && native.listen);

export function talkCard(): string { const done = TALK.filter(c => ST.talk?.[c.id]).length;
  return `<div class="card tkCard" ${act("click", ["go", "talk"])} role="button" style="cursor:pointer"><div class="row"><div class="ico">🗣️</div><div class="grow">
    <div style="font-weight:800">Sprich mit Lena</div><div class="sub">Speaking practice: answer Lena in German · ${TALK.length} chats${done ? ` · ${done} done` : ""}</div></div><span class="chev">›</span></div></div>`; }

export function vTalk(): string {
  return header("🗣️ Sprich mit Lena", "Speaking practice · answer in German") + `<div class="wrap">
    <div class="tip"><b>How it works</b>Lena asks a question, you answer in German. Write your answer or tap an idea, and say it out loud too: that is the speaking practice. Your own name, city and job are welcome. Small mistakes are fine.</div>
    ${TALK.map(c => { const d = ST.talk?.[c.id];
      return `<div class="card rdItem" ${act("click", ["go", "chat", { id: c.id }])}><div class="row"><div class="ico">${c.icon}</div><div class="grow">
        <div class="t">${esc(c.title)}</div><div class="sub">${c.lvl} · ${esc(c.en)} · ${c.turns.length} questions</div></div>
        ${d ? `<span class="rdDone">✓ ${d.ok}/${d.of}</span>` : `<span class="chev">›</span>`}</div></div>`; }).join("")}
    <p class="dCredit">More chats (A2 and B1) will follow. Chats written for Deutsch Daily.</p></div>`; }

export function vChat(s: unknown): string { const c = s as Chat, ch = CH[c.id];
  if (!ch) return header("Sprich mit Lena") + `<div class="wrap"><div class="empty">Not found.</div></div>`;
  if (!c.log){ Object.assign(c, { i: 0, log: [{ who: "bot", de: ch.turns[0]!.bot, en: ch.turns[0]!.en }], tries: 0, res: [], name: "", tips: [], done: false });
    setTimeout(() => say(ch.turns[0]!.bot), 250); }
  const t = ch.turns[c.i], msgs = c.log.map(m => `<div class="tkMsg ${m.who}${m.note ? " note" : ""}">${m.who === "bot" ? `<span class="tkAv" aria-hidden="true">👩</span>` : ""}
    <div class="tkBub"><div>${esc(m.de)}</div>${c.en && m.en ? `<div class="tkEn">${esc(m.en)}</div>` : ""}</div>
    ${m.who === "bot" && !m.note && canSpeak() ? `<button class="spk tkSpk" ${act("click", ["speakAs", m.de, "f1"])} aria-label="Listen">🔊</button>` : ""}</div>`).join("");
  return header(`${ch.icon} ${ch.title}`, `${ch.lvl} · ${ch.en}`) + `<div class="wrap tkWrap">
    <div class="card tkGoal"><div class="typ">The situation</div><div>${esc(ch.who)}</div><div class="sub" style="margin-top:4px">🎯 ${esc(ch.goal)}${ch.sie ? " Use Sie (formal)." : ""}</div>
      <button class="btn ${c.en ? "" : "ghost"} small" style="margin-top:10px" ${act("click", ["talkEn"])}>${c.en ? "Hide" : "Show"} English</button></div>
    <div class="tkLog" id="tkLog">${msgs}</div>
    ${c.done ? summary(c, ch) : t ? composer(c, t) : ""}</div>`; }
function composer(c: Chat, t: TalkTurn): string {
  const hint = c.tries >= 1 ? `<div class="tkHint">💡 Try: <b>${esc(t.model)}</b>${c.en ? `<br><span class="sub">${esc(t.en)}</span>` : ""}</div>` : "";
  return `<div class="card tkBox">${hint}
    <div class="sub tkIdeas">Ideas: tap one, or write your own answer</div>
    <div class="tkChips">${t.ideas.map(x => `<button class="tkChip" ${act("click", ["talkSend", x])}>${esc(x)}</button>`).join("")}</div>
    <div class="tkRow"><input id="tkIn" type="text" autocomplete="off" autocapitalize="sentences" spellcheck="false" enterkeyhint="send" maxlength="160" placeholder="Answer in German…" ${act("keydown", ["talkKey", EVENT, THIS])}>
      ${canListen() ? `<button class="iconBtn tkMic" ${act("click", ["talkMic"])} aria-label="Answer with your voice">🎤</button>` : ""}
      <button class="btn tkSend" ${act("click", ["talkSendIn"])} aria-label="Send">➤</button></div>
    <div class="tkMore">${canSpeak() ? `<span class="link" ${act("click", ["talkAgain"])}>🔊 Hear Lena again</span>` : ""}${c.tries >= 2 ? `<span class="link" ${act("click", ["talkSend", t.ideas[0]!])}>Use the example answer</span>` : ""}</div></div>`; }
function summary(c: Chat, ch: TalkChat): string {
  const first = c.res.filter(r => r.ok).length, d = ST.talk?.[ch.id], next = TALK[TALK.indexOf(ch) + 1];
  return `<div class="card tkEnd"><div class="rdScore">🎉 Gut gemacht!</div><div class="sub">${first} of ${ch.turns.length} answers understood at the first try${first < ch.turns.length ? ". The others are in your wrong answers to practise" : ""}.</div>
    <div class="tkSum">${ch.turns.map((t, i) => `<div class="tkSumRow"><span>${c.res[i]?.ok ? "✓" : "💡"}</span><div class="grow"><div class="sub">${esc(t.bot)}</div><b>${esc(c.res[i]?.said || "")}</b></div></div>`).join("")}</div>
    ${c.tips.length ? `<div class="tkTips"><b>📝 Tips</b>${c.tips.map(x => `<div>${esc(x)}</div>`).join("")}</div>` : ""}
    ${d && d.gained ? `<div class="xpGain">+${d.gained} points</div>` : ""}
    <button class="btn full" style="margin-top:14px" ${act("click", ["talkRestart"])}>Practise again</button>
    ${next ? `<button class="btn gold full" ${act("click", ["talkNext", next.id])}>Next chat: ${esc(next.title)} ›</button>` : ""}
    <button class="btn ghost full" ${act("click", ["appBack"])}>Back to the chats</button></div>`; }

/** One answer: typed, tapped or (later) heard. */
function talkSend(text: string): void { const c = chat(), ch = CH[c.id]; if (!ch || c.done) return;
  const t = ch.turns[c.i]; if (!t) return; text = String(text || "").trim().slice(0, 160); if (!text) return;
  const r = talkCheck(t, text); c.log.push({ who: "me", de: text });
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
function talkRestart(): void { const c = chat(); delete (c as Partial<Chat>).log; c.en = c.en || false; render(true); }
function talkNext(id: string): void { const c = chat(); c.id = id; delete (c as Partial<Chat>).log; render(true); }
// with a newer app version: the phone listens and sends back what it heard (up to five guesses); the first guess that fits counts
function talkMic(): void { const c = chat(), t = CH[c.id]?.turns[c.i]; if (!t || !native?.listen) return;
  native.listen(JSON.stringify({ lang: "de-DE", hints: t.ideas })); }
window.talkHeard = (json: string): void => { let list: string[] = []; try { list = (JSON.parse(json) as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 5); } catch { /* nothing heard */ }
  const c = chat(), t = CH[c.id]?.turns[c.i]; if (cur().s !== "chat" || !t) return;
  if (!list.length){ toast("Nothing heard. Try again, or write your answer."); return; }
  talkSend(list.find(x => talkCheck(t, x).ok) || list[0]!); };

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ talkSend, talkSendIn, talkKey, talkAgain, talkEn, talkRestart, talkNext, talkMic, talkCheck, tNorm, tName, TALK });

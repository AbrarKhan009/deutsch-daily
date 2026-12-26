import { WORDS } from "../content/parse";
import type { Story, Word } from "../types";
import { chatOfStory } from "../content/hotel_pairs";
import { READING, READING_COMMON, READING_NAMES } from "../content/reading";
import { STORY_VOICES } from "../content/story_voices";
import { esc, shuffle } from "../core/dom";
import { TYPE, gw, isLearned } from "../core/lexicon";
import { XP, addXP } from "../core/points";
import { back, cur, go, render } from "../core/router";
import { SFX } from "../core/sound";
import { playBtn, storyTurns } from "../core/speech";
import { ST, save } from "../core/state";
import { addWrong, dropWrong } from "./quiz/quiz";
import { markDay } from "../core/streak";
import { ICON, header, openSheet, toast } from "../core/ui";
import { bmBtn, bmIds } from "./bookmarks";
import { cjBox, cjIsVerb } from "./conjugation";
import { DICT_FORMS, dictAvailable, dictCard, dictDe, dictLetter, dictNorm, dictRecords, setDICT_Q } from "./dictionary";
import { expose } from "../core/bridge";
import { act, THIS } from "../core/act";

/* ---------- Reading: short stories, tap any word for its meaning ----------
   Stories: content/reading.js (READING). Word lookup order: the story's own note → the app's words → offline dictionary. */
const RD_LV = ["A1", "A2", "B1"];
const RD = Object.fromEntries(READING.map(r => [r.id, r]));
const RD_TOKEN = /[A-Za-zÄÖÜäöüßéè0-9]+(?:-[A-Za-zÄÖÜäöüßéè0-9]+)*/g;
// who reads: a story about or by a woman gets a woman's voice, a man's a man's voice, quotes and conversations the voice of the speaker
function rdTurns(r: Story){ const lines = r.s.map(x => x[0]); return storyTurns(lines, STORY_VOICES[r.id] || (r.dlg ? "names" : "n")); }
export const rdDone = (id: any) => !!(ST.read && ST.read[id]);
export function readingCard(){ const done = READING.filter(r => rdDone(r.id)).length;
  return `<div class="sec">Reading</div><div class="card rdEntry" ${act("click", ["go", "reading"])} style="cursor:pointer"><div class="row"><div class="ico">📰</div><div class="grow">
    <div style="font-weight:800">Short stories</div><div class="sub">${READING.length} stories · A1–B1 · tap any word to see its meaning${done ? ` · ${done} read` : ""}</div></div><span class="chev">›</span></div></div>`; }
export function vReading(){ const done = READING.filter(r => rdDone(r.id)).length;
  return header("📰 Reading", `${READING.length} short stories · ${done} read`) + `<div class="wrap">
    <div class="tip"><b>How it works</b>Tap any word to see what it means. Use 🔊 Read aloud to hear the story, and Show English for the translation.</div>
    ${RD_LV.map(lv => { const list = READING.filter(r => r.lvl === lv); if (!list.length) return "";
      return `<div class="sec">${lv}</div>` + list.map(r => { const d = ST.read[r.id];
        return `<div class="card rdItem" ${act("click", ["go", "story", {id: String(r.id)}])}><div class="row"><div class="rdIco">${r.icon}</div><div class="grow">
          <div class="t">${esc(r.title)}</div><div class="sub">${esc(r.en)} · ${r.s.length} sentences</div>${r.type ? `<span class="rdType">${r.hard ? `🎯 Exam training · ${r.q.length} Fragen` : "📝 Exam practice"} · ${esc(r.type)}</span>` : ""}</div>
          ${d ? ((d.of || (r.hard ? 6 : 3)) < r.q.length ? `<span class="rdDone rdNew">+${r.q.length - (d.of || (r.hard ? 6 : 3))} new questions</span>` : `<span class="rdDone">✓ ${d.score}/${r.q.length}</span>`) : `<span class="chev">›</span>`}</div></div>`; }).join(""); }).join("")}</div>`; }
export function rdTokens(text: any, si: any){ let out = "", last = 0;
  text.replace(RD_TOKEN, (m: any, off: any) => { out += esc(text.slice(last, off));
    out += /^\d+$/.test(m) ? esc(m) : `<span class="tw" data-s="${si}" ${act("click", ["rdTap", THIS])}>${esc(m)}</span>`; last = off + m.length; return m; });
  return out + esc(text.slice(last)); }
// Explanations mix English and German: German quotes (“…”) are tappable, plus words the story notes on purpose
function rdWhy(text: any, si: any, r: any){ return text.split(/(“[^”]*”)/).map((part: any) => {
    if (part.startsWith("“")) return "“" + rdTokens(part.slice(1, -1), si) + "”";
    let out = "", last = 0;
    part.replace(RD_TOKEN, (m: any, off: any) => { out += esc(part.slice(last, off));
      out += r.g?.[m] && !/^\d+$/.test(m) ? `<span class="tw" data-s="${si}" ${act("click", ["rdTap", THIS])}>${esc(m)}</span>` : esc(m); last = off + m.length; return m; });
    return out + esc(part.slice(last)); }).join(""); }
export function vStory(c: any){ const r = RD[c.id]; if (!r) return header("Reading") + `<div class="wrap"><div class="empty">Story not found.</div></div>`;
  c.ans = c.ans || {}; c.order = c.order || r.q.map((q: any) => q[1][0] === "Richtig" ? q[1].map((_: any, i: any) => i) : shuffle(q[1].map((_: any, i: any) => i)));
  const showEn = !!c.en;
  // English off: the story is one flowing text. English on: each sentence with its translation below.
  const sents = showEn
    ? r.s.map(([de, en], i) => `<div class="rsent"><span class="rde">${rdTokens(de, i)}</span><div class="ren">${esc(en)}</div></div>`).join("")
    : `<p class="rflow">${r.s.map(([de], i) => rdLine(r, de, i)).join(r.dlg || i0(r) ? "<br>" : " ")}</p>`;
  const quiz = r.q.map((q: any, qi) => { const a = c.ans[qi];
    return `<div class="rq"><div class="rqQ">${qi + 1}. ${r.hard ? rdTokens(q[0], 100 + qi) : esc(q[0])}</div>${c.order[qi].map((oi: any) => {
      const cls = a === undefined ? "" : oi === q[2] ? "ok" : oi === a ? "bad" : "dim";
      // once answered, German options become tappable words (a disabled button would swallow the taps)
      if (a !== undefined && r.hard) return `<div class="rqO ${cls}">${rdTokens(q[1][oi], 200 + qi * 10 + oi)}</div>`;
      return `<button class="rqO ${cls}" ${a !== undefined ? "disabled" : ""} ${act("click", ["rdAns", (qi), (oi)])}>${esc(q[1][oi])}</button>`; }).join("")}
      ${a !== undefined ? `<div class="rqWhy ${a === q[2] ? "ok" : "bad"}"><b>${a === q[2] ? "Correct!" : "Not quite."}</b> ${r.hard ? rdWhy(q[3], 300 + qi, r) : esc(q[3])}</div>` : ""}</div>`; }).join("");
  const answered = Object.keys(c.ans).length === r.q.length, score = r.q.filter((q, qi) => c.ans[qi] === q[2]).length;
  const prev = ST.read[r.id];
  return header(r.title, `${r.lvl} · ${esc(r.en)}`) + `<div class="wrap">
    <div class="row" style="gap:8px;margin-bottom:12px">${playBtn(`rd-${r.id}`, "🔊 Read aloud", () => rdTurns(r), "ghost small grow")}
      <button class="btn ${showEn ? "" : "ghost"} small grow" ${act("click", ["rdEn"])}>${showEn ? "Hide" : "Show"} English</button></div>
    ${r.tip && !r.hard ? `<div class="tip rdTip"><b>${r.hard ? "🎯 Exam training" : "📝 Exam practice"} · ${esc(r.type)}</b>${esc(r.tip)}</div>` : ""}
    <div class="card rdText">${sents}</div>
    <div class="sec">${r.hard ? "Fragen zum Text · tap a word for its meaning" : "Check your understanding"}</div>${quiz}
    ${answered ? `<div class="card rdEnd"><div class="rdScore">${score} / ${r.q.length} correct</div>
      ${prev && (prev.of || (r.hard ? 6 : 3)) < r.q.length ? `<div class="sub">New questions in this story: you earn <b>+${(r.q.length - (prev.of || (r.hard ? 6 : 3))) * XP.correct} points</b>.</div>` : prev ? `<div class="sub">You read this story before. Points are only given the first time.</div>` : `<div class="sub">Well done! You earn <b>+${rdPoints(score)} points</b>.</div>`}
      <button class="btn gold full" style="margin-top:12px" ${act("click", ["rdFinish"])}>${prev ? "Back to stories" : "Finish story"}</button>
      ${chatOfStory(r.id) ? `<button class="btn ghost full" style="margin-top:8px" ${act("click", ["rdTalk"])}>🗣️ Now you: act it out</button>` : ""}</div>` : ""}
    ${storyWordsBox(c, r)}
    <p class="dCredit">Stories written for Deutsch Daily.</p></div>`; }
/* ---------- Words in this story: the app words a story uses, in the order they appear ---------- */
type Listed = Story & {_w?: Word[]};
const NOTES: Record<string, string[] | undefined> = READING_COMMON, NAMES: Record<string, string | undefined> = READING_NAMES;
async function storyWordList(r: Listed): Promise<Word[]>{ if (r._w) return r._w;
  const seen = new Set<string>(), out: Word[] = [];
  const pick = (l: Word[], noun: boolean) => l.filter(x => (x.type === "n") === noun)[0];
  const find = async (q: string, noun: boolean) => { let w = pick(rdApp(q), noun);
    if (!w) for (const h of (await rdDict(q)).slice(0, 2)){ w = pick(rdApp(h.r[0]), noun); if (w) break; }
    return w; };
  for (let si = 0; si < r.s.length; si++) for (const t of r.s[si][0].matchAll(RD_TOKEN)){ const m = t[0];
    if (/^\d+$/.test(m) || NAMES[m]) continue;
    const note = r.g?.[`${m}@${si}`] || r.g?.[m] || r.g?.[m.toLowerCase()] || NOTES[m] || NOTES[m.toLowerCase()];
    const nb = note ? note[0].replace(/^(der|die|das|sich) /, "") : "";
    const cap = /^[A-ZÄÖÜ]/.test(m), start = cap && /(^|[.!?:„“"–]\s*)$/.test(r.s[si][0].slice(0, t.index));
    let w: Word | undefined;
    if (nb && !/\s/.test(nb)){ const l = rdApp(nb); w = pick(l, /^(der|die|das) /.test(note![0])) || l[0]; }
    if (!w && (!cap || start)) w = await find(m.toLowerCase(), false);
    if (!w && cap) w = await find(m, true);
    // small words, numbers and the most basic linking words (und, aber …) are not listed
    if (!w || seen.has(w.id) || w.type === "w" || w.type === "q" || (w.type === "c" && w.lvl === "A1")) continue;
    seen.add(w.id); out.push(w); }
  return (r._w = out); }
export const storyWords = (id: string): Word[] => (RD[id] as Listed | undefined)?._w || [];
export const storyTitle = (id: string): string => RD[id]?.title || "story";
function storyWordsBox(c: {words?: boolean}, r: Listed){
  if (!c.words) return `<button class="btn ghost full swOpen" ${act("click", ["rdWords"])}>📚 Words in this story</button>`;
  const list: Word[] | undefined = r._w;
  if (!list) return `<div class="sec">📚 Words in this story</div><div class="card swList"><div class="sub">Finding the words…</div></div>`;
  const known = list.filter(w => isLearned(w.id)).length;
  const say = (w: Word) => w.type === "n" && w.pl !== "PL" ? `${w.art} ${w.de}` : w.de;
  return `<div class="sec">📚 Words in this story</div><div class="card swList">
    <div class="sub">${list.length} words from the app · ${known} learned. Tap ☆ to save a word.</div>
    ${RD_LV.map(lv => { const l = list.filter(w => w.lvl === lv); return l.length ? `<div class="swLv">${lv} · ${l.length}</div>` + l.map(w => `<div class="swRow" data-id="${esc(w.id)}">
      <div class="grow"><div class="swDe">${gw(w)}${isLearned(w.id) ? ` <span class="swOk" title="Learned">✓</span>` : ""}</div><div class="sub">${esc(w.en)}</div></div>
      <button class="spk" ${act("click", ["speakDe", say(w)])} aria-label="Listen">🔊</button>${bmBtn(w.id)}</div>`).join("") : ""; }).join("")}
    ${list.length >= 4 ? `<button class="btn full" style="margin-top:12px" ${act("click", ["startQuiz", "story", String(r.id)])}>Practise these words</button>` : ""}</div>`; }
async function rdWords(){ const c = cur() as {id: string, words?: boolean}, r = RD[c.id]; if (!r) return;
  const y = window.scrollY; c.words = true; render(); window.scrollTo(0, y);
  await storyWordList(r); if (cur() === c){ render(); window.scrollTo(0, y); } }
// in conversations the speaker's name is shown in bold
const RD_SP = /^((?:Dr\. )?[A-ZÄÖÜ][a-zäöüß]+(?: [A-ZÄÖÜ][a-zäöüß]+)?): /;
function rdSpeakers(r: any){ if (!r._sp){ r._sp = {}; let n = 0; r.s.forEach(([de]: any) => { const m = r.dlg && de.match(RD_SP); if (m && !(m[1] in r._sp)) r._sp[m[1]] = n++ % 5; }); } return r._sp; }
function rdLine(r: any, de: any, i: any){ const m = r.dlg && de.match(RD_SP);
  return m ? `<b class="rdSp sp${rdSpeakers(r)[m[1]]}">${rdTokens(m[1], i)}:</b> ${rdTokens(de.slice(m[0].length), i)}` : rdTokens(de, i); }
// emails, notices and letters keep their line breaks (greeting and closing on their own lines)
const i0 = (r: any) => /^(E-Mail|Formelle E-Mail|Aushang|SMS|Postkarte|Speisekarte|Elternbrief|Hausordnung|Leserbrief|Übergabe)$/.test(r.type || "");
const rdPoints = (score: any) => XP.quiz + score * XP.correct;
function rdAns(qi: any, oi: any){ const c: any = cur(), r = RD[c.id]; if (c.ans[qi] !== undefined) return;
  c.ans[qi] = oi; const q = r.q[qi], key = `rd:${r.id}:${qi}`, a = q[1][q[2] ?? 0]!;
  if (oi === q[2]){ SFX.right(); dropWrong(key); }
  else { SFX.wrong(); addWrong({key, kind: "mc", sub: `Story · ${r.title}`, q: q[0], options: q[1], a, explain: q[3] || `The answer is in the story: ${a}`, src: {s: "story", id: r.id}}); }
  save(); const y = window.scrollY; render(); window.scrollTo(0, y); }
function rdFinish(){ const c: any = cur(), r = RD[c.id];
  const score = r.q.filter((q: any, qi: any) => c.ans[qi] === q[2]).length, prev = ST.read[r.id];
  if (!prev){ ST.read[r.id] = {at: Date.now(), score, of: r.q.length}; addXP(rdPoints(score)); markDay(); save(); SFX.celebrate(); toast(`+${rdPoints(score)} points 🎉`); }
  else if ((prev.of || (r.hard ? 6 : 3)) < r.q.length){ const extra = r.q.length - (prev.of || (r.hard ? 6 : 3)); ST.read[r.id] = {at: Date.now(), score, of: r.q.length};
    addXP(extra * XP.correct); markDay(); save(); SFX.celebrate(); toast(`+${extra * XP.correct} points for the new questions 🎉`); }
  back(); }
/** The same situation as a chat: the story is finished first (points), then the chat opens. */
function rdTalk(){ const chat = chatOfStory(String(cur().id)); rdFinish(); if (chat) go("chat", {id: chat}); }
/* tap a word */
let byForm: Map<string, Word[]> | undefined;
/** The app's words with this basic form or plural. The table is made once: comparing with all 5,000 words each time took seconds for one story. */
export function rdApp(word: any): Word[] {
  if (!byForm){ byForm = new Map();
    for (const w of WORDS) for (const form of new Set([dictNorm(w.de).replace(/^(sich) /, ""), w.type === "n" && w.pl && !/^(–|PL)$/.test(w.pl) ? dictNorm(w.pl) : ""])){
      if (!form) continue; const l = byForm.get(form); if (l) l.push(w); else byForm.set(form, [w]); } }
  return [...(byForm.get(dictNorm(word)) || [])]; }
async function rdDict(word: any){   // exact dictionary entries, or the base word for an inflected form
  if (!dictAvailable()) return [];
  const n = dictNorm(word), d = await dictDe(dictLetter(n));
  const hits = ((d.e || {})[n] || []).map((r: any) => ({r, how: ""}));
  const base = (DICT_FORMS[dictLetter(n)].get(n) || [])[0];
  if (base) for (const r of await dictRecords(base)) hits.push({r, how: base});
  const upper = /^[A-ZÄÖÜ]/.test(word);
  hits.sort((a: any, b: any) => (a.r[0] === word ? 0 : 1) - (b.r[0] === word ? 0 : 1) || (a.r[4] || 99999) - (b.r[4] || 99999)
    || ((a.r[1] === "n") === upper ? 0 : 1) - ((b.r[1] === "n") === upper ? 0 : 1) || (a.r[1] === "x" ? 1 : 0) - (b.r[1] === "x" ? 1 : 0));
  return hits; }
async function rdTap(el: any){ const word = el.textContent, si = +el.dataset.s, r = RD[(cur().id as any)];
  document.querySelectorAll<HTMLElement>(".tw.on").forEach(e => e.classList.remove("on")); el.classList.add("on");
  const note = (r && (r.g?.[`${word}@${si}`] || r.g?.[word] || r.g?.[word.toLowerCase()] || r.g?.[word[0].toUpperCase() + word.slice(1)]))
    || (READING_COMMON as any)[word] || (READING_COMMON as any)[word.toLowerCase()]
    || ((READING_NAMES as any)[word] ? [word, (READING_NAMES as any)[word]] : null);
  // a note's base word (aufstehen for "stehe … auf") is what the cards should show, if it is a single word
  const nb = note ? note[0].replace(/^(der|die|das|sich) /, "") : "";
  const useBase = nb && !/\s/.test(nb) && nb.toLowerCase() !== word.toLowerCase();
  let app = useBase ? rdApp(nb) : [], dict = [];
  if (useBase){ dict = (await dictRecords(nb)).map((r: any) => ({r, how: ""})); }
  if (!app.length && !dict.length){
    app = rdApp(word); dict = await rdDict(word);
    if (!app.length) for (const h of dict.slice(0, 2)) app = app.concat(rdApp(h.r[0]).filter(w => !app.includes(w))); }
  setDICT_Q(word);
  // words that are not app words get their own "save" star, with the meaning and the sentence they came from
  const q = si >= 100 ? r.q[si >= 300 ? si - 300 : si >= 200 ? Math.floor((si - 200) / 10) : si - 100] : null;
  const sentence = !q ? r.s[si] : si >= 300 ? [q[1][q[2]!], ""] : si >= 200 ? [q[1][(si - 200) % 10], ""] : [q[0], ""];
  const meaning = note ? note[1] : dict.length ? dict[0].r[3].slice(0, 2).join("; ") : "";
  RD_TAP = (note || dict.length) && !app.length ? {w: word, base: note ? note[0] : dict[0].r[0], en: meaning, de: sentence[0], deEn: sentence[1], story: r.id} : null;
  // verbs: explain why this form is used here, plus all forms
  let vInf = null;
  if (note && !/^(der|die|das) /.test(note[0]) && cjIsVerb(note[0])) vInf = note[0];
  if (!vInf){ const v = app.find(w => w.type === "v"); if (v) vInf = v.de.replace(/^sich /, "").split(" ")[0]; }
  if (!vInf){ const d = dict.find((h: any) => h.r[1] === "v" || h.r[1] === "r"); if (d && !note) vInf = d.r[0]; }
  const cjHtml = vInf && cjIsVerb(vInf) ? cjBox(vInf, word, sentence[0]) : "";
  const appHtml = app.slice(0, 2).map(w => { const learned = isLearned(w.id);
    return `<div class="wcard rdApp ${w.type==="n"&&w.pl!=="PL"?"b-"+w.art:""}" data-id="${esc(w.id)}"><div class="wtop"><span class="lvl">${w.lvl}</span><span class="typ">${(TYPE as any)[w.type]} · in the app</span>${bmBtn(w.id)}</div>
      <div class="wde">${gw(w)}</div>${w.type==="n"&&w.pl&&!/^(–|PL)$/.test(w.pl)?`<div class="wpl">Plural: die ${esc(w.pl)}</div>`:""}<div class="wen">${esc(w.en)}</div>
      <button class="btn ${learned ? "learned" : "gold"} full small" ${act("click", ["dictLearn", THIS])}>${learned ? "Learned ✓" : "Mark as learned"}</button></div>`; }).join("");
  const dictHtml = dict.slice(0, app.length ? 1 : 2).map(dictCard).join("");
  openSheet(`<div class="row" style="align-items:center"><h3 class="grow rdWord">${esc(word)}</h3><button class="spk" ${act("click", ["speakDe", String(word)])} aria-label="Listen">🔊</button></div>
    ${note ? `<div class="rdNote"><div class="typ">In this sentence</div><b>${esc(note[0])}</b> — ${esc(note[1])}</div>` : ""}
    ${cjHtml}${appHtml}${dictHtml}
    ${RD_TAP ? `<button class="btn ghost full swBtn ${swHas(RD_TAP) ? "on" : ""}" style="margin-top:10px" ${act("click", ["swToggle", THIS])}>${swHas(RD_TAP) ? "⭐ Saved in your bookmarks" : "☆ Save to my bookmarks"}</button>` : ""}
    ${!note && !app.length && !dict.length ? `<div class="empty" style="padding:14px 0">${dictAvailable() ? "No dictionary entry for this word." : "Update the app to see dictionary meanings for every word."}</div>` : ""}
    ${dictAvailable() ? `<button class="btn ghost full" style="margin-top:10px" ${act("click", ["closeSheet"], ["go", "dict", {q: String(word)}])}>Search in dictionary ›</button>` : ""}`); }
/* ---------- story words saved to bookmarks (words that are not app words) ---------- */
let RD_TAP: any = null;
const swKey = (x: any) => dictNorm(x.base);
const swHas = (x: any) => !!(ST.storyWords && ST.storyWords[swKey(x)]);
export const swList = () => Object.entries(ST.storyWords || {}).sort((a, b) => (b[1] as any).at - (a[1] as any).at);
export const bmCount = () => bmIds().length + swList().length;
function swToggle(btn: any){ const x: any = RD_TAP; if (!x) return; ST.storyWords = ST.storyWords || {};
  const k = swKey(x);
  if (ST.storyWords[k]){ delete ST.storyWords[k]; toast("Bookmark removed"); }
  else { ST.storyWords[k] = Object.assign({at: Date.now()}, x); toast("Word bookmarked ⭐"); SFX.pop(); }
  save(); const on = !!ST.storyWords[k];
  btn.classList.toggle("on", on); btn.textContent = on ? "⭐ Saved in your bookmarks" : "☆ Save to my bookmarks"; }
function swRemove(k: any){ delete ST.storyWords[k]; save(); toast("Bookmark removed"); render(); }
export function swCard([k, x]: any){ const st = x.story ? RD[x.story] : null;
  return `<div class="wcard swCard"><div class="wtop"><span class="typ">${x.story ? `From the story${st ? ` · ${esc(st.title)}` : ""}` : "From the dictionary"}</span>
      <button class="bm on" ${act("click", ["swRemove", String(k)])} aria-label="Remove bookmark">${ICON.star}</button></div>
    <div class="row"><div class="wde grow">${esc(x.base)}</div><button class="spk" ${act("click", ["speakDe", String(x.base)])} aria-label="Listen">🔊</button></div>
    ${x.w && x.w.toLowerCase() !== x.base.toLowerCase().replace(/^(der|die|das|sich) /, "") ? `<div class="wpl">In the story: <b>${esc(x.w)}</b></div>` : ""}
    <div class="wen">${esc(x.en)}</div>
    ${x.de ? `<div class="wex"><div class="a">${esc(x.de)}</div>${x.deEn ? `<div class="b">${esc(x.deEn)}</div>` : ""}</div>` : ""}
    ${st ? `<button class="btn ghost small" style="margin-top:8px" ${act("click", ["go", "story", {id: String(x.story)}])}>Open the story ›</button>` : ""}</div>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const rdEn = () => { cur().en = !cur().en; render(); };
expose({ rdEn, RD, rdTurns, STORY_VOICES, RD_TOKEN, rdAns, rdFinish, rdTalk, rdApp, rdDict, rdTap, bmCount, swToggle, swRemove, rdWords, storyWordList });

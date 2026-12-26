import { EXAM } from "../content/exam";
import { HOTEL_WRITE } from "../content/hotel_write";
import { WORDS } from "../content/parse";
import type { Word } from "../types";
import { CATEGORIES } from "../content/words";
import { gw, isLearned } from "../core/lexicon";
import { bmBtn } from "./bookmarks";
import { $, esc } from "../core/dom";
import { native } from "../core/native";
import { XP, addXP } from "../core/points";
import { back, cur, render } from "../core/router";
import { SFX } from "../core/sound";
import { dashTurns, manVoice, playBtn, sentTurns, speakAs, speakDe, voiceNote, voicePool } from "../core/speech";
import { S, ST, save } from "../core/state";
import { addWrong, dropWrong } from "./quiz/quiz";
import { markDay } from "../core/streak";
import { header, toast } from "../core/ui";
import { hotelPhrases, hotelResult } from "./hotel";
import { rdTokens } from "./reading";
import { expose } from "../core/bridge";
import { CHECKED, VALUE, act, THIS } from "../core/act";

/* ---------- Exam preparation: A1 / A2 / B1 × Lesen, Hören, Schreiben, Sprechen ----------
   Content: content/exam.js (EXAM). Progress: ST.exam[id] = {score, total, at} (synced). Written texts: ST.exText (this phone only). */
const EX_LV = ["A1", "A2", "B1"];
const EX_KIND: any = {lesen:["📖","Lesen","Reading"], hoeren:["🎧","Hören","Listening"], schreiben:["✍️","Schreiben","Writing"], sprechen:["🗣️","Sprechen","Speaking"]};
const exAll = (lv: any) => ["lesen","hoeren","schreiben","sprechen"].flatMap(k => (EXAM as any)[lv][k].map((x: any) => x.id));
const exDone = (id: any) => !!(ST.exam && ST.exam[id]);
function exFind(lv: any, id: any){ if (lv === "hotel") return ["schreiben", HOTEL_WRITE.find(x => x.id === id)];
  for (const k of ["lesen","hoeren","schreiben","sprechen"]){ const x = (EXAM as any)[lv][k].find((s: any) => s.id === id); if (x) return [k, x]; } return [null, null]; }
const exLines = (text: any, si = 0) => text.split("\n").map((l: any) => rdTokens(l, si)).join("<br>");
export function examCard(){ const n = EX_LV.reduce((a, lv) => a + exAll(lv).filter(exDone).length, 0), t = EX_LV.reduce((a, lv) => a + exAll(lv).length, 0);
  return `<div class="card exEntry" ${act("click", ["go", "exam"])} style="cursor:pointer;margin-top:12px"><div class="row"><div class="ico">🎓</div><div class="grow">
    <div style="font-weight:800">Exam preparation</div><div class="sub">A1 · A2 · B1 — Lesen, Hören, Schreiben, Sprechen${n ? ` · ${n}/${t} done` : ""}</div></div><span class="chev">›</span></div></div>`; }
export function vExam(c: any){
  const lv = c.lv || S().examLv || "A1", E = (EXAM as any)[lv], ids = exAll(lv), done = ids.filter(exDone).length;
  const sec = (k: any) => `<div class="sec">${EX_KIND[k][0]} ${EX_KIND[k][1]} <span class="secEn">· ${EX_KIND[k][2]}</span></div>` + E[k].map((x: any) => { const d = ST.exam[x.id];
    return `<div class="card rdItem" ${act("click", ["go", "ex" + String(k === "schreiben" ? "write" : k === "sprechen" ? "speak" : "set"), {lv: String(lv), id: String(x.id)}])}><div class="row"><div class="grow">
      <div class="t">${esc(x.title)}</div><div class="sub">${esc(x.en)}${x.items ? ` · ${x.items.reduce((a: any, it: any) => a + it.q.length, 0)} questions` : x.fields ? " · form" : x.cards ? ` · ${x.cards.length} cards` : ""}</div></div>
      ${d ? `<span class="rdDone">✓${d.total ? ` ${d.score}/${d.total}` : ""}</span>` : `<span class="chev">›</span>`}</div></div>`; }).join("");
  return header("🎓 Exam preparation", "Practise like in the real exam") + `<div class="wrap">
    <div class="seg" style="margin:0 0 12px">${EX_LV.map(l => `<button class="${l === lv ? "on" : ""}" ${act("click", ["exLevel", String(l)])}>${l}</button>`).join("")}</div>
    <div class="card exInfo"><div class="row" style="align-items:flex-start"><div class="grow"><div class="typ">The exam</div><b>${esc(E.name)}</b></div><span class="rdDone" style="background:var(--der)">${done}/${ids.length}</span></div>
      <table class="exTable">${E.info.map(([p, t, d]: any) => `<tr><td><b>${p}</b><br><small>${t}</small></td><td>${esc(d)}</td></tr>`).join("")}</table>
      <div class="sub" style="margin-top:8px">✅ ${esc(E.pass)}</div>
      ${E.extra ? `<div class="sub" style="margin-top:8px">🇩🇪 <b>${esc(E.extra[0])}:</b> ${esc(E.extra[1])} <span class="link" ${act("click", ["openUrl", String(E.extra[2])])}>goethe.de</span></div>` : ""}
      <button class="btn ghost full small" style="margin-top:10px" ${act("click", ["openUrl", String(E.link)])}>Official free practice tests (goethe.de) ↗</button>
      <p class="dCredit" style="margin:8px 0 0">Info from goethe.de. telc and ÖSD exams are similar but not the same. The practice tasks below were written for Deutsch Daily.</p></div>
    <div class="sec">📚 Word list · ${lv}</div>
    <div class="card exWords"><div class="sub">All ${lvWords(lv).length.toLocaleString("en-US")} ${lv} words in this app, sorted by topic like the word list at the back of a course book. Each word has its article, plural, meaning and an example.</div>
      <button class="btn full" style="margin-top:10px" ${act("click", ["go", "exwords", {lv: String(lv)}])}>Open the ${lv} word list</button>
      <button class="btn ghost full small" style="margin-top:8px" ${act("click", ["openUrl", String(WORDLIST[lv])])}>Official Goethe word list (PDF) ↗</button>
      <p class="dCredit" style="margin:8px 0 0">The official list belongs to the Goethe-Institut and opens on goethe.de. Almost all of its words are also in this app, with our own examples.</p></div>
    ${sec("lesen")}${sec("hoeren")}${sec("schreiben")}${sec("sprechen")}</div>`; }
/* word list of one level: our own words, grouped by topic (the official PDF is only linked, it is not part of the app) */
const WORDLIST: Record<string, string> = {A1: "https://www.goethe.de/pro/relaunch/prf/ca/A1_SD1_Wortliste_02.pdf",
  A2: "https://www.goethe.de/pro/relaunch/prf/de/Goethe-Zertifikat_A2_Wortliste.pdf", B1: "https://www.goethe.de/pro/relaunch/prf/da/Goethe-Zertifikat_B1_Wortliste.pdf"};
const lvWords = (lv: string) => WORDS.filter(w => w.lvl === lv);
export function vExWords(c: {lv?: string}){ const lv = c.lv && EX_LV.includes(c.lv) ? c.lv : "A1", all = lvWords(lv), known = all.filter(w => isLearned(w.id)).length;
  const say = (w: Word) => w.type === "n" && w.pl !== "PL" ? `${w.art} ${w.de}` : w.de;
  const row = (w: Word) => `<div class="swRow"><div class="grow"><div class="swDe">${gw(w)}${w.type === "n" && w.pl && !/^(–|PL)$/.test(w.pl) ? ` <span class="swPl">· die ${esc(w.pl)}</span>` : ""}${isLearned(w.id) ? ` <span class="swOk" title="Learned">✓</span>` : ""}</div>
    <div class="sub">${esc(w.en)}</div><div class="swEx">${esc(w.ex)}</div></div><button class="spk" ${act("click", ["speakDe", say(w)])} aria-label="Listen">🔊</button>${bmBtn(w.id)}</div>`;
  const groups = [...CATEGORIES].map(cat => [cat, all.filter(w => w.cat === cat.id).sort((a, b) => a.de.localeCompare(b.de, "de"))] as const).filter(([, l]) => l.length);
  return header(`📚 ${lv} word list`, `${all.length.toLocaleString("en-US")} words · ${known} learned`) + `<div class="wrap">
    <div class="seg" style="margin:0 0 12px">${EX_LV.map(l => `<button class="${l === lv ? "on" : ""}" ${act("click", ["exWordsLevel", String(l)])}>${l}</button>`).join("")}</div>
    <div class="tip"><b>How to use it</b>Open a topic, listen to the words and save the ones you want to practise. A–Z inside each topic.</div>
    <button class="btn gold full" style="margin-bottom:12px" ${act("click", ["startQuiz", "level", String(lv)])}>Quiz the ${lv} words</button>
    ${groups.map(([cat, l]) => `<details class="card exWl"><summary><span>${cat.icon} ${esc(cat.name)}</span><span class="sub">${l.length}</span></summary>${l.map(row).join("")}</details>`).join("")}</div>`; }
function exWordsLevel(l: string){ (cur() as {lv?: string}).lv = l; render(); }
function exLevel(l: any){ S().examLv = l; save(); cur().lv = l; render(); }
/* Lesen + Hören: questions */
export function vExSet(c: any){ const [k, x] = exFind(c.lv, c.id); if (!x) return header("Exam") + `<div class="wrap"><div class="empty">Not found.</div></div>`;
  c.ans = c.ans || {}; c.tr = c.tr || {};
  const total = x.items.reduce((a: any, it: any) => a + it.q.length, 0), answered = Object.keys(c.ans).length, prev = ST.exam[x.id];
  let score = 0;
  const items = x.items.map((it: any, ii: any) => {
    const qs = it.q.map((q: any, qi: any) => { const key = ii + "-" + qi, a = c.ans[key]; if (a === q[2]) score++;
      return `<div class="rq"><div class="rqQ">${esc(q[0])}</div>${q[1].map((o: any, oi: any) => { const cls = a === undefined ? "" : oi === q[2] ? "ok" : oi === a ? "bad" : "dim";
        return `<button class="rqO ${cls}" ${a !== undefined ? "disabled" : ""} ${act("click", ["exAns", String(key), (oi)])}>${esc(o)}</button>`; }).join("")}
        ${a !== undefined ? `<div class="rqWhy ${a === q[2] ? "ok" : "bad"}"><b>${a === q[2] ? "Richtig!" : "Leider falsch."}</b> ${esc(q[3])}</div>` : ""}</div>`; }).join("");
    const allDone = it.q.every((_q: any, qi: any) => c.ans[ii + "-" + qi] !== undefined);
    const men = it.audio && exTurns(it).some((t: any) => t.who[0] === "m");
    const audio = it.audio ? `<div class="exAudio">${playBtn(`ex-${c.id}-${ii}`, "▶ Abspielen", () => exTurns(ii))}<span class="sub">Text ${ii + 1} · ${voiceNote()}</span></div>
      ${men && native && native.ttsVoices && !manVoice(voicePool()) && voicePool().length > 1 ? `<button class="manHint" ${act("click", ["manVoiceSheet"])}>🗣️ Men sound like women? Choose a man's voice ›</button>` : ""}
      ${c.tr[ii] || allDone ? "" : `<button class="link exTr" ${act("click", ["exTr", ii])}>Show transcript</button>`}
      ${c.tr[ii] || allDone ? `<div class="exScript">${exLines(it.audio)}</div>` : ""}` : "";
    return `<div class="card exItem">${it.title ? `<div class="typ">${esc(it.title)}</div>` : ""}${it.text ? `<div class="exText">${exLines(it.text)}</div>` : ""}${audio}</div>${qs}`; }).join("");
  return header(x.title, `${c.lv} · ${EX_KIND[k][1]} · ${esc(x.en)}`) + `<div class="wrap">
    <div class="tip"><b>${esc(x.instr)}</b>${esc(x.instrEn)}${k === "lesen" ? " Tap any word to see its meaning." : " Listen first, then answer. In the real exam you hear most texts twice."}</div>
    ${items}
    ${answered === total ? `<div class="card rdEnd"><div class="rdScore">${score} / ${total} richtig</div>
      <div class="sub">${score / total >= .6 ? "Bestanden-level (60% or more) 👏" : "Below 60% — read the explanations and try again."}</div>
      <div class="sub">${prev ? "Points are only given the first time." : `You earn <b>+${XP.quiz + score * XP.correct} points</b>.`}</div>
      <div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost grow" ${act("click", ["exRetry"])}>Try again</button><button class="btn gold grow" ${act("click", ["exFinish", (score), (total)])}>${prev ? "Back" : "Finish"}</button></div></div>` : ""}</div>`; }
function exKeep(){ const y = window.scrollY; render(); window.scrollTo(0, y); }
function exAns(key: any, oi: any){ const c = cur(); if ((c.ans as any)[key] !== undefined) return; (c.ans as any)[key] = oi;
  const [ii, qi] = key.split("-").map(Number), [, x] = exFind(c.lv, c.id);
  const q = x.items[ii].q[qi], k = `ex:${c.lv}:${c.id}:${key}`, a = q[1][q[2]];
  if (oi === q[2]){ SFX.right(); dropWrong(k); }
  else { SFX.wrong(); addWrong({key: k, kind: "mc", sub: `Exam ${c.lv} · ${x.title}`, q: q[0], options: q[1], a, explain: q[3] || `The right answer: ${a}`, src: {s: "exset", lv: c.lv, id: c.id}}); }
  save(); exKeep(); }
// turns of a listening text: dialogues ("A – B") with one voice per person (it.sp), other texts sentence by sentence
function exTurns(it: any){ if (typeof it === "number"){ const c = cur(); it = exFind(c.lv, c.id)[1].items[it]; }
  return it.audio.includes(" – ") ? dashTurns(it.audio, it.sp) : sentTurns(it.audio, it.sp?.[0]); }
function exRetry(){ const c = cur(); c.ans = {}; c.tr = {}; render(); window.scrollTo(0, 0); }
function exFinish(score: any, total: any){ const c: any = cur();
  if (!ST.exam[c.id]){ ST.exam[c.id] = {score, total, at: Date.now()}; const p = XP.quiz + score * XP.correct; addXP(p); markDay(); save(); SFX.celebrate(); toast(`+${p} points 🎉`); }
  back(); }
/* Schreiben */
export function vExWrite(c: any){ const [, x] = exFind(c.lv, c.id); if (!x) return header("Exam") + `<div class="wrap"><div class="empty">Not found.</div></div>`;
  const prev = ST.exam[x.id], txt = (ST.exText && ST.exText[x.id]) || "";
  const head = header(x.title, `${x.lvl || c.lv} · Schreiben · ${esc(x.en)}`) + `<div class="wrap">
    <div class="card exItem"><div class="typ">Aufgabe</div><div class="exText">${exLines(x.task)}</div><div class="sub" style="margin-top:6px">${esc(x.taskEn)}</div>
    ${x.points ? `<ul class="exPoints">${x.points.map((p: any) => `<li>${rdTokens(p, 0)}</li>`).join("")}</ul>` : ""}</div>`;
  if (x.fields){ c.vals = c.vals || {};
    const res = c.checked ? x.fields.map(([, ans]: any, i: any) => exOk(c.vals[i], ans)) : [];
    const score = res.filter(Boolean).length;
    return head + `<div class="card exForm">${x.fields.map(([label, ans]: any, i: any) => `<label class="exField"><span>${esc(label)}</span>
        <input value="${esc(c.vals[i] || "")}" ${act("input", ["exVal", i, VALUE])} ${c.checked ? "disabled" : ""} autocapitalize="off" spellcheck="false">
        ${c.checked ? `<small class="${res[i] ? "ok" : "bad"}">${res[i] ? "✓ richtig" : "✗ " + esc(ans.split("|")[0])}</small>` : ""}</label>`).join("")}</div>
      ${c.checked ? `<div class="card rdEnd"><div class="rdScore">${score} / ${x.fields.length} richtig</div>
        <div class="sub">${prev ? "Points are only given the first time." : `You earn <b>+${XP.quiz + score * 5} points</b>.`}</div>
        <div class="row" style="gap:8px;margin-top:12px"><button class="btn ghost grow" ${act("click", ["exReset"])}>Try again</button>
        <button class="btn gold grow" ${act("click", ["exFormFinish", (score), (x.fields.length)])}>${prev ? "Back" : "Finish"}</button></div></div>`
      : `<button class="btn gold full" ${act("click", ["exCheck"])}>Check answers</button>`}
      <p class="dCredit">Tip: write words exactly as in the text. Small/capital letters don't matter here.</p></div>`; }
  c.chk = c.chk || {};
  const wc = (txt.trim().match(/\S+/g) || []).length;
  return head + hotelPhrases(x.id) + `<div class="card"><div class="typ">Your text</div>
      <textarea class="exArea" placeholder="Schreiben Sie hier …" ${act("input", ["exType", String(x.id), THIS])} autocapitalize="sentences">${esc(txt)}</textarea>
      <div class="sub" id="exWc">${wc} words · aim: about ${x.words}</div></div>
    ${x.auto ? (c.auto ? hotelResult(x.id, txt) : "") + `<button class="btn full" style="margin-bottom:10px" ${act("click", ["exAuto"])}>Check my text</button>` : ""}
    <button class="btn ${c.model ? "" : "ghost"} full" ${act("click", ["exModel"])}>${c.model ? "Hide" : "Show"} model answer</button>
    ${c.model ? `<div class="card exItem" style="margin-top:10px"><div class="row"><div class="typ grow">Model answer</div><button class="spk" ${act("click", ["exSpeakModel"])} aria-label="Listen">🔊</button></div>
      <div class="exText">${exLines(x.model)}</div><div class="exScript" style="margin-top:8px">${esc(x.modelEn)}</div></div>` : ""}
    <div class="card" style="margin-top:10px"><div class="typ">Check your text</div>${x.check.map((t: any, i: any) => `<label class="exChk"><input type="checkbox" ${c.chk[i] ? "checked" : ""} ${act("change", ["exChk", i, CHECKED])}> ${esc(t)}</label>`).join("")}</div>
    <button class="btn gold full" ${act("click", ["exDoneTask", 30])}>${prev ? "Back" : "I've finished — +30 points"}</button>
    <p class="dCredit">Your text is saved on this phone. ${x.auto ? "" : "In the exam, examiners check that you answered every point, the text type (greeting, closing) and your German."}</p></div>`; }
const exNorm = (s: any) => String(s || "").toLowerCase().replace(/[.,!?;:]/g, "").replace(/\s+/g, " ").trim();
const exOk = (v: any, ans: any) => ans.split("|").some((a: any) => exNorm(a) === exNorm(v));
let EX_T = 0;
function exType(id: any, el: any){ ST.exText = ST.exText || {}; ST.exText[id] = el.value;
  const wc = (el.value.trim().match(/\S+/g) || []).length, w = $("#exWc"); if (w) w.textContent = w.textContent.replace(/^\d+/, wc);
  clearTimeout(EX_T); EX_T = setTimeout(save, 800); }
function exSpeakModel(){ const c = cur(), [, x] = exFind(c.lv, c.id); const t = x.model.replace(/,\n/g, ", ").replace(/([.!?])\n/g, "$1 ").replace(/\n/g, ". "); if (x.auto) speakAs(t, /\nMehmet/.test(x.model) ? "m1" : "f1"); else speakDe(t); }
function exFormFinish(score: any, total: any){ const c: any = cur();
  if (!ST.exam[c.id]){ ST.exam[c.id] = {score, total, at: Date.now()}; const p = XP.quiz + score * 5; addXP(p); markDay(); save(); SFX.celebrate(); toast(`+${p} points 🎉`); }
  back(); }
function exDoneTask(p: any){ const c: any = cur();
  if (!ST.exam[c.id]){ ST.exam[c.id] = {at: Date.now()}; addXP(p); markDay(); save(); SFX.celebrate(); toast(`+${p} points 🎉`); }
  back(); }
/* Sprechen */
export function vExSpeak(c: any){ const [, x] = exFind(c.lv, c.id); if (!x) return header("Exam") + `<div class="wrap"><div class="empty">Not found.</div></div>`;
  c.show = c.show || {}; const prev = ST.exam[x.id];
  return header(x.title, `${c.lv} · Sprechen · ${esc(x.en)}`) + `<div class="wrap">
    <div class="tip"><b>${esc(x.instr)}</b>${esc(x.instrEn)} Say your answer out loud first, then compare with the example.</div>
    ${x.phrases ? `<div class="card"><div class="typ">Useful phrases</div><div class="exPhr">${x.phrases.map((p: any) => `<span ${act("click", ["speakDe", String(p)])}>🔊 ${esc(p)}</span>`).join("")}</div></div>` : ""}
    ${x.cards.map(([p, s, en]: any, i: any) => `<div class="card exCard"><div class="row"><div class="grow"><div class="exPrompt">${esc(p)}</div><div class="sub">${esc(en)}</div></div>
        <button class="btn ${c.show[i] ? "" : "ghost"} small" ${act("click", ["exShow", i])}>${c.show[i] ? "Hide" : "Example"}</button></div>
        ${c.show[i] ? `<div class="row exSample"><div class="grow exText">${rdTokens(s, 0)}</div><button class="spk" ${act("click", ["speakDe", String(s)])} aria-label="Listen">🔊</button></div>` : ""}</div>`).join("")}
    <button class="btn gold full" ${act("click", ["exDoneTask", 20])}>${prev ? "Back" : "I've practised — +20 points"}</button>
    <p class="dCredit">In the exam you speak with a partner and examiners. Practise with a friend if you can.</p></div>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
// small changes from the exam buttons
interface ExView { id: string; auto?: boolean; tr: boolean[]; vals: Record<number, string>; checked: boolean; model: boolean; chk: boolean[]; show: boolean[] }
const exV = () => cur() as unknown as ExView;
const exTr = (i: number) => { exV().tr[i] = true; exKeep(); };
const exVal = (i: number, v: string) => { exV().vals[i] = v; };
const exReset = () => { const c = exV(); c.checked = false; c.vals = {}; render(); };
const exCheck = () => { exV().checked = true; exKeep(); };
const exAuto = () => { const c = exV(); if (!((ST.exText && ST.exText[c.id]) || "").trim()) return toast("Write your text first"); c.auto = true; exKeep(); };
const exModel = () => { const c = exV(); c.model = !c.model; exKeep(); };
const exChk = (i: number, v: boolean) => { exV().chk[i] = v; };
const exShow = (i: number) => { const c = exV(); c.show[i] = !c.show[i]; exKeep(); };
expose({ exTr, exVal, exReset, exCheck, exModel, exAuto, exChk, exShow, EX_LV, exAll, exFind, exLevel, exWordsLevel, exKeep, exAns, exTurns, exRetry, exFinish, exType, exSpeakModel, exFormFinish, exDoneTask });

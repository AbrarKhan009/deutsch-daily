import { dictBar } from "./dictionary";
import { WORDS } from "../content/parse";
import { CATEGORIES } from "../content/words";
import { $, esc } from "../core/dom";
import { CAT, GENDER, TYPE, W, catProgress, gw, isLearned, learnedCount, relHtml, todayWords } from "../core/lexicon";
import { addXP, wordXP } from "../core/points";
import { render } from "../core/router";
import { COMBO, SFX } from "../core/sound";
import { speakDe } from "../core/speech";
import { ST, save } from "../core/state";
import { markDay } from "../core/streak";
import { ICON, confetti, header, toast } from "../core/ui";
import { bmBtn } from "./bookmarks";
import { todayCard } from "./home";
import { canSpeak } from "./pictures";
import { bmCount } from "./reading";
import { srsSet } from "./review";
import { expose, exposeVar } from "../core/bridge";
import { VALUE, act, THIS } from "../core/act";

/* ---------- VOCABULARY ---------- */
let searchQ = "";
export function vWords(){
  const n = learnedCount(), t = WORDS.length;
  return `<div class="top"><div class="hdr"><button class="iconBtn" ${act("click", ["appBack"])} aria-label="Back">${ICON.back}</button><h2>Words</h2></div><div class="sub">${n} of ${t} words learned</div><div class="bar" style="margin-top:10px"><i style="width:${n*100/t}%"></i></div>
    <input class="search" style="margin-top:12px" placeholder="Search German or English…" value="${esc(searchQ)}" ${act("input", ["searchSet", VALUE])}></div>
    <div class="wrap">${dictBar()}<div id="wordsBody">${wordsBody()}</div></div>`; }
function wordsBody(){
  const q = searchQ.trim().toLowerCase().replace(/^(der|die|das|to)\s+/, "");
  if (q){ const r = WORDS.filter(w => w.de.toLowerCase().includes(q) || w.en.toLowerCase().includes(q) || (w.pl||"").toLowerCase().includes(q)).slice(0, 40);
    if (!r.length) return `<div class="empty"><div class="e">🔍</div>No words found for “${esc(searchQ)}”.</div>`;
    return `<div class="card">${r.map(w => `<div class="mini"><div class="row"><div class="grow"><div class="wde">${gw(w)}</div>
      <div class="wen" style="margin-top:2px">${esc(w.en)}</div><div class="wpl">${esc(w.ex)}</div></div>
      <span class="lvl">${w.lvl}</span>${isLearned(w.id)?' <span title="learned">✅</span>':""}${bmBtn(w.id)}</div></div>`).join("")}</div>`; }
  return todayCard() +
    `<div class="card" style="cursor:pointer" ${act("click", ["go", "learned"])}><div class="row"><div class="ico">✅</div><div class="grow"><div style="font-weight:800">Learned words</div><div class="sub">${learnedCount()} words · review quiz & undo</div></div><span class="chev">›</span></div></div>
    <div class="card" style="cursor:pointer" ${act("click", ["go", "bookmarks"])}><div class="row"><div class="ico">⭐</div><div class="grow"><div style="font-weight:800">Bookmarked words</div><div class="sub">${bmCount()} words · your favourites</div></div><span class="chev">›</span></div></div>
    <div class="sec">Categories</div><div class="catGrid">${CATEGORIES.map(c => { const p = catProgress(c);
      return `<div class="cat" ${act("click", ["go", "category", {id: String(c.id)}])}><div class="e">${c.icon}</div><div class="n">${c.name}</div><div class="g">${c.de} · ${p.n}/${p.t}</div><div class="bar"><i style="width:${p.p}%"></i></div></div>`; }).join("")}</div>`; }
function doSearch(){ $("#wordsBody").innerHTML = wordsBody(); }
function wordCard(w: any, cls=""){ const g = w.type === "n" ? (w.pl === "PL" ? " · plural only" : ` · ${(GENDER as any)[w.art]}`) : "";
  return `<div class="wcard ${w.type==="n"&&w.pl!=="PL"?"b-"+w.art:""} ${cls}" data-id="${esc(w.id)}">
    <div class="wtop"><span class="lvl">${w.lvl}</span><span class="typ">${(TYPE as any)[w.type]}${g}</span>${bmBtn(w.id)}</div>
    ${wdeRow(w)}${w.type==="n"?`<div class="wpl">${w.pl==="PL"?"Only used in the plural":w.pl==="–"?"Plural: usually no plural":"Plural: die "+esc(w.pl)}</div>`:""}
    <div class="wen">${esc(w.en)}</div>
    ${wexBox(w)}${relHtml(w)}
    <button class="btn full" ${act("click", ["learnWord", THIS])}>✓ Mark as learned</button></div>`; }
function cardList(ids: any, doneHtml: any){ const un = ids.filter((id: any) => !isLearned(id));
  if (!un.length) return doneHtml;
  return `<div id="cards">${un.slice(0, 10).map((id: any) => wordCard(W[id])).join("")}</div>`; }
let CARD_CTX: any = null;
export function vCategory(c: any){ const cat = CAT[c.id], p = catProgress(cat); CARD_CTX = {ids:cat.words, done:catDone(cat)};
  return header(cat.name, `${cat.de} · ${p.n} of ${p.t} learned`) + `<div class="wrap"><div class="bar" style="margin-bottom:14px"><i id="pbar" style="width:${p.p}%"></i></div>
    ${cardList(cat.words, catDone(cat))}${p.n >= 4 ? `<button class="btn ghost full" style="margin-top:6px" ${act("click", ["startQuiz", "cat", String(cat.id)])}>Quiz this category</button>`:""}</div>`; }
function catDone(cat: any){ return `<div class="done card"><div class="e">🎉</div><h3>Category complete!</h3><p class="sub">You learned all ${cat.words.length} words in ${cat.name}.</p>
  <button class="btn full" style="margin-top:14px" ${act("click", ["startQuiz", "cat", String(cat.id)])}>Test yourself</button>
  <button class="btn ghost full" style="margin-top:8px" ${act("click", ["appBack"])}>Back to categories</button></div>`; }
export function vToday(){ const ids = todayWords(); const done = ids.filter(isLearned).length;
  const fin = `<div class="done card"><div class="e">🏆</div><h3>Daily goal reached!</h3><p class="sub">You learned ${ids.length} new words today. Come back tomorrow for more.</p>
    <button class="btn full" style="margin-top:14px" ${act("click", ["startQuiz", "today"])}>Quiz today's words</button>
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["navTo", "words"])}>Browse categories</button></div>`;
  CARD_CTX = {ids, done:fin, today:true};
  return header("Today's words", `${done} of ${ids.length} learned`) + `<div class="wrap"><div class="bar" style="margin-bottom:14px"><i id="pbar" style="width:${done*100/Math.max(1,ids.length)}%"></i></div>${cardList(ids, fin)}</div>`; }
function learnWord(btn: any){ const card = btn.closest(".wcard"); const id = card.dataset.id; if (isLearned(id)) return;
  addXP(wordXP(id)); ST.learned[id] = Date.now(); srsSet(id, 0); markDay(); save(); SFX.pop();
  btn.classList.add("learned"); btn.innerHTML = "✓ Learned!";
  const plus = document.createElement("span"); plus.className = "plusOne"; plus.textContent = COMBO.n >= 2 ? `+1 · ${COMBO.n + 1} in a row 🔥` : "+1 ⭐"; btn.appendChild(plus);
  setTimeout(() => card.classList.add("out"), 260);
  const ctx: any = CARD_CTX; const n = ctx.ids.filter(isLearned).length;
  const pb = $("#pbar"); if (pb) pb.style.width = (n*100/ctx.ids.length) + "%";
  const sub = $(".top .sub"); if (sub) sub.textContent = sub.textContent.replace(/\d+ of (\d+) learned/, `${n} of $1 learned`);
  setTimeout(() => { card.remove(); const box = $("#cards"); if (!box) return;
    const shown = new Set([...box.querySelectorAll<HTMLElement>(".wcard")].map(e => e.dataset.id));
    const next = ctx.ids.find((i: any) => !isLearned(i) && !shown.has(i));
    if (next) box.insertAdjacentHTML("beforeend", wordCard(W[next], "in"));
    if (!box.children.length){ box.outerHTML = ctx.done; SFX.celebrate(); confetti(); } }, 820); }
export function vLearned(){ const ids = Object.keys(ST.learned).filter(id => W[id]).sort((a,b) => ST.learned[b] - ST.learned[a]);
  if (!ids.length) return header("Learned words") + `<div class="wrap"><div class="empty"><div class="e">📖</div>No learned words yet.<br>Tap “Mark as learned” on a word card.</div></div>`;
  return header("Learned words", `${ids.length} words`) + `<div class="wrap">
    <button class="btn full" style="margin-bottom:12px" ${act("click", ["startQuiz", "learned"])} ${ids.length<4?"disabled":""}>Review quiz</button>
    <div class="card">${ids.map(id => { const w = W[id]; return `<div class="mini row"><div class="grow"><div class="wde">${gw(w)}</div><div class="sub">${esc(w.en)}</div></div>
      ${bmBtn(id)}<button class="btn ghost small" ${act("click", ["unlearn", String(id)])}>Unlearn</button></div>`; }).join("")}</div></div>`; }
// 🔊 on every word card: the word (nouns with their article) and the example sentence
const spokenWord = (w: any) => w.type === "n" ? (w.pl === "PL" ? "die " : w.art + " ") + w.de : w.de;
export function wdeRow(w: any){ return canSpeak() ? `<div class="row wdeRow"><div class="wde grow">${gw(w)}</div><button class="spk" ${act("click", ["speakW", THIS, "w"])} aria-label="Listen to the word">🔊</button></div>` : `<div class="wde">${gw(w)}</div>`; }
export function wexBox(w: any){ return `<div class="wex">${canSpeak() ? `<button class="spk spkS" ${act("click", ["speakW", THIS, "ex"])} aria-label="Listen to the example">🔊</button>` : ""}<div class="a">${esc(w.ex)}</div><div class="b">${esc(w.exEn)}</div></div>`; }
function speakW(el: any, part: any){ const card = el.closest("[data-id]"), w = card && W[card.dataset.id]; if (w) speakDe(part === "ex" ? w.ex : spokenWord(w)); }
function unlearn(id: any){ addXP(-wordXP(id)); delete ST.learned[id]; if (ST.srs) delete ST.srs[id]; save(); toast("Moved back to new words"); render(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const searchSet = (v: string) => { searchQ = v; doSearch(); };
expose({ searchSet, doSearch, learnWord, speakW, unlearn });
exposeVar("searchQ", () => searchQ, (v: any) => { searchQ = v; });

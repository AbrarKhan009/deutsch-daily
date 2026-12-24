import { WORDS } from "../content/parse";
import { $, esc } from "../core/dom";
import { CAT, TYPE, gw, isLearned } from "../core/lexicon";
import { native } from "../core/native";
import { addXP, wordXP } from "../core/points";
import { cur } from "../core/router";
import { SFX } from "../core/sound";
import { ST, save } from "../core/state";
import { markDay } from "../core/streak";
import { ICON, header, openSheet, toast } from "../core/ui";
import { bmBtn } from "./bookmarks";
import { rdApp } from "./reading";
import { expose } from "../core/bridge";
import { act, EVENT, THIS } from "../core/act";

/* ---------- Offline German–English dictionary ----------
   Data: docs/app/dict/de-<letter>.json, en-<letter>.json (built by tools/build_dict.py)
   de file: {e: {normKey: [[word, pos, genders, senses, freqRank], …]}, f: {baseWord: "form1 form2 …"}}
   en file: {englishTerm: [germanWord, …]}
   Sources: Wiktionary via kaikki.org/wiktextract and german-nouns (German Wiktionary), CC BY-SA 4.0 */
const DICT_POS: any = {n:"noun", v:"verb", a:"adjective", d:"adverb", r:"reflexive verb", i:"interjection", ph:"phrase", pr:"pronoun",
  p:"preposition", pv:"proverb", pp:"prepositional phrase", c:"conjunction", pn:"proper noun", q:"number", dt:"determiner",
  ct:"contraction", x:"auxiliary verb", ar:"article", pt:"particle", po:"postposition"};
const DICT_ART: any = {m:"der", f:"die", n:"das", pl:"die"};
const DICT_CACHE: any = {};
export const DICT_FORMS: any = {};
export const dictNorm = (s: any) => String(s).toLowerCase().replace(/ä/g,"ae").replace(/ö/g,"oe").replace(/ü/g,"ue").replace(/ß/g,"ss")
  .normalize("NFKD").replace(/[̀-ͯ]/g, "").trim().replace(/\s+/g, " ");
export const dictLetter = (k: any) => /^[a-z]/.test(k) ? k[0] : "0";
export const dictAvailable = () => native ? !!native.dictLoad : true;
async function dictFile(name: any){
  if (name in DICT_CACHE) return DICT_CACHE[name];
  let d: Record<string, any>;
  try {
    if (native && native.dictLoad){ const s: any = native.dictLoad(name); d = s ? JSON.parse(s) : {}; }
    else { const r = await fetch("dict/" + name); if (!r.ok && r.status !== 404) throw new Error("HTTP " + r.status); d = r.ok ? await r.json() : {}; }
  } catch(e){ d = {}; if (!native) return d; }   // browser: connection problem, so try again next time
  return DICT_CACHE[name] = d; }
export async function dictDe(letter: any){ const d = await dictFile(`de-${letter}.json`);
  if (!DICT_FORMS[letter] || DICT_FORMS[letter].src !== d){ const m: Map<string, any> & { src?: unknown } = new Map(); m.src = d;                           // form -> [base words]
    for (const [base, fs] of Object.entries(d.f || {})) for (const f of (fs as any).split(" ")){ const a = m.get(f); if (a) a.push(base); else m.set(f, [base]); }
    DICT_FORMS[letter] = m; }
  return d; }
export async function dictRecords(word: any){ const k = dictNorm(word), d = await dictDe(dictLetter(k));   // records whose headword is `word`
  return ((d.e || {})[k] || []).filter((r: any) => r[0].toLowerCase() === word.toLowerCase()); }
let DICT_Q = "", DICT_TIMER = 0, DICT_SEQ = 0;
async function dictSearch(q: any){
  const raw = q.trim(), n = dictNorm(raw); if (!n) return null;
  const upper = /^[A-ZÄÖÜ]/.test(raw), out: any = {app: [], de: [], en: [], q: raw};
  // 1) the app's own words
  const strip = (s: any) => dictNorm(s).replace(/^(der|die|das|sich) /, "");
  const qEn = n.replace(/^(to|a|an|the) /, "");
  const scored = [];
  for (const w of WORDS){ const de = strip(w.de); let s = -1;
    if (de === n) s = 0; else if (de.startsWith(n) && n.length >= 2) s = 2 + de.length / 100;
    else if (qEn.length >= 2 && w.en.toLowerCase().replace(/\([^)]*\)/g, "").split(/[,;/]/).some(x => x.trim().replace(/^(to|a|an|the) /, "") === qEn)) s = 1;
    if (s >= 0) scored.push([s, w]); }
  out.app = scored.sort((a, b) => (a[0] as any) - (b[0] as any)).slice(0, 6).map(x => x[1]);
  // 2) German → English: exact word, inflected forms → base word, then words starting with the text
  const d = await dictDe(dictLetter(n)); const seen = new Set();
  const add = (r: any, how: any) => { const key = r[0] + "|" + r[1]; if (seen.has(key)) return; seen.add(key); out.de.push({r, how}); };
  const pri = (r: any) => (r[0] === raw ? 0 : 1);
  const posOrder = (r: any) => (upper ? (r[1] === "n" || r[1] === "pn" ? 0 : 1) : (r[1] === "n" || r[1] === "pn" ? 1 : 0));
  const hits = ((d.e || {})[n] || []).map((r: any) => ({r, how: ""}));
  for (const base of (DICT_FORMS[dictLetter(n)].get(n) || []).slice(0, 1)) for (const r of await dictRecords(base)) hits.push({r, how: base});
  hits.sort((a: any, b: any) => pri(a.r) - pri(b.r) || (a.r[4] || 99999) - (b.r[4] || 99999) || posOrder(a.r) - posOrder(b.r));
  hits.forEach((h: any) => add(h.r, h.how));
  // the app's own card for the base word too (ging → gehen, Häuser → Haus, Straßen → Straße)
  for (const h of hits.slice(0, 3)) for (const w of rdApp(h.r[0])) if (!out.app.includes(w)) out.app.unshift(w);
  if (n.length >= 2){ const pre = [];
    for (const [k, rs] of Object.entries(d.e || {})) if (k !== n && k.startsWith(n)) for (const r of (rs as any)) pre.push(r);
    pre.sort((a, b) => (a[4] || 99999) - (b[4] || 99999) || a[0].length - b[0].length).slice(0, 12).forEach(r => add(r, ""));
  }
  // 3) English → German
  if (/^[a-z][a-z' -]*$/.test(qEn)){ const e = await dictFile(`en-${dictLetter(qEn)}.json`);
    let words = e[qEn] || [];
    // guess from a partial English word only if nothing else was found
    if (!words.length && qEn.length >= 3 && !out.de.length && !out.app.length){ const k = Object.keys(e).filter(t => t.startsWith(qEn)).sort((a, b) => a.length - b.length)[0]; if (k){ words = e[k]; out.enTerm = k; } }
    for (const w of words.slice(0, 8)) for (const r of await dictRecords(w)) out.en.push({r, how: ""});
    if (/^to /.test(n)) out.en.sort((a: any, b: any) => (a.r[1] === "v" ? 0 : 1) - (b.r[1] === "v" ? 0 : 1));
  }
  return out; }
function dictGenders(r: any){ const g = r[2]; if (!g || !g.length) return "";
  return g.map(([gd, pl]: any) => gd === "pl" ? `<div class="dGen"><span class="g-die"><span class="art">die</span> ${esc(r[0])}</span> <small>plural only</small></div>`
    : `<div class="dGen"><span class="g-${DICT_ART[gd]}"><span class="art">${DICT_ART[gd]}</span> ${esc(r[0])}</span>${pl ? ` <small>· plural: die ${esc(pl)}</small>` : ` <small>· no plural</small>`}</div>`).join(""); }
export function dictCard({r, how}: any, saveBtn = false){ const art = r[1] === "n" && r[2] && r[2][0] ? DICT_ART[r[2][0][0]] : "";
  const head = r[1] === "n" && r[2] && r[2].length ? dictGenders(r) : `<div class="dGen"><b>${esc(r[0])}</b></div>`;
  return `<div class="dcard ${art && r[2][0][0] !== "pl" ? "b-" + art : ""}"><div class="row" style="align-items:flex-start"><div class="grow">
      <div class="typ">${DICT_POS[r[1]] || ""}${how ? ` · <i>${esc(DICT_Q)}</i> is a form of <b>${esc(r[0])}</b>` : ""}</div>${head}</div>
      <button class="spk" ${act("click", ["speakDe", String(r[0])])} aria-label="Listen">🔊</button>${saveBtn ? dictSaveBtn(r, art) : ""}</div>
    ${r[5] ? `<div class="dWarn">⚠️ Offensive word. Don't use it; it is listed so you can understand it.</div>` : ""}
    <ol class="dSenses">${r[3].map((s: any) => `<li>${esc(s)}</li>`).join("")}</ol></div>`; }
function dictAppCard(w: any){ const learned = isLearned(w.id);
  return `<div class="wcard dApp ${w.type==="n"&&w.pl!=="PL"?"b-"+w.art:""}" data-id="${esc(w.id)}"><div class="wtop"><span class="lvl">${w.lvl}</span><span class="typ">${(TYPE as any)[w.type]} · ${esc(CAT[w.cat].name)}</span>${bmBtn(w.id)}</div>
    <div class="row"><div class="wde grow">${gw(w)}</div><button class="spk" ${act("click", ["speakDe", String(w.de)])} aria-label="Listen">🔊</button></div>
    ${w.type==="n"?`<div class="wpl">${w.pl==="PL"?"Only used in the plural":w.pl==="–"?"Plural: usually no plural":"Plural: die "+esc(w.pl)}</div>`:""}
    <div class="wen">${esc(w.en)}</div><div class="wex"><div class="a">${esc(w.ex)}</div><div class="b">${esc(w.exEn)}</div></div>
    <button class="btn ${learned ? "learned" : "gold"} full" ${act("click", ["dictLearn", THIS])}>${learned ? "Learned ✓" : "Mark as learned"}</button></div>`; }
function dictLearn(btn: any){ const id = btn.closest(".wcard").dataset.id;
  if (isLearned(id)){ addXP(-wordXP(id)); delete ST.learned[id]; save(); btn.className = "btn gold full"; btn.textContent = "Mark as learned"; toast("Moved back to new words"); return; }
  addXP(wordXP(id)); ST.learned[id] = Date.now(); markDay(); save(); SFX.pop();
  btn.className = "btn learned full"; btn.innerHTML = `Learned ✓<span class="plusOne">+1 ⭐</span>`; }
async function dictRun(q: any){ const seq = ++DICT_SEQ; DICT_Q = q.trim(); cur().q = q;
  const box = $("#dres"); if (!box) return;
  if (!DICT_Q){ box.innerHTML = dictHint(); return; }
  const res = await dictSearch(q); if (seq !== DICT_SEQ || !$("#dres")) return;
  let h = "";
  if (res!.app.length) h += `<div class="sec">In the app</div>` + res!.app.map(dictAppCard).join("");
  if (res!.de.length) h += `<div class="sec">Dictionary</div>` + res!.de.slice(0, 15).map((x: unknown) => dictCard(x, true)).join("");
  if (res!.en.length) h += `<div class="sec">English → German${res!.enTerm ? ` · “${esc(res!.enTerm)}”` : ""}</div>` + res!.en.slice(0, 10).map((x: unknown) => dictCard(x, true)).join("");
  box.innerHTML = h || `<div class="empty"><div class="e">🔍</div>No results for “${esc(DICT_Q)}”.<br>Check the spelling, or try the base form (e.g. <i>gehen</i> instead of <i>ging</i>).</div>`;
  box.insertAdjacentHTML("beforeend", dictCredit()); }
/* a word that is only in the dictionary gets its own star: it is saved with the story words in the bookmarks (an app word has its own card and star) */
type DictRec = [string, string, ...unknown[]] & {3: string[]};
const dictKey = (r: DictRec, art: string) => dictNorm(art && art !== "pl" ? `${art} ${r[0]}` : r[0]);
function dictSaveBtn(r: DictRec, art: string){ if (rdApp(r[0]).length) return "";
  const on = !!(ST.storyWords && ST.storyWords[dictKey(r, art)]);
  return `<button class="bm ${on ? "on" : ""}" data-dw="${esc(r[0])}" data-dart="${esc(art && art !== "pl" ? art : "")}" data-den="${esc(r[3].slice(0, 2).join("; "))}" ${act("click", ["dictSave", THIS])} aria-label="Bookmark word">${ICON.star}</button>`; }
function dictSave(btn: HTMLElement){ const d = btn.dataset as Record<string, string>, base = d.dart ? `${d.dart} ${d.dw}` : d.dw, k = dictNorm(base);
  ST.storyWords = ST.storyWords || {};
  if (ST.storyWords[k]){ delete ST.storyWords[k]; toast("Bookmark removed"); }
  else { (ST.storyWords as Record<string, unknown>)[k] = {at: Date.now(), w: d.dw, base, en: d.den, de: "", deEn: "", story: null}; toast("Word bookmarked ⭐"); SFX.pop(); }
  save(); btn.classList.toggle("on", !!ST.storyWords[k]); }
function dictInput(el: any){ clearTimeout(DICT_TIMER); const v = el.value; $("#dclr").style.display = v ? "" : "none"; DICT_TIMER = setTimeout(() => dictRun(v), 160); }
function dictClear(){ const i = $("#dq"); i.value = ""; dictInput(i); i.focus(); }
const dictHint = () => `<div class="tip"><b>Search in German or English</b>Try <span class="link" ${act("click", ["dictTry", "ging"])}>ging</span>, <span class="link" ${act("click", ["dictTry", "Häuser"])}>Häuser</span>, <span class="link" ${act("click", ["dictTry", "strasse"])}>strasse</span> or <span class="link" ${act("click", ["dictTry", "house"])}>house</span>.${native ? " Works without internet." : ""} You can type ä ö ü ß as ae oe ue ss.</div>` + dictCredit();
function dictTry(q: any){ const i = $("#dq"); i.value = q; dictInput(i); }
const dictCredit = () => `<p class="dCredit">Dictionary data: <span class="link" ${act("click", ["dictAbout"])}>Wiktionary contributors · CC BY-SA 4.0</span></p>`;
function dictAbout(){ openSheet(`<h3>Dictionary data</h3>
  <p class="sub" style="margin-top:8px">The offline dictionary is built from:</p>
  <ul class="dSrc"><li><b>English Wiktionary</b> (German entries), extracted by <i>wiktextract</i> and published by kaikki.org: English meanings, word types and word forms.</li>
  <li><b>German Wiktionary</b>, via the <i>german-nouns</i> list by Gregor Weichbrodt: articles and plurals of nouns.</li>
  <li><b>Wiktionary frequency list</b> (TV and movie subtitles): which words come first.</li></ul>
  <p class="sub">By the contributors to Wiktionary. Licence: <span class="link" ${act("click", ["openUrl", "https://creativecommons.org/licenses/by-sa/4.0/"])}>CC BY-SA 4.0</span>. The data was selected, shortened and reformatted for this app. Meanings come from a volunteer dictionary, so they can contain mistakes.</p>
  <button class="btn ghost full" style="margin-top:14px" ${act("click", ["closeSheet"])}>Close</button>`); }
export function vDict(c: any){
  const head = header("📖 Dictionary", "German ⇄ English" + (native ? " · works offline" : ""));
  if (!dictAvailable()) return head + `<div class="wrap"><div class="empty"><div class="e">📖</div>The offline dictionary needs the newest version of the app.</div>
    <button class="btn gold full" ${act("click", ["native.checkUpdates"])}>Check for app update</button></div>`;
  setTimeout(() => { const i = $("#dq"); if (!i) return; if (c.q){ i.value = c.q; dictInput(i); } else i.focus(); }, 30);
  return head + `<div class="wrap"><div class="dSearch"><span>🔍</span><input id="dq" type="search" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"
    placeholder="Search any word… (ging, Häuser, house)" ${act("input", ["dictInput", THIS])} ${act("keydown", ["blurOnEnter", EVENT, THIS])}><button id="dclr" class="dClr" style="display:none" ${act("click", ["dictClear"])} aria-label="Clear">✕</button></div>
    <div id="dres">${dictHint()}</div></div>`; }
export const dictBar = () => `<div class="dictBar" ${act("click", ["go", "dict"])} role="button"><span>🔍</span><span class="grow">Dictionary: search any word…</span>${native ? `<span class="dOff">offline</span>` : ""}</div>`;
export function setDICT_Q(v: any) { DICT_Q = v; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const blurOnEnter = (ev: KeyboardEvent, el: HTMLElement) => { if (ev.key === "Enter") el.blur(); };
expose({ blurOnEnter, dictSearch, dictLearn, dictInput, dictClear, dictTry, dictAbout, dictSave });

import { catScene } from "../content/games_cat";
import { WORDS } from "../content/parse";
import { TRICK_GROUPS } from "../content/tricks";
import { $, esc, shuffle } from "../core/dom";
import { cur, render } from "../core/router";
import { SFX } from "../core/sound";
import { speakDe } from "../core/speech";
import { ST } from "../core/state";
import { header } from "../core/ui";
import { bmBtn } from "./bookmarks";
import { canSpeak } from "./pictures";
import { qz, answer } from "./quiz/quiz";
import { expose } from "../core/bridge";
import { act, THIS } from "../core/act";

/* ---------- TRICKS & TIPPS ---------- */
export const TRICK: Record<string, any> = {};
const ALL_TRICKS: any[] = [];
TRICK_GROUPS.forEach(g => g.tricks.forEach((t: any) => { t.group = g; TRICK[t.id] = t; ALL_TRICKS.push(t); }));
let DE2ID: any = null;
const deId: any = (s: any) => { if (!DE2ID){ DE2ID = {}; WORDS.forEach(w => { const k = (w.type === "n" ? w.art + " " : "") + w.de; DE2ID[k] = DE2ID[k] || w.id; }); } return DE2ID[s]; };
export const tBest = (id: any) => (ST.tricks || {})[id];
const tDone = (id: any) => tBest(id) !== undefined;
const plain = (s: any) => String(s).replace(/<[^>]+>/g, "").replace(/\p{Extended_Pictographic}|\uFE0F|[\u{1F1E6}-\u{1F1FF}]/gu, "").replace(/\s*\+\s*(Akk|Dat)\b/g, "").replace(/\s*→\s*/g, ", ").replace(/·/g, ",").trim();
function tSay(el: any){ speakDe(el.dataset.say); }
const tSpk = (text: any) => canSpeak() ? `<button class="spk tSpk" data-say="${esc(plain(text))}" ${act("click", ["stop"], ["tSay", THIS])} aria-label="Listen">🔊</button>` : "";
const tCol = (c: any) => c === "gold" ? "gold" : c;
function tipOfDay(){ const d = Math.floor(Date.now() / 864e5); return ALL_TRICKS[d % ALL_TRICKS.length]; }
export function tipCard(){ const t = tipOfDay();
  return `<div class="tipDay" ${act("click", ["go", "trick", {id: String((t as any).id)}])} role="button"><div class="tdK">💡 Tipp des Tages</div>
    <div class="tdH">${(t as any).tip[0]}</div><div class="tdEx">${esc((t as any).tip[1])}</div><div class="tdGo">Open trick ›</div></div>`; }
export function tricksEntry(){ const n = ALL_TRICKS.filter(t => tDone((t as any).id)).length;
  return `<div class="card" ${act("click", ["go", "tricks"])} style="cursor:pointer"><div class="row"><div class="ico">💡</div><div class="grow"><div style="font-weight:800">Tricks &amp; Tipps</div>
    <div class="sub">${n} of ${ALL_TRICKS.length} tricks done · short rules + quick quiz</div><div class="bar" style="margin-top:8px"><i style="width:${n*100/ALL_TRICKS.length}%"></i></div></div><span class="chev">›</span></div></div>`; }
export function prepEntry(){ const g = TRICK_GROUPS.find(x => x.id === "prep"); if (!g) return ""; const n = g.tricks.filter((t: any) => tDone(t.id)).length;
  return `<div class="card" ${act("click", ["go", "tgroup", {id: "prep"}])} style="cursor:pointer"><div class="row"><div class="ico">📦</div><div class="grow"><div style="font-weight:800">Präpositionen mit Bildern</div>
    <div class="sub">in, auf, unter · Dativ or Akkusativ · am/im/um · ${n} of ${g.tricks.length} done</div></div><span class="chev">›</span></div></div>`; }
export function vTricks(){
  return header("Tricks & Tipps", "Short rules that help you learn faster") + `<div class="wrap">${tipCard()}<div class="sec">All tricks</div>
    ${TRICK_GROUPS.map(g => { const n = g.tricks.filter((t: any) => tDone(t.id)).length;
      return `<div class="card tGrp" ${act("click", ["go", "tgroup", {id: String(g.id)}])}><div class="row"><div class="ico">${g.icon}</div><div class="grow"><div style="font-weight:800">${esc(g.name)}</div><div class="sub">${esc(g.sub)}</div></div>
        <span class="tCnt ${n === g.tricks.length ? "all" : ""}">${n}/${g.tricks.length}</span></div></div>`; }).join("")}
    <p class="sub" style="text-align:center">Each trick: a few short cards, then a quick quiz.</p></div>`; }
export function vTGroup(c: any){ const g = TRICK_GROUPS.find(x => x.id === c.id);
  return header(g!.icon + " " + g!.name, esc(g!.sub)) + `<div class="wrap"><div class="card list" style="padding:4px 16px">${g!.tricks.map((t: any, i: number) => { const b = tBest(t.id);
    return `<div class="item" ${act("click", ["go", "trick", {id: String(t.id)}])}><div class="tNum ${b !== undefined ? "ok" : ""}">${b !== undefined ? "✓" : i + 1}</div><div class="grow"><div class="t">${esc(t.title)}</div>
      <div class="d">${t.cards.length} card${t.cards.length > 1 ? "s" : ""}${b !== undefined ? ` · best quiz ${b}%` : ""}</div></div><span class="chev">›</span></div>`; }).join("")}</div>
    <button class="btn full" ${act("click", ["startQuiz", "trickgrp", String(g!.id)])}>Mixed quiz: all ${esc(g!.name)}</button></div>`; }
export function vTrick(c: any){ const t = TRICK[c.id], k = Math.min(c.card || 0, t.cards.length - 1), last = k === t.cards.length - 1;
  const idx = t.group.tricks.indexOf(t);
  return header(t.title, `${esc(t.group.name)} · trick ${idx + 1} of ${t.group.tricks.length}`) + `<div class="wrap" style="padding-bottom:calc(110px + var(--navH, 0px))">
    <div class="tCard" id="tCard">${tCard(t.cards[k])}</div>
    ${t.cards.length > 1 ? `<div class="tDots">${t.cards.map((_: any, i: any) => `<i class="${i === k ? "on" : ""}" ${act("click", ["tGo", (i)])}></i>`).join("")}</div>` : ""}</div>
    <div class="sticky"><div class="row" style="gap:10px">${k > 0 ? `<button class="btn ghost" ${act("click", ["tGo", (k - 1)])}>‹ Back</button>` : ""}
    ${last ? `<button class="btn full grow" ${act("click", ["startQuiz", "trick", String(t.id)])}>${tBest(t.id) !== undefined ? "Revise quiz" : "Start quiz"}${tBest(t.id) !== undefined ? ` · best ${tBest(t.id)}%` : ""}</button>`
           : `<button class="btn full grow" ${act("click", ["tGo", (k + 1)])}>Next card ›</button>`}</div></div>`; }
function tGo(i: any){ const c: any = cur(), t = TRICK[c.id]; if (i < 0 || i >= t.cards.length) return; c.card = i; render(true); }
export function tSwipe(){ const el: any = $("#tCard"); if (!el || el.dataset.sw) return; el.dataset.sw = 1; let x0: any = null, y0 = 0;
  el.addEventListener("touchstart", (e: any) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  el.addEventListener("touchend", (e: any) => { if (x0 === null) return; const dx: any = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) tGo((cur().card || 0) + (dx < 0 ? 1 : -1)); }); }
function tWordRow([art, a, b, en]: any){ const de = a + (b ? `<span class="hl">${esc(b)}</span>` : ""), full = `${art} ${a}${b}`, id = deId(full);
  return `<div class="tWord"><span class="grow"><b class="c-${art}">${art}</b> <b>${de}</b><span class="tEn">${esc(en)}</span></span>${tSpk(full)}${id ? bmBtn(id) : ""}</div>`; }
const tEx = ([de, en]: any) => `<div class="tEx"><div class="grow"><div class="a">${de}</div>${en ? `<div class="b">${esc(en)}</div>` : ""}</div>${tSpk(de)}</div>`;
function tCard(d: any){ let h = `<h2 class="tH">${d.h}</h2>`;
  if (d.sub) h += `<p class="tSub">${d.sub}</p>`;
  if (d.chips) h += `<div class="tChips">${d.chips.map(([s, c]: any) => `<span class="tChip t-${tCol(c)}">${esc(s)}</span>`).join("")}</div>`;
  if (d.pics) h += `<div class="tPics">${d.pics.map((p: any) => `<div class="tPic t-${tCol(p.col)}"><div class="pi">${p.icon}</div><b>${esc(p.label)}</b><span class="tEn">${esc(p.q)}</span><div class="pw">${esc(p.word)}</div><div class="px">${p.ex[0]}</div>${tSpk(p.ex[0])}</div>`).join("")}</div>`;
  if (d.scenes) h += `<div class="pGrid">${d.scenes.map((c: any) => `<div class="pTile"><div class="pScene">${prepSvg(c.pic)}</div><div class="pP">${esc(c.p)}</div>
    <div class="row" style="gap:6px;align-items:flex-start"><div class="grow"><div class="pDe">${c.de}</div><div class="tEn">${esc(c.en)}</div></div>${tSpk(c.de)}</div></div>`).join("")}</div>`;
  if (d.words) h += `<div class="tBox">${d.words.map(tWordRow).join("")}</div>`;
  if (d.groups) h += d.groups.map((g: any) => `<div class="tGroup t-${g.col}"><div class="gt">${esc(g.title)}</div><div class="tChips">${g.words.map((w: any) => `<span class="tChip t-${g.col}">${esc(w)}</span>`).join("")}</div>
    ${tEx(g.ex)}${g.tip ? `<div class="tEn" style="margin-top:6px">${g.tip}</div>` : ""}</div>`).join("");
  if (d.table) h += `<div class="tBox tTable ${d.tcols === 1 ? "one" : ""}">${d.table.map(([l, r, c]: any) => `<div><span class="tEn">${esc(l)}${/→$/.test(l) ? "" : " ="}</span> <b class="c-${c === "gold" ? "die" : c}">${esc(r)}</b></div>`).join("")}</div>`;
  if (d.rows) h += `<div class="tBox">${d.rows.map((r: any) => { const de = r.pre && r.de.startsWith(r.pre) ? `<span class="tPre">${esc(r.pre)}</span>${esc(r.de.slice(r.pre.length))}` : r.de;
    return `<div class="tRow"><div class="row"><b class="grow tRde">${de}</b>${tSpk(r.de)}</div>
      <div class="row"><span class="tEn grow">${r.pre && !r.badge ? esc(r.pre) + " · " : ""}${esc(r.en)}</span>${r.badge ? `<span class="tBadge ${r.badge}">${r.badge === "t" ? "trennbar" : "untrennbar"}</span>` : ""}</div>
      ${r.ex ? tEx(r.ex) : ""}</div>`; }).join("")}${d.rows.some((r: any) => r.badge) ? `<div class="tEn" style="padding-top:8px"><b class="c-der">trennbar</b> = the prefix moves to the end · <b class="c-die">untrennbar</b> = it stays</div>` : ""}</div>`;
  if (d.pairs) h += d.pairs.map((p: any) => `<div class="tGroup t-${p.col}"><div class="row" style="gap:10px;align-items:baseline"><b class="tPw">${esc(p.w)}</b><span class="tEn grow" style="color:var(--text);font-weight:600">${esc(p.d)}</span></div>${tEx(p.ex)}</div>`).join("");
  if (d.ex) h += `<div class="tBox">${d.ex.map(tEx).join("")}</div>`;
  if (d.warn) h += `<div class="tWarn">⚠️ ${d.warn}</div>`;
  if (d.note) h += `<div class="tNote">💡 ${d.note}</div>`;
  return h; }
/* quiz questions */
const ART3 = ["der","die","das"];
function fillGap(q: any, a: any){ const parts = a.split(" … "); let i = 0; return q.includes("___") ? q.replace(/___/g, () => parts[Math.min(i++, parts.length - 1)]).replace(/\s+([.,!?])/g, "$1") : ""; }
export function trickQs(t: any, n: any){ const Q = t.quiz || {}, out: any = [];
  (Q.qs || []).forEach((x: any, i: any) => { const opts = [x.a, ...x.o]; const art = opts.length === 3 && opts.every(o => ART3.includes(o));
    out.push({key:`tr:${t.id}:${i}`, kind: art ? "art" : "mc", sub:t.title, q:x.q, scene:x.scene || "", options:art ? ART3.slice() : shuffle(opts), a:x.a, explain:x.x, full:fillGap(x.q, x.a), tr:x.t || ""}); });
  (Q.build || []).forEach((b: any, i: any) => { const tiles = b.w.split("|");
    out.push({key:`trb:${t.id}:${i}`, kind:"build", sub:"Build the sentence", q:b.en, options:shuffle(tiles), a:tiles.join(" "), alt:b.alt || [], explain:b.x, full:tiles.join(" "), tr:b.en}); });
  if (Q.gen){ const re = new RegExp(Q.gen.re), art = Q.gen.art, skip = Q.gen.skip || [];
    const nouns = WORDS.filter(w => w.type === "n" && w.pl !== "PL" && !/\s/.test(w.de));
    const hit = shuffle(nouns.filter(w => re.test(w.de) && w.art === art && !skip.includes(w.de)));
    const ruleish = /(ung|heit|keit|schaft|tion|tät|chen|lein|ment|um|ling|ismus|ig|ist|in|e)$/;
    const other = nouns.filter(w => w.art !== art && !ruleish.test(w.de));
    const want = Math.max(0, (n || 10) - out.length);
    hit.slice(0, want).forEach((w, i) => { const end = w.de.match(re)![1];
      if (i % 2 === 0 || other.length < 3) out.push({key:`tra:${w.id}`, kind:"art", sub:t.title, q:w.de, hint:w.en, options:ART3.slice(), a:art,
        explain:`It ends in -${end}, so it is ${art}: ${art} ${w.de}.`, full:`${art} ${w.de}`, tr:w.en});
      else { const ds = shuffle(other).slice(0, 3);
        out.push({key:`trw:${t.id}:${w.id}`, kind:"mc", sub:t.title, q:`Which word is “${art}”?`, options:shuffle([w.de, ...ds.map(x => x.de)]), a:w.de,
          explain:`${w.de} ends in -${end} → ${art} ${w.de}. The others: ${ds.map(x => x.art + " " + x.de).join(", ")}.`, full:`${art} ${w.de}`, tr:w.en}); } }); }
  return Q.pick ? shuffle(out).slice(0, Q.pick) : out; }
export function trickGroupQs(g: any, n: any){ return shuffle(g.tricks.flatMap((t: any) => trickQs(t, 6))).slice(0, Math.max(n, 10)); }
/* sentence builder (quiz kind "build") */
export function buildView(q: any){ if (qz().pickFor !== qz().i){ qz().pickFor = qz().i; qz().pick = []; }
  return `<div class="qcard"><div class="qsub">${esc(q.sub)}</div><div class="qq bEn">“${esc(q.q)}”</div></div>
    <div class="bWrap"><div class="bAns" id="bAns"></div><div class="bPool" id="bPool"></div>
    <button class="btn full" id="bCheck" ${act("click", ["bCheck"])} disabled>Check</button></div><div class="fb" id="fb"></div>`; }
export function bDraw(){ const q = qz().qs[qz().i], P = qz().pick, done = qz().answered;
  const a = $("#bAns"), p = $("#bPool"), b = $("#bCheck"); if (!a) return;
  a.innerHTML = (P! as any).length ? (P! as any).map((ti: any, k: any) => `<button class="tile" ${done ? "disabled" : ""} ${act("click", ["bTap", (k), 1])}>${esc((q.options as any)[ti])}</button>`).join("") : `<span class="bPh">Tap the words below in the right order</span>`;
  p.innerHTML = (q.options as any).map((o: any, i: any) => `<button class="tile ${(P! as any).includes(i) ? "used" : ""}" ${(P! as any).includes(i) || done ? "disabled" : ""} ${act("click", ["bTap", (i), 0])}>${esc(o)}</button>`).join("");
  b.disabled = (P! as any).length !== (q.options as any).length; b.style.display = done ? "none" : ""; }
function bTap(i: any, fromAns: any){ if (qz().answered) return; if (fromAns) (qz().pick! as any).splice(i, 1); else if (!(qz().pick! as any).includes(i)) (qz().pick! as any).push(i); SFX.pop?.(); bDraw(); }
function bCheck(){ const q = qz().qs[qz().i]; if ((qz().pick! as any).length !== (q.options as any).length) return; const s = (qz().pick! as any).map((i: any) => (q.options as any)[i]).join(" ");
  answer(s); }
/* Tense guidance: when a sentence is in the Perfekt (haben/sein … ___ at the end) and the learner picks the wrong verb form */
let VFORMS: any = null;
function verbForms(){ if (VFORMS) return VFORMS; VFORMS = {};
  WORDS.forEach(w => { if (w.type !== "v") return; const inf = w.de.replace(/^sich /, "").split(/[ ,(]/)[0]; if (!/en$|ern$|eln$/.test(inf)) return;
    VFORMS[inf] = inf; const st = inf.replace(/e?n$/, ""); ["e", "st", "t", "en"].forEach(e => { VFORMS[st + e] = VFORMS[st + e] || inf; }); });
  return VFORMS; }
const SEP = ["zurück","teil","nach","fest","weg","los","mit","vor","ein","aus","auf","ab","an","zu"];
function ichForm(inf: any){ const pre = SEP.find(x => inf.startsWith(x) && inf.length > x.length + 3); const base = (pre ? inf.slice(pre.length) : inf).replace(/e?n$/, "e");
  return pre ? `${base} … ${pre}` : `${base} …`; }
const AUX = /\b(habe|hast|hat|haben|habt|bin|bist|ist|sind|seid)\b/i;
export function tenseTip(q: any, pick: any){ if (!pick || pick === q.a || typeof q.q !== "string") return "";
  const m = q.q.match(/^(.*?)___\s*[.!?]/); if (!m) return "";
  const aux = (m[1].match(AUX) || [])[1], a = q.a, p = String(pick);
  if (!aux || /\s/.test(a) || /\s/.test(p)) return "";
  const haben = /^ha/i.test(aux), auxInf = haben ? "haben" : "sein";
  const perf = `<b>${esc(aux)} … ${esc(a)}</b> is the <b>Perfekt</b> (past tense): a form of <b>${auxInf}</b> in position 2 and the <b>Partizip II</b> at the end.`;
  let msg: string;
  const inf = verbForms()[p.toLowerCase()];
  if (inf) msg = `${perf} <b>${esc(p)}</b> is the ${p.toLowerCase() === inf ? "infinitive" : "present-tense form"}, which doesn't go with ${esc(aux)} here.<br>Present: ich ${esc(ichForm(inf))} · Perfekt: ich ${haben ? "habe" : "bin"} … ${esc(a)}`;
  else if (/^ge/i.test(p) && !/^ge/i.test(a)){
    const pre = a.indexOf("ge") > 0 && p.slice(2) === a.slice(0, a.indexOf("ge")) + a.slice(a.indexOf("ge") + 2) ? a.slice(0, a.indexOf("ge")) : "";
    msg = pre ? `${perf} With a <b>trennbar</b> verb, <b>ge-</b> goes in the middle, after the prefix: ${esc(pre)}-<b>ge</b>-${esc(a.slice(pre.length + 2))}.`
              : `${perf} Verbs that start with <b>be-, ver-, er-, ent-, emp-, ge-, miss-, zer-</b> (and verbs ending in -ieren) get <b>no ge-</b>: ${esc(a)}.`; }
  else return "";
  return `<div class="tense">⏱️ <b>Tense tip</b><br>${msg}<br><span>Why Perfekt? In spoken German we talk about the past with haben/sein + Partizip II: Ich habe gestern Pizza gegessen.</span></div>`; }
/* simple drawn pictures for the preposition cards */
export function prepSvg(k: any){
  if (String(k).startsWith("ka:")) return catScene(String(k).slice(3));   // a missed question of the game Wo ist die Katze?
  const cat = (x: any, y: any, s = 40) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">🐈</text>`;
  const face = (x: any, y: any, s = 34) => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle">🐱</text>`;
  const box = (x: any, y = 84, w = 56, h = 46) => `<path d="M${x} ${y} l-9 -11 M${x + w} ${y} l9 -11" stroke="#8A5A2B" stroke-width="3" stroke-linecap="round"/><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#D9A066" stroke="#8A5A2B" stroke-width="2.5"/><path d="M${x + 8} ${y + 10} h${w - 16}" stroke="#B9824A" stroke-width="2"/>`;
  const table = `<rect x="40" y="80" width="120" height="9" rx="2" fill="#9C6B3F"/><rect x="48" y="89" width="7" height="41" fill="#8A5A2B"/><rect x="145" y="89" width="7" height="41" fill="#8A5A2B"/>`;
  const wall = `<rect x="0" y="0" width="200" height="130" fill="#EADFCB"/>`;
  const frame = (x: any, y: any, r = 0) => `<g transform="rotate(${r} ${x + 25} ${y + 20})"><rect x="${x}" y="${y}" width="50" height="40" fill="#BFE3F5" stroke="#8A5A2B" stroke-width="5"/><path d="M${x + 4} ${y + 36} l13 -16 l9 9 l8 -7 l12 14 z" fill="#4C9A5B"/><circle cx="${x + 38}" cy="${y + 11}" r="5" fill="#F2B705"/></g>`;
  const arrow = (d: any) => `<path d="${d}" stroke="#DC2F45" stroke-width="3.5" fill="none" stroke-dasharray="7 6" stroke-linecap="round"/>`;
  const head = (x: any, y: any, a: any) => `<path d="M0 0 L-11 -7 L-11 7 Z" fill="#DC2F45" transform="translate(${x} ${y}) rotate(${a})"/>`;
  const book = (x: any, y: any) => `<rect x="${x}" y="${y}" width="34" height="10" rx="2" fill="#2563EB"/><rect x="${x + 3}" y="${y + 2}" width="28" height="3" fill="#E6EEFF"/>`;
  const S: any = {
    in: face(100, 102) + box(72),
    auf: table + cat(100, 76),
    unter: table + cat(100, 127, 38),
    neben: box(52) + cat(146, 127),
    hinter: cat(100, 96, 44) + box(72),
    vor: box(82, 64, 56, 46) + cat(96, 140, 42),
    zwischen: box(14) + box(130) + cat(100, 127),
    ueber: table + `<path d="M100 0 V24" stroke="#555" stroke-width="2"/><path d="M80 46 L120 46 L110 24 L90 24 Z" fill="#F2B705" stroke="#B58700" stroke-width="2"/><circle cx="100" cy="49" r="5" fill="#FFF3B0"/><path d="M84 54 L74 66 M100 56 V70 M116 54 L126 66" stroke="#F2B705" stroke-width="2" stroke-linecap="round"/>`,
    an: wall + frame(75, 32),
    in_move: box(118) + cat(42, 62, 36) + arrow("M58 42 Q108 4 140 64") + head(141, 70, 70),
    book_move: table + book(26, 22) + arrow("M62 28 Q100 10 104 64") + head(104, 70, 88),
    book_on: table + book(83, 70),
    an_move: wall + frame(118, 74, 14) + `<rect x="62" y="22" width="50" height="40" fill="none" stroke="#8A5A2B" stroke-width="2" stroke-dasharray="5 5"/>` + arrow("M124 78 Q104 66 100 50") + head(98, 46, -110)
  };
  return `<svg viewBox="0 0 200 150" role="img" aria-hidden="true"><path d="M0 130 H200" stroke="#B8B2A6" stroke-width="2"/>${S[k] || ""}</svg>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ TRICK, ALL_TRICKS, tSay, tGo, tCard, trickQs, trickGroupQs, bDraw, bTap, bCheck });

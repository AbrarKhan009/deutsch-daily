import { WORDS } from "../content/parse";
import { PICTURES } from "../content/pics";
import { $, esc, shuffle } from "../core/dom";
import { label, sameMeaning } from "../core/lexicon";
import { native } from "../core/native";
import { speakDe } from "../core/speech";
import { S, ST, save } from "../core/state";
import { openSheet, toast } from "../core/ui";
import { withEx } from "./quiz/questions";
import { qz } from "./quiz/quiz";
import { expose, exposeVar } from "../core/bridge";
import { act } from "../core/act";

/* ---------- Picture quiz ----------
   Three question kinds built from content/pics.js:
   pw = picture → word, wp = word → picture, lp = listen → picture */
const PIC_ALL = PICTURES.trim().split("\n").map(l => { const [e, art, ...r] = l.trim().split(" ");
  const de = r.filter(x => !x.startsWith("#")).join(" ");
  return {e, name: art + " " + de, groups: r.filter(x => x.startsWith("#")), w: WORDS.find(w => w.type === "n" && w.art === art && w.de === de)}; });
const PIC_NAME: any = {};
 PIC_ALL.forEach(p => PIC_NAME[p.e] = p.name);
// Older phones don't have every emoji: draw each one and leave out those that look like the "missing character" box (or nothing)
let PIC_LIST: any = null;
export function pics(){ if (PIC_LIST) return PIC_LIST;
  let ok: any = () => true;
  try{ const c = document.createElement("canvas"); c.width = c.height = 32; const x = c.getContext("2d", {willReadFrequently:true});
    const draw = (s: any) => { x!.clearRect(0, 0, 32, 32); x!.font = "22px sans-serif"; x!.textBaseline = "top"; x!.fillText(s, 2, 4); return x!.getImageData(0, 0, 32, 32).data.join(); };
    const blank = draw(""), box = draw("\u{10FFFD}"); ok = (e: any) => { const d = draw(e.replace("️", "")), v = draw(e); return d !== blank && d !== box && v !== blank && v !== box; };
  }catch(e){}
  return PIC_LIST = PIC_ALL.filter(p => p.w && ok(p.e)); }
export const canSpeak = () => native ? !!native.speak : !!(window.speechSynthesis && window.SpeechSynthesisUtterance);
function picOthers(p: any, n: any){ const out = [];
  for (const x of shuffle(pics())){ if (x === p || [p, ...out].some(y => y.groups.some((g: any) => (x as any).groups.includes(g)) || sameMeaning((x as any).w.en, y.w.en))) continue;
    out.push(x); if (out.length >= n) break; }
  return out; }
function qPic(p: any, kind: any){ const all = shuffle([p, ...picOthers(p, 3)]), w = p.w, word = kind === "pw";
  return withEx(w, {key: kind + ":" + w.id, kind, wid: w.id, sub: ({pw:"What is this in German?", wp:"Which picture is it?", lp:"Listen and choose the picture"} as any)[kind],
    q: word ? p.e : label(w), options: all.map(x => word ? label(x.w) : x.e), a: word ? label(w) : p.e,
    explain: `${label(w)} = ${w.en}.${w.pl !== "–" && w.pl !== "PL" ? ` Plural: die ${w.pl}.` : ""}`}); }
// Pictures answered correctly once are skipped (setting “picSkip”, on by default), so the quiz keeps showing new ones
const picDone = (p: any) => !!(ST.picOk && ST.picOk[p.w.id]);
const picPool = () => S().picSkip ? pics().filter((p: any) => !picDone(p)) : pics();
export function picMark(q: any){ if (!q.wid) return; ST.picOk = ST.picOk || {}; if (!ST.picOk[q.wid]) ST.picOk[q.wid] = Date.now(); }
export function picQs(type: any, n: any){ const kinds = ({picword:["pw"], wordpic:["wp"], piclisten:["lp"]} as any)[type] || (canSpeak() ? ["pw", "wp", "lp"] : ["pw", "wp"]);
  return shuffle(picPool()).slice(0, n).map((p, i) => qPic(p, kinds[i % kinds.length])); }
/* ---------- display (used by the quiz screen in app.js) ---------- */
export const isPicQ = (q: any) => q.kind === "pw" || q.kind === "wp" || q.kind === "lp";
export const picOpts = (q: any) => q.kind === "wp" || q.kind === "lp";
export const optText = (q: any, o: any) => picOpts(q) && PIC_NAME[o] ? o + " " + PIC_NAME[o] : o;
    // in the answer box also name the picture
const picSay = () => speakDe(qz().qs[qz().i].q);
export function picQuestion(q: any){
  if (q.kind === "pw") return `<div class="picBig">${esc(q.q)}</div>`;
  if (q.kind === "lp") return "";   // the speaker sits under the pictures (picFoot), close to the thumb
  return `<div class="qq">${esc(q.q)}</div>`; }
/* picture answers sit low on the screen, near the thumb; under them: the speaker (listening) and room for the answer box */
export const picFoot = (q: any) => `<div class="picFoot">${q.kind === "lp" ? `<div class="picListen"><button class="spk big" ${act("click", ["picSay"])} aria-label="Listen again">🔊</button>
    <div id="picWord"><span class="link" ${act("click", ["picReveal"])}>Can't hear it? Show the word</span></div></div>` : ""}</div>`;
function picReveal(){ const b = $("#picWord"); if (b) b.innerHTML = `<b>${esc(qz().qs[qz().i].q)}</b>`; }
export function picAutoSay(){ if (qz().qs[qz().i].kind !== "lp" || qz().said === qz().i) return; qz().said = qz().i; if (canSpeak()) picSay(); else picReveal(); }
let PIC_CLEAR = false;
function picPicker(){ const row = (ico: any, t: any, d: any, type: any) => `<div class="item" ${act("click", ["closeSheet"], ["startQuiz", String(type)])}><div class="ico">${ico}</div><div class="grow"><div class="t">${t}</div><div class="d">${d}</div></div><span class="chev">›</span></div>`;
  const all = pics().length, done = pics().filter(picDone).length, left = picPool().length;
  PIC_CLEAR = false;
  openSheet(`<h3>🖼️ Picture quiz</h3><p class="sub">${all} everyday words with pictures${done ? ` · <b>${done} right ✓</b>` : ""}</p>
    <div class="bar" style="margin:8px 0 4px"><i style="width:${done * 100 / all}%"></i></div>
    <div class="set picSkip"><div class="l"><b>Skip pictures I got right</b><span>${S().picSkip ? `${left} pictures left to learn` : "All pictures can come again"}</span></div>
      <button class="sw ${S().picSkip ? "on" : ""}" ${act("click", ["picSkipToggle"])} aria-label="Skip pictures I got right"></button></div>
    ${left ? `<div class="list" style="margin-top:6px">
    ${row("🎲", "Mix all", "A bit of everything", "pics")}
    ${row("🔑", "Picture → word", "See a picture, choose the German word", "picword")}
    ${row("🔤", "Word → picture", "Read the word, choose the picture", "wordpic")}
    ${canSpeak() ? row("🔊", "Listen → picture", "Hear the word, choose the picture", "piclisten") : ""}</div>`
    : `<div class="empty" style="padding:16px 0"><div class="e">🎉</div>You got all ${all} pictures right! Start again, or turn off “Skip pictures I got right” to practise them all.</div>`}
    ${done ? `<button class="btn ghost full" id="picClr" style="margin-top:10px" ${act("click", ["picClear"])}>Start again – show all pictures as new</button>` : ""}`); }
function picSkipToggle(){ S().picSkip = !S().picSkip; save(); picPicker(); }
function picClear(){ const b = $("#picClr");
  if (!PIC_CLEAR){ PIC_CLEAR = true; if (b){ b.textContent = "Tap again to clear your ✓ for all pictures"; b.classList.add("warn"); } return; }
  ST.picOk = {}; save(); toast("Pictures start again"); picPicker(); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ PIC_ALL, pics, qPic, picPool, picQs, optText, picSay, picReveal, picPicker, picSkipToggle, picClear });
exposeVar("PIC_LIST", () => PIC_LIST, (v: any) => { PIC_LIST = v; });

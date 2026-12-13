import { esc } from "../core/dom";
import { CAT, GENDER, TYPE, W, relHtml } from "../core/lexicon";
import { cur, render } from "../core/router";
import { SFX } from "../core/sound";
import { ST, save } from "../core/state";
import { ICON, header, toast } from "../core/ui";
import { swCard, swList } from "./reading";
import { wdeRow, wexBox } from "./words";
import { expose } from "../core/bridge";
import { act, THIS } from "../core/act";

/* ---------- bookmarked words ---------- */
export function bmIds(){ return Object.keys(ST.bookmarks || {}).filter(id => W[id]).sort((a,b) => ST.bookmarks[b] - ST.bookmarks[a]); }
const isBm = (id: any) => !!(ST.bookmarks && ST.bookmarks[id]);
export function bmBtn(id: any){ return `<button class="bm ${isBm(id)?"on":""}" data-bm="${esc(id)}" ${act("click", ["stop"], ["toggleBm", THIS])} aria-label="Bookmark word">${ICON.star}</button>`; }
function toggleBm(btn: any){ const id = btn.dataset.bm;
  if (isBm(id)){ delete ST.bookmarks[id]; toast("Bookmark removed"); } else { ST.bookmarks[id] = Date.now(); toast("Word bookmarked ⭐"); SFX.pop(); }
  save(); document.querySelectorAll<HTMLElement>(`[data-bm="${CSS.escape(id)}"]`).forEach(b => b.classList.toggle("on", isBm(id)));
  if (cur().s === "bookmarks" && !isBm(id)) render(); }
// Bookmarks: filter by level (A1/A2/B1) and by word type; with "All types" the list is grouped by type
const BM_TYPES = [["n","Nouns"],["v","Verbs"],["a","Adjectives"],["d","Adverbs"],["p","Phrases"],["o","Small words"],["s","From stories"]];
const bmType = (w: any) => ["n","v","a","d","p"].includes(w.type) ? w.type : "o";
export let BM_SEL: any = null;
function bmSet(k: any, v: any){ const c = cur(); c[k] = v; if (k === "lv") c.ty = "all"; render(); }
export function vBookmarks(c: any){ const ids = bmIds(), sw = swList(), n = ids.length + sw.length;
  if (!n) return header("Bookmarked words") + `<div class="wrap"><div class="empty"><div class="e">⭐</div>No bookmarked words yet.<br>Tap the star on any word card – or on any word in a story – to save it here.</div></div>`;
  const lv = c.lv || "all", ty = c.ty || "all";
  const inLv = ids.filter(id => lv === "all" || W[id].lvl === lv), swLv = lv === "all" ? sw : [];
  const count = (k: any) => k === "s" ? swLv.length : inLv.filter(id => bmType(W[id]) === k).length;
  const lvCount = (l: any) => l === "all" ? n : ids.filter(id => W[id].lvl === l).length;
  const pick = ty === "all" ? inLv : ty === "s" ? [] : inLv.filter(id => bmType(W[id]) === ty);
  const swPick = ty === "all" || ty === "s" ? swLv : [];
  BM_SEL = pick;
  const tyName = (BM_TYPES.find(x => x[0] === ty) || [0, ""])[1];
  const segBtn = (v: any, l: any) => `<button class="${lv === v ? "on" : ""}" ${act("click", ["bmSet", "lv", String(v)])}>${l}<span class="bmN">${lvCount(v)}</span></button>`;
  const chip = (k: any, l: any, cnt: any) => `<button class="${ty === k ? "on" : ""}" ${act("click", ["bmSet", "ty", String(k)])}>${l} · ${cnt}</button>`;
  const groups = ty === "all" ? BM_TYPES.filter(([k]) => k !== "s").map(([k, l]) => [l, pick.filter(id => bmType(W[id]) === k)]).filter(g => g[1].length) : [[null, pick]];
  const label = `${lv === "all" ? "" : lv + " "}${ty === "all" ? "words" : (tyName as any).toLowerCase()}`;
  return header("Bookmarked words", `${n} word${n===1?"":"s"}`) + `<div class="wrap">
    <div class="seg bmLv">${segBtn("all", "All")}${segBtn("A1", "A1")}${segBtn("A2", "A2")}${segBtn("B1", "B1")}</div>
    <div class="chips bmTy">${chip("all", "All types", inLv.length + swLv.length)}${BM_TYPES.filter(([k]) => count(k)).map(([k, l]) => chip(k, l, count(k))).join("")}</div>
    ${pick.length ? `<button class="btn full" style="margin-bottom:12px" ${act("click", ["startQuiz", "bookmarks"])} ${pick.length<4?"disabled":""}>Quiz ${pick.length === ids.length ? "my bookmarks" : `these ${pick.length} ${label}`}${pick.length<4?" (needs 4 words)":""}</button>` : ""}
    ${groups.map(([l, g]) => (l ? `<div class="sec">${l} · ${g!.length}</div>` : "") + (g! as any).map((id: any) => bmCard(W[id])).join("")).join("")}
    ${swPick.length ? `<div class="sec">From the stories · ${swPick.length}</div>${swPick.map(swCard).join("")}` : ""}
    ${!pick.length && !swPick.length ? `<div class="empty"><div class="e">⭐</div>No ${label} bookmarked yet.</div>` : ""}</div>`; }
function bmCard(w: any){ const g = w.type === "n" ? (w.pl === "PL" ? " · plural only" : ` · ${(GENDER as any)[w.art]}`) : "";
  return `<div class="wcard ${w.type==="n"&&w.pl!=="PL"?"b-"+w.art:""}" data-id="${esc(w.id)}"><div class="wtop"><span class="lvl">${w.lvl}</span><span class="typ">${(TYPE as any)[w.type]}${g} · ${esc(CAT[w.cat].name)}</span>${bmBtn(w.id)}</div>
    ${wdeRow(w)}${w.type==="n"?`<div class="wpl">${w.pl==="PL"?"Only used in the plural":w.pl==="–"?"Plural: usually no plural":"Plural: die "+esc(w.pl)}</div>`:""}
    <div class="wen">${esc(w.en)}</div>${wexBox(w)}${relHtml(w)}</div>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ bmIds, isBm, toggleBm, bmSet });

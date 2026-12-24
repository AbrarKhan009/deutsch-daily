import { lbCard } from "../../cloud/leaderboard";
import { GRAMMAR_GROUPS, LESSONS } from "../../content/grammar";
import { esc } from "../../core/dom";
import { LESSON_TOPICS, hasLesson } from "../../core/lexicon";
import { ST } from "../../core/state";
import { ICON, openSheet } from "../../core/ui";
import { examCard } from "../exam";
import { gamesCard } from "../games/shared";
import { bmCount } from "../reading";
import { byMisses, missCount } from "./quiz";
import { srsDue, srsFill } from "../review";
import { expose } from "../../core/bridge";
import { type Call, act } from "../../core/act";

/* ---------- QUIZ HUB / SAVED / WRONG ---------- */
export function vQuizHub(){ return `<div class="top"><div class="hdr"><button class="iconBtn" ${act("click", ["appBack"])} aria-label="Back">${ICON.back}</button><h2>Quiz</h2></div><div class="sub">Practise with instant explanations</div></div><div class="wrap">${quizHubBody()}</div>`; }
function quizHubBody(){
  const row = (ico: any, t: any, d: any, call: Call) => `<div class="item" ${act("click", call)}><div class="ico">${ico}</div><div class="grow"><div class="t">${t}</div><div class="d">${d}</div></div><span class="chev">›</span></div>`;
  return gamesCard() + examCard() + lbCard() + `<div class="sigCard" ${act("click", ["startQuiz", "article"])} style="margin-top:12px"><div class="arts"><span class="c-der">der</span><span class="c-die">die</span><span class="c-das">das</span></div>
      <div style="font-weight:800;margin-top:4px">Article quiz</div><div class="sub">The #1 skill in German — guess the gender of each noun</div></div>
    <div class="card list" style="padding:4px 16px">
      ${row("🖼️","Picture quiz","See it, read it or hear it",["picPicker"])}
      ${row("🧠","Smart review",(n => n ? n + " learned word" + (n === 1 ? "" : "s") + " due today" : "Nothing due · learned words come back after 1, 3, 7, 30, 90 days")((srsFill(), srsDue().length)),["startQuiz", "review"])}
      ${row("🎲","Mixed quiz","Words + grammar + verbs",["startQuiz", "mixed"])}
      ${row("📚","Vocabulary quiz","Meanings, opposites, fill the gap",["startQuiz", "vocab"])}
      ${row("🔤","Word meanings","German → English and English → German",["startQuiz", "meaning"])}
      ${row("↔️","Opposites","groß ≠ klein",["startQuiz", "opp"])}
      ${row("✏️","Fill the gap","Complete real sentences",["startQuiz", "gap"])}
      ${row("⚡","Conjugation quiz","ich lerne, du lernst …",["startQuiz", "conj"])}
      ${row("🎯","Case quiz","Nominativ, Akkusativ, Dativ, Genitiv",["startQuiz", "group", "cases"])}
    </div>
    <div class="sec">Grammar by group</div><div class="card list" style="padding:4px 16px">${GRAMMAR_GROUPS.map(g => { const av = g.topics.filter(t => hasLesson(t.id));
      return row(g.icon, g.name, av.length ? `${av.length} quiz${av.length>1?"zes":""} ready` : "Coming soon", av.length ? ["groupPicker", g.id] : ["toast", "Coming soon"]); }).join("")}</div>
    <div class="sec">By topic</div><div class="card list" style="padding:4px 16px">${Object.keys(LESSONS).map(id => row("📝", esc(LESSON_TOPICS[id].title), esc(LESSON_TOPICS[id].ex), ["startQuiz", "lesson", id])).join("")}</div>`; }
function groupPicker(gid: any){ const g = GRAMMAR_GROUPS.find(x => x.id === gid);
  openSheet(`<h3>${g!.icon} ${g!.name}</h3><p class="sub">Pick a topic or mix them all</p><div class="list" style="margin-top:10px">
    <div class="item" ${act("click", ["closeSheet"], ["startQuiz", "group", String(gid)])}><div class="ico">🎲</div><div class="grow"><div class="t">Mix all</div><div class="d">Questions from every ready topic</div></div><span class="chev">›</span></div>
    ${g!.topics.map(t => hasLesson(t.id) ? `<div class="item" ${act("click", ["closeSheet"], ["startQuiz", "lesson", String(t.id)])}><div class="ico">📝</div><div class="grow"><div class="t">${esc(t.title)}</div><div class="d">${esc(t.ex)}</div></div><span class="chev">›</span></div>`
      : `<div class="item dis"><div class="ico">🔒</div><div class="grow"><div class="t">${esc(t.title)}</div><div class="d">Coming soon</div></div></div>`).join("")}</div>`); }
export function qListTab(kind: any){ const L = (ST as any)[kind];
  if (kind === "saved"){ const n = bmCount();
    const bmRow = `<div class="card" style="cursor:pointer;margin-top:12px" ${act("click", ["go", "bookmarks"])}><div class="row"><div class="ico">⭐</div><div class="grow"><div style="font-weight:800">Bookmarked words</div><div class="sub">${n} word${n===1?"":"s"}${n>=4?" · tap to review or quiz":""}</div></div><span class="chev">›</span></div></div>
      <div class="sec">Saved questions</div>`;
    if (!L.length) return bmRow + `<div class="empty" style="padding-top:16px"><div class="e">❔</div>No saved questions yet.<br>Tap the star during a quiz to save one.</div>`;
    return bmRow + savedList(kind, L); }
  return savedList(kind, L); }
function savedList(kind: any, L: any){
  if (!L.length) return kind === "saved" ? `<div class="empty"><div class="e">⭐</div>No saved questions yet.<br>Tap the star during a quiz to save one.</div>`
    : `<div class="empty"><div class="e">🎯</div>No wrong answers — great!<br>Questions you miss will appear here.</div>`;
  if (kind === "wrong") return wrongList(L);
  return `<button class="btn full" style="margin:12px 0" ${act("click", ["startQuiz", String(kind)])}>Practice all (${L.length})</button>
    <div class="card" style="padding:4px 16px">${L.map((q: any, i: any) => `<div class="qitem"><div class="grow"><div class="t">${esc(q.q)}</div><div class="d">✓ ${esc(q.a)}</div><div class="sub" style="font-size:.8rem">${esc(q.sub)}</div></div>
      <button class="iconBtn" style="width:34px;height:34px" ${act("click", ["ST.saved.splice", i, 1], ["save"], ["render"])} aria-label="Remove">${ICON.close}</button></div>`).join("")}</div>
    ${kind==="wrong"?`<p class="sub" style="text-align:center">Answer a question correctly to remove it from this list.</p>`:""}`; }
/* the mistakes made more than once come first, with how often; story and exam questions can open their text */
const SRC_LINK: Record<string, string> = {story: "Open the story ›", exset: "Open the task ›", chat: "Open the chat ›"};
function wrongList(L: { key: string; q: string; a: string; sub: string; src?: { s: string } | null }[]){
  const all = byMisses(L), top = all.filter(q => missCount(q.key) >= 2), rest = all.filter(q => missCount(q.key) < 2);
  const row = (q: typeof L[number]) => { const n = missCount(q.key);
    return `<div class="qitem${n >= 2 ? " mxTop" : ""}"><div class="grow"><div class="t">${esc(q.q)}</div><div class="d">✓ ${esc(q.a)}</div><div class="sub" style="font-size:.8rem">${esc(q.sub)}</div>
      ${q.src && SRC_LINK[q.src.s] ? `<span class="link" style="font-size:.85rem" ${act("click", ["go", q.src.s, q.src])}>${SRC_LINK[q.src.s]}</span>` : ""}</div>
      <span class="mxN" title="Wrong ${n} ${n === 1 ? "time" : "times"}">✗ ${n}×</span>
      <button class="iconBtn" style="width:34px;height:34px" ${act("click", ["dropWrong", q.key], ["save"], ["render"])} aria-label="Remove">${ICON.close}</button></div>`; };
  return `<button class="btn full" style="margin:12px 0" ${act("click", ["startQuiz", "wrong"])}>Practice all (${L.length})</button>
    ${top.length ? `<div class="sec">🎯 Focus on these first</div><p class="sub mxSub">You got these wrong more than once, the most often at the top. They also come first when you practise.</p>
      <div class="card mxList" style="padding:4px 16px">${top.map(row).join("")}</div>` : ""}
    ${rest.length ? `${top.length ? `<div class="sec">Other mistakes</div>` : ""}<div class="card" style="padding:4px 16px">${rest.map(row).join("")}</div>` : ""}
    <p class="sub" style="text-align:center">Answer a question correctly to remove it from this list. ✗ 3× = you got it wrong 3 times.</p>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ groupPicker });

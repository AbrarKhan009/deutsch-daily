import { lbAskCard, lbCard } from "../cloud/leaderboard";
import { GRAMMAR_GROUPS } from "../content/grammar";
import { WORDS } from "../content/parse";
import { CATEGORIES } from "../content/words";
import { APP, LOGO_SVG } from "../core/config";
import { esc } from "../core/dom";
import { hasLesson, isLearned, learnedCount, todayWords } from "../core/lexicon";
import { S, ST } from "../core/state";
import { streak } from "../core/streak";
import { bmIds } from "./bookmarks";
import { dictBar } from "./dictionary";
import { examCard } from "./exam";
import { gamesCard } from "./games/shared";
import { funCard, wotdCard } from "./progress";
import { qListTab } from "./quiz/hub";
import { lsDone } from "./quiz/quiz";
import { readingCard } from "./reading";
import { remCard, reviewCard } from "./review";
import { prepEntry, tipCard, tricksEntry } from "./tricks";
import { wnCard } from "./whatsnew";
import { talkCard } from "./talk";
import { expose } from "../core/bridge";
import { act } from "../core/act";
import { cur, render } from "../core/router";

/* ---------- HOME ---------- */
function greeting(){ const h = new Date().getHours(), n = ST.profile && ST.profile.name ? ", " + esc(ST.profile.name) : ""; return (h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend") + n + "!"; }
export function vHome(c: any){
  // Quiz has its own place in the bottom bar, so Home shows only Learn and the two personal lists
  const tabs = [["learn","Learn"],["saved","Saved",ST.saved.length + bmIds().length],["wrong","Wrong",ST.wrong.length]];
  const body = c.tab === "saved" ? qListTab("saved") : c.tab === "wrong" ? qListTab("wrong") : learnTab();
  return `<div class="top"><div class="row"><div class="grow"><h1><svg class="logo" viewBox="28 26 146 160">${LOGO_SVG.replace(/font-family="J"/g,'font-family="Plus Jakarta Sans"')}</svg>${APP.name}</h1><div class="sub">${greeting()} Ready to learn?</div></div>
    <button class="chip skChip" ${act("click", ["streakSheet"])} aria-label="Your streak">🔥 ${streak()} day${streak()===1?"":"s"}</button></div>
    <div class="tabs">${tabs.map(([k,l,n]) => `<button class="tab ${c.tab===k?"on":""}" ${act("click", ["homeTab", k])}>${l}${n?`<span class="cnt">${n}</span>`:""}</button>`).join("")}</div></div>
    <div class="wrap">${body}</div>`; }
export function todayCard(){ const ids = todayWords(); const done = ids.filter(isLearned).length; if (ids.length && done >= ids.length) return "";   // all learned: make room
  const p = Math.round(done*100/Math.max(1, ids.length));
  return `<div class="hero"><div class="flag"></div><div class="row"><div class="grow"><h3>Today's words</h3><p>${done} of ${ids.length} learned · daily goal ${S().daily}</p></div>
    <div class="ring" style="--p:${p}"><b>${p}%</b></div></div>
    <button class="btn gold full" ${act("click", ["go", "today"])}>${done >= ids.length && ids.length ? "Review today's words" : done ? "Continue" : "Start learning"}</button></div>`; }
function learnTab(){
  const total = WORDS.length, n = learnedCount();
  // the main action (today's words) comes first, so it is visible without scrolling
  let h = wnCard() + todayCard() + dictBar() + funCard() + remCard() + lbAskCard() + lbCard() + gamesCard() + talkCard() + (S().hWotd ? wotdCard() : "") + (S().hTip ? tipCard() : "") + (S().hExam ? examCard() : "") + `<div class="sec" style="margin-top:12px">Vocabulary</div>` + reviewCard() +
    `<div class="card" ${act("click", ["navTo", "words"])} style="cursor:pointer"><div class="row"><div class="ico">📚</div><div class="grow"><div style="font-weight:800">All words & categories</div>
    <div class="sub">${n} of ${total} learned · ${CATEGORIES.length} categories</div><div class="bar" style="margin-top:8px"><i style="width:${n*100/total}%"></i></div></div><span class="chev">›</span></div></div>`;
  h += readingCard() + `<div class="sec">Grammar</div>` + tricksEntry() + prepEntry() + groupCards();
  return h; }
export function groupCards(){ return GRAMMAR_GROUPS.map(g => { const av = g.topics.filter(t => hasLesson(t.id)).length;
  return `<div class="card" style="cursor:pointer;padding:6px 16px" ${act("click", ["go", "group", {id: String(g.id)}])}><div class="list"><div class="item" style="border:0">
    <div class="ico">${g.icon}</div><div class="grow"><div class="t">${g.name}</div><div class="d">${g.topics.length} topics${av?` · ${av} ready`:" · coming soon"}${av ? ` · <span class="${g.topics.filter(t => lsDone(t.id)).length === av ? "okTxt" : ""}">${g.topics.filter(t => lsDone(t.id)).length} done</span>` : ""}</div>
    <div class="gEx">${esc(g.topics[0].ex)}</div></div><span class="chev">›</span></div></div></div>`; }).join(""); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const homeTab = (k: string) => { cur().tab = k; render(true); };
expose({ greeting, homeTab });

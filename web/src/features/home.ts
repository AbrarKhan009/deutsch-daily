import { lbAskCard, lbCard } from "../cloud/leaderboard";
import { GRAMMAR_GROUPS } from "../content/grammar";
import { WORDS } from "../content/parse";
import { progressStats } from "./settings";
import { header } from "../core/ui";
import { APP, LOGO_SVG } from "../core/config";
import { esc } from "../core/dom";
import { hasLesson, isLearned, learnedCount, todayWords } from "../core/lexicon";
import { S, ST } from "../core/state";
import { streak } from "../core/streak";
import { ico, objects } from "./homeArt";
import { examCard } from "./exam";
import { gamesCard } from "./games/shared";
import { funCard, wotdCard } from "./progress";
import { qListTab } from "./quiz/hub";
import { lsDone } from "./quiz/quiz";
import { readingCard, bmCount } from "./reading";
import { remCard, reviewCard, srsDue, srsFill } from "./review";
import { tipCard } from "./tricks";
import { wnCard, hasNews } from "./whatsnew";
import { hotelCount } from "./hotel";
import { talkCard } from "./talk";
import { expose } from "../core/bridge";
import { act } from "../core/act";
import { cur, render } from "../core/router";

/* ---------- HOME ---------- */
function greeting(){ const h = new Date().getHours(), n = ST.profile && ST.profile.name ? ", " + esc(ST.profile.name) : ""; return (h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend") + n + "!"; }

function button(key:string, body:string, style:string, name:string){
  const action = key === "words" || key === "grammar" ? act("click",["navTo",key]) :
    key === "streak" ? act("click",["streakSheet"]) :
    key === "review" && srsDue().length ? act("click",["startQuiz","review"]) : act("click",["go", key]);
  return `<button class="${style}" aria-label="${esc(name)}" ${action}>${body}</button>`;
}
const group = (body:string) => `<div class="group55">${body}</div>`;
const label = (title:string) => `<h3 class="label55">${title}</h3>`;
function row(key:string,title:string,count=""){
  return button(key,`<span class="ic55 ${key}55">${ico(key)}</span><span class="txt55">${title}</span><b>${count}</b>${ico("next")}`,"row55",title+" "+count);
}
function toolbar(){
  const update = hasNews();
  const logo='<svg class="logo55" viewBox="28 26 146 160" aria-hidden="true">'+LOGO_SVG.replace(/font-family="J"/g,'font-family="Plus Jakarta Sans"')+'</svg>'
  const n = bmCount();
  const badge = n ? `<em>${n>99?"99+":n}</em>` : "";
  return `<div class="top55">${logo}<strong>${APP.name}</strong>
    ${button("streak","🔥 "+streak(),"day55 skChip","Your streak, "+streak()+" days")}
    ${update ? button("whatsnew",ico("news")+"<i></i>","round55","What’s new") : ""}
    ${button("bookmarks",ico("bookmarks")+badge,"round55 stars55","Bookmarked words ("+n+")")}
    ${button("dict",ico("dict"),"round55","Search dictionary")}</div>`;
}
export function vHome(c: {tab?:string}){
  if (c.tab === "wrong") return vWrong();
  if (c.tab === "saved") return vSaved();
  srsFill();
  const more = S().hWotd || S().hTip || S().hExam ? row("extras","Daily extras") : "";
  return '<div class="study55">'+toolbar()+gridHome(srsDue().length,more)+'</div>'+remCard();
}
function gridHome(due:number,more:string){
 const ids=todayWords(),x=ids.filter(isLearned).length,done=x===ids.length
 const dest=done?due?'review':'reading':'today'
 const action=done?due?'Review':'Stories':x?'Continue':'Start'
 const title=done?'Daily goal met':'Today’s words'
 const tiles = [
   ["words","Words"], ["grammar","Grammar"], ["talk","Speak"],
   ["reading","Read & listen"], ["games","Games"], ["exam","Exam prep"]
 ] as const;
 const grid = tiles.map(([key,name],i) =>
   button(key,`<span class="ic55">${objects(i)}</span><span>${name}</span>`,"tile55",name)
 ).join("");
 const review = group(row("review","Smart review",due+" due")+row("wrong","Mistakes",String(ST.wrong.length))+(S().hHotel ? row("hotel","Hotel job",hotelCount()) : "")+more);
 return `<div class="minimal55"><span>${title}</span><strong>${x} / ${ids.length}</strong></div>
   <div class="segments55" aria-hidden="true">${ids.map((_,i)=>`<i class="${i<x?"full55":""}"></i>`).join("")}</div>
   ${button(dest,action+ico("arrow"),"primary55",action)}${label("Activities")}
   <div class="grid55">${grid}</div>${review}`;
}

function page(title:string,body:string){ return header(title) + `<div class="wrap">${body}</div>`; }
export function vWrong(){ return page("Mistakes",qListTab("wrong")); }
export function vSaved(){ return page("Saved",qListTab("saved")); }
export function vGames(){ return page("Games",gamesCard()); }
export function vExtras(){
  return page("Daily extras",(S().hWotd?wotdCard():"") + (S().hTip?tipCard():"") + (S().hExam?examCard():"") + row("settings","Choose daily extras"));
}
export function vReview(){
  return page("Smart review",(reviewCard() || '<p>No words due today. Learn a word to start its review schedule.</p>') + row("today","Today’s words") + row("learned","Learned words"));
}
export function vPractice(){
  return page("Practice",group(row("quizhub","Quizzes")+row("wrong","Mistakes",String(ST.wrong.length))+row("games","Games")+row("exam","Exam prep")+row("hotel","Hotel job",hotelCount())) + (reviewCard() || row("review","Smart review")) + talkCard() + readingCard());
}
export function vMe(){
  const links = row("learned","Learned words",learnedCount()+" / "+WORDS.length)+row("badges","Badges")+row("saved","Saved")+row("whatsnew","What’s new");
  return page("My progress",`<h3>${greeting()}</h3><div class="card">${progressStats()}</div>` + funCard() + lbAskCard() + lbCard() + group(links) + wnCard());
}
export function todayCard(){ const ids = todayWords(); const done = ids.filter(isLearned).length; if (ids.length && done >= ids.length) return "";   // all learned: make room
  const p = Math.round(done*100/Math.max(1, ids.length));
  return `<div class="hero"><div class="flag"></div><div class="row"><div class="grow"><h3>Today's words</h3><p>${done} of ${ids.length} learned · daily goal ${S().daily}</p></div>
    <div class="ring" style="--p:${p}"><b>${p}%</b></div></div>
    <button class="btn gold full" ${act("click", ["go", "today"])}>${done >= ids.length && ids.length ? "Review today's words" : done ? "Continue" : "Start learning"}</button></div>`; }
export function groupCards(){ return GRAMMAR_GROUPS.map(g => { const av = g.topics.filter(t => hasLesson(t.id)).length;
  return `<div class="card" style="cursor:pointer;padding:6px 16px" ${act("click", ["go", "group", {id: String(g.id)}])}><div class="list"><div class="item" style="border:0">
    <div class="ico">${g.icon}</div><div class="grow"><div class="t">${g.name}</div><div class="d">${g.topics.length} topics${av?` · ${av} ready`:" · coming soon"}${av ? ` · <span class="${g.topics.filter(t => lsDone(t.id)).length === av ? "okTxt" : ""}">${g.topics.filter(t => lsDone(t.id)).length} done</span>` : ""}</div>
    <div class="gEx">${esc(g.topics[0].ex)}</div></div><span class="chev">›</span></div></div></div>`; }).join(""); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const homeTab = (k: string) => { cur().tab = k; render(true); };
expose({ greeting, homeTab });

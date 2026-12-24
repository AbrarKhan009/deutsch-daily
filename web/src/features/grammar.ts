import { GRAMMAR_GROUPS, LESSONS } from "../content/grammar";
import { esc } from "../core/dom";
import { LESSON_TOPICS, artColor, hasLesson } from "../core/lexicon";
import { ICON, header } from "../core/ui";
import { groupCards } from "./home";
import { lsDone } from "./quiz/quiz";
import { prepEntry, tricksEntry } from "./tricks";
import { act } from "../core/act";

/* ---------- GRAMMAR ---------- */
export function vGrammar(){ return `<div class="top"><div class="hdr"><button class="iconBtn" ${act("click", ["appBack"])} aria-label="Back">${ICON.back}</button><h2>Grammar</h2></div><div class="sub">Clear rules with examples, then a short quiz</div></div><div class="wrap">${tricksEntry()}${prepEntry()}${groupCards()}</div>`; }
export function vGroup(c: any){ const g = GRAMMAR_GROUPS.find(x => x.id === c.id);
  return header(g!.name, `${g!.topics.length} topics`) + `<div class="wrap"><div class="card list" style="padding:4px 16px">${g!.topics.map(t => hasLesson(t.id)
    ? `<div class="item" ${act("click", ["go", "lesson", {id: String(t.id)}])}>${lsDone(t.id) ? `<div class="tNum ok lsTick">✓</div>` : ""}<div class="grow"><div class="t">${esc(t.title)}</div><div class="gEx">${esc(t.ex)}</div></div><span class="chev">›</span></div>`
    : `<div class="item dis"><div class="grow"><div class="t">${esc(t.title)}</div><div class="gEx">${esc(t.ex)}</div></div><span class="soon">SOON</span></div>`).join("")}</div></div>`; }
export function vLesson(c: any){ const t = LESSON_TOPICS[c.id], L = (LESSONS as any)[c.id];
  const tb = `<div class="tblWrap"><table class="tb"><tr>${L.table.head.map((h: any) => `<th>${h}</th>`).join("")}</tr>${L.table.rows.map((r: any) => `<tr>${r.map((x: any,i: any) => { const col = c.id === "articles" ? artColor : ((v: any) => v); return `<td>${i===0?`<b>${col(esc(x))}</b>`:col(esc(x))}</td>`; }).join("")}</tr>`).join("")}</table></div>`;
  const done = lsDone(c.id);
  return header(t.title) + `<div class="wrap lesson" style="padding-bottom:calc(90px + var(--navH, 0px))">${done ? `<div class="lsDoneBox">✓ Lesson learned · you can revise it any time (points are only given once)</div>` : ""}
    <div class="card"><h4>When to use</h4><p>${esc(L.when)}</p></div>
    <div class="card"><h4>Forms</h4>${tb}${L.formula?`<p style="margin-top:12px;font-size:.92rem">${esc(L.formula)}</p>`:""}</div>
    ${L.rules?`<div class="card"><h4>Gender hints</h4>${L.rules.map((r: any) => `<div class="rule"><div class="k c-${r[0]}">${r[0]}</div><div class="v">${esc(r[1])}<i>${esc(r[2])}</i></div></div>`).join("")}</div>`:""}
    <div class="card"><h4>Examples</h4>${L.examples.map((e: any) => `<div class="ex"><div class="a">${esc(e[0])}</div><div class="b">${esc(e[1])}</div></div>`).join("")}</div>
    <div class="tip"><b>💡 Remember</b>${esc(L.remember)}</div>
    <div class="card mist"><h4>Common mistake</h4><div class="w">✗ ${esc(L.mistake.wrong)}</div><div class="r">✓ ${esc(L.mistake.right)}</div><div class="y">${esc(L.mistake.why)}</div></div>
    </div><div class="sticky"><button class="btn full" ${act("click", ["startQuiz", "lesson", String(c.id)])}>${done ? "Revise quiz" : "Start Quiz"} · ${L.quiz.length} questions</button></div>`; }

import { addXP } from "./points";
import { SFX } from "./sound";
import { ST, dayKey, save, todayStr } from "./state";
import { confetti, openSheet } from "./ui";
import { expose } from "./bridge";
import { act } from "./act";

export const cnt = () => (ST.cnt = ST.cnt || {});
// time of day and coming back: noted whenever the learner learns (markDay)
function noteLearnTime(){ const h = new Date().getHours(), c = cnt();
  if (h >= 22 && !c.night){ c.night = 1; } if (h >= 4 && h < 7 && !c.early){ c.early = 1; }
  const d = todayStr(); if (!c.since || d < c.since) c.since = ST.days.length ? [...ST.days].sort()[0] : d;
  if (!ST.days.includes(d) && ST.days.length){ const last = [...ST.days].sort().pop(); if (((new Date(d + "T12:00:00") as any) - (new Date(last + "T12:00:00") as any)) / 864e5 >= 8) c.comeback = 1; } }
/* ---------- progress ---------- */
export function markDay(){ const d = todayStr(); noteLearnTime(); if (!ST.days.includes(d)){ ST.days.push(d); if (ST.days.length > 400) ST.days = ST.days.slice(-400); save(); checkStreakBonus(); } }
// Every full week of the streak (7, 14, 21 … days in a row) gives a bonus, once per day
export const STREAK_BONUS = 1000;
export function checkStreakBonus(){ const s = streak(), d = todayStr(); ST.bonus = ST.bonus || {};
  if (s > 0 && s % 7 === 0 && ST.days.includes(d) && !ST.bonus[d]){ ST.bonus[d] = s; addXP(STREAK_BONUS); save(); setTimeout(() => streakBonusSheet(s), 900); } }
export function bestStreak(){ const ds = [...new Set(ST.days)].sort(); let best = 0, run = 0, prev = null;
  for (const k of ds){ const t = new Date(k + "T12:00:00"); run = prev && Math.round(((t as any) - (prev as any)) / 864e5) === 1 ? run + 1 : 1; prev = t; best = Math.max(best, run); }
  return Math.max(best, streak()); }
function streakSheet(){ const s = streak(), today = ST.days.includes(todayStr()), set = new Set(ST.days);
  const inWeek = s % 7 === 0 && s > 0 && today ? 7 : s % 7, left = 7 - inWeek;
  const dots = Array.from({length: 7}, (_, i) => `<span class="skDot ${i < inWeek ? "on" : ""}">${i === 6 ? "🎁" : i + 1}</span>`).join("");
  const cells = Array.from({length: 28}, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 27 + i); const k = dayKey(d);
    return `<span class="skDay ${set.has(k) ? "on" : ""} ${k === todayStr() ? "today" : ""}" title="${k}">${set.has(k) ? (ST.freezes && ST.freezes[k] ? "❄️" : "🔥") : d.getDate()}</span>`; }).join("");
  const bonuses = Object.keys(ST.bonus || {}).length;
  openSheet(`<div class="skTop"><div class="skFire">🔥</div><div><div class="skNum">${s} day${s === 1 ? "" : "s"}</div><div class="sub">${s ? "in a row — keep it going!" : "Start your streak today"}</div></div></div>
    <div class="card skCard"><div style="font-weight:800">${inWeek === 7 ? "🎉 Week complete! +" + STREAK_BONUS + " bonus points" : `${left} more day${left === 1 ? "" : "s"} to a +${STREAK_BONUS} points bonus`}</div>
      <div class="skDots">${dots}</div><div class="sub" style="font-size:.8rem">Every 7 days in a row (day 7, 14, 21 …) gives +${STREAK_BONUS} points.</div></div>
    ${today ? "" : `<div class="tip" style="margin:10px 0 0"><b>Keep your streak!</b>Open the app and learn something today, or your streak starts again at 0.</div>`}
    <div class="skCal">${[0, 1, 2, 3, 4, 5, 6].map(i => { const d = new Date(); d.setDate(d.getDate() - 27 + i); return `<b>${["Su","Mo","Tu","We","Th","Fr","Sa"][d.getDay()]}</b>`; }).join("")}${cells}</div>
    <div class="stats" style="margin-top:12px"><div class="stat"><b>${bestStreak()}</b><span>Best streak</span></div><div class="stat"><b>${bonuses}</b><span>Week bonuses</span></div></div>
    <button class="btn full" style="margin-top:12px" ${act("click", ["closeSheet"], ["startQuiz", "mixed"])}>Practise now</button>`); }
function streakBonusSheet(s: any){ SFX.celebrate(); confetti();
  openSheet(`<div style="text-align:center"><div style="font-size:3.4rem">🔥🎁</div><h3>${s}-day streak!</h3>
    <p class="sub">You learned ${s} days in a row. Here is your bonus:</p><div class="skBonus">+${STREAK_BONUS} points</div>
    <button class="btn full" style="margin-top:14px" ${act("click", ["closeSheet"])}>Great!</button></div>`); }
export function streak(){ const set = new Set(ST.days); let n = 0; const d = new Date();
  if (!set.has(todayStr())) d.setDate(d.getDate() - 1);
  for (;;){ const k = d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); if (set.has(k)){ n++; d.setDate(d.getDate()-1); } else break; }
  return n; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ cnt, noteLearnTime, markDay, checkStreakBonus, streakSheet, streak });

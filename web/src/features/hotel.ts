import { HOTEL_HARD } from "../content/hotel_pairs";
import { HOTEL_WRITE, type HotelTask } from "../content/hotel_write";
import { READING } from "../content/reading";
import { TALK } from "../content/talk";
import { act } from "../core/act";
import { expose } from "../core/bridge";
import { esc } from "../core/dom";
import { CAT, isLearned } from "../core/lexicon";
import { cur } from "../core/router";
import { S, ST } from "../core/state";
import { header } from "../core/ui";
import { HEAR_KINDS, hearAll, hearDone } from "./hear";
import { rdDone } from "./reading";

/* ---------- 🛎️ Hotel job: everything for work at a hotel reception on one page ----------
   Words, listening, speaking, reading and writing. The parts live in their own sections; this page only collects them and counts. */
type Part = "hear" | "talk" | "read" | "write";
interface Item { part: Part; hard?: boolean; lv: string; icon: string; title: string; en: string; done: boolean; tag: string; go: [string, Record<string, unknown>] }
const LV = ["A1", "A2", "B1"] as const;
const PARTS: readonly { id: Part; icon: string; title: string; sub: string; de: string }[] = [
  { id: "hear", icon: "🎧", title: "Listening trainer", de: "Hören", sub: "Write down names, dates, rooms, prices and phone numbers" },
  { id: "talk", icon: "🗣️", title: "Speaking", de: "Sprechen", sub: "You are at the reception and answer the guests" },
  { id: "read", icon: "📖", title: "Stories", de: "Lesen", sub: "A lost key, a wrong bill, an overbooked hotel …" },
  { id: "write", icon: "✍️", title: "Writing", de: "Schreiben", sub: "E-mails, notes and the handover book" }];
const hotelTask = (id: string): HotelTask | undefined => HOTEL_WRITE.find(x => x.id === id);
function items(part: Part): Item[] {
  if (part === "hear") return hearAll().map(({ id, lv }) => { const k = HEAR_KINDS.find(x => x.id === id)!, d = hearDone(id, lv); return { part, lv, icon: k.icon, title: k.title, en: k.en, done: !!d, tag: d ? `${d.ok}/${d.of}` : "", go: ["hear", { id, lv }] }; });
  if (part === "talk") return TALK.filter(c => c.sec === "rez").map(c => ({ part, hard: HOTEL_HARD.has(c.id), lv: c.lvl, icon: c.icon, title: c.title, en: c.en, done: !!ST.talk?.[c.id], tag: "", go: ["chat", { id: c.id }] }));
  if (part === "read") return READING.filter(r => /^h-/.test(r.id)).map(r => ({ part, hard: HOTEL_HARD.has(r.id), lv: r.lvl, icon: r.icon, title: r.title, en: r.en, done: !!rdDone(r.id), tag: "", go: ["story", { id: r.id }] }));
  return HOTEL_WRITE.map(t => ({ part, lv: t.lvl, icon: t.icon, title: t.title, en: t.en, done: !!ST.exam?.[t.id], tag: "", go: ["exwrite", { lv: "hotel", id: t.id }] })); }
const card = (x: Item): string => `<div class="card rdItem" ${act("click", ["go", ...x.go])}><div class="row"><div class="ico">${x.icon}</div><div class="grow"><div class="t">${esc(x.title)}</div><div class="sub">${esc(x.en)}</div></div>${x.done ? `<span class="rdDone">✓${x.tag ? " " + x.tag : ""}</span>` : `<span class="chev">›</span>`}</div></div>`;
/** The next open exercise: at the learner's level first, from the part where the least is done. */
function next(): Item | undefined { const lv = String(S().myLv), all = PARTS.map(p => items(p.id)), order = [lv, ...LV.filter(x => x > lv), ...LV.filter(x => x < lv)];
  for (const l of order){ const open = all.map(list => { const at = list.filter(x => x.lv === l); return { share: at.length ? at.filter(x => x.done).length / at.length : 1, first: at.find(x => !x.done) }; }).filter(x => x.first).sort((a, b) => a.share - b.share);
    if (open[0]) return open[0].first; }
  return undefined; }
export const hotelCount = (): string => { const all = PARTS.flatMap(p => items(p.id)); return `${all.filter(x => x.done).length} / ${all.length}`; };
const line = (icon: string, title: string, sub: string, n: number, of: number, go: [string, Record<string, unknown>?]): string => `<div class="card rdItem" ${act("click", ["go", ...go])}><div class="row"><div class="ico">${icon}</div><div class="grow"><div class="t">${title}</div><div class="sub">${sub}</div>
    <div class="bar hoBar"><i style="width:${of ? Math.round(n * 100 / of) : 0}%"></i></div></div><span class="hoN">${n}/${of}</span></div></div>`;
export function vHotel(): string { const words: string[] = CAT.hotel?.words || [], n = next(), p = n && PARTS.find(x => x.id === n.part)!;
  return header("🛎️ Hotel job", "Everything for work at a hotel reception") + `<div class="wrap">
    ${n && p ? `<div class="sec hoFirst">Next for you</div><div class="card rdItem hoNext" ${act("click", ["go", ...n.go])}><div class="row"><div class="ico">${n.icon}</div><div class="grow"><div class="t">${esc(n.title)}</div><div class="sub">${p.title} · ${n.lv}</div></div><span class="btn small gold">Start</span></div></div>`
      : `<div class="card rdEnd"><div class="rdScore">🎉 All done</div><div class="sub">Repeat the listening rounds: they are new every time.</div></div>`}
    <div class="sec">All exercises</div>
    ${line("🏨", "Words", "260 words and phrases for the reception".replace("260", String(words.length)), words.filter(id => isLearned(id)).length, words.length, ["category", { id: "hotel" }])}
    ${PARTS.map(x => { const l = items(x.id); return line(x.icon, x.title, x.sub, l.filter(i => i.done).length, l.length, x.id === "hear" ? ["hearlist"] : ["hotelpart", { id: x.id }]); }).join("")}
    <div class="card rdItem" ${act("click", ["go", "lobby"])}><div class="row"><div class="ico">🎮</div><div class="grow"><div class="t">Volle Lobby</div><div class="sub">The game: 15 guests are waiting, choose the polite answer</div></div><span class="chev">›</span></div></div>
    <div class="card rdItem" ${act("click", ["spellSheet"])}><div class="row"><div class="ico">🔤</div><div class="grow"><div class="t">Spelling table</div><div class="sub">A wie Anton: spell your name on the phone</div></div><span class="chev">›</span></div></div></div>`; }
export function vHotelPart(): string { const id = cur().id as unknown as Part, p = PARTS.find(x => x.id === id) || PARTS[2]!, l = items(p.id), hard = l.filter(x => x.hard);
  return header(`${p.icon} ${p.title}`, `Hotel job · ${l.filter(x => x.done).length} of ${l.length} done`) + `<div class="wrap">${LV.map(lv => { const at = l.filter(x => x.lv === lv && !x.hard); return at.length ? `<div class="sec">${lv}</div>${at.map(card).join("")}` : ""; }).join("")}
    ${hard.length ? `<div class="sec">🔥 Difficult situations · B1</div><p class="sub hoHard">Read the story first, then act it out. That way you know what to say when it happens.</p>${hard.map(card).join("")}` : ""}</div>`; }

/* ---------- ✍️ "Check my text": only what a computer can check for sure ---------- */
interface Found { ok: boolean; label: string; hint: string }
function hotelCheck(id: string, text: string): Found[] { const t = hotelTask(id); if (!t) return [];
  const out: Found[] = t.auto.map(([label, re, hint]) => ({ ok: re.test(text), label, hint })), words = (text.trim().match(/\S+/g) || []).length;
  out.push({ ok: words >= t.words * 0.7, label: `Length: ${words} words`, hint: `Write a little more, about ${t.words} words.` });
  const add = (bad: boolean, label: string, hint: string): void => { if (bad) out.push({ ok: false, label, hint }); };
  if (t.du) add(/\b(Ihnen|Sie (haben|sind|können|müssen)|können Sie|bestellen Sie|rufen Sie)\b/.test(text), "du, not Sie", "Colleagues usually say du: du hast, dir, dein.");
  else { add(/\b(du|dich|dir|dein(e[mnrs]?)?|euch|euer)\b/i.test(text), "Sie, not du", "To guests and to the boss: Sie, Ihnen, Ihr.");
    add(/(^|[^.!?:\n„"“]\s)(ihnen|können sie|haben sie|möchten sie|rufen sie|benutzen sie|auf ihren|für ihre?n?|in ihrem)\b/.test(text), "Capital letters", "If you mean the guest, write Sie, Ihnen, Ihr with a capital letter."); }
  const start = text.trim().split("\n").map(l => l.trim()).filter(Boolean)[1] || "";
  add(/,\s*$/.test(text.trim().split("\n")[0] || "") && /^(Vielen|Wir|Ich|Leider|Danke|Gern|Gerne|Es|Hier|In|Der|Die|Das|Unser|Heute|Herzlichen)\b/.test(start), "Small letter after the greeting", `After the comma you go on with a small letter: ${start.split(/\s/)[0]?.toLowerCase()} …`);
  add(/\bSehr geehrte Herr\b|\bLiebe Herr\b/.test(text), "Herr = der", "Write: Sehr geehrter Herr … / Lieber Herr …"); add(/\bSehr geehrter Frau\b|\bLieber Frau\b/.test(text), "Frau = die", "Write: Sehr geehrte Frau … / Liebe Frau …");
  return out; }
/** The extra parts of the writing screen for hotel tasks (features/exam.ts shows them). */
export function hotelPhrases(id: string): string { const t = hotelTask(id); return t ? `<div class="card"><div class="typ">Useful phrases</div>${t.phrases.map(([de, en]) => `<button class="hoPhr" ${act("click", ["speakDe", de])}><b>${esc(de)}</b><span>${esc(en)}</span></button>`).join("")}</div>` : ""; }
export function hotelResult(id: string, text: string): string { const l = hotelCheck(id, text), ok = l.filter(x => x.ok).length;
  return `<div class="card exItem" id="hoRes" role="status"><div class="typ">${ok} of ${l.length} found</div>${l.map(x => `<div class="hoRow ${x.ok ? "ok" : "bad"}"><b aria-hidden="true">${x.ok ? "✓" : "✗"}</b><span>${esc(x.label)}${x.ok ? "" : `<small>${esc(x.hint)}</small>`}</span></div>`).join("")}
    <p class="sub" style="margin:8px 0 0">The app checks these points only, not your whole grammar. Compare your text with the model answer too.</p></div>`; }
expose({ hotelCheck, hotelTask, hotelNext: next, hotelItems: items, HOTEL_WRITE });

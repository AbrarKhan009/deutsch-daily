import { APP } from "../core/config";
import { esc } from "../core/dom";
import { go, navTo, render } from "../core/router";
import { ST, save } from "../core/state";
import { header } from "../core/ui";
import { expose } from "../core/bridge";
import { act } from "../core/act";
import { toWrongList } from "./quiz/quiz";
import { CAT } from "../core/lexicon";

/* ---------- ✨ What's new: after an update, a news icon on Home, a card in Me and a page that lists the changes ----------
   The changelog of the last versions comes from release.json at build time (__CHANGELOG__), so it also works offline.
   A note can open the part of the app it is about: "go" in release.json holds one screen per note (or null).
   ST.flags.wnSeen = the newest version whose news this phone has seen (not synced: each phone gets its own card). */
interface Change { version: number; notes: string[]; go?: (string | null)[] }
const LOG: Change[] = __CHANGELOG__.filter((c: Change) => c.version <= APP.contentVersion);
// Screens a note may open. The bottom-bar tabs open with navTo, the others with go; "cat:hotel" opens one word section.
const TABS = ["words", "grammar", "quizhub", "settings"];
const SCREENS = new Set([...TABS, "practice", "me", "saved", "wrong", "talk", "reading", "exam", "dict", "rain", "pairs", "puzzle", "lobby", "zuglist", "fabrik", "uhr", "katze", "faelle", "tricks", "bookmarks", "leaderboard", "badges", "today", "hotel", "hearlist"]);
const seen = (): number => typeof ST.flags.wnSeen === "number" ? ST.flags.wnSeen : APP.contentVersion;

/** Runs once at start, before trackStart() writes the new version into flags.contentSeen.
    Coming from an older version shows the card; a new install has nothing new to show. */
export function wnInit(): void { const f = ST.flags;
  if (typeof f.wnSeen !== "number") f.wnSeen = typeof f.contentSeen === "number" && f.contentSeen < APP.contentVersion ? f.contentSeen : APP.contentVersion; }

export const hasNews = () => LOG.some(c => c.version > seen());
export function wnCard(): string { if (!hasNews()) return "";
  return `<div class="card wnCard"><div class="row" style="align-items:flex-start"><div class="ico">✨</div><div class="grow"><div style="font-weight:800">The app was updated</div>
    <div class="sub">See what is new in version ${APP.contentVersion} and where to find it.</div></div>
    <button class="iconBtn wnX" ${act("click", ["wnHide"])} aria-label="Hide">✕</button></div>
    <button class="btn gold full" style="margin-top:12px" ${act("click", ["go", "whatsnew"])}>Check what's new</button></div>`; }
function wnHide(): void { ST.flags.wnSeen = APP.contentVersion; save(); render(); }

export function vWhatsNew(c: { was?: number }): string {
  if (c.was === undefined) c.was = seen();   // kept on the screen, so "New" stays while it is open
  if (seen() !== APP.contentVersion){ ST.flags.wnSeen = APP.contentVersion; save(); }
  const was = c.was;
  const row = (n: string, to: string | null | undefined): string => `<div class="wnRow"><div class="grow">${esc(n)}</div>${to && canGo(to)
    ? `<button class="btn ghost small wnGo" ${act("click", ["wnGo", to])}>Show me ›</button>` : ""}</div>`;
  return header("✨ What's new", `Version ${APP.contentVersion} · ${APP.contentDate}`) + `<div class="wrap">
    ${LOG.map(ch => `<div class="card wnVer${ch.version > was ? " new" : ""}"><div class="row"><b class="grow">Version ${ch.version}</b>${ch.version > was ? `<span class="wnNew">New</span>` : ""}</div>
      ${ch.notes.map((n, i) => row(n, ch.go?.[i])).join("")}</div>`).join("")}
    <p class="dCredit">Older changes are on the website.</p></div>`; }
const canGo = (to: string): boolean => SCREENS.has(to) || (to.startsWith("cat:") && !!CAT[to.slice(4)]);
function wnGo(to: string): void { if (!canGo(to)) return;
  if (to.startsWith("cat:")){ go("category", {id: to.slice(4)}); return; }   // Back returns to What's new
  if (to === "wrong") toWrongList(); else if (TABS.includes(to)) navTo(to); else go(to); }
export const whatsNewRow = (): string => `<div class="set" ${act("click", ["go", "whatsnew"])} style="cursor:pointer"><div class="l"><b>What's new</b><span>The changes of the last updates</span></div><span class="chev">›</span></div>`;

// Reached by name from buttons (act()) or the end-to-end tests.
expose({ wnHide, wnGo, wnInit, WN_LOG: LOG });

import type { Screen } from "../types";
import { expose, exposeVar } from "./bridge";

/* ---------- router ---------- */
export let STACK: Screen[] = [{s:"home", tab:"learn"}];
export const cur = (): Screen => STACK[STACK.length - 1]!;
// Each screen remembers how far down it was scrolled, and each bottom-nav section keeps its own screens,
// so Back and switching sections bring you to the same place you left.
const NAV_KEEP: any = {};
const PLAY = ["quiz", "result", "rain", "pairs", "puzzle", "lobby", "zug", "fabrik", "uhr", "katze", "fall", "gameover"];
/** True in the middle of a quiz or a round of a game: nothing may pop up now. */
export const playing = (): boolean => ["quiz", "rain", "pairs", "puzzle", "lobby", "zug", "fabrik", "uhr", "katze", "fall"].includes(cur().s);
export function go(s: any, p={}){ cur().y = window.scrollY; STACK.push(Object.assign({s}, p)); render(true); }
export function restoreView(){ const y = cur().y || 0; render(); window.scrollTo(0, y); setTimeout(() => window.scrollTo(0, y), 80); }
export function back(){ if (STACK.length > 1){ STACK.pop(); restoreView(); return true; } return false; }
export function navTo(root: any){ const from = section(), to = root === "quizhub" ? "quiz" : root;
  cur().y = window.scrollY;
  if (from !== to){ NAV_KEEP[from] = STACK.filter(x => !PLAY.includes(x.s));   // a running quiz or game is not kept
    // Bookmarks and Today's words can be launched directly, outside the Words library.
    const saved = NAV_KEEP[to];
    if (to === "words" && saved && !saved.some((x: Screen) => x.s === "words")) delete NAV_KEEP[to];
    else if (saved && saved.length){ STACK = saved.slice(); if (section() === to){ restoreView(); return; } } }   // a copy: screens opened later must not change the saved list
  STACK = root === "home" ? [{s:"home", tab:"learn"}] : [{s:"home", tab:"learn"}, {s:root}]; render(true); }
export function section(){ for (let i = STACK.length - 1; i >= 0; i--){ const s = STACK[i].s;
    if (["words","category","today","learned","bookmarks"].includes(s)) return "words";
    if (["grammar","group","lesson","tricks","tgroup","trick"].includes(s)) return "grammar";
    if (["practice","saved","me"].includes(s)) return s;
    if (s === "quizhub") return "quiz"; if (s === "settings" || s === "admin") return "settings"; }
  return cur().tab === "quiz" ? "quiz" : "home"; }
export function setSTACK(v: any) { STACK = v; }
// Screens call render(); app.ts registers the function that draws the current screen (keeps core free of feature imports).
let renderer: (scrollTop?: number) => void = () => undefined;
export function setRenderer(f: any) { renderer = f; }
export function render(scrollTop?: any) { renderer(scrollTop); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ cur, go, restoreView, back, navTo, section, render });
exposeVar("STACK", () => STACK, (v: any) => { STACK = v; });

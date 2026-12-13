/* ---------- Buttons without inline JavaScript ----------
   The page's security rule (CSP) blocks onclick="…" code, so injected HTML can never run code.
   Instead a button gets act("click", ["startQuiz", "article"]) → data-on-click="<id>", and the id points to the
   calls kept here. Ids are random for each app start, so injected HTML can't point at them either.
   Call names are looked up on window (the same names the Android app and the tests use); "a.b" is window.a.b. */
import { expose } from "./bridge";

export const THIS = {}, EVENT = {}, VALUE = {}, CHECKED = {};   // replaced when the event happens: the element, the event, its value, its checked state
export type Call = readonly [string, ...unknown[]];
const TYPES = ["click", "input", "change", "keydown"] as const;
type EventType = (typeof TYPES)[number];
const CALLS = new Map<string, readonly Call[]>();
const PRE = Math.random().toString(36).slice(2, 8) + "_";
let N = 0;

export function act(type: EventType, ...calls: Call[]): string {
  if (CALLS.size > 20000) sweep();
  const id = PRE + (N++).toString(36);
  CALLS.set(id, calls);
  return `data-on-${type}="${id}"`;
}
// forget calls whose buttons are no longer on screen
function sweep(): void {
  const live = new Set<string>();
  TYPES.forEach(t => document.querySelectorAll(`[data-on-${t}]`).forEach(e => live.add(e.getAttribute(`data-on-${t}`) || "")));
  for (const k of CALLS.keys()) if (!live.has(k)) CALLS.delete(k);
}
function arg(a: unknown, el: Element, ev: Event): unknown {
  return a === THIS ? el : a === EVENT ? ev : a === VALUE ? (el as HTMLInputElement).value : a === CHECKED ? (el as HTMLInputElement).checked : a;
}
function run(c: Call, el: Element, ev: Event): void {
  const [name, ...args] = c;
  if (name === "stop") { ev.stopPropagation(); return; }
  let owner: unknown = window, fn: unknown = window;
  for (const part of name.split(".")) { owner = fn; fn = fn == null ? undefined : (fn as Record<string, unknown>)[part]; }
  if (typeof fn === "function") fn.apply(owner, args.map(a => arg(a, el, ev)));
}
// like onclick="…": every element on the event's way up runs its calls, until one stops the event
TYPES.forEach(t => document.addEventListener(t, ev => {
  for (const node of ev.composedPath()) {
    if (!(node instanceof Element)) continue;
    const id = node.getAttribute("data-on-" + t), calls = id ? CALLS.get(id) : undefined;
    if (!calls) continue;
    for (const c of calls) run(c, node, ev);
    if (ev.cancelBubble) break;
  }
}));

// the tests build buttons with it
expose({ act });

import { expose } from "./bridge";

/* ---------- helpers ---------- */
/** The element for a CSS selector; use only for elements that are on the page. */
export const $ = <T extends HTMLElement = HTMLInputElement>(s: string): T => document.querySelector<HTMLElement>(s) as T;
const ESC: Record<string, string> = {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"};
export const esc = (s: unknown): string => String(s).replace(/[&<>"']/g, c => ESC[c] ?? c);
export const shuffle = <T>(list: readonly T[]): T[] => { const a = list.slice(); for (let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ $, esc });

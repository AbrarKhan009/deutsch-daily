import { $, esc } from "./dom";
import { S, setS } from "./state";
import { expose } from "./bridge";
import { act } from "./act";

export const ICON = {
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  close:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  star:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>',
  home:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 10.5L12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/></svg>',
  words:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="4" y="3.5" width="16" height="17" rx="3"/><path d="M8 8.5h8M8 12.5h8M8 16.5h5"/></svg>',
  grammar:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5zM20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z"/></svg>',
  quiz:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><path d="M9.6 9.5a2.5 2.5 0 0 1 4.8 1c0 1.7-2.4 2-2.4 3.5M12 17h.01"/></svg>',
  settings:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/></svg>',
  linkedin:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M20.4 20.4h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.4V9h3.4v1.6h.1c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5zM5.3 7.4a2.1 2.1 0 1 1 0-4.2 2.1 2.1 0 0 1 0 4.2zM7.1 20.4H3.6V9h3.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z"/></svg>',
  github:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.3-3.1-.2-.4-.6-1.6 0-3.2 0 0 1-.3 3.4 1.2a11.5 11.5 0 0 1 6 0C17.3 4.6 18.3 5 18.3 5c.6 1.6.2 2.8.1 3.2.8.8 1.3 1.9 1.3 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3"/></svg>'};
/* ---------- confetti ---------- */
export function confetti(){ const c = document.createElement("canvas"); c.id = "confetti"; document.body.appendChild(c);
  const x = c.getContext("2d"), dpr = window.devicePixelRatio || 1; c.width = innerWidth*dpr; c.height = innerHeight*dpr; x!.scale(dpr, dpr);
  const cols = ["#F2B705","#2563EB","#DC2F45","#14955A","#1C2132","#FFD84D"];
  const P = Array.from({length:140}, () => ({x:innerWidth/2 + (Math.random()-.5)*80, y:innerHeight*.35, vx:(Math.random()-.5)*13, vy:-Math.random()*13-4,
    s:5+Math.random()*6, r:Math.random()*6, vr:(Math.random()-.5)*.4, c:cols[Math.floor(Math.random()*cols.length)]}));
  const t0 = performance.now();
  (function f(now){ const el = now - t0; x!.clearRect(0,0,innerWidth,innerHeight);
    P.forEach(p => { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      x!.save(); x!.translate(p.x, p.y); x!.rotate(p.r); x!.globalAlpha = Math.max(0, 1 - el/2400); x!.fillStyle = p.c; x!.fillRect(-p.s/2, -p.s/4, p.s, p.s/2); x!.restore(); });
    if (el < 2400) requestAnimationFrame(f); else c.remove(); })(t0); }
/* ---------- toast / sheet ---------- */
let TOAST_T: ReturnType<typeof setTimeout> | undefined;
export function toast(msg: any){ let t = $<HTMLElement>(".toast"); if (!t){ t = document.createElement("div"); t.className = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("show"); clearTimeout(TOAST_T); TOAST_T = setTimeout(() => t.classList.remove("show"), 2000); }
export let sheetOpen = false;
export function openSheet(html: any){ closeSheet(true);
  const s = document.createElement("div"); s.className = "scrim"; s.onclick = () => closeSheet();
  const sh = document.createElement("div"); sh.className = "sheet"; sh.innerHTML = '<div class="grab"></div>' + html;
  document.body.append(s, sh); requestAnimationFrame(() => { s.classList.add("show"); sh.classList.add("show"); }); sheetOpen = true; return sh; }
export function closeSheet(now?: any){ const s = $(".scrim"), sh = $(".sheet"); sheetOpen = false; if (!sh) return;
  if (now){ s?.remove(); sh.remove(); return; }
  s?.classList.remove("show"); sh.classList.remove("show"); setTimeout(() => { s?.remove(); sh.remove(); }, 250); }
export const header = (title: any, sub?: any) => `<div class="top"><div class="hdr"><button class="iconBtn" ${act("click", ["appBack"])} aria-label="Back">${ICON.back}</button><h2>${esc(title)}</h2></div>${sub?`<div class="sub" style="padding-left:48px">${sub}</div>`:""}</div>`;
/* ---------- SETTINGS ---------- */
export function sw(key: any, label: any, desc: any){ return `<div class="set"><div class="l"><b>${label}</b>${desc?`<span>${desc}</span>`:""}</div><button class="sw ${S()[key]?"on":""}" data-s="${key}" ${act("click", ["toggleS", String(key)])} aria-label="${label}"></button></div>`; }
export function seg(key: any, label: any, opts: any){ return `<div class="setBlock"><b>${label}</b><div class="seg">${opts.map(([v, l]: any) => `<button class="${String(S()[key])===String(v)?"on":""}" ${act("click", ["setS", String(key), v])}>${l}</button>`).join("")}</div></div>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const toggleS = (key: string) => setS(key, !S()[key]);
expose({ toast, closeSheet, toggleS });

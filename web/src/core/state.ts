import type { State } from "../types";
import { DEFAULTS, HOME_CARDS, KEY } from "./config";
import { learnedCount } from "./lexicon";
import { render } from "./router";
import { SFX } from "./sound";
import { applyTheme } from "./theme";
import { expose, exposeVar } from "./bridge";

export let ST: State;
export function load(){ try{ ST = JSON.parse(localStorage.getItem(KEY) || "{}") as State; }catch(e){ ST = {} as State; }
  // home screen cards (v36): off for new learners, on for people who already used the app (they had them before)
  if (ST.settings) for (const k of HOME_CARDS) if (ST.settings[k] === undefined) ST.settings[k] = true;
  for (const k in DEFAULTS) if ((ST as any)[k] === undefined) (ST as any)[k] = JSON.parse(JSON.stringify((DEFAULTS as any)[k]));
  for (const k in DEFAULTS.settings) if (ST.settings[k] === undefined) ST.settings[k] = (DEFAULTS.settings as any)[k]; }
// Another account signs in on this phone: start with empty progress (only the settings stay), then that account's online progress is added.
export function freshProgress(){ const keep = ST.settings, welcomed = ST.flags && ST.flags.welcomed; ST = {settings: keep} as State;
  for (const k in DEFAULTS) if ((ST as any)[k] === undefined) (ST as any)[k] = JSON.parse(JSON.stringify((DEFAULTS as any)[k]));
  Object.assign(ST.flags, {xpLv: Date.now(), bg40: 1}, welcomed ? {welcomed} : {}); ST.xp.base = 0; ST.settings.lbShow = false;
  try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} }
export function migrate(){ if (ST.settings.soundPack === "bubbly") ST.settings.soundPack = "gameshow";
  if (!ST.flags.xpLv) ST.flags.xpLv = Date.now();
  // Points for progress made before the leaderboard existed: 10 per learned word, about 40 per finished quiz
  if (ST.xp.base == null){ ST.xp.base = learnedCount() * 10 + (ST.quiz.taken || 0) * 40; save(); } }
export function weekStart(){ const d = new Date(); d.setDate(d.getDate() - (d.getDay() + 6) % 7);   // Monday of this week
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
export function save(){ try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} SAVE_HOOKS.forEach((f: any) => f()); }
export const S = () => ST.settings;
export const todayStr = () => { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); };
export const dayKey = (d: any) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
export function setS(k: any, v: any){ S()[k] = v; if (k === "myLv") ST.today = null; save(); if (["theme","text","colors"].includes(k)) applyTheme(); if (k === "sound" && v) SFX.pop(); if (k === "volume") SFX.right(); render(); }
// Run after every save (cloud sync, reminder schedule). Registered in main.ts.
const SAVE_HOOKS: any = [];
export function onSave(f: any) { SAVE_HOOKS.push(f); }

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ load, weekStart, save, S, todayStr, dayKey, setS });
exposeVar("ST", () => ST, (v: any) => { ST = v; });

import { APP, GOATCOUNTER } from "./config";
import { native } from "./native";
import { S, ST, save, todayStr } from "./state";

/* ---------- analytics (anonymous) ---------- */
function track(path: any){ if (!S().stats || !GOATCOUNTER || !native) return;
  try{ new Image().src = `https://${GOATCOUNTER}.goatcounter.com/count?p=${encodeURIComponent(path)}&t=${encodeURIComponent(path)}&rnd=${Math.random().toString(36).slice(2)}`; }catch(e){} }
export function trackStart(){ const f = ST.flags, d = todayStr();
  if (!f.installed){ f.installed = 1; track("/android/install"); }
  if (f.openDay !== d){ f.openDay = d; track("/android/daily-open"); }
  if (f.contentSeen !== APP.contentVersion){ f.contentSeen = APP.contentVersion; track("/android/content-v" + APP.contentVersion); }
  save(); }

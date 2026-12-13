import { native } from "./native";
import { S } from "./state";
import { expose } from "./bridge";

/* ---------- theme ---------- */
function systemDark(){ if (window.__systemDark !== undefined) return !!window.__systemDark; return matchMedia && matchMedia("(prefers-color-scheme: dark)").matches; }
export function applyTheme(){ const t = S().theme; const dark = t === "dark" || (t === "system" && systemDark());
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.classList.remove("ts-small","ts-large"); if (S().text !== "medium") document.documentElement.classList.add("ts-" + S().text);
  document.documentElement.classList.toggle("nocolor", !S().colors);
  if (native && native.setDark) try{ native.setDark(dark); }catch(e){} }
window.setSystemDark = (d: any) => { window.__systemDark = !!d; applyTheme(); };

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ applyTheme });

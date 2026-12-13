import type { NativeApp } from "../types";
import { expose } from "./bridge";

  // deutschdaily.goatcounter.com
export const native: NativeApp | null = window.AndroidApp || null;
export function appInfo(){ try{ if (native && native.appInfo) return JSON.parse(native.appInfo()); }catch(e){} return null; }
export function openUrl(u: any){ if (native && native.openUrl){ try{ native.openUrl(u); return; }catch(e){} } if (u.startsWith("mailto:")) location.href = u; else window.open(u, "_blank"); }

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ native, appInfo, openUrl });

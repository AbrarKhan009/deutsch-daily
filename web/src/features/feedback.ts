import { APP } from "../core/config";
import { FIREBASE, SES, token } from "../cloud/session";
import { docName, fsCommit, fsGetFields, fsVal } from "../cloud/sync";
import { $, esc } from "../core/dom";
import { appInfo, native, openUrl } from "../core/native";
import { SFX } from "../core/sound";
import { closeSheet, openSheet, toast } from "../core/ui";
import { expose, exposeVar } from "../core/bridge";
import { THIS, act } from "../core/act";

/* ---------- feedback (saved in Firebase) ---------- */
let FB = {type:"Suggestion"};
function feedbackSheet(){ openSheet(`<h3>Write feedback</h3><p class="sub">Your message goes straight to the developer.</p>
  <div class="chips">${["Suggestion","Problem","Content mistake","Other"].map(t => `<button class="${FB.type===t?"on":""}" ${act("click", ["fbType", t, THIS])}>${t}</button>`).join("")}</div>
  <textarea class="inp" id="fbMsg" maxlength="3000" placeholder="Your message…"></textarea>
  <input class="inp" id="fbName" maxlength="80" placeholder="Your name (optional)">
  <input class="inp" id="fbMail" type="email" maxlength="120" placeholder="Your email (optional, for a reply)">
  <div id="fbErr"></div><button class="btn full" id="fbSend" ${act("click", ["sendFeedback"])}>Send</button>`); }
function mailtoFallback(){ const m = $<HTMLInputElement>("#fbMsg") ? $<HTMLInputElement>("#fbMsg").value : "";
  const body = `${m}\n\n— ${$("#fbName")?.value || ""} ${$("#fbMail")?.value || ""}\n${APP.name} · content v${APP.contentVersion}`;
  openUrl(`mailto:${APP.feedbackTo}?subject=${encodeURIComponent(APP.name + " feedback: " + FB.type)}&body=${encodeURIComponent(body)}`); }
// Checked on this phone first (no network needed); the database rules enforce the same limits.
const FB_KEY = "dd_fb_sent";
const fbTimes = (): number[] => { try{ const a: unknown = JSON.parse(localStorage.getItem(FB_KEY) || "[]"); return Array.isArray(a) ? a.filter((t): t is number => typeof t === "number" && Date.now() - t < 864e5) : []; }catch(e){ return []; } };
function fbLimit(): string { const t = fbTimes();
  if (t.some(x => Date.now() - x < 60000)) return "please wait a minute before sending again.";
  return t.length >= 5 ? "you have sent 5 messages today. Please try again tomorrow, or use your email app." : ""; }
function fbSent(){ try{ localStorage.setItem(FB_KEY, JSON.stringify([...fbTimes(), Date.now()])); }catch(e){ /* storage full: no limit */ } }
/* Feedback is saved in Firebase (content v49+; before, it went through a form service whose key anyone could use).
   The database rules allow one message a minute and 5 in 24 hours per account. Learners without an account send it
   with a hidden anonymous account, made once on this phone. Only the developer can read the messages (Learner progress page). */
const FB_ANON = "dd_fb_anon";
const fsUrl = (path: string) => "https://firestore.googleapis.com/v1/" + docName(path);
async function fbAuth(): Promise<{uid: string, idToken: string}> {
  if (SES) return {uid: SES.uid, idToken: await token()};
  let a: {uid?: string, idToken?: string, rt?: string, rtBox?: string, exp?: number} | null;
  try{ a = JSON.parse(localStorage.getItem(FB_ANON) || "null"); }catch(e){ a = null; }
  const rt = a && (a.rt || (a.rtBox && native ? native.unseal?.(a.rtBox) : null));
  if (a && a.uid && a.idToken && Date.now() < (a.exp || 0)) return {uid: a.uid, idToken: a.idToken};
  let j: Record<string, string> | null = null;
  if (a && a.uid && rt){ const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, {method: "POST",
      headers: {"Content-Type": "application/x-www-form-urlencoded"}, body: "grant_type=refresh_token&refresh_token=" + encodeURIComponent(rt)});
    const k = await r.json().catch(() => ({}));
    if (r.ok) j = {localId: k.user_id, idToken: k.id_token, refreshToken: k.refresh_token, expiresIn: k.expires_in}; }
  if (!j){ const r = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${FIREBASE.apiKey}`, {method: "POST",
      headers: {"Content-Type": "application/json"}, body: JSON.stringify({returnSecureToken: true})});
    const k = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(/ADMIN_ONLY|OPERATION_NOT_ALLOWED/.test((k.error && k.error.message) || "") ? "feedback isn't switched on yet." : "server error " + r.status);
    j = k; }
  const box = j!.refreshToken && native ? native.seal?.(j!.refreshToken) : null;
  const keep = {uid: j!.localId, idToken: j!.idToken, exp: Date.now() + (parseInt(j!.expiresIn || "3600", 10) - 60) * 1000, ...(box ? {rtBox: box} : {rt: j!.refreshToken})};
  try{ localStorage.setItem(FB_ANON, JSON.stringify(keep)); }catch(e){ /* no storage: a new anonymous account next time */ }
  return {uid: keep.uid!, idToken: keep.idToken!}; }
/** Saves the message with the next step of this account's counter; returns "" or why it was not sent. */
async function fbSave(msg: string, name: string, mail: string): Promise<string> {
  const {uid, idToken} = await fbAuth(), h = {"Content-Type": "application/json", Authorization: "Bearer " + idToken};
  const m = await fsGetFields(fsUrl("fbmeta/" + uid), h);
  const n = m ? Number(m.n) || 0 : 0, w = m ? Number(m.w) || 1 : 1;
  if (m && Date.now() - (Number(m.last) || 0) < 60000) return "please wait a minute before sending again.";
  const fresh = !!m && n >= 5;   // a new 24-hour window
  if (fresh && Date.now() - (Number(m!.start) || 0) < 864e5) return "you have sent 5 messages in 24 hours. Please try again tomorrow, or use your email app.";
  const T = (...f: string[]) => f.map(x => ({fieldPath: x, setToServerValue: "REQUEST_TIME"}));
  const meta = docName("fbmeta/" + uid);
  const mw = !m ? {update: {name: meta, fields: {n: fsVal(1), w: fsVal(1)}}, updateTransforms: T("start", "last")}
    : fresh ? {update: {name: meta, fields: {n: fsVal(1), w: fsVal(w + 1)}}, updateMask: {fieldPaths: ["n", "w"]}, updateTransforms: T("start", "last")}
    : {update: {name: meta, fields: {n: fsVal(n + 1)}}, updateMask: {fieldPaths: ["n"]}, updateTransforms: T("last")};
  const id = !m ? `${uid}_1_1` : fresh ? `${uid}_${w + 1}_1` : `${uid}_${w}_${n + 1}`;
  const ai = appInfo(), f: Record<string, unknown> = {type: fsVal(FB.type), message: fsVal(msg), app: fsVal(`${ai ? ai.versionName : "web"} · content v${APP.contentVersion}`)};
  if (name) f.name = fsVal(name.slice(0, 80)); if (mail) f.email = fsVal(mail.slice(0, 120));
  const r = await fsCommit([mw, {update: {name: docName("feedback/" + id), fields: f}, updateTransforms: T("at"), currentDocument: {exists: false}}], h);
  if (r.status === 403) return "please wait a minute between messages (at most 5 in 24 hours).";
  if (!r.ok) throw new Error("server error " + r.status);
  return ""; }
async function sendFeedback(){ const msg = $<HTMLInputElement>("#fbMsg").value.trim().slice(0, 3000), err = $("#fbErr"), btn = $("#fbSend");
  if (msg.length < 3){ err.innerHTML = `<div class="err">Please write a short message first.</div>`; return; }
  const fail = (why: any) => { btn.disabled = false; btn.textContent = "Send"; err.innerHTML = `<div class="err">Could not send: ${esc(why)}<br><button class="btn ghost small" style="margin-top:8px" ${act("click", ["mailtoFallback"])}>Send by email app</button></div>`; };
  const wait = fbLimit(); if (wait) return fail(wait);
  btn.disabled = true; btn.textContent = "Sending…";
  try{ const why = await fbSave(msg, $<HTMLInputElement>("#fbName").value.trim(), $<HTMLInputElement>("#fbMail").value.trim());
    if (why) return fail(why);
    fbSent(); closeSheet(); SFX.right(); toast("Thank you! Feedback sent 💛");
  }catch(e){ fail(navigator.onLine === false ? "no internet connection." : (e as Error)?.message || "network error."); } }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
const fbType = (t: string, el: HTMLElement) => { FB.type = t; el.parentElement?.querySelectorAll("button").forEach(b => b.classList.toggle("on", b === el)); };
expose({ fbType, feedbackSheet, mailtoFallback, sendFeedback });
exposeVar("FB", () => FB, (v: any) => { FB = v; });

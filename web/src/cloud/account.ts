import { LB, LB_RETRY, lbBusy, lbName, lbUrl, setLB_RETRY } from "./leaderboard";
import { CLOUD, FIREBASE, OLD_USERNAME_DOMAIN, SES, USERNAME_DOMAIN, cloudOn, idt, isAdminUser, isUsernameEmail, jwtBody, ownerGet, ownerSet, refreshUser, sesSave, setSES, setSession, shownId, token } from "./session";
import { cloudPush, docUrl, fsGetFields, savedLineText, syncNow } from "./sync";
import { APP } from "../core/config";
import { $, esc } from "../core/dom";
import { native } from "../core/native";
import { cur, render, setSTACK } from "../core/router";
import { S, ST, freshProgress, save } from "../core/state";
import { closeSheet, openSheet, toast } from "../core/ui";
import { expose, exposeVar } from "../core/bridge";
import { act } from "../core/act";

/* ---------- sign in / sign up ---------- */
const PRIVACY_URL = "https://abrarkhan009.github.io/deutsch-daily/privacy/";
const NOTICE = `Your name and learning progress are visible to the app developer (Abrar). The leaderboard shows your name and learning numbers (points, words, streak, quizzes, stories, badges) only if you agree. <span class="link" ${act("click", ["openUrl", String(PRIVACY_URL)])}>Privacy</span>`;
function toAuthEmail(id: any){ id = id.trim(); if (id.includes("@")) return id.toLowerCase();
  if (!/^[a-zA-Z0-9._-]{3,20}$/.test(id)) throw new Error("A username needs 3–20 letters, numbers, dots, dashes or underscores.");
  return id.toLowerCase() + "@" + USERNAME_DOMAIN; }
let AUTH_TAB = "in";
export const GOOGLE_G = '<svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function authSheet(tab: any){ if (!cloudOn()) return; AUTH_TAB = tab || AUTH_TAB;
  const google = native && native.googleSignIn && FIREBASE.webClientId;
  openSheet(`<h3>${AUTH_TAB === "up" ? "Create account" : "Sign in"}</h3>
    <p class="sub" style="margin:2px 0 12px">Save your progress online and continue on any phone.</p>
    ${AUTH_TAB === "up" ? `<div class="hpick"><b>Show on my home screen</b><span>You can change this any time in Settings → Home screen.</span>
      ${[["hWotd", "⭐ Word of the day"], ["hTip", "💡 Tipp des Tages"], ["hExam", "🎓 Exam preparation"]].map(([k, l]) => `<label><input type="checkbox" data-home="${k}" ${S()[k] ? "checked" : ""}> ${l}</label>`).join("")}</div>` : ""}
    ${google ? `<button class="btn full gbtn" ${act("click", ["googleStart"])}>${GOOGLE_G}Continue with Google</button>
      <div class="or"><span>or</span></div>` : ""}
    ${AUTH_TAB === "up" ? `<input class="inp" id="auName" placeholder="Your name" autocomplete="name">` : ""}
    <input class="inp" id="auId" placeholder="Email or username" autocomplete="username" autocapitalize="off">
    <input class="inp" id="auPw" type="password" placeholder="Password${AUTH_TAB === "up" ? " (at least 6 characters)" : ""}" autocomplete="${AUTH_TAB === "up" ? "new-password" : "current-password"}">
    ${AUTH_TAB === "up" ? `<p class="sub" style="font-size:.8rem;margin:-4px 2px 10px">No email? Just pick a username, e.g. <b>ali_khan</b>. (Without email, a forgotten password can't be reset.)</p>` : ""}
    <div id="auErr"></div>
    <button class="btn full" id="auGo" ${act("click", [AUTH_TAB === "up" ? "doSignUp" : "doSignIn"])}>${AUTH_TAB === "up" ? "Create account" : "Sign in"}</button>
    ${AUTH_TAB === "in" ? `<p style="text-align:center;margin:12px 0 0"><span class="link" ${act("click", ["forgotPw"])}>Forgot password?</span></p>` : ""}
    <p style="text-align:center;margin:12px 0 0" class="sub">${AUTH_TAB === "up" ? `Already have an account? <span class="link" ${act("click", ["closeSheet", true], ["authSheet", "in"])}>Sign in</span>` : `New here? <span class="link" ${act("click", ["closeSheet", true], ["authSheet", "up"])}>Create account</span>`}</p>
    <div class="notice">🔒 ${NOTICE}</div>`); }
function authBusy(on: any, msg?: any){ const b = $<HTMLButtonElement>("#auGo"); if (b){ b.disabled = on; if (msg) b.textContent = msg; } }
function authErr(m: any){ const e = $("#auErr"); if (e) e.innerHTML = m ? `<div class="err">${esc(m)}</div>` : ""; }
async function doSignUp(){ const name = $<HTMLInputElement>("#auName").value.trim(), id = $<HTMLInputElement>("#auId").value.trim(), pw = $<HTMLInputElement>("#auPw").value;
  saveHomePick();
  authErr(""); if (!name) return authErr("Please enter your name."); if (!id) return authErr("Please enter an email or a username.");
  if (pw.length < 6) return authErr("The password must have at least 6 characters.");
  let email; try{ email = toAuthEmail(id); }catch(e: any){ return authErr(e.message); }
  authBusy(true, "Creating account…");
  try{ const j = await idt("accounts:signUp", {email, password: pw, returnSecureToken: true});
    setSession(j, {email, name, provider: isUsernameEmail(email) ? "username" : "password", verified: false});
    const u = await idt("accounts:update", {idToken: SES!.idToken, displayName: name, returnSecureToken: true}); setSession(u, {name});
    if (!isUsernameEmail(email)) idt("accounts:sendOobCode", {requestType: "VERIFY_EMAIL", idToken: SES!.idToken}).catch(() => undefined);
    await afterSignIn(isUsernameEmail(email) ? "Account created ✓" : "Account created ✓ — check your email to verify it");
  }catch(e: any){ authBusy(false, "Create account"); authErr(e.message); } }
async function doSignIn(){ const id = $<HTMLInputElement>("#auId").value.trim(), pw = $<HTMLInputElement>("#auPw").value; authErr("");
  if (!id || !pw) return authErr("Please enter your email/username and password.");
  let email; try{ email = toAuthEmail(id); }catch(e: any){ return authErr(e.message); }
  authBusy(true, "Signing in…");
  try{ let j; try{ j = await idt("accounts:signInWithPassword", {email, password: pw, returnSecureToken: true}); }
    catch(e){ if (!email.endsWith("@" + USERNAME_DOMAIN)) throw e;   // a username account from before v47?
      const old = email.replace(USERNAME_DOMAIN, OLD_USERNAME_DOMAIN);
      try{ j = await idt("accounts:signInWithPassword", {email: old, password: pw, returnSecureToken: true}); email = old; }catch(e2){ throw e; } }
    setSession(j, {email, provider: isUsernameEmail(email) ? "username" : "password"});
    await refreshUser().catch(() => undefined); await afterSignIn("Signed in ✓");
  }catch(e: any){ authBusy(false, "Sign in"); authErr(e.message); } }
async function forgotPw(){ const id = ($<HTMLInputElement>("#auId").value || "").trim(); authErr("");
  if (!id || !id.includes("@")) return authErr("Enter your email address above first. (Accounts with only a username can't reset the password.)");
  try{ await idt("accounts:sendOobCode", {requestType: "PASSWORD_RESET", email: id.toLowerCase()}); closeSheet(); toast("Password reset email sent ✉️"); }
  catch(e: any){ authErr(e.message); } }
async function afterSignIn(msg: any){ closeSheet(); toast(msg); CLOUD.lastSync = Date.now(); CLOUD.pulled = false;
  const owner = ownerGet(); if (owner && owner !== SES!.uid) freshProgress(); ownerSet(SES!.uid);
  await syncNow(); render();
  if (DEL_AFTER && DEL_AFTER === SES!.uid){ DEL_AFTER = ""; deleteAccountSheet(); } }
function signOut(){ openSheet(`<h3>Sign out?</h3><p class="sub">Your progress is saved online. If you sign in with another account on this phone, it starts with its own progress.</p>
  <button class="btn full" style="margin-top:16px" ${act("click", ["doSignOut"])}>Sign out</button><button class="btn ghost full" style="margin-top:8px" ${act("click", ["closeSheet"])}>Cancel</button>`); }
async function doSignOut(){ closeSheet(); if (CLOUD.dirty) await cloudPush(); setSES(null); sesSave(); CLOUD.lastSaved = 0; CLOUD.pulled = false; toast("Signed out"); if (cur().s === "admin") setSTACK([{s:"home", tab:"learn"}, {s:"settings"}]); render(); }
/* ---------- Google sign-in (native Custom Tab → docs/auth page → back to app) ---------- */
// home screen cards ticked on the Create account form (email or Google)
function saveHomePick(){ const c = document.querySelectorAll<HTMLElement>(".sheet [data-home]"); c.forEach((x: any) => S()[x.dataset.home] = x.checked); if (c.length) save(); }
async function googleStart(){ if (!(native && native.googleSignIn)) return; authErr(""); authBusy(true);
  saveHomePick();
  try{ localStorage.setItem(G_START, String(Date.now())); localStorage.removeItem(G_SESSION); }catch(e){}
  // app 1.4.1+: Google returns a one-time code instead of the sign-in token, so the browser history never holds a usable token
  if (native.googleSignInUrl && !googleOldWay()){
    try{ const j = await idt("accounts:createAuthUri", {providerId: "google.com", continueUri: FIREBASE.authRedirect, authFlowType: "CODE_FLOW", customParameter: {prompt: "select_account"}});
      if (j.authUri && j.sessionId){ localStorage.setItem(G_SESSION, j.sessionId); native.googleSignInUrl(j.authUri); toast("Opening Google…"); return; }
    }catch(e){ /* the older way below */ } }
  try{ native?.googleSignIn?.(FIREBASE.webClientId, FIREBASE.authRedirect); toast("Opening Google…"); }catch(e){ authErr("Could not open Google sign-in."); } }
// A Google token is only accepted right after "Continue with Google" was tapped on this phone (within 10 minutes, once),
// so a link from another app or website can't sign the phone into a different account.
const G_START = "dd_gstart", G_SESSION = "dd_gsession", G_OLD = "dd_gold";
// after a failed code sign-in, the older way is used for a week (in case the code flow is not set up right)
const googleOldWay = () => { try{ return Date.now() - (+(localStorage.getItem(G_OLD) || 0)) < 7 * 864e5; }catch(e){ return false; } };
async function googleFinish(body: Record<string, unknown>, code: boolean){
  toast("Signing in with Google…");
  try{ const j = await idt("accounts:signInWithIdp", Object.assign({requestUri: FIREBASE.authRedirect, returnIdpCredential: true, returnSecureToken: true}, body));
    setSession(j, {provider: "google", verified: true, email: (j.email || "").toLowerCase(), name: j.displayName || j.fullName || j.firstName || ""});
    await afterSignIn("Signed in with Google ✓");
  }catch(e: any){ closeSheet();
    if (code){ try{ localStorage.setItem(G_OLD, String(Date.now())); }catch(_){ /* no storage */ } toast("Google sign-in didn't work. Please try again."); }
    else toast(e.message); } }
// Code flow: only Firebase can turn the code into a sign-in, and only together with the session id this phone kept.
window.onGoogleCode = async function(query: string){
  let session = ""; try{ session = localStorage.getItem(G_SESSION) || ""; localStorage.removeItem(G_SESSION); }catch(e){ /* no storage */ }
  if (!googleExpected() || !session){ toast("Sign-in link ignored. Tap “Continue with Google” to sign in."); return; }
  await googleFinish({requestUri: FIREBASE.authRedirect + "?" + String(query), sessionId: session}, true); };
function googleExpected(){ let t = 0; try{ t = +localStorage.getItem(G_START)! || 0; localStorage.removeItem(G_START); }catch(e){}
  return t > 0 && Date.now() - t >= 0 && Date.now() - t < 10 * 60 * 1000; }
window.onGoogleToken = async function(idToken: any){
  if (!googleExpected()){ toast("Sign-in link ignored. Tap “Continue with Google” to sign in."); return; }
  await googleFinish({postBody: "id_token=" + encodeURIComponent(idToken) + "&providerId=google.com"}, false); };
window.onGoogleError = function(msg: any){ toast(msg || "Google sign-in was cancelled"); authBusy(false); };
/* ---------- email verification (admin access needs it) ---------- */
async function resendVerify(){ try{ await idt("accounts:sendOobCode", {requestType: "VERIFY_EMAIL", idToken: await token()}); toast("Verification email sent ✉️"); }catch(e: any){ toast(e.message); } }
async function checkVerified(){ try{ SES!.exp = 0; await token(); await refreshUser(); toast(SES!.verified ? "Email verified ✓" : "Not verified yet — open the link in the email first"); render(); }catch(e: any){ toast(e.message); } }
/* ---------- Settings: account card ---------- */
export function accountSection(){
  if (!native) return `<div class="sec" style="margin-top:8px">Your progress</div><div class="card"><div class="row"><div class="ico">💾</div><div class="grow"><div style="font-weight:800">Saved in this browser</div><div class="sub">Online saving and the leaderboard are available in the Android app.</div></div></div></div>`;
  if (!cloudOn()) return "";
  if (!SES) return `<div class="sec" style="margin-top:8px">Account</div><div class="card">
    <div class="row"><div class="ico">☁️</div><div class="grow"><div style="font-weight:800">Save your progress online</div><div class="sub">Sign in to keep your words and scores safe and use them on another phone.</div></div></div>
    <button class="btn full" style="margin-top:12px" ${act("click", ["authSheet", "in"])}>Sign in</button>
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["authSheet", "up"])}>Create account</button>
    <div class="notice">🔒 ${NOTICE}</div></div>`;
  const needVerify = !SES.verified && !isUsernameEmail(SES.email) && SES.provider !== "google";
  return `<div class="sec" style="margin-top:8px">Account</div><div class="card">
    <div class="row"><div class="avatar">${esc((SES.name || shownId() || "?").trim().charAt(0).toUpperCase())}</div><div class="grow"><div style="font-weight:800">${esc(SES.name || "Learner")}</div><div class="sub">${esc(shownId())}${SES.provider === "google" ? " · Google" : ""}</div></div></div>
    <div class="savedLine" id="savedLine">${savedLineText()}</div>
    ${needVerify ? `<div class="tip" style="margin:12px 0 0"><b>Please verify your email</b>We sent you a link. Open it, then tap "I have verified".
      <div class="row" style="margin-top:10px;gap:8px"><button class="btn small ghost" ${act("click", ["resendVerify"])}>Send link again</button><button class="btn small" ${act("click", ["checkVerified"])}>I have verified</button></div></div>` : ""}
    <div class="set" style="padding:12px 0 0"><div class="l"><b>Show me on the leaderboard</b><span>Other learners see your name, points and streak</span></div><button class="sw ${S().lbShow?"on":""}" ${act("click", ["lbShowToggle"])} aria-label="Show me on the leaderboard"></button></div>
    ${S().lbShow ? `<div class="set" style="padding:12px 0 0;cursor:pointer" ${act("click", ["lbNameSheet"])}><div class="l"><b>Name on the leaderboard</b><span>${esc(lbName())}</span></div><span class="link">Change</span></div>` : ""}
    ${isAdminUser() ? `<button class="btn gold full" style="margin-top:12px" ${act("click", ["go", "admin"])}>📊 Learner progress</button>` : ""}
    <button class="btn ghost full" style="margin-top:10px" ${act("click", ["signOut"])}>Sign out</button>
    <button class="btn ghost full" style="margin-top:8px" ${act("click", ["exportData"])}>📦 Download my data</button>
    <button class="btn ghost full warn" style="margin-top:8px" ${act("click", ["deleteAccountSheet"])}>🗑️ Delete account</button>
    <div class="notice">🔒 ${NOTICE}</div></div>`; }
let EXPORT_TEXT = "";
async function exportData(){ toast("Collecting your data…");
  const out: Record<string, any> = {app: APP.name, exported: new Date().toISOString(),
    about: "All data Deutsch Daily keeps about you. 'onThisPhone' is stored only on this phone. 'online' is stored in Google Firebase (only with an account).",
    onThisPhone: ST};
  if (SES){ out.account = {id: SES.uid, email: SES.email || "", name: SES.name || "", signIn: SES.provider || "password"};
    try{ const h = {Authorization: "Bearer " + await token()};
      out.online = {progress: await fsGetFields(docUrl(SES.uid), h), leaderboard: await fsGetFields(lbUrl(SES.uid), h)};
      if (out.online.progress && typeof out.online.progress.data === "string") try{ out.online.progress.data = JSON.parse(out.online.progress.data); }catch(e){}
    }catch(e: any){ out.online = {error: "Could not load the online data (" + e.message + "). Try again when you are online."}; } }
  EXPORT_TEXT = JSON.stringify(out, null, 1);
  const share = !!(native && native.shareData), kb = Math.max(1, Math.round(EXPORT_TEXT.length / 1024));
  openSheet(`<h3>📦 Your data</h3><p class="sub">Everything the app keeps about you, in JSON format (${kb} KB). ${share ? "Share it to keep a copy, for example in Google Drive or an email to yourself." : "Copy it and paste it into a note or an email to yourself."}</p>
    ${share ? `<button class="btn full" style="margin-top:14px" ${act("click", ["shareExport"])}>📤 Share / save</button>` : ""}
    <button class="btn ${share ? "ghost " : ""}full" style="margin-top:8px" ${act("click", ["copyExport"])}>📋 Copy</button>
    <textarea class="inp" id="expText" readonly style="margin-top:10px;height:140px;font:12px/1.4 monospace">${esc(EXPORT_TEXT.length > 20000 ? EXPORT_TEXT.slice(0, 20000) + "\n…" : EXPORT_TEXT)}</textarea>`); }
function copyExport(){ let ok = false;
  try{ const t = document.createElement("textarea"); t.value = EXPORT_TEXT; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(t); t.select(); ok = document.execCommand("copy"); t.remove(); }catch(e){}
  if (ok) return toast("Copied ✓");
  if (navigator.clipboard) navigator.clipboard.writeText(EXPORT_TEXT).then(() => toast("Copied ✓"), () => toast("Could not copy")); else toast("Could not copy"); }
function shareExport(){ let ok: any = false; try{ ok = native!.shareData!(APP.name + " – my data", EXPORT_TEXT); }catch(e){} if (!ok) toast("Could not save the file. Use Copy instead."); }
let DEL_AFTER = "";
   // the account to offer deleting again after signing in again
function deleteAccountSheet(){ if (!SES) return;
  openSheet(`<h3>Delete your account?</h3><p class="sub">This deletes your account <b>${esc(shownId())}</b>, your progress saved online and your leaderboard entry. <b>This can't be undone.</b></p>
    <p class="sub" style="margin-top:8px">The progress on this phone stays. You can remove it with Settings → Reset progress.</p><div id="delErr"></div>
    <button class="btn full danger" id="delGo" style="margin-top:16px" ${act("click", ["doDeleteAccount"])}>Delete my account</button><button class="btn ghost full" style="margin-top:8px" ${act("click", ["closeSheet"])}>Cancel</button>`); }
async function doDeleteAccount(){ if (!SES) return; const btn = $("#delGo"), pulled = CLOUD.pulled;
  const fail = (html: any) => { const e = $("#delErr"); if (e) e.innerHTML = html; if (btn){ btn.disabled = false; btn.textContent = "Delete my account"; } };
  if (btn){ btn.disabled = true; btn.textContent = "Deleting…"; }
  try{ const t = await token();
    // Firebase deletes an account only shortly after signing in
    if (Date.now() / 1000 - (+jwtBody(t).auth_time || 0) > 4 * 60)
      return fail(`<div class="err">For your safety, please sign in again first. Then you can delete the account. <span class="link" ${act("click", ["reauthForDelete"])}>Sign in again</span></div>`);
    clearTimeout(CLOUD.timer); clearTimeout(LB_RETRY); setLB_RETRY(null); CLOUD.pulled = false; CLOUD.dirty = false;   // nothing may be saved again meanwhile
    // a save already on its way would bring the records back after the delete: wait for it (at most 20 s)
    for (let i = 0; (CLOUD.saving || lbBusy()) && i < 100; i++) await new Promise(r => setTimeout(r, 200));
    const h = {Authorization: "Bearer " + t};
    for (const url of [lbUrl(SES.uid), docUrl(SES.uid)]){ const r = await fetch(url, {method: "DELETE", headers: h}); if (!r.ok && r.status !== 404) throw new Error("Could not delete (HTTP " + r.status + ")"); }
    await idt("accounts:delete", {idToken: t});
  }catch(e: any){ CLOUD.pulled = pulled; return fail(`<div class="err">${esc(e.message || "Network error. Are you online?")}</div>`); }
  setSES(null); sesSave(); CLOUD.lastSaved = 0; LB.list = null; closeSheet(); toast("Your account was deleted"); render(); }
async function reauthForDelete(){ if (!SES) return; DEL_AFTER = SES.uid; await doSignOut(); authSheet("in"); }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ toAuthEmail, authSheet, doSignUp, doSignIn, forgotPw, signOut, doSignOut, googleStart, resendVerify, checkVerified, exportData, copyExport, shareExport, deleteAccountSheet, doDeleteAccount, reauthForDelete });
exposeVar("EXPORT_TEXT", () => EXPORT_TEXT, (v: any) => { EXPORT_TEXT = v; });

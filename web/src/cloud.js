// Deutsch Daily — accounts and online progress (Firebase Auth + Firestore over REST, no SDK)
"use strict";
const FIREBASE = {
  apiKey: "AIzaSyB3sIXgjrD4J0TXL3wxaGHZc47sNCJ92iA",   // from google-services.json → client[0].api_key[0].current_key
  projectId: "deutsch-daily-525aa",                  // from google-services.json → project_info.project_id
  webClientId: "43833341277-ci3tt0e7nsri8fg661nb5qukjckued4m.apps.googleusercontent.com",   // from google-services.json → oauth_client with client_type 3
  authRedirect: "https://deutsch-daily-525aa.web.app/auth/"
};
const ADMIN_UIDS = ["f2eYUt7mGigX6RAkvvtDkcy8Aet1", "iAxu8q7dhjQPaz945lNF5zMtq612"];   // the developer's two accounts (same list in firestore.rules)
// Username accounts get an email address that can never receive mail (a name under the app's own Firebase domain),
// so nobody can reset their password. Until v47 it was users.deutschdaily.app, a domain that belongs to someone else
// (no account was ever made with it; sign-in still tries it once).
const USERNAME_DOMAIN = "users.deutsch-daily-525aa.web.app", OLD_USERNAME_DOMAIN = "users.deutschdaily.app";
const SESSION_KEY = "dd_session_v1";
// Accounts exist only inside the Android app. The browser version never shows a sign-in form or keeps a session.
const cloudOn = () => !!(native && FIREBASE.apiKey && FIREBASE.projectId);

/* ---------- session ---------- */
let SES = null, CLOUD = {saving:false, lastSaved:0, error:"", timer:null, dirty:false, pulled:false};
function sesLoad(){ if (!native){ SES = null; sesSave(); return; }   // browser: also removes a session from before sign-in was app-only
  try{ SES = JSON.parse(localStorage.getItem(SESSION_KEY)) || null; }catch(e){ SES = null; }
  if (SES && SES.uid && !ownerGet()) ownerSet(SES.uid); }
function sesSave(){ try{ if (SES) localStorage.setItem(SESSION_KEY, JSON.stringify(SES)); else localStorage.removeItem(SESSION_KEY); }catch(e){} }
// The account whose progress is on this phone (not synced). Progress made without an account is given to the first account that signs in;
// progress of one account is never given to another account.
const OWNER_KEY = "dd_owner_v1";
const ownerGet = () => { try{ return localStorage.getItem(OWNER_KEY) || ""; }catch(e){ return ""; } };
function ownerSet(uid){ try{ if (uid) localStorage.setItem(OWNER_KEY, uid); else localStorage.removeItem(OWNER_KEY); }catch(e){} }
const isUsernameEmail = e => (e || "").endsWith("@" + USERNAME_DOMAIN) || (e || "").endsWith("@" + OLD_USERNAME_DOMAIN);
const shownId = () => !SES ? "" : isUsernameEmail(SES.email) ? "@" + SES.email.split("@")[0] : SES.email;
const isAdminUser = () => !!(SES && ADMIN_UIDS.includes(SES.uid));

/* ---------- REST helpers ---------- */
async function idt(path, body){
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/${path}?key=${FIREBASE.apiKey}`, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(authMsg(j.error && j.error.message));
  return j; }
function authMsg(code){ const c = (code || "").split(" ")[0];
  return ({EMAIL_EXISTS:"An account with this email or username already exists.", EMAIL_NOT_FOUND:"No account found. Check the email/username or create an account.",
    INVALID_PASSWORD:"Wrong password.", INVALID_LOGIN_CREDENTIALS:"Wrong email/username or password.", USER_DISABLED:"This account has been disabled.",
    TOO_MANY_ATTEMPTS_TRY_LATER:"Too many attempts. Please try again later.", WEAK_PASSWORD:"The password must have at least 6 characters.",
    INVALID_EMAIL:"Please enter a valid email address.", INVALID_ID_TOKEN:"Please sign in again.", TOKEN_EXPIRED:"Please sign in again.",
    OPERATION_NOT_ALLOWED:"This sign-in method is not enabled yet."})[c] || (c ? "Error: " + c.replace(/_/g, " ").toLowerCase() : "Network error. Are you online?"); }
function setSession(j, extra={}){
  SES = Object.assign(SES || {}, {uid: j.localId || j.user_id, idToken: j.idToken || j.id_token, refreshToken: j.refreshToken || j.refresh_token,
    exp: Date.now() + (parseInt(j.expiresIn || j.expires_in || "3600", 10) - 60) * 1000}, extra);
  if (j.email) SES.email = j.email;
  if (j.displayName) SES.name = j.displayName;
  sesSave(); }
async function token(){ if (!SES) throw new Error("Not signed in");
  if (Date.now() < SES.exp) return SES.idToken;
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, {method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded"}, body:"grant_type=refresh_token&refresh_token=" + encodeURIComponent(SES.refreshToken)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok){ const m = j.error && j.error.message || ""; if (/TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN/.test(m)){ SES = null; sesSave(); } throw new Error(authMsg(m)); }
  setSession(j); return SES.idToken; }
async function refreshUser(){ const j = await idt("accounts:lookup", {idToken: await token()}); const u = j.users && j.users[0]; if (!u) return;
  SES.verified = !!u.emailVerified || SES.provider === "google"; if (u.displayName) SES.name = u.displayName; if (u.email) SES.email = u.email; sesSave(); }

/* ---------- Firestore ---------- */
const docUrl = uid => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/users/${uid}`;
function fsVal(v){ if (v instanceof Date) return {timestampValue: v.toISOString()};
  if (typeof v === "number") return Number.isInteger(v) ? {integerValue: String(v)} : {doubleValue: v};
  if (typeof v === "boolean") return {booleanValue: v}; return {stringValue: String(v == null ? "" : v)}; }
function fsRead(f){ if (!f) return null; if ("stringValue" in f) return f.stringValue; if ("integerValue" in f) return parseInt(f.integerValue, 10);
  if ("doubleValue" in f) return f.doubleValue; if ("booleanValue" in f) return f.booleanValue; if ("timestampValue" in f) return new Date(f.timestampValue).getTime(); return null; }
// Data from other people's records is never trusted: numbers become numbers, text stays text (then esc() when shown),
// and only normal Firebase ids are kept, so nothing written into a record can run as code in the app.
const SAFE_ID = /^[A-Za-z0-9_-]{1,128}$/;
function cleanDoc(o, nums, strs){ const c = {uid: o.uid};
  nums.forEach(k => { if (o[k] != null){ const n = Number(o[k]); c[k] = Number.isFinite(n) ? n : 0; } });
  strs.forEach(k => { if (o[k] != null) c[k] = String(o[k]).slice(0, 200); });
  if (o.hidden != null) c.hidden = o.hidden === true; return c; }
function summary(){ const avg = ST.quiz.taken ? Math.round(ST.quiz.pctSum / ST.quiz.taken) : 0; const ai = appInfo();
  return {name: SES.name || "", email: SES.email || "", words: learnedCount(), quizzes: ST.quiz.taken, avg, best: ST.quiz.best || 0,
    streak: streak(), days: ST.days.length, xp: xpTotal(), weekXp: xpWeek(), last: new Date(), app: (ai ? ai.versionName : "web") + " · content v" + APP.contentVersion,
    data: JSON.stringify({learned: ST.learned, bookmarks: ST.bookmarks, saved: ST.saved, wrong: ST.wrong, quiz: ST.quiz, days: ST.days, xp: ST.xp, read: ST.read, exam: ST.exam, picOk: ST.picOk, storyWords: ST.storyWords, tricks: ST.tricks, lsDone: ST.lsDone, paid: ST.paid, srs: ST.srs, lbNick: ST.lbNick, profile: ST.profile, lbShow: !!S().lbShow, lbShowAt: ST.lbShowAt || 0, bonus: ST.bonus, badges: ST.badges, spent: ST.spent, freezes: ST.freezes, wk: ST.wk, cnt: ST.cnt})}; }
async function cloudPush(keepalive){ if (!cloudOn() || !SES) return; if (!CLOUD.pulled){ CLOUD.dirty = true; return; }
  CLOUD.saving = true; CLOUD.dirty = false; updateSavedLine();
  try{ const f = {}; const s = summary(); for (const k in s) f[k] = fsVal(s[k]);
    const r = await fetch(docUrl(SES.uid), {method:"PATCH", keepalive: !!keepalive, headers:{"Content-Type":"application/json", Authorization:"Bearer " + await token()}, body:JSON.stringify({fields:f})});
    if (!r.ok){ const j = await r.json().catch(() => ({})); throw new Error(j.error && j.error.message || "HTTP " + r.status); }
    CLOUD.lastSaved = Date.now(); CLOUD.error = ""; lbPush(keepalive);
  }catch(e){ CLOUD.error = e.message || "Could not save"; CLOUD.dirty = true; }
  CLOUD.saving = false; updateSavedLine(); }
async function cloudPull(){ const r = await fetch(docUrl(SES.uid), {headers:{Authorization:"Bearer " + await token()}});
  if (r.status === 404) return null;
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error && j.error.message || "HTTP " + r.status);
  const data = fsRead(j.fields && j.fields.data); try{ return data ? JSON.parse(data) : null; }catch(e){ return null; } }

/* ---------- merge (new phone / two phones) ---------- */
function mergeCloud(c){ if (!c) return false; let changed = false;
  for (const [k, v] of Object.entries(c.learned || {})) if (!ST.learned[k] || v < ST.learned[k]){ ST.learned[k] = v; changed = true; }
  ST.bookmarks = ST.bookmarks || {};
  for (const [k, v] of Object.entries(c.bookmarks || {})) if (!ST.bookmarks[k]){ ST.bookmarks[k] = v; changed = true; }
  for (const list of ["saved", "wrong"]) for (const q of (c[list] || [])) if (q && q.key && !ST[list].some(x => x.key === q.key)){ ST[list].push(q); changed = true; }
  if (c.quiz && (c.quiz.taken || 0) > (ST.quiz.taken || 0)){ ST.quiz = Object.assign({}, c.quiz); changed = true; }
  if (c.quiz && (c.quiz.best || 0) > (ST.quiz.best || 0)){ ST.quiz.best = c.quiz.best; changed = true; }
  for (const d of (c.days || [])) if (!ST.days.includes(d)){ ST.days.push(d); changed = true; }
  ST.read = ST.read || {};
  for (const [k, v] of Object.entries(c.read || {})) if (!ST.read[k]){ ST.read[k] = v; changed = true; }
  ST.exam = ST.exam || {};
  for (const [k, v] of Object.entries(c.exam || {})) if (!ST.exam[k]){ ST.exam[k] = v; changed = true; }
  ST.storyWords = ST.storyWords || {};
  for (const [k, v] of Object.entries(c.storyWords || {})) if (!ST.storyWords[k]){ ST.storyWords[k] = v; changed = true; }
  ST.tricks = ST.tricks || {};
  for (const [k, v] of Object.entries(c.tricks || {})) if (!(ST.tricks[k] >= v)){ ST.tricks[k] = v; changed = true; }
  ST.picOk = ST.picOk || {};
  for (const [k, v] of Object.entries(c.picOk || {})) if (!ST.picOk[k]){ ST.picOk[k] = v; changed = true; }
  ST.bonus = ST.bonus || {};
  for (const key of ["badges", "freezes", "lsDone", "paid"]) if (c[key]){ ST[key] = ST[key] || {}; for (const [k, v] of Object.entries(c[key])) if (!ST[key][k]){ ST[key][k] = v; changed = true; } }
  if (c.spent){ ST.spent = ST.spent || {}; for (const [k, v] of Object.entries(c.spent)) if (v > (ST.spent[k] || 0)){ ST.spent[k] = v; changed = true; } }
  if (c.wk && c.wk.w === weekStart()){ const s = wkState(); for (const k of ["quiz", "perfect"]) if ((c.wk[k] || 0) > s[k]){ s[k] = c.wk[k]; changed = true; } if (c.wk.done && !s.done){ s.done = c.wk.done; changed = true; } }
  if (c.cnt){ const m = cnt(); for (const [k, v] of Object.entries(c.cnt)) if (k === "since" ? v && (!m.since || v < m.since) : (+v || 0) > (+m[k] || 0)){ m[k] = v; changed = true; } }
  for (const [k, v] of Object.entries(c.bonus || {})) if (!ST.bonus[k]){ ST.bonus[k] = v; changed = true; }
  if (c.srs && srsMerge(c.srs)) changed = true;
  if (c.profile && c.profile.name && !(ST.profile && ST.profile.name)){ ST.profile = Object.assign({}, c.profile); changed = true; }
  // "Show me on the leaderboard" belongs to the account: the newer choice wins (a fresh phone takes the account's choice)
  if (typeof c.lbShow === "boolean" && (ST.lbShowAt == null || (c.lbShowAt || 0) > ST.lbShowAt)){ S().lbShow = c.lbShow; ST.lbShowAt = c.lbShowAt || 0; changed = true; }
  if (c.lbNick && (c.lbNick.at || 0) > ((ST.lbNick && ST.lbNick.at) || 0)){ ST.lbNick = Object.assign({}, c.lbNick); changed = true; }
  if (c.xp){ if ((c.xp.base || 0) > (ST.xp.base || 0)){ ST.xp.base = c.xp.base; changed = true; }
    for (const [d, n] of Object.entries(c.xp.days || {})) if (n > (ST.xp.days[d] || 0)){ ST.xp.days[d] = n; changed = true; } }
  if (changed){ ST.days.sort(); try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} }
  return changed; }
async function syncNow(){ if (!cloudOn() || !SES) return;
  try{ const c = await cloudPull();
    if (c && typeof c.lbShow !== "boolean" && ST.lbShowAt == null){ const r = await fetch(docUrl(SES.uid).replace("/users/", "/leaderboard/"), {headers:{Authorization:"Bearer " + await token()}});
      if (r.ok){ const j = await r.json().catch(() => ({})); if (j.fields && fsRead(j.fields.hidden) === true){ S().lbShow = false; ST.flags.lbHidden = 1; } }
      else if (r.status !== 404) throw new Error("HTTP " + r.status); }
    CLOUD.pulled = true; if (mergeCloud(c)) render(); await cloudPush(); }
  catch(e){ CLOUD.error = e.message; updateSavedLine(); } }

/* ---------- automatic saving ---------- */
function cloudDirty(){ if (!cloudOn() || !SES) return; CLOUD.dirty = true; clearTimeout(CLOUD.timer); CLOUD.timer = setTimeout(() => cloudPush(), 4000); }
document.addEventListener("visibilitychange", () => { if (document.hidden && CLOUD.dirty){ clearTimeout(CLOUD.timer); cloudPush(true); }
  else if (!document.hidden && SES && cloudOn() && Date.now() - (CLOUD.lastSync || 0) > 60000){ CLOUD.lastSync = Date.now(); syncNow(); } });
window.addEventListener("pagehide", () => { if (CLOUD.dirty) cloudPush(true); });
function ago(ms){ const s = Math.round((Date.now() - ms) / 1000); if (s < 45) return "just now"; const m = Math.round(s / 60); if (m < 60) return m + " min ago";
  const h = Math.round(m / 60); if (h < 24) return h + " h ago"; return Math.round(h / 24) + " days ago"; }
function savedLineText(){ if (CLOUD.saving) return "☁️ Saving…"; if (CLOUD.error) return "⚠️ Not saved yet — will retry (" + esc(CLOUD.error) + ")";
  if (CLOUD.lastSaved) return "☁️ Progress saved online · " + ago(CLOUD.lastSaved); return "☁️ Progress will be saved online automatically"; }
function updateSavedLine(){ const el = document.getElementById("savedLine"); if (el) el.innerHTML = savedLineText(); }
setInterval(updateSavedLine, 30000);

/* ---------- sign in / sign up ---------- */
const PRIVACY_URL = "https://abrarkhan009.github.io/deutsch-daily/privacy/";
const NOTICE = `Your name and learning progress are visible to the app developer (Abrar). The leaderboard shows your name, points and streak only if you agree. <span class="link" onclick="openUrl(PRIVACY_URL)">Privacy</span>`;
function toAuthEmail(id){ id = id.trim(); if (id.includes("@")) return id.toLowerCase();
  if (!/^[a-zA-Z0-9._-]{3,20}$/.test(id)) throw new Error("A username needs 3–20 letters, numbers, dots, dashes or underscores.");
  return id.toLowerCase() + "@" + USERNAME_DOMAIN; }
let AUTH_TAB = "in";
const GOOGLE_G = '<svg viewBox="0 0 48 48" width="20" height="20"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function authSheet(tab){ if (!cloudOn()) return; AUTH_TAB = tab || AUTH_TAB;
  const google = native && native.googleSignIn && FIREBASE.webClientId;
  openSheet(`<h3>${AUTH_TAB === "up" ? "Create account" : "Sign in"}</h3>
    <p class="sub" style="margin:2px 0 12px">Save your progress online and continue on any phone.</p>
    ${AUTH_TAB === "up" ? `<div class="hpick"><b>Show on my home screen</b><span>You can change this any time in Settings → Home screen.</span>
      ${[["hWotd", "⭐ Word of the day"], ["hTip", "💡 Tipp des Tages"], ["hExam", "🎓 Exam preparation"]].map(([k, l]) => `<label><input type="checkbox" data-home="${k}" ${S()[k] ? "checked" : ""}> ${l}</label>`).join("")}</div>` : ""}
    ${google ? `<button class="btn full gbtn" onclick="googleStart()">${GOOGLE_G}Continue with Google</button>
      <div class="or"><span>or</span></div>` : ""}
    ${AUTH_TAB === "up" ? `<input class="inp" id="auName" placeholder="Your name" autocomplete="name">` : ""}
    <input class="inp" id="auId" placeholder="Email or username" autocomplete="username" autocapitalize="off">
    <input class="inp" id="auPw" type="password" placeholder="Password${AUTH_TAB === "up" ? " (at least 6 characters)" : ""}" autocomplete="${AUTH_TAB === "up" ? "new-password" : "current-password"}">
    ${AUTH_TAB === "up" ? `<p class="sub" style="font-size:.8rem;margin:-4px 2px 10px">No email? Just pick a username, e.g. <b>ali_khan</b>. (Without email, a forgotten password can't be reset.)</p>` : ""}
    <div id="auErr"></div>
    <button class="btn full" id="auGo" onclick="${AUTH_TAB === "up" ? "doSignUp()" : "doSignIn()"}">${AUTH_TAB === "up" ? "Create account" : "Sign in"}</button>
    ${AUTH_TAB === "in" ? `<p style="text-align:center;margin:12px 0 0"><span class="link" onclick="forgotPw()">Forgot password?</span></p>` : ""}
    <p style="text-align:center;margin:12px 0 0" class="sub">${AUTH_TAB === "up" ? `Already have an account? <span class="link" onclick="closeSheet(true);authSheet('in')">Sign in</span>` : `New here? <span class="link" onclick="closeSheet(true);authSheet('up')">Create account</span>`}</p>
    <div class="notice">🔒 ${NOTICE}</div>`); }
function authBusy(on, msg){ const b = $("#auGo"); if (b){ b.disabled = on; if (msg) b.textContent = msg; } }
function authErr(m){ const e = $("#auErr"); if (e) e.innerHTML = m ? `<div class="err">${esc(m)}</div>` : ""; }
async function doSignUp(){ const name = $("#auName").value.trim(), id = $("#auId").value.trim(), pw = $("#auPw").value;
  saveHomePick();
  authErr(""); if (!name) return authErr("Please enter your name."); if (!id) return authErr("Please enter an email or a username.");
  if (pw.length < 6) return authErr("The password must have at least 6 characters.");
  let email; try{ email = toAuthEmail(id); }catch(e){ return authErr(e.message); }
  authBusy(true, "Creating account…");
  try{ const j = await idt("accounts:signUp", {email, password: pw, returnSecureToken: true});
    setSession(j, {email, name, provider: isUsernameEmail(email) ? "username" : "password", verified: false});
    const u = await idt("accounts:update", {idToken: SES.idToken, displayName: name, returnSecureToken: true}); setSession(u, {name});
    if (!isUsernameEmail(email)) idt("accounts:sendOobCode", {requestType: "VERIFY_EMAIL", idToken: SES.idToken}).catch(() => {});
    await afterSignIn(isUsernameEmail(email) ? "Account created ✓" : "Account created ✓ — check your email to verify it");
  }catch(e){ authBusy(false, "Create account"); authErr(e.message); } }
async function doSignIn(){ const id = $("#auId").value.trim(), pw = $("#auPw").value; authErr("");
  if (!id || !pw) return authErr("Please enter your email/username and password.");
  let email; try{ email = toAuthEmail(id); }catch(e){ return authErr(e.message); }
  authBusy(true, "Signing in…");
  try{ let j; try{ j = await idt("accounts:signInWithPassword", {email, password: pw, returnSecureToken: true}); }
    catch(e){ if (!email.endsWith("@" + USERNAME_DOMAIN)) throw e;   // a username account from before v47?
      const old = email.replace(USERNAME_DOMAIN, OLD_USERNAME_DOMAIN);
      try{ j = await idt("accounts:signInWithPassword", {email: old, password: pw, returnSecureToken: true}); email = old; }catch(e2){ throw e; } }
    setSession(j, {email, provider: isUsernameEmail(email) ? "username" : "password"});
    await refreshUser().catch(() => {}); await afterSignIn("Signed in ✓");
  }catch(e){ authBusy(false, "Sign in"); authErr(e.message); } }
async function forgotPw(){ const id = ($("#auId").value || "").trim(); authErr("");
  if (!id || !id.includes("@")) return authErr("Enter your email address above first. (Accounts with only a username can't reset the password.)");
  try{ await idt("accounts:sendOobCode", {requestType: "PASSWORD_RESET", email: id.toLowerCase()}); closeSheet(); toast("Password reset email sent ✉️"); }
  catch(e){ authErr(e.message); } }
async function afterSignIn(msg){ closeSheet(); toast(msg); CLOUD.lastSync = Date.now(); CLOUD.pulled = false;
  const owner = ownerGet(); if (owner && owner !== SES.uid) freshProgress(); ownerSet(SES.uid);
  await syncNow(); render();
  if (DEL_AFTER && DEL_AFTER === SES.uid){ DEL_AFTER = ""; deleteAccountSheet(); } }
function signOut(){ openSheet(`<h3>Sign out?</h3><p class="sub">Your progress is saved online. If you sign in with another account on this phone, it starts with its own progress.</p>
  <button class="btn full" style="margin-top:16px" onclick="doSignOut()">Sign out</button><button class="btn ghost full" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`); }
async function doSignOut(){ closeSheet(); if (CLOUD.dirty) await cloudPush(); SES = null; sesSave(); CLOUD.lastSaved = 0; CLOUD.pulled = false; toast("Signed out"); if (cur().s === "admin") STACK = [{s:"home", tab:"learn"}, {s:"settings"}]; render(); }

/* ---------- Google sign-in (native Custom Tab → docs/auth page → back to app) ---------- */
// home screen cards ticked on the Create account form (email or Google)
function saveHomePick(){ const c = document.querySelectorAll(".sheet [data-home]"); c.forEach(x => S()[x.dataset.home] = x.checked); if (c.length) save(); }
function googleStart(){ if (!(native && native.googleSignIn)) return; authErr(""); authBusy(true);
  saveHomePick();
  try{ localStorage.setItem(G_START, String(Date.now())); }catch(e){}
  try{ native.googleSignIn(FIREBASE.webClientId, FIREBASE.authRedirect); toast("Opening Google…"); }catch(e){ authErr("Could not open Google sign-in."); } }
// A Google token is only accepted right after "Continue with Google" was tapped on this phone (within 10 minutes, once),
// so a link from another app or website can't sign the phone into a different account.
const G_START = "dd_gstart";
function googleExpected(){ let t = 0; try{ t = +localStorage.getItem(G_START) || 0; localStorage.removeItem(G_START); }catch(e){}
  return t > 0 && Date.now() - t >= 0 && Date.now() - t < 10 * 60 * 1000; }
window.onGoogleToken = async function(idToken){
  if (!googleExpected()){ toast("Sign-in link ignored. Tap “Continue with Google” to sign in."); return; }
  toast("Signing in with Google…");
  try{ const j = await idt("accounts:signInWithIdp", {postBody: "id_token=" + encodeURIComponent(idToken) + "&providerId=google.com",
      requestUri: FIREBASE.authRedirect, returnIdpCredential: true, returnSecureToken: true});
    setSession(j, {provider: "google", verified: true, email: (j.email || "").toLowerCase(), name: j.displayName || j.fullName || j.firstName || ""});
    await afterSignIn("Signed in with Google ✓");
  }catch(e){ closeSheet(); toast(e.message); } };
window.onGoogleError = function(msg){ toast(msg || "Google sign-in was cancelled"); authBusy(false); };

/* ---------- email verification (admin access needs it) ---------- */
async function resendVerify(){ try{ await idt("accounts:sendOobCode", {requestType: "VERIFY_EMAIL", idToken: await token()}); toast("Verification email sent ✉️"); }catch(e){ toast(e.message); } }
async function checkVerified(){ try{ SES.exp = 0; await token(); await refreshUser(); toast(SES.verified ? "Email verified ✓" : "Not verified yet — open the link in the email first"); render(); }catch(e){ toast(e.message); } }

/* ---------- Settings: account card ---------- */
function accountSection(){
  if (!native) return `<div class="sec" style="margin-top:8px">Your progress</div><div class="card"><div class="row"><div class="ico">💾</div><div class="grow"><div style="font-weight:800">Saved in this browser</div><div class="sub">Online saving and the leaderboard are available in the Android app.</div></div></div></div>`;
  if (!cloudOn()) return "";
  if (!SES) return `<div class="sec" style="margin-top:8px">Account</div><div class="card">
    <div class="row"><div class="ico">☁️</div><div class="grow"><div style="font-weight:800">Save your progress online</div><div class="sub">Sign in to keep your words and scores safe and use them on another phone.</div></div></div>
    <button class="btn full" style="margin-top:12px" onclick="authSheet('in')">Sign in</button>
    <button class="btn ghost full" style="margin-top:8px" onclick="authSheet('up')">Create account</button>
    <div class="notice">🔒 ${NOTICE}</div></div>`;
  const needVerify = !SES.verified && !isUsernameEmail(SES.email) && SES.provider !== "google";
  return `<div class="sec" style="margin-top:8px">Account</div><div class="card">
    <div class="row"><div class="avatar">${esc((SES.name || shownId() || "?").trim().charAt(0).toUpperCase())}</div><div class="grow"><div style="font-weight:800">${esc(SES.name || "Learner")}</div><div class="sub">${esc(shownId())}${SES.provider === "google" ? " · Google" : ""}</div></div></div>
    <div class="savedLine" id="savedLine">${savedLineText()}</div>
    ${needVerify ? `<div class="tip" style="margin:12px 0 0"><b>Please verify your email</b>We sent you a link. Open it, then tap "I have verified".
      <div class="row" style="margin-top:10px;gap:8px"><button class="btn small ghost" onclick="resendVerify()">Send link again</button><button class="btn small" onclick="checkVerified()">I have verified</button></div></div>` : ""}
    <div class="set" style="padding:12px 0 0"><div class="l"><b>Show me on the leaderboard</b><span>Other learners see your name, points and streak</span></div><button class="sw ${S().lbShow?"on":""}" onclick="lbShowSet(!S().lbShow)" aria-label="Show me on the leaderboard"></button></div>
    ${S().lbShow ? `<div class="set" style="padding:12px 0 0;cursor:pointer" onclick="lbNameSheet()"><div class="l"><b>Name on the leaderboard</b><span>${esc(lbName())}</span></div><span class="link">Change</span></div>` : ""}
    ${isAdminUser() ? `<button class="btn gold full" style="margin-top:12px" onclick="go('admin')">📊 Learner progress</button>` : ""}
    <button class="btn ghost full" style="margin-top:10px" onclick="signOut()">Sign out</button>
    <button class="btn ghost full" style="margin-top:8px" onclick="exportData()">📦 Download my data</button>
    <button class="btn ghost full warn" style="margin-top:8px" onclick="deleteAccountSheet()">🗑️ Delete account</button>
    <div class="notice">🔒 ${NOTICE}</div></div>`; }

/* ---------- your data: download it, delete the account (GDPR) ---------- */
const jwtBody = t => { try{ return JSON.parse(atob(String(t).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); }catch(e){ return {}; } };
async function fsGetFields(url, h){ const r = await fetch(url, {headers: h}); if (r.status === 404) return null; if (!r.ok) throw new Error("HTTP " + r.status);
  const j = await r.json().catch(() => ({})), o = {}; for (const k in (j.fields || {})) o[k] = fsRead(j.fields[k]); return o; }
let EXPORT_TEXT = "";
async function exportData(){ toast("Collecting your data…");
  const out = {app: APP.name, exported: new Date().toISOString(),
    about: "All data Deutsch Daily keeps about you. 'onThisPhone' is stored only on this phone. 'online' is stored in Google Firebase (only with an account).",
    onThisPhone: ST};
  if (SES){ out.account = {id: SES.uid, email: SES.email || "", name: SES.name || "", signIn: SES.provider || "password"};
    try{ const h = {Authorization: "Bearer " + await token()};
      out.online = {progress: await fsGetFields(docUrl(SES.uid), h), leaderboard: await fsGetFields(lbUrl(SES.uid), h)};
      if (out.online.progress && typeof out.online.progress.data === "string") try{ out.online.progress.data = JSON.parse(out.online.progress.data); }catch(e){}
    }catch(e){ out.online = {error: "Could not load the online data (" + e.message + "). Try again when you are online."}; } }
  EXPORT_TEXT = JSON.stringify(out, null, 1);
  const share = !!(native && native.shareData), kb = Math.max(1, Math.round(EXPORT_TEXT.length / 1024));
  openSheet(`<h3>📦 Your data</h3><p class="sub">Everything the app keeps about you, in JSON format (${kb} KB). ${share ? "Share it to keep a copy, for example in Google Drive or an email to yourself." : "Copy it and paste it into a note or an email to yourself."}</p>
    ${share ? `<button class="btn full" style="margin-top:14px" onclick="shareExport()">📤 Share / save</button>` : ""}
    <button class="btn ${share ? "ghost " : ""}full" style="margin-top:8px" onclick="copyExport()">📋 Copy</button>
    <textarea class="inp" id="expText" readonly style="margin-top:10px;height:140px;font:12px/1.4 monospace">${esc(EXPORT_TEXT.length > 20000 ? EXPORT_TEXT.slice(0, 20000) + "\n…" : EXPORT_TEXT)}</textarea>`); }
function copyExport(){ let ok = false;
  try{ const t = document.createElement("textarea"); t.value = EXPORT_TEXT; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.appendChild(t); t.select(); ok = document.execCommand("copy"); t.remove(); }catch(e){}
  if (ok) return toast("Copied ✓");
  if (navigator.clipboard) navigator.clipboard.writeText(EXPORT_TEXT).then(() => toast("Copied ✓"), () => toast("Could not copy")); else toast("Could not copy"); }
function shareExport(){ let ok = false; try{ ok = native.shareData(APP.name + " – my data", EXPORT_TEXT); }catch(e){} if (!ok) toast("Could not save the file. Use Copy instead."); }

let DEL_AFTER = "";   // the account to offer deleting again after signing in again
function deleteAccountSheet(){ if (!SES) return;
  openSheet(`<h3>Delete your account?</h3><p class="sub">This deletes your account <b>${esc(shownId())}</b>, your progress saved online and your leaderboard entry. <b>This can't be undone.</b></p>
    <p class="sub" style="margin-top:8px">The progress on this phone stays. You can remove it with Settings → Reset progress.</p><div id="delErr"></div>
    <button class="btn full danger" id="delGo" style="margin-top:16px" onclick="doDeleteAccount()">Delete my account</button><button class="btn ghost full" style="margin-top:8px" onclick="closeSheet()">Cancel</button>`); }
async function doDeleteAccount(){ if (!SES) return; const btn = $("#delGo"), pulled = CLOUD.pulled;
  const fail = html => { const e = $("#delErr"); if (e) e.innerHTML = html; if (btn){ btn.disabled = false; btn.textContent = "Delete my account"; } };
  if (btn){ btn.disabled = true; btn.textContent = "Deleting…"; }
  try{ const t = await token();
    // Firebase deletes an account only shortly after signing in
    if (Date.now() / 1000 - (+jwtBody(t).auth_time || 0) > 4 * 60)
      return fail(`<div class="err">For your safety, please sign in again first. Then you can delete the account. <span class="link" onclick="reauthForDelete()">Sign in again</span></div>`);
    clearTimeout(CLOUD.timer); clearTimeout(LB_RETRY); LB_RETRY = null; CLOUD.pulled = false; CLOUD.dirty = false;   // nothing may be saved again meanwhile
    const h = {Authorization: "Bearer " + t};
    for (const url of [lbUrl(SES.uid), docUrl(SES.uid)]){ const r = await fetch(url, {method: "DELETE", headers: h}); if (!r.ok && r.status !== 404) throw new Error("Could not delete (HTTP " + r.status + ")"); }
    await idt("accounts:delete", {idToken: t});
  }catch(e){ CLOUD.pulled = pulled; return fail(`<div class="err">${esc(e.message || "Network error. Are you online?")}</div>`); }
  SES = null; sesSave(); CLOUD.lastSaved = 0; LB.list = null; closeSheet(); toast("Your account was deleted"); render(); }
async function reauthForDelete(){ if (!SES) return; DEL_AFTER = SES.uid; await doSignOut(); authSheet("in"); }

/* ---------- Admin: learner progress ---------- */
let ADMIN = {list: null, error: "", loading: false};
async function loadAdmin(){ ADMIN.loading = true; ADMIN.error = ""; if (cur().s === "admin") render();
  try{ const fields = ["name","email","words","quizzes","avg","best","streak","days","last","app"];
    let list = [], page = "";
    do { const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/users?pageSize=300` + fields.map(f => "&mask.fieldPaths=" + f).join("") + (page ? "&pageToken=" + encodeURIComponent(page) : "");
      const r = await fetch(url, {headers:{Authorization:"Bearer " + await token()}}); const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 403 ? "Access denied. Only the developer's accounts can open this page." : (j.error && j.error.message || "HTTP " + r.status));
      (j.documents || []).forEach(d => { const o = {uid: d.name.split("/").pop()}; fields.forEach(f => o[f] = fsRead(d.fields && d.fields[f]));
        if (SAFE_ID.test(o.uid)) list.push(cleanDoc(o, ["words","quizzes","avg","best","streak","days","last"], ["name","email","app"])); });
      page = j.nextPageToken || ""; } while (page);
    list.sort((a, b) => (b.last || 0) - (a.last || 0)); ADMIN.list = list;
  }catch(e){ ADMIN.error = e.message; }
  ADMIN.loading = false; if (cur().s === "admin") render(); }
function vAdmin(){ if (!isAdminUser()) return header("Learner progress") + `<div class="wrap"><div class="empty"><div class="e">🔒</div>Only for the app developer.</div></div>`;
  if (!ADMIN.list && !ADMIN.loading && !ADMIN.error) setTimeout(loadAdmin, 0);
  const L = ADMIN.list || [], day = 864e5, now = Date.now();
  const active = L.filter(u => u.last && now - u.last < day).length;
  const card = u => { const d = u.last ? (now - u.last) / day : 99; const col = d < 2 ? "var(--ok)" : d < 5 ? "#F08A24" : "var(--bad)";
    const id = isUsernameEmail(u.email) ? "@" + (u.email || "").split("@")[0] : (u.email || "");
    return `<div class="card ucard"><div class="row"><div class="avatar">${esc((u.name || id || "?").charAt(0).toUpperCase())}</div>
      <div class="grow"><div style="font-weight:800">${esc(u.name || "—")}</div><div class="sub" style="word-break:break-all">${esc(id)}</div></div>
      <span class="lastDot" style="background:${col}"></span></div>
      <div class="ustats"><div><b>${u.words || 0}</b><span>words</span></div><div><b>${u.quizzes || 0}</b><span>quizzes</span></div><div><b>${u.avg || 0}%</b><span>avg score</span></div><div><b>🔥 ${u.streak || 0}</b><span>streak</span></div></div>
      <div class="sub" style="font-size:.8rem;margin-top:8px"><span style="color:${col};font-weight:700">● Last active ${u.last ? ago(u.last) : "never"}</span> · ${u.days || 0} day${u.days === 1 ? "" : "s"} learned${u.best ? ` · best ${u.best}%` : ""}${u.app ? ` · ${esc(u.app)}` : ""}</div></div>`; };
  return header("Learner progress", "Only visible to you") + `<div class="wrap">
    <div class="stats"><div class="stat"><b>${L.length}</b><span>Accounts</span></div><div class="stat"><b>${active}</b><span>Active in last 24 h</span></div></div>
    <button class="btn ghost full" style="margin-bottom:12px" onclick="loadAdmin()" ${ADMIN.loading ? "disabled" : ""}>${ADMIN.loading ? "Loading…" : "↻ Refresh"}</button>
    ${ADMIN.error ? `<div class="err">${esc(ADMIN.error)}</div>` : ""}
    ${L.map(card).join("") || (ADMIN.loading ? "" : `<div class="empty">No accounts yet.</div>`)}
    <p class="sub" style="text-align:center;font-size:.8rem">● green = active in the last 2 days · orange = 2–5 days · red = 5+ days</p></div>`; }

/* ---------- Leaderboard (all signed-in learners) ---------- */
const lbUrl = uid => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/leaderboard${uid ? "/" + uid : ""}`;
const realLbName = () => (SES.name || "").trim().slice(0, 40) || (isUsernameEmail(SES.email) ? "@" + SES.email.split("@")[0] : "Learner");
const lbName = () => ST.lbNick && ST.lbNick.on && ST.lbNick.nick ? ST.lbNick.nick : realLbName();
// Leaderboard name: the real name or a nickname the learner types (synced to their other phones in ST.lbNick)
function nickError(s){ if (s.length < 2) return "Please use at least 2 characters.";
  if (/@|https?:|www\.|\.(com|net|org|de)\b/i.test(s)) return "Please don't use an email or web address.";
  if (!/^[\p{L}\p{N} ._'-]+$/u.test(s)) return "Please use only letters, numbers, spaces and . _ ' -";
  return ""; }
let NICK_ON = false;
function lbNameSheet(){ ST.flags.lbNameSeen = 1; save(); NICK_ON = !!(ST.lbNick && ST.lbNick.on && ST.lbNick.nick);
  const real = realLbName(), nick = (ST.lbNick && ST.lbNick.nick) || "";
  openSheet(`<h3>Name on the leaderboard</h3><p class="sub">Other learners see this name. Your account and your progress stay the same.</p>
    <div class="packs" id="nickPacks">
      <div class="pack ${NICK_ON ? "" : "on"}" data-m="0" onclick="pickNick(false)"><span class="radio"></span><div class="grow"><b>My name</b><span>${esc(real)}</span></div></div>
      <div class="pack ${NICK_ON ? "on" : ""}" data-m="1" onclick="pickNick(true)"><span class="radio"></span><div class="grow"><b>A nickname</b><span>Hide your real name</span></div></div></div>
    <input class="inp" id="nickInp" maxlength="20" placeholder="Your nickname (2–20 characters)" value="${esc(nick)}" style="margin-top:10px;${NICK_ON ? "" : "display:none"}" autocomplete="off" oninput="$('#nickErr').textContent=''">
    <div id="nickErr" style="color:var(--bad);font-size:.85rem;min-height:1.2em;margin-top:4px"></div>
    <button class="btn full" style="margin-top:6px" onclick="saveNick()">Save</button>`); }
function pickNick(on){ NICK_ON = on; document.querySelectorAll("#nickPacks .pack").forEach(p => p.classList.toggle("on", (p.dataset.m === "1") === on));
  const i = $("#nickInp"); i.style.display = on ? "" : "none"; $("#nickErr").textContent = ""; if (on) i.focus(); }
function saveNick(){ let nick = ($("#nickInp").value || "").replace(/\s+/g, " ").trim();
  if (NICK_ON){ const e = nickError(nick); if (e){ $("#nickErr").textContent = e; return; } }
  else nick = (ST.lbNick && ST.lbNick.nick) || "";
  ST.lbNick = {on: NICK_ON, nick, at: Date.now()}; save(); closeSheet();
  if (LB.list){ const me = LB.list.find(u => u.uid === SES.uid); if (me) me.name = lbName(); }
  lbPush(); render(); toast(NICK_ON ? "You now appear as " + nick : "You now appear with your name"); }
/* Writing the leaderboard entry (content v40): "updated" is set by the server (REQUEST_TIME), so the database rules can check
   that points don't grow faster than learning allows. Hiding keeps the entry but empties the name (learners can't delete entries). */
const docName = path => `projects/${FIREBASE.projectId}/databases/(default)/documents/${path}`;
const commitUrl = () => `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents:commit`;
function fsCommit(writes, h, keepalive){ return fetch(commitUrl(), {method: "POST", keepalive: !!keepalive, headers: h, body: JSON.stringify({writes})}); }
function lbWrite(d, h, keepalive){ const f = {}; for (const k in d) f[k] = fsVal(d[k]);
  return fsCommit([{update: {name: docName("leaderboard/" + SES.uid), fields: f}, updateTransforms: [{fieldPath: "updated", setToServerValue: "REQUEST_TIME"}]}], h, keepalive); }
function lbShowSet(on){ ST.lbShowAt = Date.now(); setS('lbShow', on); }
// The leaderboard shows a learner only after they said yes (asked once per account; the answer is saved online).
const lbAskNeeded = () => !!(cloudOn() && SES && CLOUD.pulled && !ST.lbShowAt);
function lbAskCard(){ if (!lbAskNeeded()) return "";
  return `<div class="card remAsk lbAsk"><div class="row"><div class="ico">🏆</div><div class="grow"><div style="font-weight:800">Join the leaderboard?</div><div class="sub">Other learners would see your name (or a nickname), points and streak. You can change this any time in Settings → Account.</div></div></div>
    <div class="row" style="gap:8px;margin-top:12px"><button class="btn small grow" onclick="lbAnswer(true)">Yes, show me</button><button class="btn ghost small" onclick="lbAnswer(false)">No, stay hidden</button></div></div>`; }
function lbAnswer(on){ lbShowSet(on); if (on) lbNameSheet(); }
let LB_RETRY = null;
async function lbPush(keepalive){ if (!SES || !CLOUD.pulled) return;
  try{ const h = {"Content-Type":"application/json", Authorization:"Bearer " + await token()};
    if (!S().lbShow){ if (!ST.flags.lbHidden){ const r = await lbWrite({name: "", hidden: true, xp: xpTotal(), weekXp: xpWeek(), week: weekStart()}, h, keepalive);
        if (r.ok){ ST.flags.lbHidden = 1; try{ localStorage.setItem(KEY, JSON.stringify(ST)); }catch(e){} } } return; }
    ST.flags.lbHidden = 0;
    const base = {name: lbName(), xp: xpTotal(), weekXp: xpWeek(), week: weekStart(), words: learnedCount(), streak: streak()};
    let r = await lbWrite(Object.assign({}, base, lbMore()), h, keepalive);
    if (r.status === 403) r = await lbWrite(base, h, keepalive);   // older database rules don't take the extra numbers: keep the normal entry working
    // many points at once right after the last save (e.g. a quiz just after a word): the rules allow the extra 1000 only a minute later
    if (!r.ok && !LB_RETRY) LB_RETRY = setTimeout(() => { LB_RETRY = null; lbPush(); }, 65000);
  }catch(e){} }
/* developer only: remove a learner from the leaderboard and block them from coming back (the rules allow this only for the developer) */
let LB_BAN = "";
async function lbBan(uid){ if (!isAdminUser()) return; if (LB_BAN !== uid){ LB_BAN = uid; const b = $("#lbBanBtn"); if (b) b.textContent = "Tap again to remove and block"; return; }
  LB_BAN = ""; const u = (LB.list || []).find(x => x.uid === uid);
  try{ const h = {"Content-Type":"application/json", Authorization:"Bearer " + await token()};
    const r = await fsCommit([{update: {name: docName("lbban/" + uid), fields: {name: fsVal(u ? u.name || "" : ""), at: fsVal(new Date())}}}, {delete: docName("leaderboard/" + uid)}], h);
    if (!r.ok) throw new Error("HTTP " + r.status);
    LB.list = (LB.list || []).filter(x => x.uid !== uid); closeSheet(); render(); toast("Removed and blocked from the leaderboard");
  }catch(e){ toast("Could not remove: " + e.message); } }
// more about each learner on the leaderboard (content v40): only learning numbers, never the email
function lbMore(){ const got = Object.entries(ST.badges || {}).filter(([id]) => BADGE[id]).sort((a, b) => b[1].localeCompare(a[1]));
  return {quizzes: ST.quiz.taken || 0, avg: ST.quiz.taken ? Math.round(ST.quiz.pctSum / ST.quiz.taken) : 0, perfect: perfN(), stories: readN(),
    badges: got.length, top: got.slice(0, 4).map(([id]) => id).join(","), since: cnt().since || todayStr()}; }
let LB = {list: null, error: "", loading: false, tab: "week"};
async function loadBoard(){ if (!SES) return; LB.loading = true; LB.error = ""; if (cur().s === "leaderboard") render();
  try{ if (CLOUD.dirty) await cloudPush(); else await lbPush();
    let list = [], page = "";
    do { const r = await fetch(lbUrl() + "?pageSize=300" + (page ? "&pageToken=" + encodeURIComponent(page) : ""), {headers:{Authorization:"Bearer " + await token()}});
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 403 ? "The leaderboard isn't switched on yet. Please try again later." : (j.error && j.error.message || "HTTP " + r.status));
      (j.documents || []).forEach(d => { const o = {uid: d.name.split("/").pop()}; for (const k in (d.fields || {})) o[k] = fsRead(d.fields[k]);
        if (SAFE_ID.test(o.uid)) list.push(cleanDoc(o, ["xp","weekXp","words","streak","quizzes","avg","perfect","stories","badges","updated"], ["name","week","top","since"])); });
      page = j.nextPageToken || ""; } while (page);
    LB.list = list; LB.at = Date.now();
  }catch(e){ LB.error = e.message; }
  LB.loading = false; if (cur().s === "leaderboard") render(); }
const lvShort = xp => { const n = levelInfo(xp || 0).name; return n.startsWith("German") ? "⭐" : n.slice(0, 2); };
function lbAgo(t){ if (!t) return ""; const d = Math.round((new Date(todayStr() + "T12:00:00") - new Date(new Date(t).toDateString() + " 12:00")) / 864e5);
  return d <= 0 ? "active today" : d === 1 ? "active yesterday" : d < 30 ? `active ${d} days ago` : "not active for a while"; }
function lbProfile(uid){ const u = lbRows().find(x => x.uid === uid); if (!u) return;
  const L = levelInfo(u.xp || 0), num = v => v == null ? "—" : Number(v).toLocaleString("en"), old = u.quizzes == null;
  const since = u.since ? new Date(u.since + "T12:00:00").toLocaleDateString("en", {month: "long", year: "numeric"}) : "";
  const top = String(u.top || "").split(",").filter(id => BADGE[id]);
  const box = (v, t) => `<div><b>${v}</b><span>${t}</span></div>`;
  openSheet(`<div class="pfHead"><div class="avatar">${esc((u.name || "?").trim().charAt(0).toUpperCase() || "?")}</div><h3 style="margin:0">${esc(u.name || "Learner")}${u.uid === (SES && SES.uid) ? ` <span class="you">You</span>` : ""}</h3>
      <div class="sub">${esc(L.name)}${since ? " · learning since " + since : ""}${u.updated ? " · " + lbAgo(u.updated) : ""}</div></div>
    <div class="pfGrid">${box(num(u.week === weekStart() ? u.weekXp || 0 : 0), "points this week")}${box(num(u.xp || 0), "points in all")}${box("🔥 " + num(u.streak || 0), "day streak")}
      ${box(num(u.words || 0), "words")}${box(num(u.quizzes), "quizzes")}${box(u.avg == null || !u.quizzes ? "—" : u.avg + "%", "average quiz")}
      ${box(num(u.stories), "stories")}${box(num(u.perfect), "perfect quizzes")}${box(num(u.badges), "badges")}</div>
    ${top.length ? `<div class="sub" style="text-align:center;margin-top:14px;font-weight:700">Latest badges</div><div class="pfBadges">${top.map(id => `<span title="${esc(BADGE[id].name)}">${BADGE[id].ico}</span>`).join("")}</div>` : ""}
    ${old ? `<p class="sub" style="text-align:center;font-size:.8rem;margin-top:12px">More numbers appear when ${esc(u.name || "this learner")} updates the app.</p>` : ""}
    <button class="btn full" style="margin-top:14px" onclick="closeSheet()">Close</button>
    ${isAdminUser() && u.uid !== SES.uid ? `<button class="btn ghost full warn" id="lbBanBtn" style="margin-top:8px" onclick="lbBan(${jsq(u.uid)})">🚫 Remove from leaderboard (developer)</button>` : ""}`); LB_BAN = ""; }
function lbRows(){ const w = weekStart();
  const rows = (LB.list || []).filter(u => !u.hidden && (u.name || u.uid === (SES && SES.uid))).map(u => Object.assign({}, u, {pts: LB.tab === "week" ? (u.week === w ? u.weekXp || 0 : 0) : (u.xp || 0)}));
  if (SES && S().lbShow){ const me = rows.find(u => u.uid === SES.uid);   // always show my latest numbers
    const mine = Object.assign({uid: SES.uid, name: lbName(), xp: xpTotal(), weekXp: xpWeek(), week: w, words: learnedCount(), streak: streak(), updated: Date.now()}, lbMore());
    mine.pts = LB.tab === "week" ? mine.weekXp : mine.xp; if (me) Object.assign(me, mine); else if (LB.list) rows.push(mine); }
  rows.sort((a, b) => b.pts - a.pts || (b.streak || 0) - (a.streak || 0) || String(a.name).localeCompare(String(b.name)));
  let rank = 0, prev = null; rows.forEach((u, i) => { if (u.pts !== prev){ rank = i + 1; prev = u.pts; } u.rank = rank; });
  return rows; }
function lbCard(){ if (!cloudOn()) return "";
  let line = "Compete with other learners · earn points every day";
  if (SES && LB.list && S().lbShow){ const me = lbRows().find(u => u.uid === SES.uid); if (me && me.pts) line = `You're <b>#${me.rank}</b> ${LB.tab === "week" ? "this week" : "overall"} · ${me.pts} points`; }
  else if (SES && !LB.list && !LB.loading) setTimeout(loadBoard, 0);
  return `<div class="card lbEntry" onclick="go('leaderboard')" style="margin-top:12px"><div class="row"><div class="ico">🏆</div><div class="grow"><div style="font-weight:800">Leaderboard</div><div class="sub">${line}</div></div><span class="chev">›</span></div></div>`; }
function shareApp(){ const t = "Let's learn German together! 🇩🇪 Join me on the Deutsch Daily leaderboard: https://abrarkhan009.github.io/deutsch-daily/";
  const u = "https://wa.me/?text=" + encodeURIComponent(t);
  if (native && native.openUrl) native.openUrl(u); else if (navigator.share) navigator.share({text: t}).catch(() => {}); else window.open(u, "_blank"); }
function setLbTab(t){ LB.tab = t; render(); }
function vLeaderboard(){
  const head = header("🏆 Leaderboard", LB.tab === "week" ? "This week · starts again every Monday" : "All-time points");
  const how = `<div class="tip"><b>How to earn points</b>Quiz with all answers right and the 30 s timer: 5 questions +${quizFull(5)}, 10 questions +${quizFull(10)}, 20 questions +${quizFull(20)} (fewer right: that share; shorter timer up to ×2, no timer ×0.6) · grammar and trick quizzes: once per question · learn a word: A1 +${WORD_XP.A1}, A2 +${WORD_XP.A2}, B1 +${WORD_XP.B1} · every 7-day streak: +${STREAK_BONUS} bonus · daily goal: +${GOAL_BONUS} · weekly challenge: +${CHALLENGE_BONUS} · new badge: +50 to +3000</div>`;
  if (!cloudOn()) return head + `<div class="wrap"><div class="empty"><div class="e">🏆</div>The leaderboard is available in the Android app.</div></div>`;
  if (!SES) return head + `<div class="wrap"><div class="empty"><div class="e">🏆</div>Sign in to join the leaderboard and compete with other learners.</div>
    <button class="btn full" onclick="authSheet('in')">Sign in</button><button class="btn ghost full" style="margin-top:8px" onclick="authSheet('up')">Create account</button>${how}</div>`;
  if (!LB.list && !LB.loading && !LB.error) setTimeout(loadBoard, 0);
  const rows = lbRows(), medal = ["🥇","🥈","🥉"], me = SES.uid;
  const ini = u => esc((u.name || "?").trim().charAt(0).toUpperCase() || "?");
  const top = rows.slice(0, 3);
  const podium = top.length && top[0].pts ? `<div class="podium">${[1, 0, 2].map(i => { const u = top[i]; if (!u) return `<div class="pod empty"></div>`;
      return `<div class="pod p${i + 1} ${u.uid === me ? "me" : ""}" onclick="lbProfile(${jsq(u.uid)})" style="cursor:pointer"><div class="pm">${medal[u.rank - 1] || ""}</div><div class="avatar">${ini(u)}</div>
        <div class="pn">${esc(u.name || "Learner")}</div><div class="pp">${u.pts} pts</div><div class="pb">${u.rank}</div></div>`; }).join("")}</div>` : "";
  const list = rows.map(u => `<div class="lbRow ${u.uid === me ? "me" : ""}" onclick="lbProfile(${jsq(u.uid)})"><div class="lbRank">${u.rank <= 3 && u.pts ? medal[u.rank - 1] : u.rank}</div><div class="avatar sm">${ini(u)}</div>
      <div class="grow"><div class="lbName">${esc(u.name || "Learner")}<span class="lvChip">${lvShort(u.xp)}</span>${u.uid === me ? ` <span class="you">You</span>` : ""}</div><div class="sub">🔥 ${u.streak || 0} · ${u.words || 0} words${u.quizzes != null ? ` · ${u.quizzes} quizzes` : ""}</div></div>
      <div class="lbPts">${u.pts}<small>pts</small></div></div>`).join("");
  return head + `<div class="wrap">
    <div class="seg" style="margin:0 0 14px"><button class="${LB.tab === "week" ? "on" : ""}" onclick="setLbTab('week')">This week</button><button class="${LB.tab === "all" ? "on" : ""}" onclick="setLbTab('all')">All time</button></div>
    ${S().lbShow && !ST.flags.lbNameSeen ? `<div class="tip"><b>New: choose your leaderboard name</b>Use your real name or a nickname. <span class="link" onclick="lbNameSheet()">Choose name</span></div>` : ""}
    ${S().lbShow ? `<div class="sub" style="margin:-4px 0 12px;text-align:center">You appear as <b>${esc(lbName())}</b> · <span class="link" onclick="lbNameSheet()">Change</span></div>` : ""}
    ${lbAskNeeded() ? lbAskCard() : !S().lbShow ? `<div class="tip"><b>You are hidden</b>Turn on "Show me on the leaderboard" in Settings → Account to compete.</div>` : ""}
    ${LB.error ? `<div class="err">${esc(LB.error)}</div>` : ""}
    ${LB.loading && !LB.list ? `<div class="empty">Loading…</div>` : podium + (rows.length ? `<div class="card lbList">${list}</div>` : `<div class="empty">No one is here yet. Be the first!</div>`)}
    ${rows.length === 1 && rows[0].uid === me ? `<div class="tip"><b>Invite friends</b>Share the app so you have someone to compete with. <span class="link" onclick="shareApp()">Share app</span></div>` : ""}
    ${rows.length ? `<p class="sub" style="text-align:center;font-size:.8rem;margin:-4px 0 10px">Tap a learner to see more</p>` : ""}
    <button class="btn ghost full" style="margin-top:4px" onclick="loadBoard()" ${LB.loading ? "disabled" : ""}>${LB.loading ? "Loading…" : "↻ Refresh"}</button>
    ${how}</div>`; }

/* ---------- start ---------- */
function cloudInit(){ sesLoad(); if (!cloudOn() || !SES) return; CLOUD.lastSync = Date.now();
  token().then(() => SES.provider !== "google" && !SES.verified ? refreshUser() : null).catch(() => {}).then(syncNow); }

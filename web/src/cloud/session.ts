import type { CloudStatus, Session } from "../types";
import { native } from "../core/native";
import { expose, exposeVar } from "../core/bridge";

export const FIREBASE = {
  apiKey: "AIzaSyB3sIXgjrD4J0TXL3wxaGHZc47sNCJ92iA",   // from google-services.json → client[0].api_key[0].current_key
  projectId: "deutsch-daily-525aa",                  // from google-services.json → project_info.project_id
  webClientId: "43833341277-ci3tt0e7nsri8fg661nb5qukjckued4m.apps.googleusercontent.com",   // from google-services.json → oauth_client with client_type 3
  authRedirect: "https://deutsch-daily-525aa.web.app/auth/"
};
const ADMIN_UIDS = ["f2eYUt7mGigX6RAkvvtDkcy8Aet1", "iAxu8q7dhjQPaz945lNF5zMtq612"];
   // the developer's two accounts (same list in firestore.rules)
// Username accounts get an email address that can never receive mail (a name under the app's own Firebase domain),
// so nobody can reset their password. Until v47 it was users.deutschdaily.app, a domain that belongs to someone else
// (no account was ever made with it; sign-in still tries it once).
export const USERNAME_DOMAIN = "users.deutsch-daily-525aa.web.app", OLD_USERNAME_DOMAIN = "users.deutschdaily.app";
const SESSION_KEY = "dd_session_v1";
// Accounts exist only inside the Android app. The browser version never shows a sign-in form or keeps a session.
export const cloudOn = () => !!(native && FIREBASE.apiKey && FIREBASE.projectId);
/* ---------- session ---------- */
export let SES: Session | null = null;
export const CLOUD: CloudStatus = {saving:false, lastSaved:0, error:"", timer:undefined, dirty:false, pulled:false};
export function sesLoad(){ if (!native){ SES = null; sesSave(); return; }   // browser: also removes a session from before sign-in was app-only
  try{ SES = JSON.parse(localStorage.getItem(SESSION_KEY) || "null") || null; }catch(e){ SES = null; }
  if (SES && !SES.refreshToken && SES.rtBox){ const rt = native.unseal?.(SES.rtBox); if (rt) SES.refreshToken = rt; }
  if (SES && SES.uid && !ownerGet()) ownerSet(SES.uid); }
// app 1.4.1+: the refresh token (it keeps the account signed in) is stored only encrypted by the phone's key store
export function sesSave(){ try{ if (!SES){ localStorage.removeItem(SESSION_KEY); return; }
    const box = SES.refreshToken && native ? native.seal?.(SES.refreshToken) : null;
    const stored: Partial<Session> = Object.assign({}, SES);
    if (box){ stored.rtBox = box; delete stored.refreshToken; } else delete stored.rtBox;
    localStorage.setItem(SESSION_KEY, JSON.stringify(stored)); }catch(e){} }
// The account whose progress is on this phone (not synced). Progress made without an account is given to the first account that signs in;
// progress of one account is never given to another account.
const OWNER_KEY = "dd_owner_v1";
export const ownerGet = () => { try{ return localStorage.getItem(OWNER_KEY) || ""; }catch(e){ return ""; } };
export function ownerSet(uid: any){ try{ if (uid) localStorage.setItem(OWNER_KEY, uid); else localStorage.removeItem(OWNER_KEY); }catch(e){} }
export const isUsernameEmail = (e: any) => (e || "").endsWith("@" + USERNAME_DOMAIN) || (e || "").endsWith("@" + OLD_USERNAME_DOMAIN);
export const shownId = () => !SES ? "" : isUsernameEmail(SES.email) ? "@" + SES.email.split("@")[0] : SES.email;
export const isAdminUser = () => !!(SES && ADMIN_UIDS.includes(SES.uid));
/* ---------- REST helpers ---------- */
export async function idt(path: any, body: any){
  const r = await fetch(`https://identitytoolkit.googleapis.com/v1/${path}?key=${FIREBASE.apiKey}`, {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(authMsg(j.error && j.error.message));
  return j; }
function authMsg(code: any){ const c = (code || "").split(" ")[0];
  return (({EMAIL_EXISTS:"An account with this email or username already exists.", EMAIL_NOT_FOUND:"No account found. Check the email/username or create an account.",
    INVALID_PASSWORD:"Wrong password.", INVALID_LOGIN_CREDENTIALS:"Wrong email/username or password.", USER_DISABLED:"This account has been disabled.",
    TOO_MANY_ATTEMPTS_TRY_LATER:"Too many attempts. Please try again later.", WEAK_PASSWORD:"The password must have at least 6 characters.",
    INVALID_EMAIL:"Please enter a valid email address.", INVALID_ID_TOKEN:"Please sign in again.", TOKEN_EXPIRED:"Please sign in again.",
    OPERATION_NOT_ALLOWED:"This sign-in method is not enabled yet."}) as any)[c] || (c ? "Error: " + c.replace(/_/g, " ").toLowerCase() : "Network error. Are you online?"); }
export function setSession(j: any, extra={}){
  SES = Object.assign(SES || {}, {uid: j.localId || j.user_id, idToken: j.idToken || j.id_token, refreshToken: j.refreshToken || j.refresh_token,
    exp: Date.now() + (parseInt(j.expiresIn || j.expires_in || "3600", 10) - 60) * 1000}, extra) as Session;
  if (j.email) SES!.email = j.email;
  if (j.displayName) SES!.name = j.displayName;
  sesSave(); }
export async function token(){ if (!SES) throw new Error("Not signed in");
  if (Date.now() < SES.exp) return SES.idToken;
  const r = await fetch(`https://securetoken.googleapis.com/v1/token?key=${FIREBASE.apiKey}`, {method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded"}, body:"grant_type=refresh_token&refresh_token=" + encodeURIComponent(SES.refreshToken)});
  const j = await r.json().catch(() => ({}));
  if (!r.ok){ const m = j.error && j.error.message || ""; if (/TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED|INVALID_REFRESH_TOKEN/.test(m)){ SES = null; sesSave(); } throw new Error(authMsg(m)); }
  setSession(j); return SES.idToken; }
export async function refreshUser(){ const j = await idt("accounts:lookup", {idToken: await token()}); const u = j.users && j.users[0]; if (!u) return;
  SES!.verified = !!u.emailVerified || SES!.provider === "google"; if (u.displayName) SES!.name = u.displayName; if (u.email) SES!.email = u.email; sesSave(); }
/* ---------- your data: download it, delete the account (GDPR) ---------- */
export const jwtBody = (t: any) => { try{ return JSON.parse(atob(String(t).split(".")[1].replace(/-/g, "+").replace(/_/g, "/"))); }catch(e){ return {}; } };
export function setSES(v: any) { SES = v; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ FIREBASE, ADMIN_UIDS, ownerGet, isUsernameEmail, isAdminUser, token, sesSave, sesLoad });
exposeVar("SES", () => SES, (v: any) => { SES = v; });
expose({ CLOUD });

import { FIREBASE, isAdminUser, isUsernameEmail, token } from "./session";
import { SAFE_ID, ago, cleanDoc, docName, fsRead } from "./sync";
import { esc } from "../core/dom";
import { cur, render } from "../core/router";
import { header } from "../core/ui";
import { expose } from "../core/bridge";
import { act } from "../core/act";

/* ---------- Admin: learner progress ---------- */
const ADMIN: { list: any[] | null; error: string; loading: boolean; fb: FbMsg[]; fbError: string } = {list: null, error: "", loading: false, fb: [], fbError: ""};
interface FbMsg { id: string; type: string; message: string; name: string; email: string; app: string; at: number }
const FB_ID = /^[A-Za-z0-9_-]{1,200}$/;
// feedback messages (content v49+), newest first
async function loadFeedback(){ ADMIN.fbError = "";
  try{ const r = await fetch(`https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/feedback?pageSize=100&orderBy=at%20desc`, {headers:{Authorization:"Bearer " + await token()}});
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(r.status === 403 ? "Publish the new database rules first (Firebase console → Firestore → Rules)." : (j.error && j.error.message || "HTTP " + r.status));
    ADMIN.fb = ((j.documents || []) as {name: string; fields?: Record<string, unknown>}[]).map(d => { const f = d.fields || {}, s = (k: string) => String(fsRead(f[k]) ?? "").slice(0, 3000);
      return {id: String(d.name).split("/").pop() || "", type: s("type"), message: s("message"), name: s("name"), email: s("email"), app: s("app"), at: Number(fsRead(f.at)) || 0}; })
      .filter((m: FbMsg) => FB_ID.test(m.id));
  }catch(e){ ADMIN.fbError = (e as Error).message; } }
let FB_DEL = "";
async function fbDelete(id: string){ if (!isAdminUser() || !FB_ID.test(id)) return;
  if (FB_DEL !== id){ FB_DEL = id; render(); return; }
  FB_DEL = "";
  try{ const r = await fetch("https://firestore.googleapis.com/v1/" + docName("feedback/" + id), {method: "DELETE", headers: {Authorization: "Bearer " + await token()}});
    if (!r.ok) throw new Error("HTTP " + r.status);
    ADMIN.fb = ADMIN.fb.filter(m => m.id !== id); }catch(e){ ADMIN.fbError = "Could not delete: " + (e as Error).message; }
  render(); }
async function loadAdmin(){ ADMIN.loading = true; ADMIN.error = ""; if (cur().s === "admin") render();
  try{ const fields = ["name","email","words","quizzes","avg","best","streak","days","last","app"];
    const list: any[] = []; let page = "";
    do { const url = `https://firestore.googleapis.com/v1/projects/${FIREBASE.projectId}/databases/(default)/documents/users?pageSize=300` + fields.map(f => "&mask.fieldPaths=" + f).join("") + (page ? "&pageToken=" + encodeURIComponent(page) : "");
      const r = await fetch(url, {headers:{Authorization:"Bearer " + await token()}}); const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(r.status === 403 ? "Access denied. Only the developer's accounts can open this page." : (j.error && j.error.message || "HTTP " + r.status));
      (j.documents || []).forEach((d: any) => { const o: any = {uid: d.name.split("/").pop()}; fields.forEach(f => o[f] = fsRead(d.fields && d.fields[f]));
        if (SAFE_ID.test(o.uid)) list.push(cleanDoc(o, ["words","quizzes","avg","best","streak","days","last"], ["name","email","app"])); });
      page = j.nextPageToken || ""; } while (page);
    list.sort((a: any, b: any) => (b.last || 0) - (a.last || 0)); ADMIN.list = list;
  }catch(e: any){ ADMIN.error = e.message; }
  await loadFeedback();
  ADMIN.loading = false; if (cur().s === "admin") render(); }
export function vAdmin(){ if (!isAdminUser()) return header("Learner progress") + `<div class="wrap"><div class="empty"><div class="e">🔒</div>Only for the app developer.</div></div>`;
  if (!ADMIN.list && !ADMIN.loading && !ADMIN.error) setTimeout(loadAdmin, 0);
  const L = ADMIN.list || [], day = 864e5, now = Date.now();
  const active = L.filter(u => (u as any).last && now - (u as any).last < day).length;
  const card = (u: any) => { const d = u.last ? (now - u.last) / day : 99; const col = d < 2 ? "var(--ok)" : d < 5 ? "#F08A24" : "var(--bad)";
    const id = isUsernameEmail(u.email) ? "@" + (u.email || "").split("@")[0] : (u.email || "");
    return `<div class="card ucard"><div class="row"><div class="avatar">${esc((u.name || id || "?").charAt(0).toUpperCase())}</div>
      <div class="grow"><div style="font-weight:800">${esc(u.name || "—")}</div><div class="sub" style="word-break:break-all">${esc(id)}</div></div>
      <span class="lastDot" style="background:${col}"></span></div>
      <div class="ustats"><div><b>${u.words || 0}</b><span>words</span></div><div><b>${u.quizzes || 0}</b><span>quizzes</span></div><div><b>${u.avg || 0}%</b><span>avg score</span></div><div><b>🔥 ${u.streak || 0}</b><span>streak</span></div></div>
      <div class="sub" style="font-size:.8rem;margin-top:8px"><span style="color:${col};font-weight:700">● Last active ${u.last ? ago(u.last) : "never"}</span> · ${u.days || 0} day${u.days === 1 ? "" : "s"} learned${u.best ? ` · best ${u.best}%` : ""}${u.app ? ` · ${esc(u.app)}` : ""}</div></div>`; };
  return header("Learner progress", "Only visible to you") + `<div class="wrap">
    <div class="stats"><div class="stat"><b>${L.length}</b><span>Accounts</span></div><div class="stat"><b>${active}</b><span>Active in last 24 h</span></div></div>
    <button class="btn ghost full" style="margin-bottom:12px" ${act("click", ["loadAdmin"])} ${ADMIN.loading ? "disabled" : ""}>${ADMIN.loading ? "Loading…" : "↻ Refresh"}</button>
    ${ADMIN.error ? `<div class="err">${esc(ADMIN.error)}</div>` : ""}
    <div class="sec">💬 Feedback${ADMIN.fb.length ? ` (${ADMIN.fb.length})` : ""}</div>
    ${ADMIN.fbError ? `<div class="err">${esc(ADMIN.fbError)}</div>` : ""}
    ${ADMIN.fb.map(m => `<div class="card fbMsg"><div class="sub" style="font-size:.8rem"><b>${esc(m.type || "Feedback")}</b> · ${m.at ? ago(m.at) : ""}${m.app ? " · " + esc(m.app) : ""}</div>
      <div style="white-space:pre-wrap;word-break:break-word;margin:6px 0">${esc(m.message)}</div>
      ${m.name || m.email ? `<div class="sub" style="word-break:break-all">— ${esc(m.name)} ${m.email ? `&lt;${esc(m.email)}&gt;` : ""}</div>` : ""}
      <button class="btn ghost small${FB_DEL === m.id ? " warn" : ""}" style="margin-top:8px" ${act("click", ["fbDelete", m.id])}>${FB_DEL === m.id ? "Tap again to delete" : "Delete"}</button></div>`).join("")
      || (ADMIN.loading || ADMIN.fbError ? "" : `<div class="empty">No feedback yet.</div>`)}
    <div class="sec">Accounts</div>
    ${L.map(card).join("") || (ADMIN.loading ? "" : `<div class="empty">No accounts yet.</div>`)}
    <p class="sub" style="text-align:center;font-size:.8rem">● green = active in the last 2 days · orange = 2–5 days · red = 5+ days</p></div>`; }

// Reached by name from buttons (act()), the Android app or the end-to-end tests.
expose({ loadAdmin, fbDelete });

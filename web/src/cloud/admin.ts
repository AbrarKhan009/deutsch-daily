import { FIREBASE, isAdminUser, isUsernameEmail, token } from "./session";
import { SAFE_ID, ago, cleanDoc, fsRead } from "./sync";
import { esc } from "../core/dom";
import { cur, render } from "../core/router";
import { header } from "../core/ui";
import { expose } from "../core/bridge";

/* ---------- Admin: learner progress ---------- */
const ADMIN: { list: any[] | null; error: string; loading: boolean } = {list: null, error: "", loading: false};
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
    <button class="btn ghost full" style="margin-bottom:12px" onclick="loadAdmin()" ${ADMIN.loading ? "disabled" : ""}>${ADMIN.loading ? "Loading…" : "↻ Refresh"}</button>
    ${ADMIN.error ? `<div class="err">${esc(ADMIN.error)}</div>` : ""}
    ${L.map(card).join("") || (ADMIN.loading ? "" : `<div class="empty">No accounts yet.</div>`)}
    <p class="sub" style="text-align:center;font-size:.8rem">● green = active in the last 2 days · orange = 2–5 days · red = 5+ days</p></div>`; }

// Reached by name from HTML onclick strings, the Android app or the end-to-end tests.
expose({ loadAdmin });

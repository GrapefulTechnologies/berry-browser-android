const SB_URL = "https://" + "dedzbudcfhthkbscmnah" + ".supabase.co";
const SB_KEY = "sb_publishable_T_oL1P_iFBya8fM93QuFIQ_iJ17T1sR";
const ENGINES = { ddg: "https://duckduckgo.com", brave: "https://brave.com", startpage: "https://startpage.com", google: "https://google.com" };
const eng = document.getElementById("engine");
if (ENGINES[localStorage.getItem("berry_engine")]) eng.value = localStorage.getItem("berry_engine");
eng.onchange = () => localStorage.setItem("berry_engine", eng.value);
document.getElementById("sform").onsubmit = (e) => {
  e.preventDefault();
  const q = document.getElementById("q").value.trim();
  if (!q) return;
  location.href = (q.includes(".") && !q.includes(" ")) ? (q.startsWith("http") ? q : "https://" + q) : (ENGINES[eng.value] || ENGINES.ddg) + encodeURIComponent(q);
};
function getTiles() { try { const a = JSON.parse(localStorage.getItem("berry_tiles") || "[]"); return Array.isArray(a) ? a : []; } catch (err) { return []; } }
function renderTiles() {
  const grid = document.getElementById("grid"); grid.innerHTML = "";
  const tiles = getTiles();
  tiles.forEach((t, idx) => {
    const a = document.createElement("a"); a.className = "tile"; a.href = t.url;
    a.innerHTML = `<div class="del" title="Remove">✕</div><div class="dot">${t.name.slice(0,1).toUpperCase()}</div><span>${t.name}</span>`;
    a.querySelector(".del").onclick = (ev) => { ev.preventDefault(); ev.stopPropagation(); tiles.splice(idx, 1); localStorage.setItem("berry_tiles", JSON.stringify(tiles)); renderTiles(); };
    grid.appendChild(a);
  });
  const add = document.createElement("div"); add.className = "tile";
  add.innerHTML = `<div class="dot" style="background:#334155;">+</div><span>Add Shortcut</span>`;
  add.onclick = () => {
    const name = prompt("Shortcut Name:"); if (!name) return;
    let url = prompt("Website URL:"); if (!url) return;
    if (!url.startsWith("http")) url = "https://" + url;
    tiles.push({ name: name.trim(), url: url.trim() }); localStorage.setItem("berry_tiles", JSON.stringify(tiles)); renderTiles();
  };
  grid.appendChild(add);
}
function tick() {
  const now = new Date();
  document.getElementById("clock").textContent = now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) + " • " + now.toLocaleDateString([], { weekday: "short", month: "short", day: "numeric" });
}
tick(); setInterval(tick, 10000); renderTiles();
let curNb = 0;
const nbBox = document.getElementById("nbBox"), nbText = document.getElementById("nbText"), nbPages = document.getElementById("nbPages"), nbStatus = document.getElementById("nbStatus");
const getNb = () => { try { const a = JSON.parse(localStorage.getItem("grapeful_notebook_pages") || "null"); return Array.isArray(a) && a.length === 3 ? a : [localStorage.getItem("grapeful_notebook") || "", "", ""]; } catch (err) { return ["", "", ""]; } };
const showNb = (i) => { curNb = i; nbText.value = getNb()[i] || ""; nbPages.querySelectorAll("button").forEach((b, idx) => b.classList.toggle("active", idx === i)); };
document.getElementById("nbToggle").onclick = () => nbBox.classList.toggle("open");
nbPages.onclick = (e) => { const b = e.target.closest("button"); if (b) showNb(Number(b.dataset.page)); };
nbText.oninput = () => { const a = getNb(); a[curNb] = nbText.value; localStorage.setItem("grapeful_notebook_pages", JSON.stringify(a)); nbStatus.textContent = "Saved"; };
document.getElementById("nbCopy").onclick = () => { navigator.clipboard.writeText(nbText.value); nbStatus.textContent = "Copied!"; setTimeout(() => nbStatus.textContent = "Saved", 1200); };
document.getElementById("nbClear").onclick = () => { if (confirm("Clear this note tab?")) { nbText.value = ""; const a = getNb(); a[curNb] = ""; localStorage.setItem("grapeful_notebook_pages", JSON.stringify(a)); } };
showNb(0);
const $ = (id) => document.getElementById(id);
let mode = "signin";
const sbHeaders = (t) => t ? { "apikey": SB_KEY, "Content-Type": "application/json", "Authorization": "Bearer " + t } : { "apikey": SB_KEY, "Content-Type": "application/json" };
const getSession = () => { try { return JSON.parse(localStorage.getItem("grapeful_sb_session") || "null"); } catch (err) { return null; } };

async function syncCloud(pushFirst) {
  const s = getSession(); if (!s) return;
  $("cloudStatus").textContent = "Syncing...";
  try {
    if (pushFirst) {
      await fetch(`${SB_URL}/rest/v1/grapeful_profiles`, {
        method: "POST", headers: { ...sbHeaders(s.access_token), "Prefer": "resolution=merge-duplicates" },
        body: JSON.stringify({ user_id: s.user.id, display_name: s.name, email: s.user.email, tiles: getTiles(), notebook_pages: getNb(), updated_at: new Date().toISOString() })
      });
    } else {
      const r = await fetch(`${SB_URL}/rest/v1/grapeful_profiles?user_id=eq.${s.user.id}&select=*`, { headers: sbHeaders(s.access_token) });
      const rows = await r.json();
      if (Array.isArray(rows) && rows[0]) {
        if (Array.isArray(rows[0].tiles)) { localStorage.setItem("berry_tiles", JSON.stringify(rows[0].tiles)); renderTiles(); }
        if (Array.isArray(rows[0].notebook_pages)) { localStorage.setItem("grapeful_notebook_pages", JSON.stringify(rows[0].notebook_pages)); showNb(curNb); }
      } else { await syncCloud(true); }
    }
    $("cloudStatus").textContent = "Cloud synced ✓";
  } catch (err) { $("cloudStatus").textContent = "Sync error: " + err.message; }
}

async function loadMessages() {
  const s = getSession(); if (!s) return;
  try {
    const r = await fetch(`${SB_URL}/rest/v1/grapeful_messages?select=*&order=created_at.desc&limit=15`, { headers: sbHeaders(s.access_token) });
    const msgs = await r.json();
    const feed = $("msgFeed");
    if (!Array.isArray(msgs) || !msgs.length) { feed.innerHTML = `<div style="color:#64748b;">No messages yet.</div>`; return; }
    feed.innerHTML = msgs.reverse().map(m => `<div class="msg-item"><strong style="color:#c084fc;">${m.sender_name}</strong> <span style="color:#64748b;font-size:10px;">→ ${m.recipient_email}</span><br>${m.body.replace(/</g,"&lt;")}</div>`).join("");
    feed.scrollTop = feed.scrollHeight;
  } catch (err) {}
}

function renderAcc() {
  const s = getSession();
  if (s && s.user) {
    $("accDot").classList.add("online"); $("accLabel").textContent = s.name;
    $("accAuthView").style.display = "none"; $("accMemberView").style.display = "flex";
    $("memberName").textContent = s.name + " • Grapeful Cloud"; $("memberEmail").textContent = s.user.email;
    $("subGreeting").textContent = "Grapeful Technologies • Welcome back, " + s.name;
    loadMessages();
  } else {
    $("accDot").classList.remove("online"); $("accLabel").textContent = "Grapeful Account";
    $("accAuthView").style.display = "flex"; $("accMemberView").style.display = "none";
    $("subGreeting").textContent = "Grapeful Technologies • Fast, Private & Yours";
  }
}

$("accToggle").onclick = () => { $("accMsg").textContent = ""; $("accBox").classList.toggle("open"); if (getSession()) loadMessages(); };
$("tabSignIn").onclick = () => { mode="signin"; $("tabSignIn").classList.add("active"); $("tabSignUp").classList.remove("active"); $("accName").style.display="none"; $("accSubmitBtn").textContent="Sign In"; $("accMsg").textContent=""; };
$("tabSignUp").onclick = () => { mode="signup"; $("tabSignUp").classList.add("active"); $("tabSignIn").classList.remove("active"); $("accName").style.display="block"; $("accSubmitBtn").textContent="Create Cloud Account"; $("accMsg").textContent=""; };

$("accSubmitBtn").onclick = async () => {
  const email = $("accEmail").value.trim().toLowerCase(), password = $("accPass").value;
  if (!email.includes("@")) { $("accMsg").textContent = "Enter a valid email."; return; }
  if (password.length < 6) { $("accMsg").textContent = "Password must be 6+ characters."; return; }
  $("accMsg").style.color = "#38bdf8"; $("accMsg").textContent = "Connecting to Grapeful Cloud...";
  try {
    if (mode === "signup") {
      const name = $("accName").value.trim() || email.split("@")[0];
      const r = await fetch(`${SB_URL}/auth/v1/signup`, { method: "POST", headers: sbHeaders(), body: JSON.stringify({ email, password, data: { display_name: name } }) });
      const d = await r.json();
      if (!r.ok) { $("accMsg").style.color = "#f472b6"; $("accMsg").textContent = d.msg || d.error_description || "Sign up failed."; return; }
      if (!d.access_token) { $("accMsg").style.color = "#4ade80"; $("accMsg").textContent = "Verification email sent! Check your inbox, then Sign In."; return; }
      localStorage.setItem("grapeful_sb_session", JSON.stringify({ access_token: d.access_token, user: d.user, name }));
      renderAcc(); await syncCloud(true);
    } else {
      const r = await fetch(`${SB_URL}/auth/v1/token?grant_type=password`, { method: "POST", headers: sbHeaders(), body: JSON.stringify({ email, password }) });
      const d = await r.json();
      if (!r.ok) { $("accMsg").style.color = "#f472b6"; $("accMsg").textContent = d.error_description || d.msg || "Invalid login or unconfirmed email."; return; }
      const name = (d.user && d.user.user_metadata && d.user.user_metadata.display_name) || email.split("@")[0];
      localStorage.setItem("grapeful_sb_session", JSON.stringify({ access_token: d.access_token, user: d.user, name }));
      $("accPass").value = ""; renderAcc(); await syncCloud(false);
    }
  } catch (err) { $("accMsg").style.color = "#f472b6"; $("accMsg").textContent = "Error: " + (err && err.message ? err.message : err); }
};

$("cloudSyncBtn").onclick = () => syncCloud(true);
$("msgSendBtn").onclick = async () => {
  const s = getSession(); if (!s) return;
  const to = $("msgTo").value.trim().toLowerCase(), body = $("msgBody").value.trim();
  if (!to.includes("@") || !body) return;
  $("msgBody").value = "";
  await fetch(`${SB_URL}/rest/v1/grapeful_messages`, { method: "POST", headers: sbHeaders(s.access_token), body: JSON.stringify({ sender_email: s.user.email, sender_name: s.name, recipient_email: to, body }) });
  loadMessages();
};
$("accLogoutBtn").onclick = () => { localStorage.removeItem("grapeful_sb_session"); renderAcc(); };
renderAcc();

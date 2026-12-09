const BERRY_THEMES = {
  berry: { bg: "#120624" },
  neon:  { bg: "linear-gradient(135deg, #ff5500, #ff9500)" },
  ocean: { bg: "#041126" }
};

window.applyBerryTheme = async function(name, sync) {
  const t = BERRY_THEMES[name] || BERRY_THEMES.berry;
  localStorage.setItem("berry_theme", name);
  document.body.style.background = t.bg;
  document.querySelectorAll(".theme-pill").forEach(b => b.style.outline = b.dataset.t === name ? "2px solid #fff" : "none");
  if (sync !== false && typeof SUPABASE_URL !== "undefined") {
    try {
      const u = JSON.parse(localStorage.getItem("grapeful_user") || localStorage.getItem("sb_user") || "{}");
      const uid = u.id || (u.user && u.user.id);
      const tok = u.access_token || localStorage.getItem("grapeful_token");
      if (uid && tok) fetch(SUPABASE_URL + "/rest/v1/grapeful_profiles?id=eq." + uid, { method: "PATCH", headers: { apikey: SUPABASE_ANON_KEY, Authorization: "Bearer " + tok, "Content-Type": "application/json" }, body: JSON.stringify({ theme: name }) });
    } catch (e) {}
  }
};

window.addEventListener("DOMContentLoaded", () => {
  const bar = document.createElement("div");
  bar.style.cssText = "position:fixed;top:12px;left:14px;z-index:9998;display:flex;gap:6px;background:rgba(10,10,18,0.85);padding:5px 8px;border-radius:999px;border:1px solid rgba(255,255,255,0.2);";
  [["berry","🫐 Berry","#581c87"],["neon","🔥 Neon","#ea580c"],["ocean","🌊 Ocean","#1e40af"]].forEach(([id,lbl,bg]) => {
    const b = document.createElement("button");
    b.className = "theme-pill"; b.dataset.t = id; b.textContent = lbl;
    b.style.cssText = `background:${bg};color:#fff;border:none;border-radius:999px;padding:4px 10px;font-size:11px;font-weight:700;cursor:pointer;`;
    b.onclick = () => applyBerryTheme(id, true);
    bar.appendChild(b);
  });
  const pyBtn = document.createElement("a");
  pyBtn.id = "berry-py-pill";
  pyBtn.href = "python.html";
  pyBtn.textContent = "🐍 Berry Python";
  pyBtn.style.cssText = "position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:9998;background:linear-gradient(135deg,#15803d,#16a34a);color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,0.28);border-radius:999px;padding:10px 18px;font-size:13px;font-weight:800;box-shadow:0 8px 24px rgba(22,163,74,0.4);";
  document.body.appendChild(pyBtn);
  const bpBtn = document.createElement("a");
  bpBtn.id = "berry-play-pill";
  bpBtn.href = "berryplay.html";
  bpBtn.textContent = "🎮 BerryPlay";
  bpBtn.style.cssText = "position:fixed;bottom:18px;left:calc(50% + 145px);transform:translateX(-50%);z-index:9998;background:linear-gradient(135deg,#7e22ce,#9333ea);color:#fff;text-decoration:none;border:1px solid rgba(255,255,255,0.28);border-radius:999px;padding:10px 18px;font-size:13px;font-weight:800;box-shadow:0 8px 24px rgba(126,34,206,0.45);";
  document.body.appendChild(bpBtn);
  document.body.appendChild(bar);
  applyBerryTheme(localStorage.getItem("berry_theme") || "berry", false);

  const AVATAR = "berry_ai_avatar.png";
  const fab = document.createElement("button");
  fab.innerHTML = `<img src="${AVATAR}" onerror="this.style.display='none'" style="width:24px;height:24px;border-radius:50%;object-fit:cover;background:#fff;"><span>✨ Berry AI</span>`;
  fab.style.cssText = "position:fixed;bottom:18px;left:18px;z-index:9998;display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,#7e22ce,#c026d3);color:#fff;border:1px solid rgba(255,255,255,0.3);border-radius:999px;padding:8px 16px 8px 10px;font-weight:800;font-size:13px;cursor:pointer;box-shadow:0 8px 24px rgba(126,34,206,0.45);";

  const box = document.createElement("div");
  box.style.cssText = "display:none;position:fixed;bottom:70px;left:18px;width:360px;max-width:92vw;height:450px;z-index:9999;background:#0f172a;color:#f8fafc;border:1px solid rgba(192,132,252,0.45);border-radius:16px;box-shadow:0 16px 40px rgba(0,0,0,0.65);flex-direction:column;overflow:hidden;font-family:system-ui,sans-serif;";
  box.innerHTML = `<div style="background:linear-gradient(135deg,#3b0764,#6b21a8);padding:10px 14px;display:flex;justify-content:space-between;align-items:center;"><div style="display:flex;align-items:center;gap:9px;"><img src="${AVATAR}" onerror="this.style.display='none'" style="width:30px;height:30px;border-radius:50%;background:#fff;object-fit:cover;"><strong style="font-size:14px;">Berry AI</strong></div><button id="bai-x" style="background:none;border:none;color:#fff;font-size:16px;cursor:pointer;">✕</button></div><div id="bai-log" style="flex:1;padding:12px;overflow-y:auto;display:flex;flex-direction:column;gap:10px;font-size:13px;"></div><form id="bai-f" style="display:flex;gap:6px;padding:10px;background:#090d16;border-top:1px solid #1e293b;"><input id="bai-i" placeholder="Message Berry AI..." autocomplete="off" style="flex:1;background:#1e293b;color:#fff;border:1px solid #334155;border-radius:10px;padding:8px 10px;font-size:13px;outline:none;" /><button type="submit" style="background:#9333ea;color:#fff;border:none;border-radius:10px;padding:8px 12px;font-weight:700;cursor:pointer;">Send</button></form>`;
  document.body.append(fab, box);

  const log = document.getElementById("bai-log");
  const add = (html, isUser) => {
    const row = document.createElement("div");
    row.style.cssText = isUser ? "display:flex;justify-content:flex-end;" : "display:flex;align-items:flex-start;gap:8px;";
    if (!isUser) {
      const img = document.createElement("img");
      img.src = AVATAR;
      img.onerror = function() { this.style.display = "none"; };
      img.style.cssText = "width:26px;height:26px;border-radius:50%;background:#fff;object-fit:cover;flex-shrink:0;margin-top:2px;";
      row.appendChild(img);
    }
    const m = document.createElement("div");
    m.style.cssText = isUser
      ? "background:#7e22ce;color:#fff;padding:8px 12px;border-radius:14px 14px 4px 14px;max-width:82%;line-height:1.4;"
      : "background:#1e293b;color:#f8fafc;padding:9px 12px;border-radius:14px 14px 14px 4px;max-width:84%;line-height:1.45;";
    m.innerHTML = html;
    row.appendChild(m);
    log.appendChild(row);
    log.scrollTop = log.scrollHeight;
    return m;
  };

  add("Hey! I'm Berry AI, your assistant built right into Berry Browser. How can I help you today?", false);
  fab.onclick = () => { box.style.display = box.style.display === "none" ? "flex" : "none"; document.getElementById("bai-i").focus(); };
  document.getElementById("bai-x").onclick = () => { box.style.display = "none"; };

  document.getElementById("bai-f").onsubmit = async (e) => {
    e.preventDefault();
    const inp = document.getElementById("bai-i"), q = inp.value.trim();
    if (!q) return;
    inp.value = ""; add(q.replace(/</g, "&lt;"), true);
    const low = q.toLowerCase();

    if (low === "open berryplay" || low === "berryplay" || low === "play fortnite") { add("Launching <b>BerryPlay Cloud Gaming</b> — wanna play Fortnite on Linux? We gotchu!", false); setTimeout(() => location.href = "berryplay.html", 400); return; }
    if (low === "open python" || low === "python" || low === "python compiler") { add("Opening <b>Berry Python Offline Compiler</b> for you now!", false); setTimeout(() => location.href = "python.html", 400); return; }
    if (low === "open berryos" || low === "berryos") { add("Opening <b>BerryOS 0.2</b> for you now!", false); setTimeout(() => location.href = "berryos.html", 450); return; }
    if (low.startsWith("note:")) {
      const txt = q.slice(5).trim(), n = JSON.parse(localStorage.getItem("grapeful_notes") || "{}");
      n.General = (n.General ? n.General + "\n• " : "• ") + txt;
      localStorage.setItem("grapeful_notes", JSON.stringify(n));
      add("Got it! I saved that to <b>The Grapeful Notebook</b>.", false); return;
    }
    if (low.startsWith("theme ") && BERRY_THEMES[low.slice(6).trim()]) {
      const th = low.slice(6).trim(); applyBerryTheme(th, true);
      add("Done! Switched your theme to <b>" + th.toUpperCase() + "</b> and synced it to your Grapeful Cloud ID.", false); return;
    }
    const tmp = q.match(/^(-?\d+(?:\.\d+)?)\s*°?\s*(f|c)\s*(?:to|in)\s*°?\s*(f|c)$/i);
    if (tmp) {
      const v = parseFloat(tmp[1]), f = tmp[2].toLowerCase(), t = tmp[3].toLowerCase();
      add(f === "f" && t === "c" ? `${v}°F is <b>${((v-32)*5/9).toFixed(1)}°C</b>.` : `${v}°C is <b>${((v*9/5)+32).toFixed(1)}°F</b>.`, false); return;
    }
    if (/^[0-9+\-*/().%\s]+$/.test(q) && /[0-9]/.test(q) && /[+\-*/%]/.test(q)) {
      try { const val = Function('"use strict";return(' + q + ')')(); if (isFinite(val)) { add("That equals <b>" + val + "</b>.", false); return; } } catch (e) {}
    }

    const chat = {
      "hi": "Hey! How is your day going?",
      "hello": "Hello! What can I help you with?",
      "hey": "Hey there! Ask me anything.",
      "how are you": "I'm running fast and bloat-free inside Berry Browser! How are you?",
      "who are you": "I'm Berry AI, your built-in assistant created by Grapeful Technologies.",
      "who made you": "I was created by the founder of Grapeful Technologies for Berry Browser!"
    };
    const key = low.replace(/[!?.]+$/g, "").trim();
    if (chat[key]) { add(chat[key], false); return; }

    const wait = add("<i>Searching the web...</i>", false);
    const cleanQ = q.replace(/^(what is a|what is an|what is|what are|who is|who was|where is|when was|how does|how do|tell me about|define|explain)\s+/i, "").replace(/\?+$/, "").trim();
    const wkHost = ["en", "wikipedia", "org"].join(".");
    const ddgHost = ["api", "duckduckgo", "com"].join(".");

    try {
      const url = "https://" + wkHost + "/w/api.php?action=query&generator=search&gsrsearch=" + encodeURIComponent(cleanQ || q) + "&gsrlimit=3&prop=extracts&exintro=1&explaintext=1&exsentences=3&format=json&origin=*";
      const data = await fetch(url).then(r => r.json());
      const pages = data.query && data.query.pages ? Object.values(data.query.pages).sort((a, b) => a.index - b.index) : [];

      if (pages.length > 0 && pages[0].extract) {
        let reply = "<b>" + pages[0].title + ":</b> " + pages[0].extract;
        if (pages.length > 1) {
          const more = pages.slice(1).filter(x => x.extract).map(x => "• <b>" + x.title + ":</b> " + x.extract.split(". ")[0] + ".").join("<br>");
          if (more) reply += "<div style='margin-top:8px;padding-top:6px;border-top:1px solid #334155;font-size:12px;color:#cbd5e1;'><b>Related results:</b><br>" + more + "</div>";
        }
        wait.innerHTML = reply;
      } else {
        const ddg = await fetch("https://" + ddgHost + "/?q=" + encodeURIComponent(q) + "&format=json&no_html=1&skip_disambig=1").then(r => r.json()).catch(() => ({}));
        const ans = ddg.AbstractText || ddg.Answer || (ddg.RelatedTopics && ddg.RelatedTopics[0] && ddg.RelatedTopics[0].Text);
        wait.innerHTML = ans ? ans : "I searched the web for <b>" + q.replace(/</g, "&lt;") + "</b>, but couldn't pull a clean text snippet—try asking about a specific topic, person, place, or science fact!";
      }
    } catch (err) {
      wait.innerHTML = "I couldn't reach the web right now—check your Wi-Fi connection and try again!";
    }
  };
});

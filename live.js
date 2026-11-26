// "En direct sur TikTok" banner (glass pill, bottom of the screen). Hidden unless she is live.
// It shows when CONFIG.liveApi (the checker script) says she is live, or with ?livetest=1 in the address (to check the look).
// Nothing else on the site depends on this file.
(function () {
  if (typeof CONFIG === "undefined") return;
  const test = /[?&]livetest=1\b/.test(location.search);

  function showLive() {
    if (document.getElementById("liveBanner")) return;
    if (!test && sessionStorage.getItem("liveClosed")) return;
    const en = location.pathname.indexOf("/en/") === 0 || (localStorage.lang === "en" && location.pathname.indexOf("/en/") !== 0 && document.documentElement.lang !== "fr");
    const tx = en
      ? { title: "Marwa is live", sub: "on TikTok", btn: "Join", close: "Close" }
      : { title: "Marwa est en direct", sub: "sur TikTok", btn: "Rejoindre", close: "Fermer" };
    const css = document.createElement("style");
    css.textContent =
      "#liveBanner{position:fixed;z-index:7;left:50%;transform:translateX(-50%);bottom:max(16px,env(safe-area-inset-bottom));display:flex;align-items:center;gap:.7rem;padding:.5rem .55rem .5rem 1rem;border-radius:999px;background:rgba(255,246,247,.82);-webkit-backdrop-filter:blur(14px) saturate(160%);backdrop-filter:blur(14px) saturate(160%);border:1px solid rgba(255,255,255,.7);box-shadow:0 12px 30px -12px rgba(184,80,109,.7);white-space:nowrap;max-width:calc(100% - 1.5rem)}" +
      "#liveBanner a.go{display:flex;align-items:center;gap:.7rem;color:#2a1e21;text-decoration:none}" +
      "#liveBanner .dot{width:9px;height:9px;border-radius:50%;background:#ff3b5c;flex:none;animation:livepulse 1.6s infinite}" +
      "@keyframes livepulse{0%{box-shadow:0 0 0 0 rgba(255,59,92,.6)}70%{box-shadow:0 0 0 9px rgba(255,59,92,0)}100%{box-shadow:0 0 0 0 rgba(255,59,92,0)}}" +
      "@media(prefers-reduced-motion:reduce){#liveBanner .dot{animation:none}}" +
      "#liveBanner .tx{font-family:var(--serif,Georgia,serif);font-size:1.1rem;font-weight:600;line-height:1.15}" +
      "#liveBanner .tx small{display:block;font:400 .62rem/1.2 Jost,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#6e5a5f}" +
      "#liveBanner .btn{background:#b8506d;color:#fff;border-radius:999px;padding:.45rem 1rem;font:500 .72rem/1.2 Jost,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase}" +
      "#liveBanner .x{background:none;border:0;color:#6e5a5f;font-size:1.1rem;line-height:1;padding:.4rem .5rem;cursor:pointer}" +
      "@media(max-width:600px){#liveBanner{gap:.5rem;padding-left:.85rem}#liveBanner .tx{font-size:1rem}#liveBanner .x{display:none}}";
    document.head.appendChild(css);
    const box = document.createElement("div");
    box.id = "liveBanner";
    const a = document.createElement("a");
    a.className = "go";
    a.href = CONFIG.tiktok.replace(/\/$/, "") + "/live";
    a.target = "_blank";
    a.rel = "noopener";
    a.setAttribute("aria-label", tx.title + " " + tx.sub);
    a.innerHTML = '<span class="dot"></span><span class="tx">' + tx.title + "<small>" + tx.sub + '</small></span><span class="btn">' + tx.btn + "</span>";
    const x = document.createElement("button");
    x.className = "x";
    x.type = "button";
    x.setAttribute("aria-label", tx.close);
    x.textContent = "×";
    x.onclick = () => { box.remove(); sessionStorage.setItem("liveClosed", "1"); };
    box.append(a, x);
    document.body.appendChild(box);
  }

  function hideLive() {
    const b = document.getElementById("liveBanner");
    if (b) b.remove();
  }

  // Ask the checker now and then; show or hide the pill as her live starts or ends. Fails quietly: no answer = no banner.
  function check() {
    if (document.hidden) return;
    fetch(CONFIG.liveApi, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => { if (d && d.live) showLive(); else hideLive(); })
      .catch(() => {});
  }

  if (test) showLive();
  else if (CONFIG.liveApi) {
    addEventListener("load", () => setTimeout(() => { check(); setInterval(check, 90000); }, 3000));
  }
})();

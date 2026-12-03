// Floating WhatsApp button on every page: for visitors who would rather just talk to the owner than use the website.
// A click opens WhatsApp with a short greeting and is counted for Meta: the "Contact" event (fired by pages.js / app.js
// for every wa.me link) plus the custom event "WhatsAppFloatClick", so these chats can be told apart in Events Manager.
(function () {
  if (typeof CONFIG === "undefined" || !CONFIG.whatsapp) return;
  const en = () => document.documentElement.lang === "en";
  const text = () => (en() ? "Hello Pink Tips! I have a question." : "Bonjour Pink Tips ! J'ai une question.");
  const link = () => "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(text());
  const label = () => (en() ? "Chat with Pink Tips on WhatsApp" : "Écrire à Pink Tips sur WhatsApp");

  const css = document.createElement("style");
  css.textContent =
    "#waFloat{position:fixed;z-index:6;right:12px;bottom:max(14px,env(safe-area-inset-bottom));width:54px;height:54px;border-radius:50%;background:#25d366;color:#fff;display:flex;align-items:center;justify-content:center;box-shadow:0 10px 24px -8px rgba(0,0,0,.45);text-decoration:none;transition:transform .2s}" +
    "#waFloat:hover{transform:scale(1.07)}#waFloat:focus-visible{outline:3px solid #fff;outline-offset:2px;box-shadow:0 0 0 6px #25d366}" +
    "#waFloat svg{width:30px;height:30px;fill:currentColor}" +
    "#waFloat::after{content:'';position:absolute;inset:0;border-radius:50%;border:2px solid #25d366;animation:wapulse 2.4s infinite;pointer-events:none}" +
    "@keyframes wapulse{0%{transform:scale(1);opacity:.7}70%,100%{transform:scale(1.5);opacity:0}}" +
    "@media(prefers-reduced-motion:reduce){#waFloat::after{animation:none}}" +
    "@media(max-width:600px){body:has(#liveBanner) #waFloat{bottom:80px}}";
  document.head.appendChild(css);

  const a = document.createElement("a");
  a.id = "waFloat";
  a.target = "_blank";
  a.rel = "noopener";
  a.href = link();
  a.setAttribute("aria-label", label());
  a.title = label();
  a.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.62-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48 0 1.46 1.07 2.88 1.22 3.07.15.2 2.1 3.2 5.08 4.49.7.3 1.26.49 1.7.62.72.23 1.36.2 1.87.12.57-.08 1.76-.72 2-1.41.25-.7.25-1.29.17-1.41-.07-.12-.27-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.8 11.8 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.9 11.9 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.17-3.48-8.41"/></svg>';

  // Meta: the standard Contact event is sent by pages.js / app.js; this adds the custom one. The pixel may still be
  // starting on the first tap, so try again for a few seconds instead of losing the event.
  function count(n) {
    n = n || 0;
    if (window.fbq) fbq("trackCustom", "WhatsAppFloatClick", { page: location.pathname });
    else if (n < 8) setTimeout(() => count(n + 1), 500);
    if (window.gtag) gtag("event", "whatsapp_float_click", { page: location.pathname });
  }
  a.addEventListener("click", () => { a.href = link(); count(); });

  document.body.appendChild(a);
})();

// Reviews carousel: a thin progress bar under the strip shows how far along the swipe is.
document.querySelectorAll(".rev-strip").forEach((s) => {
  const bar = document.createElement("div"), fill = document.createElement("i");
  bar.className = "rev-bar"; bar.appendChild(fill); s.after(bar);
  const upd = () => {
    const max = s.scrollWidth - s.clientWidth;
    fill.style.width = (s.clientWidth / s.scrollWidth * 100) + "%";
    fill.style.marginLeft = (max > 0 ? s.scrollLeft / max * (100 - s.clientWidth / s.scrollWidth * 100) : 0) + "%";
  };
  s.addEventListener("scroll", upd, { passive: true }); window.addEventListener("resize", upd); s.querySelectorAll("img").forEach((i) => i.addEventListener("load", upd)); upd();

  // Auto-advance one review every few seconds while the strip is on screen; the first touch, click, wheel or key press stops it for good.
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let on = false, timer;
  const step = () => {
    if (document.hidden) return;
    const next = [...s.querySelectorAll("img")].find((i) => i.offsetLeft - s.offsetLeft > s.scrollLeft + 5);
    const end = s.scrollLeft >= s.scrollWidth - s.clientWidth - 2;
    s.scrollTo({ left: next && !end ? next.offsetLeft - s.offsetLeft : 0, behavior: "smooth" });
  };
  const stop = () => { clearInterval(timer); on = false; seen.disconnect(); };
  ["pointerdown", "touchstart", "wheel", "keydown"].forEach((e) => s.addEventListener(e, stop, { once: true, passive: true }));
  const seen = new IntersectionObserver(([e]) => { clearInterval(timer); if (e.isIntersecting) timer = setInterval(step, 3500); });
  seen.observe(s);
});

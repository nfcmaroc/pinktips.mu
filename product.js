// Product pages are built from the sheet at build time (build_pages.py). This script
//  1) shows the French or English texts (the page holds both; the choice is shared with the shop), and
//  2) keeps the price and availability current if the sheet changed before the next rebuild.
(function () {
  const slug = (s) => s.toLowerCase().replace(/œ/g, "oe").replace(/&/g, "et").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const here = location.pathname.split("/").filter(Boolean).pop();

  function show(l) {
    try { localStorage.lang = l; } catch (e) { /* private mode */ }
    document.documentElement.lang = l;
    document.querySelectorAll("[data-l]").forEach((e) => { e.hidden = e.dataset.l !== l || (e.hasAttribute("data-order") && e.dataset.soldout === "1"); });
    document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === l));
  }
  let lang = "fr";
  try { lang = localStorage.lang === "en" ? "en" : "fr"; } catch (e) { /* default French */ }
  document.querySelectorAll("[data-lang]").forEach((b) => b.addEventListener("click", () => show(b.dataset.lang)));
  document.querySelectorAll("[data-order][hidden]").forEach((b) => { if (b.dataset.l === "fr") b.dataset.soldout = "1"; });
  show(lang);

  // size choice: the order button needs a size first, and adds it to the WhatsApp message
  const box = document.querySelector("[data-sizes]");
  let chosen = "";
  let cap = 99;   // stock limit for sets without sizes (toenails), filled from the live sheet
  if (box) box.addEventListener("click", (e) => {
    const b = e.target.closest("[data-size]");
    if (!b || b.disabled) return;
    chosen = b.dataset.size;
    box.querySelectorAll("[data-size]").forEach((c) => { c.classList.toggle("on", c === b); c.setAttribute("aria-pressed", c === b ? "true" : "false"); });
    document.querySelectorAll("[data-sizeerr]").forEach((x) => (x.hidden = true));
  });
  document.querySelectorAll("a[data-order][data-needsize]").forEach((a) => {
    const base = a.getAttribute("href");
    a.addEventListener("click", (e) => {
      if (!chosen) {
        e.preventDefault(); e.stopPropagation(); // no size yet: no chat opened, no Meta Contact counted
        document.querySelectorAll("[data-sizeerr]").forEach((x) => (x.hidden = false));
        box.scrollIntoView({ block: "center", behavior: "smooth" });
        return;
      }
      a.href = base + encodeURIComponent(" – " + (a.dataset.l === "en" ? "size " : "taille ") + chosen);
    });
  });

  // "Add to cart": same cart as the shop page (localStorage.cart, key = set id, plus @@ and the size)
  const say = (fr, en) => (document.documentElement.lang === "en" ? en : fr);
  let toast, toastTimer;
  function showToast(b, size, limit) {
    if (!toast) {
      toast = document.createElement("div");
      toast.className = "addedp"; toast.setAttribute("role", "status");
      document.body.appendChild(toast);
    }
    toast.innerHTML = "";
    const row = document.createElement("div"); row.className = "addedp-row";
    if (b.dataset.photo) { const im = new Image(); im.src = b.dataset.photo; im.width = im.height = 52; im.alt = ""; row.appendChild(im); }
    const tx = document.createElement("div"); tx.className = "addedp-txt";
    const h = document.createElement("b"); h.textContent = limit ? say("Stock limite atteint pour cette taille", "Stock limit reached for this size") : say("Ajouté au panier ✓", "Added to cart ✓");
    const sp = document.createElement("span"); sp.textContent = say(b.dataset.name, b.dataset.nameEn || b.dataset.name) + (size ? " · " + say("Taille ", "Size ") + size : "");
    tx.append(h, sp); row.appendChild(tx);
    const btns = document.createElement("div"); btns.className = "addedp-btns";
    const go = document.createElement("a"); go.className = "btn"; go.href = "/#cart"; go.textContent = say("Voir le panier", "View cart");
    const more = document.createElement("a"); more.className = "ghost-btn"; more.href = "/#shop"; more.textContent = say("Continuer mes achats", "Keep shopping");
    btns.append(go, more);
    toast.append(row, btns);
    toast.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("show"), 9000);
  }
  function track(b, size) {
    const send = (n) => {
      if (window.fbq) fbq("track", "AddToCart", { content_name: b.dataset.name + (size ? " " + size : ""), content_ids: [b.dataset.pid], value: +b.dataset.price, currency: "MUR" });
      else if (n < 8) setTimeout(() => send(n + 1), 500);
    };
    send(0);
    if (window.gtag) gtag("event", "add_to_cart", { currency: "MUR", value: +b.dataset.price });
  }
  document.querySelectorAll("[data-addcart]").forEach((b) => b.addEventListener("click", () => {
    if (box && !chosen) {
      document.querySelectorAll("[data-sizeerr]").forEach((x) => (x.hidden = false));
      box.scrollIntoView({ block: "center", behavior: "smooth" });
      return;
    }
    let cart = {};
    try { cart = JSON.parse(localStorage.cart || "{}"); } catch (e) { cart = {}; }
    if (!cart || typeof cart !== "object" || Array.isArray(cart)) cart = {};
    const key = chosen ? b.dataset.pid + "@@" + chosen : b.dataset.pid;
    const chip = chosen && box.querySelector('[data-size="' + chosen + '"]');
    const max = chip ? parseInt(chip.dataset.stock) || 0 : cap;
    const have = cart[key] || 0;
    if (have >= max) { showToast(b, chosen, true); return; }
    cart[key] = have + 1;
    try { localStorage.cart = JSON.stringify(cart); } catch (e) { /* private mode: nothing to save */ }
    showToast(b, chosen, false);
    track(b, chosen);
  }));

  function parseCSV(text) {
    const rows = []; let row = [], cell = "", q = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (q) { if (c === '"' && text[i + 1] === '"') { cell += '"'; i++; } else if (c === '"') q = false; else cell += c; }
      else if (c === '"') q = true;
      else if (c === ",") { row.push(cell); cell = ""; }
      else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cell); rows.push(row); row = []; cell = ""; }
      else cell += c;
    }
    if (cell || row.length) { row.push(cell); rows.push(row); }
    return rows;
  }

  addEventListener("load", () => setTimeout(async () => {
    try {
      const res = await fetch(CONFIG.sheet + "&t=" + Date.now());
      if (!res.ok) return;
      const all = parseCSV(await res.text());
      const r = all.slice(1).find((x) => x[0] && slug(x[0] + " " + x[1]) === here);
      if (!r) return;
      const price = parseInt(String(r[2]).replace(/\D/g, "")) || 0;
      // size stock from the sheet (header XS, S, M, L...): same rules as the shop page
      // every set comes in XS, S, M, L; a number in a size column overrides the Stock for that size, empty = available
      const stocks = {}, cols = {};
      all[0].forEach((h, i) => { h = h.trim().toUpperCase(); if (/^(XXS|XS|S|M|L|XL|XXL)$/.test(h)) cols[h] = i; });
      const base = Math.max(0, parseInt(r[4]) || 0);
      (Object.keys(cols).length ? Object.keys(cols) : ["XS", "S", "M", "L"]).forEach((h) => { const v = cols[h] >= 0 ? (r[cols[h]] || "").trim() : ""; stocks[h] = v !== "" ? Math.max(0, parseInt(v) || 0) : base; });
      const sized = true;
      const total = Object.values(stocks).reduce((x, y) => x + y, 0);
      if (!box) cap = Math.max(...Object.values(stocks));
      const out = !(total > 0) || /^(true|vrai|oui|x|1)$/i.test((r[5] || "").trim());
      if (sized && box) box.querySelectorAll("[data-size]").forEach((c) => {
        const n = stocks[c.dataset.size] || 0;
        c.dataset.stock = n; c.disabled = n <= 0; c.classList.toggle("out", n <= 0);
        if (n <= 0 && chosen === c.dataset.size) { chosen = ""; c.classList.remove("on"); c.setAttribute("aria-pressed", "false"); }
      });
      const p = document.querySelector("[data-price]"); if (p) p.textContent = "Rs " + price;
      const a = document.querySelector("[data-avail]"); if (a) a.classList.toggle("out", out);
      document.querySelectorAll("[data-order]").forEach((b) => { b.dataset.soldout = out ? "1" : "0"; });
      show(document.documentElement.lang === "en" ? "en" : "fr");
    } catch (e) { /* the page already shows the build-time values */ }
  }, 800));
})();

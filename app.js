const T = {
  fr: {
    bar: "Livraison La Poste partout à Maurice · Retrait à Pamplemousses · Paiement Juice",
    kicker: "Posés en 1\u00a0minute · Réutilisables", title: "Faux ongles press-on,\nfaits main à Maurice",
    shopNow: "Voir la collection",
    step1: "Choisissez vos ongles", step2: "Commandez sur WhatsApp", step3: "Payez par Juice, on poste",
    navShop: "Collection", navHow: "Comment commander", navAbout: "Nos ongles", navContact: "Contact",
    shop: "La collection", shopKicker: "Faits main, avec amour",
    ticker: ["Faits main", "Réutilisables", "Posés en 1\u00a0minute", "Livraison partout à Maurice", "Retrait à Pamplemousses", "Paiement Juice"], add: "Ajouter", soldOut: "Rupture de stock",
    inclTitle: "Dans chaque set", incl1: "2 planches d'adhésifs ultra-résistants et waterproof", incl2: "Une lime à ongles", incl3: "Un bâtonnet en bois pour les cuticules", incl4: "Une lingette alcool pour préparer l'ongle", inclText: "Tout ce qu'il faut pour une pose facile, sans rien acheter en plus.",
    revQuote: "« Je tenais absolument à te parler des ongles que j'ai achetés chez toi : je les ai portés à l'hôtel ce week-end et honnêtement ils étaient incroyables. Ils n'ont pas bougé du tout, même avec toute la baignade que j'ai faite, et ils étaient tellement confortables que j'en oubliais presque que je les portais. Ils font vraiment très haute qualité aussi. Merci beaucoup, je suis super contente ! »", revTitle: "Elles en parlent", revText: "De vrais messages de clientes, reçus après livraison.",
    whyTitle: "Réutilisables, sans dégâts", whyText: "Nos press-on se posent en 1\u00a0minute, tiennent plusieurs jours et se retirent sans abîmer vos ongles.",
    cart: "Votre panier", empty: "Votre panier est vide.", total: "Total",
    name: "Nom et prénom", address: "Adresse de livraison", phone: "Téléphone",
    order: "Commander sur WhatsApp", payNote: "Nous confirmons sur WhatsApp, puis vous payez par Juice.",
    delivery: "Livraison par La Poste partout à Maurice, ou retrait gratuit à Pamplemousses. Paiement par Juice après confirmation sur WhatsApp.",
    deliveryTbc: "à confirmer", shipTitle: "Livraison", shipPost: "Envoi La Poste", shipExpress: "Envoi express (2 jours)", shipPickup: "Retrait à Pamplemousses", free: "Gratuit", msgPickup: "Retrait à Pamplemousses (gratuit)",
    msgHello: "Bonjour Pinktips ! Je voudrais commander :", msgDelivery: "Livraison", msgTotal: "Total",
    msgName: "Nom", msgAddress: "Adresse", msgPhone: "Téléphone",
    loadError: "Les produits n'ont pas pu être chargés. Rechargez la page dans un instant.",
    sizeGuide: "Guide des tailles", sizeLabel: "Taille", sizePick: "Choisir une taille", sizeNote: "Taille barrée = rupture de stock", msgSize: "taille", pieces24: "24 pièces, sans taille",
    returns: "Retours et échanges", addedTitle: "Ajouté au panier ✓", keepShopping: "Continuer mes achats", goCheckout: "Commander",
  },
  en: {
    bar: "La Poste delivery all over Mauritius · Pick-up in Pamplemousses · Pay with Juice",
    kicker: "On in 1\u00a0minute · Reusable", title: "Press-on nails,\nmade in Mauritius",
    shopNow: "Shop the collection",
    step1: "Pick your nails", step2: "Order on WhatsApp", step3: "Pay with Juice, we post",
    navShop: "Shop", navHow: "How to order", navAbout: "Our nails", navContact: "Contact",
    shop: "The collection", shopKicker: "Handmade with love",
    ticker: ["Handmade", "Reusable", "On in 1\u00a0minute", "Delivery all over Mauritius", "Pick-up in Pamplemousses", "Pay with Juice"], add: "Add", soldOut: "Sold out",
    inclTitle: "In every set", incl1: "2 packs of extra-strong, waterproof nail stickers", incl2: "A nail file", incl3: "A wooden cuticle stick", incl4: "An alcohol prep pad", inclText: "Everything you need for an easy application, nothing else to buy.",
    revQuote: "“I really wanted to tell you about the nails I bought from you: I wore them at the hotel this weekend and honestly they were incredible. They didn't move at all, even with all the swimming I did, and they were so comfortable I almost forgot I was wearing them. They are really high quality too. Thank you so much, I'm super happy!”", revTitle: "What our customers say", revText: "Real messages from customers, received after delivery.",
    whyTitle: "Reusable, no damage", whyText: "Our press-ons go on in 1\u00a0minute, last for days and come off without hurting your natural nails.",
    cart: "Your cart", empty: "Your cart is empty.", total: "Total",
    name: "Full name", address: "Delivery address", phone: "Phone",
    order: "Order on WhatsApp", payNote: "We confirm on WhatsApp, then you pay with Juice.",
    delivery: "Delivery by La Poste all over Mauritius, or free pick-up in Pamplemousses. Pay with Juice after we confirm on WhatsApp.",
    deliveryTbc: "to be confirmed", shipTitle: "Delivery", shipPost: "La Poste delivery", shipExpress: "Express delivery (2 days)", shipPickup: "Pick-up in Pamplemousses", free: "Free", msgPickup: "Pick-up in Pamplemousses (free)",
    msgHello: "Hello Pinktips! I would like to order:", msgDelivery: "Delivery", msgTotal: "Total",
    msgName: "Name", msgAddress: "Address", msgPhone: "Phone",
    loadError: "The products could not be loaded. Please reload the page in a moment.",
    sizeGuide: "Size guide", sizeLabel: "Size", sizePick: "Choose a size", sizeNote: "Crossed-out size = sold out", msgSize: "size", pieces24: "24 pieces, no size needed",
    returns: "Returns and exchanges", addedTitle: "Added to cart ✓", keepShopping: "Keep shopping", goCheckout: "Checkout",
  },
};

let lang = localStorage.lang === "en" ? "en" : "fr";   // only these two exist: any other saved value is ignored
let products = [];
// { "productId" or "productId@@size": qty }. A cart that is damaged (not JSON, not an object) starts empty instead of stopping the shop.
let cart = (() => { try { const c = JSON.parse(localStorage.cart || "{}"); return c && typeof c === "object" && !Array.isArray(c) ? c : {}; } catch (e) { return {}; } })();
const SEP = "@@";                  // cart key = product id, then @@ and the size when the product has sizes
const sel = {};                    // size picked on each card (by product id), before it goes in the cart
const keyOf = (p, size) => (size ? p.id + SEP + size : p.id);
const stockOf = (p, size) => (p.sized ? p.sizes[size] || 0 : p.stock);
const $ = (s) => document.querySelector(s);
const rs = (n) => "Rs " + n.toLocaleString("fr-FR");
const t = (k) => T[lang][k];
const dn = (s) => (lang === "en" ? enName(s) : s);   // product name or variant as shown in the chosen language

// --- tracking (only runs when an ID is set in config.js) ---
function track(event, data = {}) {
  if (window.fbq) fbq(["PageView", "ViewContent", "AddToCart", "InitiateCheckout"].includes(event) ? "track" : "trackCustom", event, data);
  if (window.ttq) ttq.track(event, data);
  if (window.gtag) {
    const ga = { AddToCart: "add_to_cart", InitiateCheckout: "begin_checkout" }[event] || event;
    gtag("event", ga, { currency: data.currency, value: data.value });
  }
}
// what the cart holds right now, in the shape the ad pixels expect (ids, total, currency)
function cartData() {
  const it = Object.entries(cart).map(([k, q]) => ({ p: products.find((x) => x.id === k.split(SEP)[0]), q })).filter((x) => x.p);
  return { content_ids: it.map((x) => x.p.id), content_type: "product", value: it.reduce((n, x) => n + x.p.price * x.q, 0), currency: "MUR" };
}
function loadPixels() {
  if (CONFIG.analytics) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    gtag("js", new Date()); gtag("config", CONFIG.analytics);
    const s = document.createElement("script"); s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + CONFIG.analytics;
    document.head.appendChild(s);
  }
  if (CONFIG.metaPixel) {
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq("init", CONFIG.metaPixel); fbq("track", "PageView");
  }
  if (CONFIG.tiktokPixel) {
    !function(w,d,t){w.TiktokAnalyticsObject=t;var ttq=w[t]=w[t]||[];ttq.methods=["page","track","identify","instances","debug","on","off","once","ready","alias","group","enableCookie","disableCookie"];ttq.setAndDefer=function(t,e){t[e]=function(){t.push([e].concat(Array.prototype.slice.call(arguments,0)))}};for(var i=0;i<ttq.methods.length;i++)ttq.setAndDefer(ttq,ttq.methods[i]);ttq.load=function(e){var n="https://analytics.tiktok.com/i18n/pixel/events.js";ttq._i=ttq._i||{};ttq._i[e]=[];ttq._i[e]._u=n;var o=d.createElement("script");o.async=!0;o.src=n+"?sdkid="+e+"&lib="+t;var a=d.getElementsByTagName("script")[0];a.parentNode.insertBefore(o,a)}}(window,document,"ttq");
    ttq.load(CONFIG.tiktokPixel); ttq.page();
  }
}

// --- sheet reading: tiny CSV parser that handles "quoted, cells" ---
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
  return rows.filter((r) => r.some((c) => c.trim()));
}

// ---- Products show at once: from the last live answer kept on this device, or from the copy built into the page.
// The live sheet is then asked for the real stock; the cards are only redrawn if something changed.
const compactCSV = (rows) => rows.map((r) => r.map((c) => (/[",\n\r]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c)).join(",")).join("\n");
let shown = "";   // the sheet text the grid was last drawn from

const isToes = (name, variant) => { const s = (name + " " + variant).toLowerCase(); return /pieds|\btoes?\b/.test(s) && !s.includes("mains"); };
function parseProducts(text) {
  const all = parseCSV(text);
  // every set comes in XS, S, M, L. Optional size columns in the sheet (header XS, S, M, L...) give the stock of one size
  // (0 = that size is sold out); an empty cell means "available", up to the set's Stock number
  const found = all[0].map((h, i) => [h.trim().toUpperCase(), i]).filter(([h]) => /^(XXS|XS|S|M|L|XL|XXL)$/.test(h));
  const sizeCols = found.length ? found : ["XS", "S", "M", "L"].map((h) => [h, -1]);
  return all.slice(1).map((r) => {
    const [name, variant, price, photo, stock, rupture] = r;
    const sizes = {};
    for (const [h, i] of sizeCols) sizes[h] = i >= 0 && (r[i] || "").trim() !== "" ? Math.max(0, parseInt(r[i]) || 0) : Math.max(0, parseInt(stock) || 0);
    // toenail sets (name has "pieds", not "mains") come as 24 pieces with no size: no picker, stock = the best size column
    const sized = !isToes(name, variant);
    const vals = Object.values(sizes);
    const total = sized ? vals.reduce((x, y) => x + y, 0) : Math.max(...vals);
    return {
      id: (name + "|" + variant).trim(),
      name: name.trim(), variant: (variant || "").trim(),
      price: parseInt(String(price).replace(/[.,]\d{1,2}$/, "").replace(/\D/g, "")) || 0, // "300.50" is 300, not 30050
      photo: (photo || "").trim(),
      sizes, sized, stock: total,
      soldOut: !(total > 0) || /^(true|vrai|oui|x|1)$/i.test((rupture || "").trim()),
    };
  }).filter((p) => p.name);
}

// drop anything in the cart that vanished, sold out or lost its size since last visit (only done with the live sheet)
function pruneCart() {
  for (const k in cart) {
    const [id, size = ""] = k.split(SEP);
    const p = products.find((x) => x.id === id && !x.soldOut);
    if (!Number.isInteger(cart[k]) || cart[k] < 1 || !p || (p.sized ? !(p.sizes[size] > 0) : size)) delete cart[k]; else cart[k] = Math.min(cart[k], stockOf(p, size));
  }
  save();
}

// the copy of the products to draw first: last live answer on this device, else the copy built into the page
function firstProducts() {
  let text = "";
  try { text = localStorage.sheetCache || ""; } catch (e) { /* storage blocked */ }
  if (!text) { const el = document.getElementById("snap"); try { text = el ? JSON.parse(el.textContent) : ""; } catch (e) { text = ""; } }
  if (!text) return;
  try { const list = parseProducts(text); if (list.length) { products = list; shown = text; } } catch (e) { /* damaged copy: wait for the live sheet */ }
}

async function refreshProducts() {
  const url = CONFIG.sheet + (CONFIG.sheet.includes("?") ? "&" : "?") + "t=" + Date.now(); // never show an old stock
  const res = await fetch(url);
  if (!res.ok) throw new Error("sheet " + res.status);
  const all = parseCSV(await res.text());
  const text = compactCSV([all[0]].concat(all.slice(1).filter((r) => (r[0] || "").trim())));   // the sheet holds hundreds of empty rows
  products = parseProducts(text);
  pruneCart();
  try { localStorage.sheetCache = text; } catch (e) { /* storage blocked */ }
  if (text !== shown) { shown = text; renderGrid(); }
  renderCart();
}

function img(url, w) {
  return url.includes("images.unsplash.com") ? `${url}${url.includes("?") ? "&" : "?"}auto=format&fit=crop&w=${w}&h=${Math.round(w * 1.25)}&q=70` : url;
}
// local product photos exist in two WebP sizes (name-400.webp, name-800.webp); any other photo URL is used as it is
const LOCAL = /\/img\/products\/([\w-]+)\.jpg$/; // letters, digits, dashes only: the name goes straight into HTML attributes
const DRIVE = /googleusercontent\.com\/d\/([\w-]+)/;
// file name (no size, no extension) of the local copy of a set's photo, if there is one. Photos hosted on Google Drive are copied into
// img/products by build_pages.py as <slug>-<first 8 letters of the Drive id>: much faster and more reliable than Google's thumbnail address
function photoBase(p) { let m = p.photo.match(LOCAL); if (m) return m[1]; m = p.photo.match(DRIVE); return m ? slug(p.name + " " + p.variant) + "-" + m[1].slice(0, 8).toLowerCase() : null; }
function small(p) { const b = photoBase(p); return b ? `img/products/${b}-400.webp` : img(p.photo, 400); }
function srcset(p) { const b = photoBase(p); return b ? ` srcset="img/products/${b}-400.webp 400w, img/products/${b}-800.webp 800w" sizes="(min-width: 760px) 25vw, 50vw"` : ""; }
// a Drive photo whose local copy does not exist yet (new photo, build not run): fall back to the original address
document.addEventListener("error", (e) => {
  const im = e.target;
  if (im && im.tagName === "IMG" && im.dataset.fb && im.getAttribute("src") !== im.dataset.fb) { im.removeAttribute("srcset"); im.src = im.dataset.fb; }
}, true);
const slug = (s) => s.toLowerCase().replace(/œ/g, "oe").replace(/&/g, "et").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const pageOf = (p) => "p/" + slug(p.name + " " + p.variant) + "/";
const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

function sizesHtml(p, i) {
  if (!p.sized) return `<div class="sizes"><small class="szn">${t("pieces24")}</small></div>`;   // toenails: no size, just the piece count
  if (p.soldOut) return `<div class="sizes"></div>`;   // kept (empty) so every card has the same six rows
  const chips = Object.entries(p.sizes).map(([sz, n]) => `<button type="button" class="sz${sel[p.id] === sz ? " on" : ""}${n > 0 ? "" : " out"}" data-size="${sz}" data-i="${i}" aria-pressed="${sel[p.id] === sz}" ${n > 0 ? "" : `disabled title="${t("soldOut")}"`}>${sz}</button>`).join("");
  const anyOut = Object.values(p.sizes).some((n) => n <= 0);
  return `<div class="sizes" role="group" aria-label="${t("sizeLabel")}"><span class="szl">${t("sizeLabel")}</span>${chips}${anyOut ? `<small class="szn">${t("sizeNote")}</small>` : ""}<a href="#" class="szg" data-guide>${t("sizeGuide")}</a></div>`;
}
function addLabel(p, i) { return p.soldOut ? t("soldOut") : p.sized && !sel[p.id] ? t("sizePick") : t("add"); }
function renderGrid() {
  $("#grid").innerHTML = products.map((p, i) => `
    <article class="card${p.soldOut ? " out" : ""}">
      <div class="pic"><a href="${pageOf(p)}"><img src="${esc(small(p))}"${srcset(p)}${DRIVE.test(p.photo) ? ` data-fb="${esc(img(p.photo, 400))}"` : ""} width="400" height="400" alt="${esc(dn(p.name))}" loading="${i < 4 ? "eager" : "lazy"}" decoding="async"></a>
        ${p.soldOut ? `<span class="ribbon">${t("soldOut")}</span>` : ""}</div>
      <h3><a href="${pageOf(p)}">${esc(dn(p.name))}</a></h3>
      <p class="variant">${esc(dn(p.variant))}</p>
      ${sizesHtml(p, i)}
      <p class="price">${rs(p.price)}</p>
      <button class="btn small" data-add="${i}" ${p.soldOut || (p.sized && !sel[p.id]) ? "disabled" : ""}>${addLabel(p, i)}</button>
    </article>`).join("");
}
// a size was picked: update only that card, so the others and their fade-in are left alone
function pickSize(i, size) {
  const card = $("#grid").children[i], p = products[i];
  sel[p.id] = size;
  card.querySelector(".sizes").outerHTML = sizesHtml(p, i);
  const b = card.querySelector("[data-add]"); b.disabled = false; b.textContent = addLabel(p, i);
}

function renderCart() {
  const items = Object.entries(cart).map(([k, q]) => { const [id, size = ""] = k.split(SEP); return { p: products.find((x) => x.id === id), q, size, k }; }).filter((x) => x.p);
  const sub = items.reduce((n, x) => n + x.p.price * x.q, 0);
  $("#count").textContent = items.reduce((n, x) => n + x.q, 0);
  $("#lines").innerHTML = items.length ? items.map(({ p, q, size, k }) => `
    <li><img src="${esc(small(p))}" width="60" height="60" alt="">
      <div><b>${esc(dn(p.name))}</b>${p.variant ? `<small>${esc(dn(p.variant))}</small>` : ""}${size ? `<small>${t("sizeLabel")} ${esc(size)}</small>` : ""}<span>${rs(p.price)}</span></div>
      <div class="qty"><button data-dec="${esc(k)}">−</button><span>${+q}</span><button data-inc="${esc(k)}" ${q >= stockOf(p, size) ? "disabled" : ""}>+</button></div></li>`).join("")
    : `<li class="empty">${t("empty")}</li>`;
  $("#total").textContent = rs(sub + (items.length ? fee() : 0));
  $("#order").disabled = !items.length;
  return { items, sub };
}

function applyLang() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach((el) => (el.textContent = t(el.dataset.t)));
  document.querySelectorAll("[data-lang]").forEach((b) => b.classList.toggle("on", b.dataset.lang === lang));
  $("#shipPostPrice").textContent = CONFIG.delivery == null ? t("deliveryTbc") : rs(CONFIG.delivery);
  $("#shipExpressPrice").textContent = rs(CONFIG.deliveryExpress);
  // ticker: the list twice, so the scroll loops without a gap
  $("#ticker").innerHTML = [...t("ticker"), ...t("ticker")].map((w) => `<span>${w}</span>`).join("");
  renderGrid(); renderCart(); reveal();
}

// soft fade-in as sections scroll into view
const seen = "IntersectionObserver" in window && new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), seen.unobserve(e.target))), { rootMargin: "0px 0px -8% 0px" });
function reveal() {
  if (!seen) return;
  document.querySelectorAll(".card:not(.reveal), .banner:not(.reveal), .steps > div:not(.reveal)").forEach((el) => { el.classList.add("reveal"); seen.observe(el); });
}

// "added to cart" popup: keep shopping or go to checkout
let addedTimer;
function showAdded(p, size) {
  $("#addedImg").src = small(p); $("#addedImg").alt = dn(p.name);
  $("#addedName").textContent = dn(p.name) + (p.variant ? " · " + dn(p.variant) : "") + (size ? " · " + t("sizeLabel") + " " + size : "");
  $("#added").hidden = false;
  requestAnimationFrame(() => $("#added").classList.add("show"));
  $("#count").parentElement.classList.remove("bump"); void $("#count").offsetWidth; $("#count").parentElement.classList.add("bump");
  clearTimeout(addedTimer); addedTimer = setTimeout(hideAdded, 6000);
}
function hideAdded() {
  clearTimeout(addedTimer);
  $("#added").classList.remove("show");
  setTimeout(() => ($("#added").hidden = true), 300);
}

// delivery choice: La Poste (paid) or free pick-up; pick-up needs no address
const pickup = () => $("input[name=ship]:checked").value === "pickup";
const express = () => $("input[name=ship]:checked").value === "express";
const fee = () => (pickup() ? 0 : express() ? CONFIG.deliveryExpress : CONFIG.delivery || 0);
document.addEventListener("change", (e) => {
  if (e.target.name !== "ship") return;
  $("#addressField").hidden = pickup();
  $("#checkout").address.required = !pickup();
  renderCart();
});

function save() { try { localStorage.cart = JSON.stringify(cart); } catch (e) { /* storage blocked: the cart lives in memory only */ } }
function setOpen(open) { $("#cart").hidden = $("#shade").hidden = !open; document.body.classList.toggle("lock", open); }

// Where the visitor came from (ad links carry ?utm_source=...&utm_content=fr|en). Kept on the device so it survives the trip to the cart.
(() => { try { const q = new URLSearchParams(location.search), s = (q.get("utm_source") || "").replace(/[^\w-]/g, "").slice(0, 12);
  if (s) localStorage.src = [s, (q.get("utm_content") || "").replace(/[^\w-]/g, "").slice(0, 6)].filter(Boolean).join("-"); } catch (e) { /* storage blocked: no source line */ } })();
const srcLine = () => { try { return localStorage.src ? ["", `Ref : ${localStorage.src}`] : []; } catch (e) { return []; } };

function whatsappMessage(form) {
  const { items, sub } = renderCart();
  const lines = items.map(({ p, q, size }) => `• ${q} × ${p.name}${p.variant ? " (" + p.variant + ")" : ""}${size ? " – " + t("msgSize") + " " + size : ""} – ${rs(p.price)} = ${rs(p.price * q)}`);
  const deliv = pickup() ? t("msgPickup") : express() ? `${t("shipExpress")} ${rs(CONFIG.deliveryExpress)}` : `${t("shipPost")} ${CONFIG.delivery == null ? t("deliveryTbc") : rs(CONFIG.delivery)}`;
  return [t("msgHello"), "", ...lines, "", `${t("msgDelivery")} : ${deliv}`, `*${t("msgTotal")} : ${rs(sub + fee())}*`, "",
    `${t("msgName")} : ${form.name.value.trim()}`, ...(pickup() ? [] : [`${t("msgAddress")} : ${form.address.value.trim()}`]), `${t("msgPhone")} : ${form.phone.value.trim()}`, ...srcLine()].join("\n");
}

document.addEventListener("click", (e) => {
  const b = e.target.closest("button"); if (!b) return;
  if (b.dataset.lang) { lang = localStorage.lang = b.dataset.lang; applyLang(); }
  if (b.dataset.size) pickSize(+b.dataset.i, b.dataset.size);
  if (b.dataset.add) {
    const i = +b.dataset.add, p = products[i], size = p.sized ? sel[p.id] : "";
    if (p.sized && !size) return;
    const k = keyOf(p, size);
    cart[k] = Math.min((cart[k] || 0) + 1, stockOf(p, size)); save(); renderCart(); showAdded(p, size);
    track("AddToCart", { content_name: p.name + (size ? " " + size : ""), content_ids: [p.id], content_type: "product", value: p.price, currency: "MUR" });
  }
  if (b.dataset.inc) { const [id, size = ""] = b.dataset.inc.split(SEP), p = products.find((x) => x.id === id); cart[b.dataset.inc] = Math.min(cart[b.dataset.inc] + 1, stockOf(p, size)); save(); renderCart(); }
  if (b.dataset.dec) { if (--cart[b.dataset.dec] <= 0) delete cart[b.dataset.dec]; save(); renderCart(); }
  if (b.id === "openCart") { setOpen(true); track("InitiateCheckout", cartData()); }
  if (b.id === "closeCart" || b.id === "keepShopping2") setOpen(false);
  if (b.id === "keepShopping") hideAdded();
  if (b.id === "goCheckout") { hideAdded(); setOpen(true); track("InitiateCheckout", cartData()); }
});
$("#shade").onclick = () => setOpen(false);
document.addEventListener("keydown", (e) => e.key === "Escape" && (setOpen(false), hideAdded()));

$("#checkout").addEventListener("submit", (e) => {
  e.preventDefault();
  const { items, sub } = renderCart();
  track("whatsapp_click", { value: sub, currency: "MUR" });
  // Meta Purchase = the customer sent the order on WhatsApp (payment is made afterwards, outside the site)
  const buy = { value: sub + fee(), currency: "MUR", content_type: "product", content_ids: items.map(({ p }) => p.id), num_items: items.reduce((n, { q }) => n + q, 0) };
  if (window.fbq) fbq("track", "Purchase", buy);
  if (window.ttq) ttq.track("Purchase", buy); // same moment for TikTok
  window.open(`https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(whatsappMessage(e.target))}`, "_blank", "noopener");
});

// every wa.me link counts as a Meta "Contact" (the order form sends its own Purchase instead); same rule as pages.js
document.addEventListener("click", (e) => {
  const a = e.target.closest && e.target.closest('a[href*="wa.me"]');
  if (!a) return;
  startPixels();
  if (window.fbq) fbq("track", "Contact");
  if (window.gtag) gtag("event", "whatsapp_click", { link_text: (a.textContent || "").trim().slice(0, 40), page: location.pathname });
});

$("#lnkIg").href = $("#hdrIg").href = CONFIG.instagram; $("#lnkTt").href = $("#hdrTt").href = CONFIG.tiktok; $("#lnkWa").href = "https://wa.me/" + CONFIG.whatsapp;
firstProducts();
applyLang();      // draws the cards at once when a copy exists
// the product pages send "View cart" here (#cart): open the cart once the live stock has been checked
const openCartFromHash = () => { if (location.hash === "#cart") { setOpen(true); track("InitiateCheckout", cartData()); } };
refreshProducts()
  .then(() => { document.documentElement.dataset.fresh = "1"; openCartFromHash(); })
  .catch(() => {
    document.documentElement.dataset.fresh = "error";
    if (!products.length) $("#grid").innerHTML = `<p class="load-error">${t("loadError")}</p>`;
    openCartFromHash();
  });

// smaller header once the visitor scrolls down
addEventListener("scroll", () => $(".top").classList.toggle("small", scrollY > 60), { passive: true });

// Performance: the page is fully usable from the local hero image. The video and the tracking scripts
// start only after the page has loaded, and the tracking ones also on the first tap or scroll.
function afterLoad(fn, ms) { addEventListener("load", () => setTimeout(fn, ms)); }
afterLoad(() => {
  const v = $("#heroVideo"), net = navigator.connection || {};
  if (!v || net.saveData || /(^|-)2g$/.test(net.effectiveType || "")) return;
  // computers get the sharper 1080p file, phones the light 0.8 MB one
  v.src = "https://videos.pexels.com/video-files/35050092/" + (matchMedia("(min-width: 900px)").matches ? "14847507_1080_1920" : "14847490_540_960") + "_50fps.mp4";
  v.play().then(() => v.classList.add("on")).catch(() => {});
}, 1500);
let pixelsOn = false;
const startPixels = () => { if (!pixelsOn) { pixelsOn = true; loadPixels(); } };
["pointerdown", "keydown", "scroll", "touchstart"].forEach((e) => addEventListener(e, startPixels, { once: true, passive: true }));
afterLoad(startPixels, 4000);

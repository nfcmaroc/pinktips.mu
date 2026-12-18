// Everything you may need to change lives in this one file.
const CONFIG = {
  // Her WhatsApp number: country code 230 + number, digits only (no +, no spaces).
  whatsapp: "23058147634",

  // Where the products come from: the Google Sheet "Pinktips - Stock", published as CSV.
  sheet: "https://docs.google.com/spreadsheets/d/e/2PACX-1vSLQnA_5duc7-_dGZZolGJQxSU5iLbPzANWM4U1TrIar4Y_dYpGrtFqPxquzzRHjkPJc-4onin2RlgO/pub?output=csv",

  // Delivery price in rupees. null = "confirmed on WhatsApp".
  delivery: 100,
  // Express La Poste (arrives in 2 days), price in rupees.
  deliveryExpress: 130,

  instagram: "https://www.instagram.com/pinktips5/",
  tiktok: "https://www.tiktok.com/@pink_tips_mrw",

  // Google script behind the hidden page /admin/ (Deploy > Web app URL). No password here.
  adminApi: "https://script.google.com/macros/s/AKfycby4qYV-z_9E_zuGhOYw7QwCiBktzGXmmO_jtH1eJCgP6GGbIt9Kbel6x9-CegPtKplU/exec",

  // Tracking pixel IDs. Empty = pixel switched off.
  // Google Analytics 4 Measurement ID (analytics.google.com > Admin > Data streams). Empty = off.
  analytics: "G-3HSSHNN15C",

  // Address of the "is she live on TikTok?" Cloudflare Worker (live-worker/worker.js). Empty = banner off.
  liveApi: "https://pinktips-live.cachets-maroc.workers.dev/",

  metaPixel: "1186006247095459",
  tiktokPixel: "DCIJ6K3C77UD1F5EFTD0",

  // English names shown when the visitor picks English (French words on the left, lower case). Words not listed stay as typed in the sheet.
  // The sheet names, product addresses and tracking ids never change.
  nameEn: {"œil-de-chat": "Cat-eye", "oeil-de-chat": "Cat-eye", "blanc laiteux": "Milky white", "bordeaux": "Burgundy", "burgendy": "Burgundy", "pailleté": "Glitter", "doré": "Gold", "paillete": "Glitter", "rouge": "Red", "blanc": "White", "cerise": "Cherry", "fleur bleue": "Blue flower", "kaki": "Khaki", "multicolore": "Multicolor", "rose": "Pink", "strass": "Rhinestones", "lait d'abricot": "Apricot milk", "automne": "Autumn", "mains": "Hands", "pieds": "Toes", "set complet": "Full set", "carré court": "Short square", "ovale court": "Short oval", "rond court": "Short round", "amande court": "Short almond", "carré": "Square", "ovale": "Oval", "rond": "Round", "amande": "Almond", "court": "Short", "long": "Long"},
};

// "Carré court" -> "Short square": longest phrase first, word by word
const enName = (s) => { const d = CONFIG.nameEn, w = String(s).split(" "), out = []; for (let i = 0; i < w.length;) { let n = 0; for (let k = Math.min(3, w.length - i); k > 0 && !n; k--) { const v = d[w.slice(i, i + k).join(" ").toLowerCase()]; if (v !== undefined) { out.push(v); n = k; } } if (!n) { out.push(w[i]); n = 1; } i += n; } return out.join(" "); };

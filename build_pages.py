# Builds the keyword landing pages (French + English), the toes pages and one page per product.
# Reads the published Google Sheet and config.js. Run:  python build_pages.py   (then python build.py)
# Re-run it whenever products, names or prices change in the sheet, then push.
import csv
import html as H
import io
import json
import os
import re
import shutil
import unicodedata
import urllib.parse
import urllib.request

SITE = "https://pinktips.mu"
cfg = open("config.js", encoding="utf-8").read()
SHEET = re.search(r'sheet: "([^"]+)"', cfg).group(1)
WA = re.search(r'whatsapp: "(\d+)"', cfg).group(1)
DELIVERY = int(re.search(r"delivery: (\d+)", cfg).group(1))
IG = re.search(r'instagram: "([^"]+)"', cfg).group(1)
TT = re.search(r'tiktok: "([^"]+)"', cfg).group(1)
NAME_EN = json.loads(re.search(r"nameEn: (\{.*?\}),\n", cfg).group(1))   # same list as config.js, used by enName() in the browser


def en_name(s):
    """Same rule as enName() in config.js: longest phrase first, word by word, unknown words unchanged."""
    w, out, i = s.split(" "), [], 0
    while i < len(w):
        for k in range(min(3, len(w) - i), 0, -1):
            v = NAME_EN.get(" ".join(w[i:i + k]).lower())
            if v is not None:
                out.append(v)
                i += k
                break
        else:
            out.append(w[i])
            i += 1
    return " ".join(out)


def slug(s):
    s = s.lower().replace("œ", "oe").replace("&", "et")
    s = unicodedata.normalize("NFKD", s).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]+", "-", s).strip("-")


def esc(s):
    return H.escape(str(s), quote=True)


# ---------------- data ----------------
raw = urllib.request.urlopen(urllib.request.Request(SHEET, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read().decode("utf-8")
products = []
sheet_rows = list(csv.reader(io.StringIO(raw)))
# every set comes in XS, S, M, L; a number in a size column overrides the set's Stock for that size (0 = sold out)
SIZE_COLS = [(h.strip().upper(), i) for i, h in enumerate(sheet_rows[0]) if re.fullmatch(r"(XXS|XS|S|M|L|XL|XXL)", h.strip().upper())] or [(h, -1) for h in ("XS", "S", "M", "L")]
for r in sheet_rows[1:]:
    if not r or not r[0].strip():
        continue
    name, var, price, photo, stock, rup = (r + [""] * 6)[:6]
    m = re.search(r"/img/products/([\w-]+)\.jpg$", photo)   # letters, digits, dashes only: the name goes straight into HTML attributes
    base_stock = int(stock) if stock.strip().isdigit() else 0
    sizes = {h: (max(0, int(re.sub(r"\D", "", r[i]) or 0)) if 0 <= i < len(r) and r[i].strip() != "" else base_stock) for h, i in SIZE_COLS}
    feet = "pieds" in (name + " " + var).lower()
    _t = (name + " " + var).lower()
    nosize = bool(re.search(r"pieds|\btoes?\b", _t)) and "mains" not in _t   # toenail sets (French or English name): 24 pieces, no size
    total = max(sizes.values()) if nosize else sum(sizes.values())
    products.append({
        "name": name.strip(), "variant": var.strip(), "price": int(re.sub(r"\D", "", re.sub(r"[.,]\d{1,2}$", "", price.strip())) or 0),   # "300.50" is 300, not 30050
        "id": (name + "|" + var).strip(), "slug": slug(name + " " + var), "photo": photo.strip(), "base": m.group(1) if m else None,
        "sizes": {} if nosize else sizes, "nosize": nosize,
        "out": not (total > 0) or rup.strip().lower() in ("true", "vrai", "oui", "x", "1"),
        "feet": feet,
    })
assert products, "no products read from the sheet"


def embed_snapshot():
    """Copy of the product list inside index.html, so the shop can draw its cards at once (app.js then asks the live sheet)."""
    rows = [sheet_rows[0]] + [r for r in sheet_rows[1:] if r and r[0].strip()]
    buf = io.StringIO()
    csv.writer(buf, lineterminator="\n").writerows(rows)
    block = '<script type="application/json" id="snap">' + json.dumps(buf.getvalue(), ensure_ascii=False).replace("<", "\\u003c") + "</script>"
    s = open("index.html", encoding="utf-8", newline="").read()
    new, n = re.subn(r"<!--snap-->.*?<!--/snap-->", lambda m: "<!--snap-->" + block + "<!--/snap-->", s, flags=re.S)
    assert n == 1, "index.html has no <!--snap--> slot"
    open("index.html", "w", encoding="utf-8", newline="").write(new)


embed_snapshot()


def localize(p):
    """Photos uploaded through the admin page live on Google Drive. Copy each one into img/products/
    (1000 px JPEG + 400/800 px WebP, same as the older photos) so pages stay fast and independent of Drive.
    The file name carries the Drive id, so uploading a new photo for a product makes a new file."""
    m = re.search(r"googleusercontent\.com/d/([\w-]+)", p["photo"])
    if not m or p["base"]:
        return
    base = f"{p['slug']}-{m.group(1)[:8].lower()}"
    dest = "img/products/" + base
    if not os.path.exists(dest + ".jpg"):
        try:
            from PIL import Image
            req = urllib.request.Request(f"https://lh3.googleusercontent.com/d/{m.group(1)}=w1000", headers={"User-Agent": "Mozilla/5.0"})
            im = Image.open(io.BytesIO(urllib.request.urlopen(req, timeout=60).read())).convert("RGB")
            im.thumbnail((1000, 1000))
            im.save(dest + ".jpg", "JPEG", quality=85, optimize=True)  # re-encoded: no EXIF/location left
            for w in (400, 800):
                small = im.copy()
                small.thumbnail((w, w))
                small.save(f"{dest}-{w}.webp", "WEBP", quality=80)
            print("copied photo", base)
        except Exception as e:  # keep the Drive link: the page still works, just not optimised
            print("photo not copied:", p["slug"], e)
            return
    p["base"] = base


for _p in products:
    localize(_p)
prices =[p["price"] for p in products]
PMIN, PMAX = min(prices), max(prices)


def pic(p, sizes, first=False):
    if p["base"]:
        b = "/img/products/" + p["base"]
        a = f'src="{b}-400.webp" srcset="{b}-400.webp 400w, {b}-800.webp 800w" sizes="{sizes}"'
    else:
        a = f'src="{esc(p["photo"])}"'
    return a + (' fetchpriority="high"' if first else ' loading="lazy"') + ' decoding="async" width="800" height="800"'


# ---------------- css ----------------
def minify(c):
    c = re.sub(r"/\*.*?\*/", "", c, flags=re.S)
    c = re.sub(r"\s+", " ", c)
    c = re.sub(r"\s*([{};,>])\s*", r"\1", c)
    return c.replace(";}", "}").strip()


CSS = minify(open("style.css", encoding="utf-8").read() + "\n" + open("pages.css", encoding="utf-8").read()).replace("url(fonts/", "url(/fonts/")

# ---------------- shared pieces ----------------
LAND = {  # key -> (fr url, en url)
    "main": ("/faux-ongles-maurice/", "/en/press-on-nails-mauritius/"),
    "toes": ("/faux-ongles-pieds-maurice/", "/en/press-on-toenails-mauritius/"),
}


def head(lang, title, desc, canon, alternates=(), ld=(), og_type="website", og_image=None):
    alts = "".join(f'<link rel="alternate" hreflang="{hl}" href="{SITE}{u}">' for hl, u in alternates)
    ldj = "".join(f'<script type="application/ld+json">{json.dumps(x, ensure_ascii=False).replace("<", "\\u003c")}</script>' for x in ld)
    img = og_image or SITE + "/logo/share.jpg"
    return f"""<!doctype html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="canonical" href="{SITE}{canon}">
{alts}<meta name="theme-color" content="#f6d5dc">
<meta property="og:type" content="{og_type}">
<meta property="og:site_name" content="Pink Tips">
<meta property="og:title" content="{esc(title)}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:url" content="{SITE}{canon}">
<meta property="og:image" content="{esc(img)}">
<meta property="og:locale" content="{'fr_MU' if lang == 'fr' else 'en_US'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/logo/1-badge.svg">
<link rel="apple-touch-icon" href="/logo/icon-180.png">
<style>{CSS}</style>
{ldj}</head>
<body class="pg">
"""


def header(lang):
    if lang == "fr":
        nav = [("/#shop", "Boutique"), (LAND["main"][0], "Faux ongles Maurice"), (LAND["toes"][0], "Pieds"), (LAND["main"][1], "English")]
    else:
        nav = [("/#shop", "Shop"), (LAND["main"][1], "Press-on nails Mauritius"), (LAND["toes"][1], "Toenails"), (LAND["main"][0], "Français")]
    links = "".join(f'<a href="{u}">{t}</a>' for u, t in nav)
    return f'<header class="phead"><a href="/" aria-label="Pink Tips"><img src="/logo/1-badge.svg" alt="Pink Tips" width="56" height="56"></a><nav aria-label="Menu">{links}</nav></header>\n'


def footer(lang):
    links = [("/", "Boutique"), (LAND["main"][0], "Faux ongles press-on Maurice"), (LAND["toes"][0], "Faux ongles pieds Maurice"),
             (LAND["main"][1], "Press-on nails Mauritius"), (LAND["toes"][1], "Press-on toenails Mauritius"), ("/retours/", "Retours / Returns")]
    nav = "".join(f'<a href="{u}">{t}</a>' for u, t in links)
    soc = f'<a href="{IG}" rel="noopener">Instagram</a><a href="{TT}" rel="noopener">TikTok</a><a href="https://wa.me/{WA}" rel="noopener">WhatsApp</a>'
    return f'<footer class="pfoot"><img src="/logo/1-badge.svg" alt="" width="72" height="72" loading="lazy"><nav aria-label="Pink Tips">{nav}</nav><nav aria-label="Social">{soc}</nav><p>Pink Tips · pinktips.mu · Île Maurice / Mauritius</p></footer>\n</body>\n</html>\n'


def crumbs(lang, items):
    home = "Accueil" if lang == "fr" else "Home"
    parts = [f'<a href="/">{home}</a>'] + [f'<a href="{u}">{esc(t)}</a>' if u else f"<span>{esc(t)}</span>" for u, t in items]
    return '<p class="crumbs">' + " › ".join(parts) + "</p>"


def breadcrumb_ld(lang, items, url):
    home = "Accueil" if lang == "fr" else "Home"
    els = [{"@type": "ListItem", "position": 1, "name": home, "item": SITE + "/"}]
    for i, (u, t) in enumerate(items, 2):
        els.append({"@type": "ListItem", "position": i, "name": t, "item": SITE + (u or url)})
    return {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": els}


def grid(items, lang, both=False):
    out = []
    for p in items:
        n_en, v_en = en_name(p["name"]), en_name(p["variant"])
        if both:
            name, var = bi(esc(p["name"]), esc(n_en)), bi(esc(p["variant"]), esc(v_en))
        else:
            name, var = (esc(n_en), esc(v_en)) if lang == "en" else (esc(p["name"]), esc(p["variant"]))
        label = esc(p["name"] + (f" ({p['variant']})" if p["variant"] else ""))
        out.append(f'<li class="pcard"><a href="/p/{p["slug"]}/"><img {pic(p, "(min-width: 760px) 25vw, 50vw")} alt="{label}"><b>{name}</b><small>{var}</small><em>Rs {p["price"]}</em></a></li>')
    return '<ul class="pgrid">' + "".join(out) + "</ul>"


def write(path, content):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    open(path, "w", encoding="utf-8", newline="\n").write(content)


def wa_btn(lang, text=None):
    msg = "Bonjour Pinktips ! Je voudrais commander." if lang == "fr" else "Hello Pinktips! I would like to order."
    label = "Commander sur WhatsApp" if lang == "fr" else "Order on WhatsApp"
    return f'<a class="btn" href="https://wa.me/{WA}?text={urllib.parse.quote(text or msg)}" rel="noopener">{label}</a>'


# ---------------- landing pages ----------------
def landing(lang, key):
    feet = key == "toes"
    items = [p for p in products if p["feet"]] if feet else products
    if feet and not items:
        return None
    fr = lang == "fr"
    url = LAND[key][0 if fr else 1]
    alt = [("fr", LAND[key][0]), ("en", LAND[key][1]), ("x-default", LAND[key][0])]
    n = len(items)
    if fr and not feet:
        title = "Faux ongles press-on faits main à l'île Maurice | Pink Tips"
        desc = f"Faux ongles press-on faits main à l'île Maurice : {len(products)} sets réutilisables à partir de Rs {PMIN}, posés en 1 minute. Commande sur WhatsApp, livraison La Poste ou retrait à Pamplemousses."
        h1 = "Faux ongles press-on à l'île Maurice"
        lead = "Pink Tips crée des faux ongles press-on faits main à l'île Maurice : des sets réutilisables, faciles à poser en 1 minute et à retirer sans abîmer vos ongles naturels. Choisissez votre set, commandez sur WhatsApp et payez par Juice."
    elif fr and feet:
        title = "Faux ongles pour les pieds à l'île Maurice | Pink Tips"
        desc = f"Faux ongles press-on pour les pieds à l'île Maurice : {n} sets faits main à partir de Rs {min(p['price'] for p in items)}. Réutilisables, commande sur WhatsApp, livraison La Poste ou retrait à Pamplemousses."
        h1 = "Faux ongles press-on pour les pieds à l'île Maurice"
        lead = "Retrouvez chez Pink Tips des faux ongles press-on pour les pieds, faits main à l'île Maurice : des sets réutilisables à poser en 1 minute, sans salon ni rendez-vous. Commandez sur WhatsApp et payez par Juice."
    elif not feet:
        title = "Press-on nails in Mauritius | Handmade reusable sets | Pink Tips"
        desc = f"Handmade press-on nails in Mauritius: {len(products)} reusable sets from Rs {PMIN}, on in 1 minute. Order on WhatsApp, La Poste delivery or free pick-up in Pamplemousses."
        h1 = "Press-on nails in Mauritius"
        lead = "Pink Tips makes handmade press-on nails in Mauritius: reusable sets that go on in 1 minute and come off without damaging your natural nails. Pick your set, order on WhatsApp and pay by Juice."
    else:
        title = "Press-on toenails in Mauritius | Handmade sets | Pink Tips"
        desc = f"Press-on toenails in Mauritius: {n} handmade reusable sets from Rs {min(p['price'] for p in items)}. Order on WhatsApp, La Poste delivery or free pick-up in Pamplemousses."
        h1 = "Press-on toenails in Mauritius"
        lead = "Pink Tips has press-on nails for toes, handmade in Mauritius: reusable sets that go on in 1 minute, no salon and no appointment. Order on WhatsApp and pay by Juice."

    if fr:
        why_h = "Pourquoi choisir les press-on nails Pink Tips ?"
        why = [f"Faits main à l'île Maurice, en plusieurs formes (amande, carré, ovale)", "Réutilisables et faciles à retirer sans abîmer vos ongles", "Posés en 1 minute, sans salon ni rendez-vous",
               f"Livraison La Poste partout à Maurice (Rs {DELIVERY}) ou retrait gratuit à Pamplemousses", "Paiement par Juice après confirmation sur WhatsApp"]
        grid_h = "Nos faux ongles press-on pour les pieds" if feet else "Nos faux ongles press-on"
        how_h = "Comment commander vos faux ongles ?"
        how = ["Choisissez votre set dans la collection", "Commandez sur WhatsApp : nous confirmons votre commande", f"Payez par Juice : nous postons votre commande par La Poste (Rs {DELIVERY}) ou vous la retirez gratuitement à Pamplemousses"]
        faq_h = "Questions fréquentes"
        faq = [
            ("Où acheter des faux ongles press-on à l'île Maurice ?", "Chez Pink Tips : commandez sur pinktips.mu ou sur WhatsApp, avec livraison La Poste partout à Maurice ou retrait gratuit à Pamplemousses."),
            ("Combien coûtent les faux ongles press-on Pink Tips ?", f"Nos sets coûtent de Rs {PMIN} à Rs {PMAX}, plus la livraison La Poste (Rs {DELIVERY}) ou gratuit en retrait à Pamplemousses."),
            ("Comment payer ma commande ?", "Par Juice, après confirmation de votre commande sur WhatsApp."),
            ("Les faux ongles press-on sont-ils réutilisables ?", "Oui, nos sets press-on sont réutilisables et se retirent sans abîmer vos ongles."),
            ("Puis-je retourner ma commande ?", "Les retours sont acceptés uniquement pour les produits défectueux, dans les 7 jours suivant la livraison. Voir la page Retours."),
        ]
        cta_shop, other_h = "Voir toute la collection", "Voir aussi"
        other = (f'<a href="{LAND["toes"][0]}">Faux ongles pour les pieds</a>' if not feet else f'<a href="{LAND["main"][0]}">Faux ongles pour les mains</a>')
        bc = [(None, "Faux ongles pour les pieds" if feet else "Faux ongles press-on Maurice")]
        ret = "Retours et échanges"
    else:
        why_h = "Why choose Pink Tips press-on nails?"
        why = ["Handmade in Mauritius, in several shapes (almond, square, oval)", "Reusable and easy to remove without damaging your nails", "On in 1 minute, no salon and no appointment",
               f"La Poste delivery all over Mauritius (Rs {DELIVERY}) or free pick-up in Pamplemousses", "Pay by Juice after we confirm your order on WhatsApp"]
        grid_h = "Our press-on toenails" if feet else "Our press-on nails"
        how_h = "How to order your press-on nails"
        how = ["Pick your set in the collection", "Order on WhatsApp: we confirm your order", f"Pay by Juice: we post your order by La Poste (Rs {DELIVERY}) or you pick it up for free in Pamplemousses"]
        faq_h = "Frequently asked questions"
        faq = [
            ("Where can I buy press-on nails in Mauritius?", "At Pink Tips: order on pinktips.mu or on WhatsApp, with La Poste delivery all over Mauritius or free pick-up in Pamplemousses."),
            ("How much do Pink Tips press-on nails cost?", f"Our sets cost from Rs {PMIN} to Rs {PMAX}, plus La Poste delivery (Rs {DELIVERY}) or free pick-up in Pamplemousses."),
            ("How do I pay?", "By Juice, after we confirm your order on WhatsApp."),
            ("Are press-on nails reusable?", "Yes, our press-on sets are reusable and come off without damaging your nails."),
            ("Can I return my order?", "Returns are accepted for defective products only, within 7 days of delivery. See the Returns page."),
        ]
        cta_shop, other_h = "See the whole collection", "See also"
        other = (f'<a href="{LAND["toes"][1]}">Press-on toenails</a>' if not feet else f'<a href="{LAND["main"][1]}">Press-on nails for hands</a>')
        bc = [(None, "Press-on toenails Mauritius" if feet else "Press-on nails Mauritius")]
        ret = "Returns and exchanges"

    faq_ld = {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
        {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
    body = (head(lang, title, desc, url, alt, [breadcrumb_ld(lang, bc, url), faq_ld]) + header(lang) + '<main class="wrap">\n'
            + crumbs(lang, bc) + f"<h1>{esc(h1)}</h1>\n<p class=\"lead\">{esc(lead)}</p>\n"
            + f'<div class="btnrow">{wa_btn(lang)}<a class="ghost-btn" href="/#shop">{cta_shop}</a></div>\n'
            + f"<h2>{esc(why_h)}</h2>\n<ul class=\"tick\">" + "".join(f"<li>{esc(x)}</li>" for x in why) + "</ul>\n"
            + f"<h2>{esc(grid_h)}</h2>\n" + grid(items, lang)
            + f"<h2>{esc(how_h)}</h2>\n<ol class=\"steps3\">" + "".join(f"<li>{esc(x)}</li>" for x in how) + "</ol>\n"
            + f"<h2>{esc(faq_h)}</h2>\n" + "".join(f"<h3>{esc(q)}</h3><p>{esc(a)}</p>\n" for q, a in faq)
            + f'<p>{other_h} : {other} · <a href="/retours/">{ret}</a></p>\n</main>\n'
            + '<script src="/config.js" defer></script><script src="/pages.js" defer></script><script src="/live.js" defer></script><script src="/wa.js" defer></script>\n' + footer(lang))
    write(url.strip("/") + "/index.html", body)
    return url


# ---------------- product pages (bilingual: both texts in the page, product.js shows one) ----------------
def bi(fr, en, tag="span"):
    return f'<{tag} data-l="fr">{fr}</{tag}><{tag} data-l="en" hidden>{en}</{tag}>'


def inclus_block():
    return ('<section class="inclus"><img src="/img/reviews/inclus.webp" width="720" height="893" loading="lazy" decoding="async" alt="'
            + "Planches d'adhésifs waterproof, lingette alcool et lime fournies avec chaque set press-on Pink Tips" + '">'
            + "<div><h2>" + bi("Dans chaque set", "In every set") + "</h2><ul>"
            + "<li>" + bi("2 planches d'adhésifs ultra-résistants et waterproof", "2 packs of extra-strong, waterproof nail stickers") + "</li>"
            + "<li>" + bi("Une lime à ongles", "A nail file") + "</li>"
            + "<li>" + bi("Un bâtonnet en bois pour les cuticules", "A wooden cuticle stick") + "</li>"
            + "<li>" + bi("Une lingette alcool pour préparer l'ongle", "An alcohol prep pad") + "</li>"
            + "</ul><p>" + bi("Tout ce qu'il faut pour une pose facile, sans rien acheter en plus.", "Everything you need for an easy application, nothing else to buy.") + "</p></div></section>\n")


QUOTE_FR = "« Je tenais absolument à te parler des ongles que j'ai achetés chez toi : je les ai portés à l'hôtel ce week-end et honnêtement ils étaient incroyables. Ils n'ont pas bougé du tout, même avec toute la baignade que j'ai faite, et ils étaient tellement confortables que j'en oubliais presque que je les portais. Ils font vraiment très haute qualité aussi. Merci beaucoup, je suis super contente ! »"
QUOTE_EN = "“I really wanted to tell you about the nails I bought from you: I wore them at the hotel this weekend and honestly they were incredible. They didn't move at all, even with all the swimming I did, and they were so comfortable I almost forgot I was wearing them. They are really high quality too. Thank you so much, I'm super happy!”"
REVIEWS = [("r2", "Message d'une cliente : la taille S va très bien à sa fille, elle garde la M"),
           ("r4", "Message d'une cliente : ses ongles press-on sont très jolis"),
           ("r3", "Message d'une cliente : colis reçu, ongles très jolis"),
           ('r8', "Message d'une cliente : c'est la première fois qu'elle met des press-on, ils sont très beaux"),
           ('r9', "Message d'une cliente : ses ongles press-on sur la main, très jolis"),
           ('r6', "Message d'une cliente : sets reçus, très jolis"),
           ('r7', "Message d'une cliente : ses ongles press-on, la petite fille adore"),
           ('r5', "Message d'une cliente : très belle, tient même sous l'eau")]


def reviews_block(h="h2"):
    imgs = "".join(f'<img src="/img/reviews/{n}.webp" loading="lazy" decoding="async" alt="{esc(a)}">' for n, a in REVIEWS)
    return (f'<section class="reviews"><{h}>' + bi("Elles en parlent", "What our customers say") + f"</{h}>"
            + "<p>" + bi("De vrais messages de clientes, reçus après livraison.", "Real messages from customers, received after delivery.") + "</p>"
            + '<div class="rev-strip"><blockquote class="rev-quote"><p>' + bi(QUOTE_FR, QUOTE_EN) + "</p></blockquote>" + imgs + "</div></section>\n")


def product_header():
    nav = [("/#shop", "Boutique", "Shop"), (LAND["main"][0], "Faux ongles Maurice", "Press-on nails Mauritius"), (LAND["toes"][0], "Pieds", "Toenails")]
    links = "".join(f'<a href="{u}">{bi(f, e)}</a>' for u, f, e in nav)
    lang = '<span class="plang"><button type="button" data-lang="fr">FR</button><button type="button" data-lang="en">EN</button></span>'
    return f'<header class="phead"><a href="/" aria-label="Pink Tips"><img src="/logo/1-badge.svg" alt="Pink Tips" width="56" height="56"></a><nav aria-label="Menu">{links}{lang}</nav></header>\n'


def product_page(p, i):
    core = p["name"] + (f" ({p['variant']})" if p["variant"] else "")
    core_en = en_name(p["name"]) + (f" ({en_name(p['variant'])})" if p["variant"] else "")
    kind_fr = "pour les pieds " if p["feet"] else ""
    kind_en = "for toes " if p["feet"] else ""
    var = f" ({p['variant']})" if p["variant"] else ""
    desc_fr = f"Set de faux ongles press-on {kind_fr}« {p['name']} »{var}, fait main à l'île Maurice. Réutilisable, posé en 1 minute."
    desc_en = f"Handmade press-on nail set {kind_en}\"{p['name']}\"{var}, made in Mauritius. Reusable, on in 1 minute."
    meta = (desc_fr + f" Rs {p['price']}.")[:158]
    title = f"{core} | Faux ongles press-on Maurice"
    url = f"/p/{p['slug']}/"
    img_abs = f"{SITE}/img/products/{p['base']}.jpg" if p["base"] else p["photo"]
    land_fr = LAND["toes"][0] if p["feet"] else LAND["main"][0]
    ld = [{
        "@context": "https://schema.org", "@type": "Product", "name": core, "image": [img_abs], "description": desc_fr, "sku": p["slug"],
        "brand": {"@type": "Brand", "name": "Pink Tips"},
        "offers": {"@type": "Offer", "url": SITE + url, "priceCurrency": "MUR", "price": str(p["price"]),
                   "availability": "https://schema.org/OutOfStock" if p["out"] else "https://schema.org/InStock",
                   "itemCondition": "https://schema.org/NewCondition", "seller": {"@type": "Organization", "name": "Pink Tips"},
                   # same facts as the Merchant Center shipping/return settings and the /retours/ page
                   "hasMerchantReturnPolicy": {"@type": "MerchantReturnPolicy", "applicableCountry": "MU",
                       "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow", "merchantReturnDays": 7,
                       "returnMethod": "https://schema.org/ReturnByMail", "returnFees": "https://schema.org/FreeReturn",
                       "merchantReturnLink": SITE + "/retours/"},
                   "shippingDetails": {"@type": "OfferShippingDetails",
                       "shippingRate": {"@type": "MonetaryAmount", "value": "100", "currency": "MUR"},
                       "shippingDestination": {"@type": "DefinedRegion", "addressCountry": "MU"},
                       "deliveryTime": {"@type": "ShippingDeliveryTime",
                           "handlingTime": {"@type": "QuantitativeValue", "minValue": 0, "maxValue": 0, "unitCode": "DAY"},
                           "transitTime": {"@type": "QuantitativeValue", "minValue": 1, "maxValue": 2, "unitCode": "DAY"}}}},
    }, breadcrumb_ld("fr", [(land_fr, "Faux ongles pour les pieds" if p["feet"] else "Faux ongles press-on Maurice"), (None, core)], url)]
    others = [products[(i + k) % len(products)] for k in (1, 2, 3, 4)]
    msg_fr = f"Bonjour Pinktips ! Je voudrais commander : 1 × {p['name']}{var} – Rs {p['price']}"
    msg_en = f"Hello Pinktips! I would like to order: 1 × {p['name']}{var} – Rs {p['price']}"
    hid = " hidden" if p["out"] else ""
    ns = " data-needsize" if p["sizes"] and not p["out"] else ""
    order = (f'<a class="ghost-btn" data-order{ns} data-l="fr"{hid} href="https://wa.me/{WA}?text={urllib.parse.quote(msg_fr)}" rel="noopener">Commander sur WhatsApp</a>'
             f'<a class="ghost-btn" data-order{ns} data-l="en" hidden href="https://wa.me/{WA}?text={urllib.parse.quote(msg_en)}" rel="noopener">Order on WhatsApp</a>')
    add_attrs = f'data-order data-addcart data-pid="{esc(p["id"])}" data-name="{esc(core)}" data-name-en="{esc(core_en)}" data-price="{p["price"]}" data-photo="/img/products/{p["base"]}-400.webp"' if p["base"] else f'data-order data-addcart data-pid="{esc(p["id"])}" data-name="{esc(core)}" data-name-en="{esc(core_en)}" data-price="{p["price"]}" data-photo=""'
    addcart = (f'<button type="button" class="btn" {add_attrs} data-l="fr"{hid}>Ajouter au panier</button>'
               f'<button type="button" class="btn" {add_attrs} data-l="en" hidden>Add to cart</button>')
    avail = (f'<span class="avail{" out" if p["out"] else ""}" data-avail>'
             '<span data-l="fr"><span class="i">En stock</span><span class="o">Rupture de stock</span></span>'
             '<span data-l="en" hidden><span class="i">In stock</span><span class="o">Sold out</span></span></span>')
    szs = ""
    if p["sizes"] and not p["out"]:
        chips = "".join(
            f'<button type="button" class="sz{"" if n > 0 else " out"}" data-size="{sz}" data-stock="{n}" aria-pressed="false"{"" if n > 0 else " disabled"}>{sz}</button>'
            for sz, n in p["sizes"].items())
        anyout = any(n <= 0 for n in p["sizes"].values())
        szs = ('<p class="sz-title">' + bi("Choisissez votre taille", "Choose your size", "span") + "</p>"
               f'<div class="sizes left" data-sizes role="group">{chips}'
               + ('<small class="szn">' + bi("Taille barrée = rupture de stock", "Crossed-out size = sold out", "span") + "</small>" if anyout else "")
               + '<a href="#" class="szg" data-guide>' + bi("Guide des tailles", "Size guide", "span") + "</a></div>"
               '<p class="sz-err" data-sizeerr hidden>' + bi("Choisissez d'abord votre taille.", "Please choose your size first.", "span") + "</p>\n")
    facts = ""
    if p["variant"]:
        facts += f'<li>{bi("<b>Forme / type :</b> " + esc(p["variant"]), "<b>Shape / type:</b> " + esc(p["variant"]), "span")}</li>'
    facts += ("<li>" + bi(f"<b>Livraison :</b> La Poste partout à Maurice (Rs {DELIVERY}) ou retrait gratuit à Pamplemousses",
                          f"<b>Delivery:</b> La Poste all over Mauritius (Rs {DELIVERY}) or free pick-up in Pamplemousses") + "</li>"
              "<li>" + bi("<b>Paiement :</b> Juice, après confirmation sur WhatsApp", "<b>Payment:</b> Juice, after we confirm on WhatsApp") + "</li>"
              "<li>" + bi('<b>Retours :</b> uniquement pour les produits défectueux, sous 7 jours (<a href="/retours/">détails</a>)',
                          '<b>Returns:</b> defective products only, within 7 days (<a href="/retours/">details</a>)') + "</li>")
    crumb = ('<p class="crumbs"><a href="/">' + bi("Accueil", "Home") + f'</a> › <a href="{land_fr}">'
             + bi("Faux ongles pour les pieds" if p["feet"] else "Faux ongles press-on Maurice", "Press-on toenails" if p["feet"] else "Press-on nails Mauritius")
             + f"</a> › {bi(esc(core), esc(core_en))}</p>")
    body = (head("fr", title, meta, url, (), ld, "product", img_abs) + product_header() + '<main class="wrap">\n' + crumb
            + '<div class="prod">\n<div><img ' + pic(p, "(min-width: 760px) 480px, 100vw", first=True) + f' alt="{esc(core)}"></div>\n<div>\n'
            + f"<h1>{bi(esc(core), esc(core_en))} · {bi('faux ongles press-on', 'press-on nails')}</h1>\n"
            + f'<p class="price-big" data-price>Rs {p["price"]}</p>\n<p class="hand">' + (bi("Fait main à Maurice · Réutilisable · 24 pièces, sans taille", "Handmade in Mauritius · Reusable · 24 pieces, no size needed") if p["nosize"] else bi("Fait main à Maurice · Réutilisable · Tailles XS à L", "Handmade in Mauritius · Reusable · Sizes XS to L")) + f'</p>\n<p>{avail}</p>\n' + szs
            + "<p>" + bi(esc(desc_fr), esc(desc_en)) + "</p>\n"
            + f'<div class="btnrow">{addcart}{order}<a class="ghost-btn" href="/#shop">{bi("Voir la collection", "See the collection")}</a></div>\n'
            + f'<ul class="facts">{facts}</ul>\n</div>\n</div>\n' + inclus_block() + reviews_block()
            + "<h2>" + bi("Vous aimerez aussi", "You may also like") + "</h2>\n" + grid(others, "fr", both=True)
            + f'<p>{bi("Voir aussi", "See also")} : <a href="{LAND["main"][0]}">faux ongles press-on à l\'île Maurice</a> · <a href="{LAND["main"][1]}">press-on nails in Mauritius</a></p>\n</main>\n'
            + '<script src="/config.js" defer></script><script src="/product.js" defer></script><script src="/pages.js" defer></script><script src="/live.js" defer></script><script src="/wa.js" defer></script><script src="/guide.js" defer></script>\n' + footer("fr"))
    write(url.strip("/") + "/index.html", body)
    return url


# ---------------- run ----------------
if os.path.isdir("p"):
    shutil.rmtree("p")
urls = {}
for key in ("main", "toes"):
    for lang in ("fr", "en"):
        u = landing(lang, key)
        if u:
            urls[(key, lang)] = u
purls = [product_page(p, i) for i, p in enumerate(products)]

# Product pages Google already crawled under their old names. GitHub Pages cannot send a 301, so each old
# address gets a tiny page that redirects at once and names the new page as canonical.
OLD_URLS = {"/p/french-y2k-amande/": "/p/french-oeil-de-chat-long-amande/",
            "/p/french-long-cateye-amande/": "/p/french-oeil-de-chat-long-amande/",
            "/p/burgendy-almond-amande/": "/p/bordeaux-paillete-amande/",
            "/p/french-osmanthus-court/": "/p/french-oeil-de-chat-dore-court/",
            "/p/french-gold-cateye-court/": "/p/french-oeil-de-chat-dore-court/",
            "/p/lait-d-abricot-carre-court/": "/p/oeil-de-chat-blanc-laiteux-carre-court/",
            "/p/milky-white-cateye-carre-court/": "/p/oeil-de-chat-blanc-laiteux-carre-court/",
            "/p/oeil-de-chat-automne-carre-court/": "/p/oeil-de-chat-rouge-carre-court/",
            "/p/cateye-square-red-carre-court/": "/p/oeil-de-chat-rouge-carre-court/",
            "/p/burgendy-cateye-square/": "/p/oeil-de-chat-bordeaux-carre/",
            "/p/colorful-cateye-french-square/": "/p/french-oeil-de-chat-multicolore-carre/"}
for old, new in OLD_URLS.items():
    if new in purls:
        write(old.strip("/") + "/index.html",
              f'<!doctype html><html lang="fr"><meta charset="utf-8"><title>Pink Tips</title>'
              f'<link rel="canonical" href="{SITE}{new}"><meta http-equiv="refresh" content="0;url={new}">'
              f'<p><a href="{new}">Pink Tips</a></p></html>\n')

sm = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">',
      f"  <url><loc>{SITE}/</loc><changefreq>weekly</changefreq></url>", f"  <url><loc>{SITE}/retours/</loc></url>"]
for key in ("main", "toes"):
    if (key, "fr") in urls and (key, "en") in urls:
        fr_u, en_u = SITE + urls[(key, "fr")], SITE + urls[(key, "en")]
        for u in (fr_u, en_u):
            sm.append(f'  <url><loc>{u}</loc><xhtml:link rel="alternate" hreflang="fr" href="{fr_u}"/><xhtml:link rel="alternate" hreflang="en" href="{en_u}"/><xhtml:link rel="alternate" hreflang="x-default" href="{fr_u}"/></url>')
for u in purls:
    sm.append(f"  <url><loc>{SITE}{u}</loc></url>")
sm.append("</urlset>")
write("sitemap.xml", "\n".join(sm) + "\n")

# Meta catalog feed (Commerce Manager reads https://pinktips.mu/feed.csv every day): same products, prices and photos as the pages
_fb = io.StringIO()
_fw = csv.writer(_fb, lineterminator="\n")
_fw.writerow(["id", "title", "description", "availability", "condition", "price", "link", "image_link", "brand"])
for p in products:
    _core = p["name"] + (f" ({p['variant']})" if p["variant"] else "")
    _kind = "pour les pieds " if p["feet"] else ""
    _var = f" ({p['variant']})" if p["variant"] else ""
    _fw.writerow([p["slug"], _core, f"Set de faux ongles press-on {_kind}« {p['name']} »{_var}, fait main à l'île Maurice. Réutilisable, posé en 1 minute.",
                  "out of stock" if p["out"] else "in stock", "new", f"{p['price']}.00 MUR", f"{SITE}/p/{p['slug']}/",
                  f"{SITE}/img/products/{p['base']}.jpg" if p["base"] else p["photo"], "Pink Tips"])
write("feed.csv", _fb.getvalue())
print(len(products), "products,", len(urls), "landing pages,", len(purls), "product pages; titles:")
for k, u in urls.items():
    t = re.search(r"<title>(.*?)</title>", open(u.strip("/") + "/index.html", encoding="utf-8").read()).group(1)
    print(" ", len(t), t)

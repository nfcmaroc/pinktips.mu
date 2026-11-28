// Size guide viewer: any link with the attribute data-guide opens the "how to measure your thumb" picture on top of the page.
// French or English follows the page language; phones get the tall version so the text stays readable.
(function () {
  let box;

  function close() {
    if (!box) return;
    box.remove(); box = null;
    document.body.style.overflow = "";
    document.removeEventListener("keydown", onKey);
  }
  function onKey(e) { if (e.key === "Escape") close(); }

  function open(opener) {
    if (box) return;
    const en = document.documentElement.lang === "en";
    const phone = matchMedia("(max-width: 700px)").matches;
    const src = "/img/size-guide-" + (en ? "en" : "fr") + (phone ? "-m" : "") + ".webp";
    if (!document.getElementById("guideCss")) {
      const css = document.createElement("style");
      css.id = "guideCss";
      css.textContent =
        "#guideBox{position:fixed;inset:0;z-index:20;background:rgba(42,30,33,.78);display:flex;align-items:flex-start;justify-content:center;overflow:auto;padding:3.4rem .6rem 1.2rem;-webkit-overflow-scrolling:touch}" +
        "#guideBox img{display:block;width:min(100%,1180px);max-width:100%;height:auto;border-radius:14px;background:#fbe4e8}" +
        "#guideBox.tall img{width:min(100%,560px)}" +
        "#guideX{position:fixed;top:.6rem;right:.8rem;width:46px;height:46px;border-radius:50%;border:0;background:#fff;color:#9c3a56;font-size:1.7rem;line-height:1;cursor:pointer;box-shadow:0 4px 14px rgba(0,0,0,.35)}" +
        "#guideX:focus-visible{outline:3px solid #b8506d;outline-offset:2px}";
      document.head.appendChild(css);
    }
    box = document.createElement("div");
    box.id = "guideBox";
    box.className = phone ? "tall" : "";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", en ? "Size guide: how to measure your thumb nail" : "Guide des tailles : comment mesurer l'ongle de votre pouce");
    const img = new Image();
    img.src = src;
    img.alt = en ? "How to measure your thumb nail, in five steps, with the size table: XS 14 mm, S 15 mm, M 16 mm, L 17 mm" : "Comment mesurer l'ongle de votre pouce en cinq étapes, avec le tableau des tailles : XS 14 mm, S 15 mm, M 16 mm, L 17 mm";
    const x = document.createElement("button");
    x.id = "guideX"; x.type = "button"; x.textContent = "×";
    x.setAttribute("aria-label", en ? "Close" : "Fermer");
    x.onclick = close;
    box.addEventListener("click", (e) => { if (e.target === box) close(); });
    box.append(img, x);
    document.body.appendChild(box);
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    x.focus();
    if (window.fbq) fbq("trackCustom", "SizeGuideOpen", { page: location.pathname });
  }

  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("[data-guide]");
    if (!a) return;
    e.preventDefault();
    open(a);
  });
})();

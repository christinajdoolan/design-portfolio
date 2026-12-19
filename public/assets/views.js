/* Motion for the Work and Résumé views in index.html.
   These views scroll inside their own container and are swapped by React, so
   this uses IntersectionObserver + the Web Animations API (no scroll library):
   titles rise out of a mask, blocks fade up in small staggered groups, and
   images unveil from the bottom. Re-scans whenever React swaps the view. */
(() => {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

  const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
  const css = document.createElement("style");
  css.textContent = ".v-wait { opacity: 0; }";
  document.head.appendChild(css);

  const play = (el, i) => {
    const delay = Math.min(i, 6) * 80;
    const kind = el.dataset.v;
    el.classList.remove("v-wait");
    if (kind === "rise") {
      el.animate(
        [{ clipPath: "inset(0 -5% 100% -5%)", translate: "0 0.4em" }, { clipPath: "inset(-10% -5% -25% -5%)", translate: "0 0" }],
        { duration: 1300, easing: EASE, delay, fill: "backwards" }
      );
    } else if (kind === "media") {
      el.animate(
        [{ clipPath: "inset(18% 0 0 0)", translate: "0 30px", opacity: 0.4 }, { clipPath: "inset(0 0 0 0)", translate: "0 0", opacity: 1 }],
        { duration: 1400, easing: EASE, delay, fill: "backwards" }
      );
    } else {
      el.animate(
        [{ opacity: 0, translate: "0 28px" }, { opacity: 1, translate: "0 0" }],
        { duration: 1000, easing: EASE, delay, fill: "backwards" }
      );
    }
  };

  const io = new IntersectionObserver((entries) => {
    let i = 0;
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      play(e.target, i++);
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });

  const mark = (el, kind) => {
    if (el.dataset.v) return;
    el.dataset.v = kind;
    el.classList.add("v-wait");
    io.observe(el);
  };

  // Split a block into its parts when it is a big title row or a grid of cards
  const collect = (el, depth) => {
    if (el.matches("nav, .f-nav, script, style") || el.dataset.v) return;
    if (el.matches("h1, .f-contact-title")) return mark(el, "rise");
    const kids = [...el.children];
    const cs = getComputedStyle(el);
    const big = el.getBoundingClientRect().height > 340;
    const layout = (cs.display === "grid" || cs.display === "flex") && kids.length > 1;
    if (depth < 4 && kids.length && (el.querySelector("h1, .f-contact-title") || (layout && big) || el.matches("section, header, footer, main, article"))) {
      kids.forEach((k) => collect(k, depth + 1));
      return;
    }
    if (el.tagName === "IMG" || (el.querySelector("img") && el.getBoundingClientRect().width > 200 && kids.length === 1)) return mark(el, "media");
    mark(el, "block");
  };

  const scan = () => {
    document.querySelectorAll(".f-page").forEach((page) => {
      [...page.children].forEach((c) => collect(c, 0));
    });
  };

  let t = 0;
  const root = document.getElementById("root") || document.body;
  new MutationObserver(() => { cancelAnimationFrame(t); t = requestAnimationFrame(scan); })
    .observe(root, { childList: true, subtree: true });
  scan();
})();

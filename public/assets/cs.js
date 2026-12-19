/* ─────────────────────────────────────────────────────────────
   Case-study motion, borrowed from the F home page:
   smooth scroll, words rising, cards fading up, dividers drawing,
   dark panels opening from an arch, counters, floating cards.
   The page is React and only renders after the password gate,
   so everything waits for it to appear. Reduced motion skips it all.
   ───────────────────────────────────────────────────────────── */
(() => {
  const api = (window.CSMotion = { lenis: null });
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !(window.gsap && window.ScrollTrigger)) return;
  gsap.registerPlugin(ScrollTrigger);

  /* Smooth scroll */
  if (window.Lenis) {
    const lenis = (api.lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 }));
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isPhone = () => window.innerWidth < 680;

  const init = (page) => {
    /* Nav tucks away going down, returns going up */
    const nav = page.querySelector(".f-nav");
    if (nav && api.lenis) {
      api.lenis.on("scroll", ({ direction, scroll }) => {
        nav.classList.toggle("is-hidden", direction === 1 && scroll > 300);
      });
    }

    /* Hero: words rise, the divider draws, the token cards land */
    const hero = page.querySelector(".cs-hero");
    if (hero) {
      const cards = $$("[data-float]", hero);
      gsap.timeline({ defaults: { ease: "expo.out" } })
        .from($$(".cs-eyebrow", hero), { autoAlpha: 0, y: 14, duration: 1 }, 0.1)
        .from($$("[data-hero-title] .w > span", hero), { yPercent: 150, duration: 1.3, stagger: 0.05 }, 0.15)
        .from($$(".cs-hero-rule", hero), { scaleX: 0, duration: 1.6, ease: "expo.inOut" }, 0.55)
        .from($$(".cs-hero-foot p, .cs-scroll", hero), { autoAlpha: 0, y: 12, duration: 1, stagger: 0.08 }, 0.9)
        .from(cards, { autoAlpha: 0, y: 90, rotation: 0, duration: 1.4, stagger: 0.07 }, 0.8);

      // Each card drifts at its own speed as the hero scrolls away
      if (!isPhone()) {
        cards.forEach((c) => {
          const speed = parseFloat(c.dataset.float) || 1;
          gsap.to(c, {
            y: () => -140 * speed, ease: "none",
            scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true, invalidateOnRefresh: true },
          });
        });
      }
    }

    /* Statement: the dot resting on the end of the hero divider travels down to
       the section, drawing the divider's line along behind it (like the home
       page), then grows into the section's sage background */
    const rule = page.querySelector(".cs-hero-rule");
    $$("[data-statement]", page).forEach((band) => {
      const fill = band.querySelector(".cs-fill");
      if (!rule || !fill) return;
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("class", "cs-trail");
      svg.setAttribute("aria-hidden", "true");
      const path = document.createElementNS(NS, "path");
      svg.appendChild(path);
      document.body.appendChild(svg);
      const dot = document.createElement("div");
      dot.className = "cs-dot";
      dot.setAttribute("aria-hidden", "true");
      document.body.appendChild(dot);

      // Geometry, in page coordinates: leave the divider heading right, turn down
      // in a soft quarter-circle, then ease down to a spot just above the title
      let G = null;
      const bez = (a, b, c, e, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e; };
      const geo = () => {
        if (G) return G;
        const rr = rule.getBoundingClientRect(), br = band.getBoundingClientRect();
        const sx = rr.left + rule.offsetWidth, sy = rr.top + scrollY + rr.height / 2;
        const top = br.top + scrollY;
        const cx = br.width / 2, cy = (parseFloat(getComputedStyle(band).paddingTop) || 140) * 0.55;
        const px = br.left + cx, py = top + cy;
        const R = Math.max(24, Math.min(80, rule.parentElement.getBoundingClientRect().right - rr.right));
        const k = Math.max(40, (py - sy - R) * 0.55);
        const segs = [
          [[sx, sy], [sx + R * 0.55, sy], [sx + R, sy + R * 0.45], [sx + R, sy + R]],
          [[sx + R, sy + R], [sx + R, sy + R + k], [px, py - k], [px, py]],
        ];
        // Even points along the curve, so the dot moves at a steady pace
        const pts = [[sx, sy]], lens = [0];
        let acc = 0, lx = sx, ly = sy;
        segs.forEach(([a, b, c, e]) => {
          for (let i = 1; i <= 120; i++) {
            const t = i / 120, x = bez(a[0], b[0], c[0], e[0], t), y = bez(a[1], b[1], c[1], e[1], t);
            acc += Math.hypot(x - lx, y - ly); pts.push([x, y]); lens.push(acc); lx = x; ly = y;
          }
        });
        const d = "M " + pts.map((p) => p[0].toFixed(1) + " " + p[1].toFixed(1)).join(" L ");
        path.setAttribute("d", d);
        svg.setAttribute("width", document.documentElement.clientWidth);
        svg.setAttribute("height", Math.ceil(py + 20));
        path.style.strokeDasharray = acc + " " + acc;
        return (G = { sx, sy, px, py, cx, cy, pts, lens, total: acc,
          R: Math.hypot(Math.max(cx, br.width - cx), Math.max(cy, br.height - cy)) + 20 });
      };
      const at = (f) => {
        const g = geo(), want = f * g.total;
        let i = 1;
        while (i < g.lens.length - 1 && g.lens[i] < want) i++;
        const l0 = g.lens[i - 1], l1 = g.lens[i], k = l1 > l0 ? (want - l0) / (l1 - l0) : 0;
        return [g.pts[i - 1][0] + (g.pts[i][0] - g.pts[i - 1][0]) * k, g.pts[i - 1][1] + (g.pts[i][1] - g.pts[i - 1][1]) * k];
      };
      const prog = { p: 0 };
      const render = () => {
        const g = geo(), [x, y] = at(prog.p);
        gsap.set(dot, { x, y });
        path.style.strokeDashoffset = g.total * (1 - prog.p);
      };
      const circle = (r) => () => `circle(${typeof r === "function" ? r() : r}px at ${geo().cx}px ${geo().cy}px)`;
      gsap.set(fill, { autoAlpha: 0 });
      render();

      // The dot pops onto the end of the divider once the hero has drawn in
      gsap.fromTo(dot, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: "back.out(2.4)", delay: 2 });

      gsap.timeline({
        scrollTrigger: {
          trigger: band, start: "top bottom", end: "top 12%", scrub: 0.6, invalidateOnRefresh: true,
          onRefreshInit: () => { G = null; },
          onRefresh: render,
        },
      })
        .to(prog, { p: 1, duration: 0.5, ease: "power1.inOut", onUpdate: render }, 0)
        // the dot becomes the fill at the same size and spot, then grows
        .set(dot, { autoAlpha: 0 }, 0.5)
        .set(fill, { autoAlpha: 1 }, 0.5)
        .fromTo(fill, { clipPath: circle(7) }, { clipPath: circle(() => geo().R), duration: 0.5, ease: "power1.in" }, 0.5)
        .fromTo(fill, { backgroundColor: "#43604F" }, { backgroundColor: "#D3DAD3", duration: 0.3, ease: "none" }, 0.55);
    });

    /* Titles: words rise once as they enter */
    $$("[data-reveal]", page).forEach((el) => {
      gsap.from($$(".w > span", el), {
        yPercent: 150, duration: 1.1, ease: "expo.out", stagger: 0.04,
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    /* Pages that aren't marked up by hand: find the cards, dark panels,
       standalone images and big numbers, and give them the same motion */
    const skip = ".cs-hero, [data-statement], [data-arch], [data-fade], [data-media], [data-slide], [data-auto], .f-nav, .f-contact";
    const lum = (rgb) => { const [r, g, b] = (rgb.match(/[\d.]+/g) || [255, 255, 255]).map(Number); return (0.299 * r + 0.587 * g + 0.114 * b) / 255; };
    $$("section *", page).forEach((el) => {
      if (el.closest(skip)) return;
      const cs = getComputedStyle(el);
      const bg = cs.backgroundColor, alpha = (bg.match(/rgba\([^)]*,\s*([\d.]+)\)/) || [0, 1])[1];
      const box = el.getBoundingClientRect();
      if (bg !== "rgba(0, 0, 0, 0)" && +alpha > 0.4 && parseFloat(cs.borderTopLeftRadius) >= 8 && box.width >= 120 && box.height >= 60) {
        if (lum(bg) < 0.3 && box.width >= 520) el.setAttribute("data-arch", "");
        else el.setAttribute("data-fade", "");
        el.setAttribute("data-auto", "");
        return;
      }
      if (el.tagName === "IMG" && box.width >= 160) {
        const frame = el.parentElement;
        if (frame && !frame.closest(skip) && frame !== page) { frame.setAttribute("data-media", ""); frame.setAttribute("data-auto", ""); }
      }
    });
    // Big standalone numbers count up ("75%", "4", "30+")
    $$("section div, section span", page).forEach((el) => {
      if (el.children.length || el.closest(".cs-hero, h1, h2") || el.hasAttribute("data-count")) return;
      if (/^\d+(%|\+|x)?$/.test(el.textContent.trim()) && parseFloat(getComputedStyle(el).fontSize) >= 32) el.setAttribute("data-count", "");
    });

    /* Paragraphs and cards fade up, staggered when they arrive together */
    const fades = $$("[data-fade]", page).filter((el) => !el.closest(".cs-hero"));
    gsap.set(fades, { autoAlpha: 0, y: 36 });
    ScrollTrigger.batch(fades, {
      start: "top 92%", once: true,
      onEnter: (batch) => gsap.to(batch, { autoAlpha: 1, y: 0, duration: 1.1, ease: "expo.out", stagger: 0.08, overwrite: true }),
    });
    // Safety net: after a fast scroll or a slow load, anything already on or above
    // the screen that is still hidden gets shown, so no section stays invisible
    const sweep = () => {
      const fold = window.innerHeight;
      fades.forEach((el) => {
        if (+gsap.getProperty(el, "opacity") < 0.05 && el.getBoundingClientRect().top < fold) {
          gsap.to(el, { autoAlpha: 1, y: 0, duration: 0.5, ease: "power2.out", overwrite: true });
        }
      });
    };
    ScrollTrigger.addEventListener("scrollEnd", sweep);
    setTimeout(sweep, 2500);

    /* Dividers draw across */
    $$(".cs-rule", page).forEach((r) => {
      gsap.from(r, { scaleX: 0, duration: 1.6, ease: "expo.inOut", scrollTrigger: { trigger: r, start: "top 92%", once: true } });
    });

    /* Dark panels open from an arch into their full shape */
    $$("[data-arch]", page).forEach((panel) => {
      const r = parseFloat(getComputedStyle(panel).borderTopLeftRadius) || 18;
      const closed = () => {
        const w = panel.offsetWidth, h = panel.offsetHeight;
        const side = isPhone() ? 0.04 : 0.1;
        const half = (w * (1 - 2 * side)) / 2;
        const v = Math.min(h * 0.35, half, 320);
        return `inset(${isPhone() ? 2 : 5}% ${side * 100}% 0% ${side * 100}% round ${half}px ${half}px ${r}px ${r}px / ${v}px ${v}px ${r}px ${r}px)`;
      };
      const open = () => `inset(0% 0% 0% 0% round ${r}px ${r}px ${r}px ${r}px / ${r}px ${r}px ${r}px ${r}px)`;
      gsap.fromTo(panel, { clipPath: closed }, {
        clipPath: open, ease: "power2.out",
        scrollTrigger: { trigger: panel, start: "top 96%", end: "top 30%", scrub: 0.6, invalidateOnRefresh: true },
      });
    });

    /* Colour swatches pop in, row by row */
    $$("[data-swatches]", page).forEach((panel) => {
      gsap.from($$('[title^="#"]', panel), {
        scale: 0.3, autoAlpha: 0, duration: 0.9, ease: "back.out(1.8)",
        stagger: { each: 0.012, from: "start" },
        scrollTrigger: { trigger: panel, start: "top 70%", once: true },
      });
    });

    /* The validation terminal types itself out, line by line */
    $$("[data-terminal]", page).forEach((term) => {
      gsap.from(term.children, {
        autoAlpha: 0, x: -10, duration: 0.5, ease: "power2.out", stagger: 0.18,
        scrollTrigger: { trigger: term, start: "top 70%", once: true },
      });
    });

    /* Dark cards slide in from the left, one after another */
    $$("[data-slide]", page).forEach((group) => {
      gsap.from(group.children, {
        autoAlpha: 0, x: -48, duration: 1, ease: "expo.out", stagger: 0.12,
        scrollTrigger: { trigger: group, start: "top 80%", once: true },
      });
    });

    /* Screenshots rise up out of their frames */
    $$("[data-media]", page).forEach((m) => {
      const r = parseFloat(getComputedStyle(m).borderTopLeftRadius) || 0;
      gsap.fromTo(m, { clipPath: `inset(16% 0% 0% 0% round ${r}px)`, y: 30 }, {
        clipPath: `inset(0% 0% 0% 0% round ${r}px)`, y: 0, duration: 1.4, ease: "expo.out", clearProps: "clipPath",
        scrollTrigger: { trigger: m, start: "top 90%", once: true },
      });
    });

    /* Numbers count up ("500+", "75%", "10 engineers") */
    $$("[data-count]", page).forEach((el) => {
      const m = el.textContent.trim().match(/^(\d+)(.*)$/);
      if (!m || +m[1] < 5) return;
      const end = +m[1], rest = m[2];
      // The real number stays in the page until the count actually starts, so a
      // fast skim, a screenshot or a printout never shows 0
      const n = { v: end };
      gsap.fromTo(n, { v: 0 }, {
        v: end, duration: 1.8, ease: "power3.out", immediateRender: false,
        onUpdate: () => { el.textContent = Math.round(n.v) + rest; },
        scrollTrigger: { trigger: el, start: "top 90%", once: true },
      });
    });

    /* Keep trigger positions right as images load and the page grows */
    let rt;
    const refresh = () => { clearTimeout(rt); rt = setTimeout(() => ScrollTrigger.refresh(), 150); };
    $$("img", page).forEach((img) => { if (!img.complete) img.addEventListener("load", refresh, { once: true }); });
    if (window.ResizeObserver) {
      let lastH = 0;
      new ResizeObserver(() => {
        const h = page.offsetHeight;
        if (Math.abs(h - lastH) > 4) { lastH = h; refresh(); }
      }).observe(page);
    }
    ScrollTrigger.refresh();
  };

  /* Wait for React (and the password gate) to render the page */
  const start = () => {
    const page = document.querySelector(".f-page");
    if (!page || page.dataset.motion) return !!page;
    page.dataset.motion = "on";
    init(page);
    return true;
  };
  if (!start()) {
    const root = document.getElementById("root") || document.body;
    const mo = new MutationObserver(() => { if (start()) mo.disconnect(); });
    mo.observe(root, { childList: true, subtree: true });
  }
})();

/* ─────────────────────────────────────────────────────────────
   Portfolio prototypes — shared motion
   Smooth scroll (Lenis) + scroll animations (GSAP ScrollTrigger).
   Every feature only runs if its markup is on the page, so versions
   A, B and C can each use the parts they want.
   Everything is skipped for visitors who prefer reduced motion.
   ───────────────────────────────────────────────────────────── */

(() => {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const hasGsap = !!(window.gsap && window.ScrollTrigger);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const lerp = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * (3 - 2 * t);

  /* ─── Smooth scroll ─────────────────── */
  let lenis = null;
  if (!reduceMotion && window.Lenis) {
    lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.9 });
    if (hasGsap) {
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (t) => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }

  // In-page links glide instead of jumping
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const target = $(a.getAttribute("href"));
      if (!target) return;
      e.preventDefault();
      // A page can say where a section really "arrives" (Work: its first project fully open)
      const land = window.landingFor && window.landingFor(a.getAttribute("href"));
      if (lenis) lenis.scrollTo(land != null ? land : target, { offset: 0, duration: 1.4 });
      else target.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    });
  });

  /* ─── Nav hides on the way down, returns on the way up ─── */
  const nav = $(".nav");
  if (nav) {
    let lastY = window.scrollY;
    window.addEventListener("scroll", () => {
      const y = window.scrollY;
      nav.classList.toggle("is-hidden", y > lastY && y > 200);
      lastY = y;
    }, { passive: true });
  }

  /* ─── Cursor: main dot + two trailing dots ─── */
  const cursor = $(".cursor");
  if (cursor && finePointer && !reduceMotion) {
    document.documentElement.classList.add("has-cursor");
    const dots = [$(".cursor-dot--1"), $(".cursor-dot--2"), $(".cursor-dot--3")];
    const speeds = [0.56, 0.32, 0.19];
    const pos = dots.map(() => ({ x: innerWidth / 2, y: innerHeight / 2 }));
    const mouse = { x: innerWidth / 2, y: innerHeight / 2 };

    window.addEventListener("mousemove", (e) => {
      mouse.x = e.clientX; mouse.y = e.clientY;
      const t = e.target instanceof Element ? e.target : null;
      const view = t && t.closest('[data-cursor="view"]');
      const link = !view && t && t.closest("a, button");
      cursor.classList.toggle("is-view", !!view);
      cursor.classList.toggle("is-link", !!link);
    });
    document.addEventListener("mouseleave", () => (cursor.style.opacity = 0));
    document.addEventListener("mouseenter", () => (cursor.style.opacity = 1));

    const tick = () => {
      dots.forEach((d, i) => {
        const lead = i === 0 ? mouse : pos[i - 1];
        pos[i].x = lerp(pos[i].x, lead.x, speeds[i]);
        pos[i].y = lerp(pos[i].y, lead.y, speeds[i]);
        d.style.transform = `translate3d(${pos[i].x}px, ${pos[i].y}px, 0)`;
      });
      requestAnimationFrame(tick);
    };
    // A version can drive the dots itself by marking the cursor data-custom-motion
    if (!("customMotion" in cursor.dataset)) requestAnimationFrame(tick);
  }

  /* ─── The ball (version A) ──────────
     Each [data-ball-anchor] is a stop. When a stop sits at the middle of the
     screen the ball rests on it; between stops it travels from one to the next. */
  const ball = $(".ball");
  if (ball && reduceMotion) ball.style.display = "none";
  if (ball && !reduceMotion) {
    const BALL_BASE = 140;
    const anchors = $$("[data-ball-anchor]");
    const cur = { x: 0, y: 0, s: 0.3 };
    let first = true;

    const target = () => {
      const mid = innerHeight * 0.5;
      const pts = anchors
        .map((a) => {
          const r = a.getBoundingClientRect();
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, s: r.width / BALL_BASE, w: r.width };
        })
        .filter((p) => p.w > 0);
      if (!pts.length) return null;
      if (mid <= pts[0].y) return pts[0];
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        if (mid >= a.y && mid < b.y) {
          const t = smooth((mid - a.y) / (b.y - a.y));
          return { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), s: lerp(a.s, b.s, t) };
        }
      }
      return pts[pts.length - 1];
    };

    const tickBall = () => {
      const t = target();
      if (t) {
        const k = first ? 1 : 0.22;
        cur.x = lerp(cur.x, t.x, k);
        cur.y = lerp(cur.y, t.y, k);
        cur.s = lerp(cur.s, t.s, k);
        ball.style.transform = `translate3d(${cur.x}px, ${cur.y}px, 0) scale(${cur.s})`;
        if (first) { first = false; setTimeout(() => ball.classList.add("is-ready"), 900); }
      }
      requestAnimationFrame(tickBall);
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => requestAnimationFrame(tickBall));
  }

  /* ─── Lightbox for the archive ─── */
  const box = $(".lightbox");
  if (box) {
    const boxImg = $("img", box);
    const closeBox = () => { box.hidden = true; lenis && lenis.start(); };
    $$(".shot").forEach((s) =>
      s.addEventListener("click", () => {
        boxImg.src = s.dataset.full;
        boxImg.alt = $("img", s).alt;
        box.hidden = false;
        lenis && lenis.stop();
      })
    );
    box.addEventListener("click", closeBox);
    window.addEventListener("keydown", (e) => e.key === "Escape" && !box.hidden && closeBox());
  }

  // Split text into words, keeping inline elements (like ball stops) in place
  const splitWords = (el) => {
    [...el.childNodes].forEach((n) => {
      if (n.nodeType !== 3) return;
      const frag = document.createDocumentFragment();
      n.textContent.split(/(\s+)/).forEach((part) => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const w = document.createElement("span");
        w.className = "w";
        const inner = document.createElement("span");
        inner.textContent = part;
        w.appendChild(inner);
        frag.appendChild(w);
      });
      n.replaceWith(frag);
    });
    return $$(".w > span", el);
  };

  // Shared with the per-version scripts
  window.Motion = { lenis, reduceMotion, finePointer, hasGsap, splitWords, $, $$, lerp };

  if (!hasGsap || reduceMotion) return;

  /* ─── Everything below is GSAP scroll motion ─── */
  gsap.registerPlugin(ScrollTrigger);

  // Hero: name rises in line by line
  if ($(".hero-name")) {
    // A page that is still waiting (html.f-wait) starts this itself via Motion.heroIntro
    window.Motion.heroIntro = gsap.timeline({ defaults: { ease: "expo.out" }, paused: document.documentElement.classList.contains("f-wait") })
      .from(".hero-name .line > span", { yPercent: 140, duration: 1.4, stagger: 0.12 }, 0.15)
      .from(".hero-eyebrow, .hero-foot", { autoAlpha: 0, y: 16, duration: 1, stagger: 0.1 }, 0.6)
      .from(".nav", { autoAlpha: 0, y: -12, duration: 1 }, 0.8);
  }

  // Headings: words rise once as they enter
  $$("[data-reveal]").forEach((el) => {
    const words = splitWords(el);
    gsap.from(words, {
      yPercent: 150, duration: 1.1, ease: "expo.out", stagger: 0.035,
      scrollTrigger: { trigger: el, start: "top 88%", once: true },
    });
  });

  // Statement (version A): "tangled" untangles and "clear" comes into focus
  const tangled = $("[data-tangled]");
  if (tangled) {
    const chars = tangled.textContent.split("").map((c) => {
      const s = document.createElement("span");
      s.className = "ch";
      s.textContent = c;
      return s;
    });
    tangled.textContent = "";
    chars.forEach((c) => tangled.appendChild(c));
    const rnd = (min, max) => min + Math.random() * (max - min);
    gsap.timeline({ scrollTrigger: { trigger: tangled.closest("section"), start: "top 75%", end: "center 45%", scrub: 0.8 } })
      .fromTo(chars,
        { x: () => rnd(-0.35, 0.35) + "em", y: () => rnd(-0.45, 0.45) + "em", rotation: () => rnd(-38, 38) },
        { x: 0, y: 0, rotation: 0, ease: "power2.out", stagger: { each: 0.02, from: "random" } }, 0)
      .fromTo("[data-clarify]", { filter: "blur(12px)", opacity: 0.35 }, { filter: "blur(0px)", opacity: 1, ease: "none" }, 0.25);
  }

  // Images: reveal upward, then drift slightly inside their frame
  $$("[data-media]").forEach((m) => {
    const r = getComputedStyle(m).borderTopRightRadius === "0px" ? "0px" : "28px";
    gsap.fromTo(m, { clipPath: `inset(18% 0% 0% 0% round ${r})` }, {
      clipPath: `inset(0% 0% 0% 0% round ${r})`, ease: "expo.out", duration: 1.4,
      scrollTrigger: { trigger: m, start: "top 85%", once: true },
    });
    const img = $("img", m);
    gsap.fromTo(img, { yPercent: -5 }, {
      yPercent: 5, ease: "none",
      scrollTrigger: { trigger: m, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // Process: optional circle opens, then the steps slide sideways (the one horizontal section)
  const process = $(".process");
  const track = $(".process-track");
  if (process && track) {
    const fill = $(".process-fill", process);
    const dist = () => Math.max(0, track.scrollWidth - innerWidth);
    const pTl = gsap.timeline({
      scrollTrigger: {
        trigger: process, start: "top top",
        end: () => "+=" + (dist() + innerHeight * (fill ? 1.1 : 0.5)),
        pin: true, scrub: 0.6, invalidateOnRefresh: true,
      },
    });
    let at = 0;
    if (fill && process.hasAttribute("data-seed") && innerWidth > 760) {
      // The line's dot arrives on the top edge: it drops to the middle, then
      // grows into the dark circle
      gsap.set(fill, { autoAlpha: 0 });
      pTl.set(fill, { autoAlpha: 1 }, 0.001)
        .fromTo(fill, { clipPath: "circle(6px at 50% 0%)", backgroundColor: "#43604F" }, { clipPath: "circle(6px at 50% 50%)", duration: 0.14, ease: "power1.inOut" }, 0)
        .to(fill, { clipPath: "circle(80% at 50% 50%)", duration: 0.3, ease: "power2.in" }, 0.14)
        .to(fill, { backgroundColor: "#1D2B28", duration: 0.2, ease: "none" }, 0.16);
      at = 0.42;
    } else if (fill) {
      pTl.fromTo(fill, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(80% at 50% 50%)", duration: 0.35, ease: "power2.in" }, 0);
      if (ball) pTl.to(".ball-core", { scale: 0, duration: 0.12 }, 0.05);
      at = 0.28;
    }
    pTl
      .from($$(".process-head > *", process), { autoAlpha: 0, y: 30, duration: 0.15, stagger: 0.04 }, at)
      .from($$(".step", process), { autoAlpha: 0, y: 40, duration: 0.15, stagger: 0.04 }, at + 0.05)
      .to(track, { x: () => -dist(), duration: 1, ease: "none" }, at + 0.27);
    if (fill && ball) pTl.to(".ball-core", { scale: 1, duration: 0.06 });
  }

  // Archive: columns drift at different speeds
  $$(".archive-col").forEach((col) => {
    gsap.fromTo(col, { y: 0 }, {
      y: () => parseFloat(col.dataset.speed || 0) * 2.2, ease: "none",
      scrollTrigger: { trigger: col.parentElement, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  // Quiet fade-ups for supporting text
  $$("[data-fade]").forEach((el) => {
    gsap.from(el, {
      autoAlpha: 0, y: 18, duration: 1, ease: "power3.out",
      scrollTrigger: { trigger: el, start: "top 92%", once: true },
    });
  });

  window.addEventListener("load", () => ScrollTrigger.refresh());
})();

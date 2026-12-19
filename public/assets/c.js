/* Version C — "Flow": gradient canvas, dissolving name, split-screen story,
   blob cursor that stretches with speed, iris-reveal portrait */
(() => {
  const M = window.Motion;
  if (!M) return;
  const { $, $$, lerp, lenis, finePointer, reduceMotion } = M;

  /* ─── Flowing gradient ──────────────
     A few soft color fields drift slowly and lean toward the cursor.
     Drawn small and stretched, which keeps it soft and cheap to render. */
  const palette = [
    [234, 194, 178, 1.0],  // blush
    [198, 126, 104, 0.85], // rose
    [146, 164, 124, 0.85], // sage
    [248, 244, 238, 0.90], // cream
    [92, 58, 76, 0.40],    // plum
  ];
  const mouse = { x: 0.5, y: 0.5, px: innerWidth / 2, py: innerHeight / 2 };
  window.addEventListener("mousemove", (e) => {
    mouse.px = e.clientX; mouse.py = e.clientY;
    mouse.x = e.clientX / innerWidth; mouse.y = e.clientY / innerHeight;
  });

  $$("[data-flow]").forEach((canvas, ci) => {
    const ctx = canvas.getContext("2d");
    const SCALE = 0.25;
    let w = 0, h = 0, visible = true, t = ci * 40;
    const blobs = palette.map((c, i) => ({
      c, ox: 0.15 + (i * 0.19) % 0.8, oy: 0.2 + ((i * 0.37) % 0.7),
      sp: 0.00012 + i * 0.00004, ph: i * 1.7, r: 0.38 + (i % 3) * 0.1,
    }));
    const pull = { x: 0.5, y: 0.5 };
    const size = () => {
      w = canvas.width = Math.max(2, Math.round(canvas.clientWidth * SCALE));
      h = canvas.height = Math.max(2, Math.round(canvas.clientHeight * SCALE));
    };
    const draw = () => {
      ctx.fillStyle = "#F0E8DF";
      ctx.fillRect(0, 0, w, h);
      pull.x = lerp(pull.x, mouse.x, 0.03);
      pull.y = lerp(pull.y, mouse.y, 0.03);
      blobs.forEach((b, i) => {
        const x = (b.ox + Math.sin(t * b.sp * 60 + b.ph) * 0.18 + (pull.x - 0.5) * 0.25 * (i % 2 ? 1 : -0.6)) * w;
        const y = (b.oy + Math.cos(t * b.sp * 50 + b.ph) * 0.16 + (pull.y - 0.5) * 0.2) * h;
        const r = b.r * Math.max(w, h) * (1 + Math.sin(t * 0.004 + i) * 0.08);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        const [cr, cg, cb, ca] = b.c;
        g.addColorStop(0, `rgba(${cr},${cg},${cb},${ca})`);
        g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      });
    };
    const loop = () => {
      if (visible) { t += 1; draw(); }
      requestAnimationFrame(loop);
    };
    size();
    window.addEventListener("resize", size);
    if (reduceMotion) { draw(); return; }
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(canvas);
    requestAnimationFrame(loop);
  });

  if (reduceMotion) return;

  /* ─── Blob cursor: stretches in the direction you move ─── */
  const blob = $(".blob-cursor");
  if (finePointer && blob) {
    document.documentElement.classList.add("has-blob");
    const p = { x: mouse.px, y: mouse.py };
    window.addEventListener("mousemove", (e) => {
      const view = e.target.closest('[data-cursor="view"]');
      const link = !view && e.target.closest("a, button");
      blob.classList.toggle("is-view", !!view);
      blob.classList.toggle("is-link", !!link);
    });
    const tick = () => {
      const dx = mouse.px - p.x, dy = mouse.py - p.y;
      p.x += dx * 0.18; p.y += dy * 0.18;
      const v = Math.min(Math.hypot(dx, dy), 160);
      const ang = Math.atan2(dy, dx) * 180 / Math.PI;
      const stretch = blob.classList.contains("is-view") ? 0 : v / 160;
      blob.style.transform = `translate3d(${p.x}px, ${p.y}px, 0) rotate(${ang}deg) scale(${1 + stretch * 0.7}, ${1 - stretch * 0.35})`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  if (!M.hasGsap) return;

  const splitChars = (el) => {
    const text = el.textContent.trim();
    el.textContent = "";
    el.setAttribute("aria-label", text);
    const chars = [];
    text.split(" ").forEach((word, wi, arr) => {
      const w = document.createElement("span");
      w.className = "word";
      w.setAttribute("aria-hidden", "true");
      [...word].forEach((c) => {
        const s = document.createElement("span");
        s.className = "char";
        s.textContent = c;
        w.appendChild(s);
        chars.push(s);
      });
      el.appendChild(w);
      if (wi < arr.length - 1) el.appendChild(document.createTextNode(" "));
    });
    return chars;
  };

  /* ─── Hero: letters rise in, then drift apart and blur as you leave ─── */
  const title = $("[data-dissolve]");
  const chars = splitChars(title);
  gsap.timeline({ delay: 0.2 })
    .from(chars, { yPercent: 115, duration: 1.4, ease: "expo.out", stagger: 0.04 })
    .from(".hero-eyebrow, .hero-foot", { opacity: 0, y: 16, duration: 1, ease: "power3.out", stagger: 0.1 }, 0.5)
    .from(".nav", { opacity: 0, y: -10, duration: 1 }, 0.7)
    .add(() => {
      // Hand the letters over to the scroll once the intro has played
      $$(".hero-title .word").forEach((w) => (w.style.overflow = "visible"));
      const mid = (chars.length - 1) / 2;
      gsap.to(chars, {
        x: (i) => (i - mid) * 14,
        y: (i) => ((i * 7) % 5 - 2) * 18,
        rotate: (i) => ((i * 11) % 7 - 3) * 4,
        filter: "blur(10px)", opacity: 0, ease: "none",
        stagger: { each: 0.01, from: "center" },
        scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 20%", scrub: 0.6 },
      });
    });

  /* ─── Statement: lines slide in from alternating sides ─── */
  $$(".statement-text .ln").forEach((ln) => {
    gsap.fromTo(ln, { xPercent: +ln.dataset.dir * 30, opacity: 0.2 }, {
      xPercent: 0, opacity: 1, ease: "power2.out",
      scrollTrigger: { trigger: ln, start: "top bottom", end: "top 55%", scrub: 0.6 },
    });
  });

  /* ─── Story: images wipe in, background shifts with each project ─── */
  const story = $(".story");
  const steps = $$(".story-step");
  const imgs = $$(".story-img");
  const count = $(".story-count-now");
  const isWide = matchMedia("(min-width: 861px)").matches;
  const setStep = (i) => {
    gsap.to(story, { backgroundColor: steps[i].dataset.bg, duration: 0.8, ease: "power2.out" });
    const label = String(i + 1).padStart(2, "0");
    if (count.textContent !== label) {
      gsap.timeline()
        .to(count, { yPercent: -60, opacity: 0, duration: 0.2 })
        .add(() => (count.textContent = label))
        .fromTo(count, { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.35, ease: "power3.out" });
    }
  };
  steps.forEach((step, i) => {
    ScrollTrigger.create({
      trigger: step, start: "top 55%", end: "bottom 55%",
      onEnter: () => setStep(i), onEnterBack: () => setStep(i),
    });
    gsap.from(step.children, {
      y: 40, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.06,
      scrollTrigger: { trigger: step, start: "top 70%", once: true },
    });
    if (!isWide || i === 0) return;
    gsap.timeline({ scrollTrigger: { trigger: step, start: "top 95%", end: "top 35%", scrub: 0.6 } })
      .fromTo(imgs[i], { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "power2.inOut" }, 0)
      .fromTo($("img", imgs[i]), { scale: 1.25, yPercent: 8 }, { scale: 1, yPercent: 0, ease: "power2.out" }, 0)
      .to($("img", imgs[i - 1]), { scale: 0.92, opacity: 0.4, ease: "none" }, 0);
  });
  ScrollTrigger.create({
    trigger: story, start: "top 55%",
    onLeaveBack: () => gsap.to(story, { backgroundColor: "#F0E8DF", duration: 0.6 }),
  });

  /* ─── Process: steps lean a little when you scroll fast ─── */
  if (lenis) {
    const skewTo = gsap.quickTo(".step", "skewX", { duration: 0.5, ease: "power3.out" });
    lenis.on("scroll", ({ velocity }) => skewTo(Math.max(-7, Math.min(7, -velocity * 0.22))));
  }

  /* ─── Archive: screens tilt toward the cursor ─── */
  if (finePointer) {
    $$(".shot").forEach((el) => {
      const rx = gsap.quickTo(el, "rotateX", { duration: 0.5, ease: "power3.out" });
      const ry = gsap.quickTo(el, "rotateY", { duration: 0.5, ease: "power3.out" });
      gsap.set(el, { transformPerspective: 800 });
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 14);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 14);
      });
      el.addEventListener("mouseleave", () => { rx(0); ry(0); });
    });
  }

  /* ─── About: the portrait opens like an iris ─── */
  const iris = $("[data-iris]");
  if (iris) {
    gsap.timeline({ scrollTrigger: { trigger: iris, start: "top 90%", end: "center 50%", scrub: 0.6 } })
      .fromTo(iris, { clipPath: "circle(0% at 50% 50%)" }, { clipPath: "circle(75% at 50% 50%)", ease: "power2.out" }, 0)
      .fromTo($("img", iris), { scale: 1.35, rotate: -4 }, { scale: 1, rotate: 0, ease: "power2.out" }, 0);
  }

  ScrollTrigger.sort();
  ScrollTrigger.refresh();
})();

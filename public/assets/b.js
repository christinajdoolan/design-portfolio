/* Version B — "Depth": fly-through hero, expanding images, tilted wall,
   ring cursor, magnetic buttons, letter-by-letter type */
(() => {
  const M = window.Motion;
  if (!M || M.reduceMotion || !M.hasGsap) return;
  const { $, $$, lerp, lenis, finePointer } = M;

  /* ─── Split text into words, then letters ─── */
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

  /* ─── Ring cursor ─── */
  const ring = $(".ring");
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, nx: 0, ny: 0 };
  window.addEventListener("mousemove", (e) => {
    mouse.x = e.clientX; mouse.y = e.clientY;
    mouse.nx = e.clientX / innerWidth - 0.5;
    mouse.ny = e.clientY / innerHeight - 0.5;
  });
  if (finePointer && ring) {
    document.documentElement.classList.add("has-ring");
    const pos = { x: mouse.x, y: mouse.y };
    window.addEventListener("mousemove", (e) => {
      const open = e.target.closest(".expand");
      const link = !open && e.target.closest("a, button");
      ring.classList.toggle("is-open", !!open);
      ring.classList.toggle("is-link", !!link);
    });
    gsap.ticker.add(() => {
      pos.x = lerp(pos.x, mouse.x, 0.2);
      pos.y = lerp(pos.y, mouse.y, 0.2);
      ring.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0)`;
    });
  }
  // The expanded project image opens its case study
  $$(".expand").forEach((ex) => {
    const link = ex.nextElementSibling && $("a", ex.nextElementSibling);
    if (link) ex.addEventListener("click", () => (location.href = link.href));
  });

  /* ─── Magnetic buttons ─── */
  if (finePointer) {
    $$(".magnetic").forEach((el) => {
      const xTo = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
      const yTo = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.35);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener("mouseleave", () => {
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: "elastic.out(1, 0.4)" });
      });
    });
  }

  /* ─── Hero: fly through the screens ─── */
  const fly = $(".fly");
  const cards = $$(".fly-card");
  const isSmall = innerWidth < 860;
  // Spread cards around the frame, keeping the center clear for the name
  const spots = cards.map((_, i) => {
    const angle = i * 2.399963; // golden angle gives an even, natural scatter
    const radius = 0.32 + ((i * 37) % 10) / 10 * 0.22;
    return {
      x: Math.cos(angle) * radius * innerWidth * (isSmall ? 0.9 : 0.75),
      y: Math.sin(angle) * radius * innerHeight * 0.9,
      z: -200 - (i / cards.length) * 3000,
      r: ((i * 53) % 14) - 7,
    };
  });
  const state = { p: 0, intro: 0 };
  const scene = $("[data-fly-scene]");
  const copy = $(".fly-copy");
  const tilt = { x: 0, y: 0 };

  gsap.to(state, { intro: 1, duration: 2.6, ease: "expo.out", delay: 0.2 });
  ScrollTrigger.create({
    trigger: fly, start: "top top", end: "+=170%", pin: true, scrub: true,
    onUpdate: (st) => (state.p = st.progress),
  });

  gsap.ticker.add(() => {
    const travel = 3600;
    cards.forEach((c, i) => {
      const s = spots[i];
      const z = s.z + state.p * travel - (1 - state.intro) * 1800;
      const fadeIn = Math.min(1, Math.max(0, (z + 3400) / 900));
      const fadeOut = Math.min(1, Math.max(0, (650 - z) / 450));
      c.style.opacity = Math.min(fadeIn, fadeOut);
      c.style.transform = `translate(-50%, -50%) translate3d(${s.x}px, ${s.y}px, ${z}px) rotate(${s.r}deg)`;
    });
    tilt.x = lerp(tilt.x, mouse.nx, 0.06);
    tilt.y = lerp(tilt.y, mouse.ny, 0.06);
    scene.style.transform = `rotateY(${tilt.x * 10}deg) rotateX(${-tilt.y * 7}deg)`;
    const fade = Math.max(0, (state.p - 0.7) / 0.3);
    copy.style.opacity = 1 - fade;
    copy.style.transform = `scale(${1 + state.p * 0.12}) translateY(${-fade * 40}px)`;
  });

  const nameChars = splitChars($(".fly-name"));
  gsap.timeline({ delay: 0.3 })
    .from(nameChars, { yPercent: 80, rotateX: -90, opacity: 0, duration: 1.3, ease: "expo.out", stagger: 0.035, transformOrigin: "50% 100%" })
    .from(".fly-eyebrow, .fly-sub, .fly-hint", { opacity: 0, y: 14, duration: 1, ease: "power3.out", stagger: 0.1 }, 0.5)
    .from(".nav", { opacity: 0, y: -10, duration: 1 }, 0.8);

  /* ─── Statement: lines rise as you scroll ─── */
  $$(".statement-text .ln").forEach((ln) => {
    const inner = document.createElement("span");
    inner.textContent = ln.textContent;
    ln.textContent = "";
    ln.appendChild(inner);
    gsap.fromTo(inner, { yPercent: 110, rotate: 3 }, {
      yPercent: 0, rotate: 0, ease: "none",
      scrollTrigger: { trigger: ln, start: "top 92%", end: "top 62%", scrub: 0.6 },
    });
  });

  /* ─── Work: images grow to fill the screen ─── */
  $$(".expand").forEach((ex) => {
    const media = $(".expand-media", ex);
    const from = isSmall ? "inset(16% 10% 30% 10% round 18px)" : "inset(22% 30% 22% 30% round 24px)";
    const chars = splitChars($(".expand-title", ex));
    gsap.set(chars, { yPercent: 115 });
    gsap.timeline({
      scrollTrigger: { trigger: ex, start: "top top", end: "+=110%", pin: true, scrub: 0.6 },
    })
      .fromTo(media, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "power2.inOut", duration: 1 }, 0)
      .fromTo($("img", ex), { scale: 1.3 }, { scale: 1, ease: "power2.out", duration: 1 }, 0)
      .to(chars, { yPercent: 0, ease: "expo.out", stagger: 0.02, duration: 0.5 }, 0.45)
      .from($$(".expand-num, .expand-role", ex), { opacity: 0, y: 12, duration: 0.3 }, 0.6);
  });

  // Numbers count up once
  $$("[data-count]").forEach((el) => {
    const n = { v: 0 };
    gsap.to(n, {
      v: +el.dataset.count, duration: 1.6, ease: "power3.out",
      onUpdate: () => (el.textContent = Math.round(n.v)),
      scrollTrigger: { trigger: el, start: "top 90%", once: true },
    });
  });
  $$(".expand-detail").forEach((d) => {
    gsap.from(d.children, {
      opacity: 0, y: 30, duration: 1, ease: "power3.out", stagger: 0.08,
      scrollTrigger: { trigger: d, start: "top 85%", once: true },
    });
  });

  /* ─── Process: progress bar and a little lean when you scroll fast ─── */
  const process = $(".process");
  const track = $(".process-track");
  if (process && track) {
    gsap.to(".process-bar span", {
      scaleX: 1, ease: "none",
      scrollTrigger: { trigger: process, start: "top top", end: () => "+=" + (Math.max(0, track.scrollWidth - innerWidth) + innerHeight * 0.5), scrub: true },
    });
  }
  if (lenis) {
    const skewTo = gsap.quickTo(".step", "skewX", { duration: 0.5, ease: "power3.out" });
    lenis.on("scroll", ({ velocity }) => skewTo(Math.max(-8, Math.min(8, -velocity * 0.25))));
  }

  /* ─── Archive: a tilted wall that flattens as you arrive ─── */
  gsap.fromTo("[data-wall]", { rotateX: 42, scale: 0.86, y: 60 }, {
    rotateX: 0, scale: 1, y: 0, ease: "power2.out",
    scrollTrigger: { trigger: ".wall-wrap", start: "top 95%", end: "top 25%", scrub: 0.6 },
  });
  if (finePointer) {
    $$(".shot, [data-tilt]").forEach((el) => {
      const rx = gsap.quickTo(el, "rotateX", { duration: 0.5, ease: "power3.out" });
      const ry = gsap.quickTo(el, "rotateY", { duration: 0.5, ease: "power3.out" });
      gsap.set(el, { transformPerspective: 800 });
      el.addEventListener("mousemove", (e) => {
        const r = el.getBoundingClientRect();
        ry(((e.clientX - r.left) / r.width - 0.5) * 12);
        rx(-((e.clientY - r.top) / r.height - 0.5) * 12);
      });
      el.addEventListener("mouseleave", () => { rx(0); ry(0); });
    });
  }

  /* ─── Contact: letters rise in, and lift as you pass over them ─── */
  const wave = $("[data-wave]");
  if (wave) {
    const chars = splitChars(wave);
    gsap.from(chars, {
      yPercent: 100, opacity: 0, duration: 1.2, ease: "expo.out", stagger: 0.04,
      scrollTrigger: { trigger: wave, start: "top 85%", once: true },
    });
    chars.forEach((c) => c.addEventListener("mouseenter", () => {
      gsap.timeline()
        .to(c, { y: "-0.12em", color: "#A7B4BA", duration: 0.25, ease: "power2.out" })
        .to(c, { y: 0, color: "#F2F0EB", duration: 0.9, ease: "elastic.out(1, 0.35)" });
    }));
  }

  // Pins were created out of page order (core.js first), so re-sort before measuring
  ScrollTrigger.sort();
  ScrollTrigger.refresh();
})();

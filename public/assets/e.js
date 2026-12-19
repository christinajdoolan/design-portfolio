/* Version E extras: the drawn line, the rotating badge, the hover image */
(() => {
  const M = window.Motion;
  if (!M || M.reduceMotion) return;
  const { $, $$, lerp } = M;

  /* ─── The line ──────────────────────
     A gentle wave from the hero down to the contact section. It draws itself
     so that its tip stays a little below the middle of the screen. */
  const main = $("main");
  const svg = $(".trail");
  const path = $(".trail-path");
  const tip = $(".trail-tip");
  let samples = [];
  let total = 0;

  const build = () => {
    const w = main.clientWidth;
    const h = main.scrollHeight;
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.style.height = h + "px";

    const startY = innerHeight * 0.42;
    const endY = h - innerHeight * 0.55;
    const step = Math.max(520, innerHeight * 0.85);
    const xs = [0.88, 0.1, 0.9, 0.08];
    let d = `M ${w * 0.84} ${startY}`;
    let y = startY, i = 0, px = w * 0.84;
    while (y < endY) {
      const ny = Math.min(endY, y + step);
      const nx = ny === endY ? w * 0.5 : w * xs[i % xs.length];
      // Two control points make each segment a soft S-curve
      d += ` C ${px} ${y + step * 0.55}, ${nx} ${ny - step * 0.55}, ${nx} ${ny}`;
      // Every other bend gets a small loop, like a pen doodling
      if (i % 2 === 1 && ny !== endY) {
        const r = 34, dir = nx < w / 2 ? 1 : -1;
        d += ` c ${dir * r} ${r * 0.2}, ${dir * r} ${r * 1.6}, 0 ${r * 1.4} s ${-dir * r * 0.6} ${-r * 1.6}, 0 ${-r * 0.3}`;
      }
      px = nx; y = ny; i++;
    }
    path.setAttribute("d", d);
    total = path.getTotalLength();
    path.style.strokeDasharray = total;
    samples = [];
    const n = 600;
    for (let k = 0; k <= n; k++) {
      const len = (total * k) / n;
      const p = path.getPointAtLength(len);
      samples.push({ len, x: p.x, y: p.y });
    }
  };

  // Find how far along the line its tip should be for the current scroll
  let curLen = 0;
  const update = () => {
    if (!samples.length) return requestAnimationFrame(update);
    const target = window.scrollY + innerHeight * 0.6;
    let want = 0;
    for (let k = 0; k < samples.length; k++) {
      if (samples[k].y <= target) want = Math.max(want, samples[k].len);
    }
    curLen = lerp(curLen, want, 0.15);
    path.style.strokeDashoffset = total - curLen;
    const p = path.getPointAtLength(curLen);
    tip.style.transform = `translate3d(${p.x}px, ${p.y}px, 0)`;
    requestAnimationFrame(update);
  };

  let resizeTimer;
  const rebuild = () => { build(); if (window.ScrollTrigger) ScrollTrigger.refresh(); };
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
    build();
    requestAnimationFrame(update);
  });
  window.addEventListener("load", () => setTimeout(build, 300));
  window.addEventListener("resize", () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(rebuild, 200); });
  if (window.ScrollTrigger) ScrollTrigger.addEventListener("refresh", () => build());

  /* ─── Hover image follows the cursor over the work list ─── */
  const media = $(".hover-media");
  if (M.finePointer && media) {
    const imgs = $$("img", media);
    const pos = { x: innerWidth / 2, y: innerHeight / 2 }, mouse = { ...pos };
    window.addEventListener("mousemove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; });
    $$(".row").forEach((row) => {
      row.addEventListener("mouseenter", () => {
        media.classList.add("is-on");
        imgs.forEach((im) => im.classList.toggle("is-on", im.dataset.for === row.dataset.img));
      });
      row.addEventListener("mouseleave", () => media.classList.remove("is-on"));
    });
    // Scrolling away without moving the mouse should hide it too
    window.addEventListener("scroll", () => {
      const el = document.elementFromPoint(mouse.x, mouse.y);
      if (!el || !el.closest(".row")) media.classList.remove("is-on");
    }, { passive: true });
    const tick = () => {
      const px = pos.x;
      pos.x = lerp(pos.x, mouse.x, 0.12);
      pos.y = lerp(pos.y, mouse.y, 0.12);
      const tilt = Math.max(-8, Math.min(8, (pos.x - px) * 0.4));
      media.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) rotate(${tilt}deg)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  if (!M.hasGsap) return;

  // Badge turns as you scroll
  gsap.to(".badge text", {
    rotation: 360, svgOrigin: "100 100", ease: "none",
    scrollTrigger: { trigger: "body", start: "top top", end: "bottom bottom", scrub: 0.5 },
  });

  // Work rows slide in once
  gsap.from(".row", {
    y: 40, autoAlpha: 0, duration: 1, ease: "expo.out", stagger: 0.1,
    scrollTrigger: { trigger: ".work-list", start: "top 85%", once: true },
  });
})();

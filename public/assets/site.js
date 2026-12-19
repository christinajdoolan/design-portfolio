/* Shared F cursor for the case studies and the resume: three solid dots.
   Slow moves keep them together; faster moves let them trail further
   behind, and quick flicks make them bigger. */
(() => {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!fine || reduce) return;

  const wrap = document.createElement("div");
  wrap.className = "f-cursor is-hidden";
  wrap.setAttribute("aria-hidden", "true");
  // Painted smallest first so the lead dot sits on top
  wrap.innerHTML = "<i></i><i></i><i><b>Open</b></i>";
  document.body.appendChild(wrap);
  document.documentElement.classList.add("f-has-cursor");

  const dots = [...wrap.children].reverse(); // lead dot first
  const base = [0.55, 0.32, 0.22];
  const lerp = (a, b, t) => a + (b - a) * t;
  const pos = dots.map(() => ({ x: innerWidth / 2, y: innerHeight / 2 }));
  const m = { x: innerWidth / 2, y: innerHeight / 2, px: innerWidth / 2, py: innerHeight / 2 };
  let speed = 0, grow = 0;

  window.addEventListener("mousemove", (e) => {
    m.x = e.clientX; m.y = e.clientY;
    wrap.classList.remove("is-hidden");
    const t = e.target instanceof Element ? e.target : null;
    const view = !!(t && t.closest("[data-cursor='view']"));
    wrap.classList.toggle("is-view", view);
    wrap.classList.toggle("is-link", !view && !!(t && t.closest("a, button, [data-cursor='link'], [role='button'], img[style*='zoom-in']")));
  });
  document.addEventListener("mouseleave", () => wrap.classList.add("is-hidden"));

  const tick = () => {
    const v = Math.hypot(m.x - m.px, m.y - m.py);
    m.px = m.x; m.py = m.y;
    speed = lerp(speed, v, 0.2);
    const fast = Math.min(1, Math.max(0, (speed - 18) / 30));
    grow = lerp(grow, fast, 0.12);
    const loosen = 1 / (1 + speed * 0.03);
    dots.forEach((d, i) => {
      const lead = i === 0 ? m : pos[i - 1];
      const f = i === 0 ? base[0] : base[i] * loosen;
      pos[i].x = lerp(pos[i].x, lead.x, f);
      pos[i].y = lerp(pos[i].y, lead.y, f);
      const sc = 1 + grow * (i === 0 ? 0.5 : 0.9 + i * 0.4);
      d.style.transform = `translate3d(${pos[i].x}px, ${pos[i].y}px, 0) scale(${sc.toFixed(3)})`;
    });
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
})();

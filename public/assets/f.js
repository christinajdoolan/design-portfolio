/* Version F — arch-to-full-screen projects, a speed-reactive cursor,
   and a line behind the page that bends away from the cursor */
(() => {
  const M = window.Motion;
  if (!M) return;
  const { $, $$, lerp, lenis, finePointer, reduceMotion } = M;

  if (reduceMotion) return;

  /* ─── Start the hero once the display font has arrived (max 1.2s wait) ─── */
  let started = false;
  const go = (window.fStart = () => {
    if (started) return;
    started = true;
    document.documentElement.classList.remove("f-wait");
    if (M.heroIntro) M.heroIntro.play(0);
  });
  if (document.fonts) {
    Promise.race([document.fonts.load('330 100px "Newsreader"'), new Promise((r) => setTimeout(r, 1200))]).then(go, go);
  } else go();

  /* ─── Cursor: three dots that stretch out and swell with speed ───
     Slow moves keep the dots close together. Faster moves let them trail
     further behind, and really fast flicks make them bigger. */
  const cursorEl = $(".cursor");
  if (cursorEl && finePointer) {
    const cdots = [".cursor-dot--1", ".cursor-dot--2", ".cursor-dot--3"].map((c) => $(c));
    const base = [0.55, 0.32, 0.22];
    const cpos = cdots.map(() => ({ x: innerWidth / 2, y: innerHeight / 2 }));
    const cm = { x: innerWidth / 2, y: innerHeight / 2, px: innerWidth / 2, py: innerHeight / 2 };
    let speed = 0, grow = 0;
    // Dots stay hidden until the mouse first moves, then appear right under it
    cursorEl.style.opacity = 0;
    let seen = false;
    window.addEventListener("mousemove", (e) => {
      cm.x = e.clientX; cm.y = e.clientY;
      if (!seen) {
        seen = true;
        cm.px = cm.x; cm.py = cm.y;
        cpos.forEach((p) => { p.x = cm.x; p.y = cm.y; });
        cursorEl.style.transition = "opacity 0.3s";
        cursorEl.style.opacity = 1;
      }
    });
    const ctick = () => {
      const v = Math.hypot(cm.x - cm.px, cm.y - cm.py);
      cm.px = cm.x; cm.py = cm.y;
      speed = lerp(speed, v, 0.2);
      // 0 when slow, 1 when flicking hard
      const fast = Math.min(1, Math.max(0, (speed - 18) / 30));
      grow = lerp(grow, fast, 0.12);
      const loosen = 1 / (1 + speed * 0.03);
      cdots.forEach((d, i) => {
        const lead = i === 0 ? cm : cpos[i - 1];
        const f = i === 0 ? base[0] : base[i] * loosen;
        cpos[i].x = lerp(cpos[i].x, lead.x, f);
        cpos[i].y = lerp(cpos[i].y, lead.y, f);
        const sc = 1 + grow * (i === 0 ? 0.5 : 0.9 + i * 0.4);
        d.style.transform = `translate3d(${cpos[i].x}px, ${cpos[i].y}px, 0) scale(${sc.toFixed(3)})`;
      });
      requestAnimationFrame(ctick);
    };
    requestAnimationFrame(ctick);
  }

  /* ─── The line ──────────────────────
     A little dot drops onto the hero, rolls out the divider under the name and
     waits. Scroll, and it peels off that divider and draws a line down the page,
     bending away from the cursor. At the bottom it drops into "Say hello." and
     becomes its period. */
  const main = $("main");
  const svg = $(".trail");
  const path = $(".trail-path");
  const tip = $(".trail-tip");
  const dot = $(".trail-dot");
  const rule = $(".hero-rule");
  const title = $("[data-line-end]");

  // Split "Say hello." into letters; the period stays in the text for screen
  // readers but is drawn by the dot once it lands
  const titleText = title.textContent.trim();
  title.setAttribute("aria-label", titleText);
  title.textContent = "";
  const titleChars = [];
  [...titleText].forEach((c) => {
    const s = document.createElement("span");
    s.setAttribute("aria-hidden", "true");
    if (c === " ") { title.appendChild(document.createTextNode(" ")); return; }
    s.className = "char";
    s.textContent = c;
    title.appendChild(s);
    titleChars.push(s);
  });
  const period = titleChars[titleChars.length - 1];
  const probe = document.createElement("span");
  probe.className = "period-probe";
  title.appendChild(probe);

  // Page position that ignores transforms, so animations can't throw it off
  const pagePos = (el) => {
    let x = 0, y = 0;
    for (let n = el; n; n = n.offsetParent) { x += n.offsetLeft; y += n.offsetTop; }
    return { x, y };
  };

  let pts = [], maxY = [], off = [], startScreenY = 0, periodSize = 12, pz = null, bloom = null;
  const build = () => {
    // The svg lives inside main, so collapse it first or it measures itself
    // and the page can only ever grow (extra scroll, line ends in the wrong place)
    svg.setAttribute("height", 0);
    svg.style.height = "0px";
    const w = main.clientWidth;
    const h = main.scrollHeight;
    svg.setAttribute("width", w);
    svg.setAttribute("height", h);
    svg.setAttribute("viewBox", `0 0 ${w} ${h}`);
    svg.style.height = h + "px";

    // Start: the right end of the hero divider
    const rp = pagePos(rule);
    // Start exactly on the divider's centre line so the two read as one stroke
    const sx = rp.x + rule.offsetWidth;
    const sy = rule.getBoundingClientRect().top + window.scrollY + parseFloat(getComputedStyle(rule).height) / 2;
    startScreenY = sy;
    // End: sitting on the baseline where the period goes
    const pp = pagePos(period), bp = pagePos(probe);
    const fs = parseFloat(getComputedStyle(title).fontSize);
    periodSize = fs * 0.115;
    const ex = pp.x + period.offsetWidth * 0.5;
    const ey = bp.y - periodSize * 0.62;

    const step = Math.max(560, innerHeight * 0.9);
    const xs = [0.1, 0.9, 0.08, 0.92];
    // Leave the divider heading the same way it was going, then bend down in a
    // soft quarter-turn (the divider stops short to leave room for it)
    const R = Math.max(24, rule.parentElement.offsetWidth - rule.offsetLeft - rule.offsetWidth);
    // The line is a chain of cubic curves. Keep them as numbers and sample them
    // directly: asking the browser for points along a 26,000px path took over a
    // second each time and froze the page while it loaded.
    const segs = [];
    let cur = [sx - 1, sy], lastC2 = cur;
    const C = (c1, c2, e) => { segs.push([cur, c1, c2, e]); lastC2 = c2; cur = e; };
    const rel = (dx1, dy1, dx2, dy2, dx, dy) => C([cur[0] + dx1, cur[1] + dy1], [cur[0] + dx2, cur[1] + dy2], [cur[0] + dx, cur[1] + dy]);
    const smooth = (dx2, dy2, dx, dy) => C([2 * cur[0] - lastC2[0], 2 * cur[1] - lastC2[1]], [cur[0] + dx2, cur[1] + dy2], [cur[0] + dx, cur[1] + dy]);
    C([sx - 0.66, sy], [sx - 0.33, sy], [sx, sy]);
    C([sx + R * 0.55, sy], [sx + R, sy + R * 0.45], [sx + R, sy + R]);
    // The process section covers the line, so the line heads straight for the
    // top-centre of it; the dot then becomes the circle that bursts open there.
    // Behind the section the line runs straight down, out of sight, and picks
    // up again where the section ends.
    const proc = $(".process");
    pz = null;
    if (proc && getComputedStyle(proc).position !== "static" && innerWidth > 760) {
      const box = proc.parentElement.classList.contains("pin-spacer") ? proc.parentElement : proc;
      const top = pagePos(box).y;
      pz = { top, end: top + box.offsetHeight, x: w / 2 };
    }
    // The ending: come in from the left through the gap between the "Contact"
    // label and "Say hello.", glide along it, then dip into the period
    const eb = title.previousElementSibling;
    const tTop = pagePos(title).y + fs * 0.12;
    const gy = eb ? (pagePos(eb).y + eb.offsetHeight + tTop) / 2 : ey - fs * 0.95;
    const fx = Math.max(30, pagePos(titleChars[0]).x - fs * 0.5);
    const fy = gy;
    let y = sy + R, i = 0, px = sx + R;
    while (y < fy - step * 0.6) {
      if (pz && y < pz.top && y + step * 1.3 >= pz.top) {
        const k = (pz.top - y) * 0.55;
        C([px, y + k], [pz.x, pz.top - k], [pz.x, pz.top]);
        C([pz.x, pz.top + 1], [pz.x, pz.end - 1], [pz.x, pz.end]);
        px = pz.x; y = pz.end; i++;
        continue;
      }
      const ny = Math.min(fy - step * 0.6, y + step);
      const last = false;
      const nx = w * xs[i % xs.length];
      C([px, y + step * 0.55], [nx, ny - step * 0.55], [nx, ny]);
      if (i % 2 === 1 && !last) {
        const r = 34, dir = nx < w / 2 ? 1 : -1;
        rel(dir * r, r * 0.2, dir * r, r * 1.6, 0, r * 1.4);
        smooth(-dir * r * 0.6, -r * 1.6, 0, -r * 0.3);
      }
      px = nx; y = ny; i++;
    }
    {
      const dy = fy - y;
      C([px, y + dy * 0.6], [fx - Math.min(dy * 0.5, fx + 120), fy], [fx, fy]);
      // along the gap and down into the period
      C([fx + (ex - fx) * 0.7, fy], [ex, fy + (ey - fy) * 0.3], [ex, ey]);
    }

    // Walk each curve finely, then keep a point every `gap` px along the line
    const bez = (a, b, c, e, t) => { const u = 1 - t; return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * e; };
    const gap = 10;
    const prev = off;
    pts = []; maxY = []; off = [];
    let m = -Infinity, acc = 0, next = 0, lx = segs[0][0][0], ly = segs[0][0][1];
    const keep = (x, yy) => { pts.push([x, yy]); m = Math.max(m, yy); maxY.push(m); off.push(prev[off.length] || [0, 0]); };
    keep(lx, ly); next = gap;
    segs.forEach(([a, b, c, e]) => {
      const n = Math.max(8, Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / 4));
      for (let k = 1; k <= n; k++) {
        const t = k / n;
        const x = bez(a[0], b[0], c[0], e[0], t), yy = bez(a[1], b[1], c[1], e[1], t);
        const dl = Math.hypot(x - lx, yy - ly);
        while (acc + dl >= next) {
          const f = (next - acc) / dl;
          keep(lx + (x - lx) * f, ly + (yy - ly) * f);
          next += gap;
        }
        acc += dl; lx = x; ly = yy;
      }
    });
    keep(lx, ly); off[off.length - 1] = [0, 0];

    // Where the line enters About, its dot spreads into the section's color
    const about = $(".about"), aboutFill = $(".about-fill");
    bloom = null;
    if (about && aboutFill) {
      const top = pagePos(about).y, h = about.offsetHeight, aw = about.offsetWidth;
      const k = pts.findIndex((p) => p[1] >= top + Math.min(140, h * 0.12));
      if (k > 0) {
        const ox = pts[k][0] - pagePos(about).x, oy = pts[k][1] - top;
        const R = Math.hypot(Math.max(ox, aw - ox), Math.max(oy, h - oy)) + 20;
        bloom = { k, ox, oy, R, fill: aboutFill, last: -1 };
      }
    }
    dirty = true;
  };

  const mouse = { cx: -9999, cy: -9999, active: false };
  if (finePointer) {
    window.addEventListener("mousemove", (e) => { mouse.cx = e.clientX; mouse.cy = e.clientY; mouse.active = true; });
    document.addEventListener("mouseleave", () => (mouse.active = false));
  }

  let curK = 0, dirty = true, lastSig = "", hopDone = false, hopEnd = 1, landed = false;
  const landS = { s: 1 };
  const R = 150, PUSH = 70;

  const land = (on) => {
    landed = on;
    if (!window.gsap) return;
    // Grow into the period (and back), turning text-coloured while it's there
    gsap.to(landS, { s: on ? periodSize / 12 : 1, duration: on ? 0.7 : 0.4, ease: on ? "elastic.out(1, 0.45)" : "power2.out", overwrite: true, onUpdate: () => (dirty = true) });
    gsap.to(dot, {
      backgroundColor: on ? "rgb(27, 32, 30)" : "rgb(67, 96, 79)",
      boxShadow: on ? "0 0 0 0px rgba(67, 96, 79, 0)" : "0 0 0 6px rgba(67, 96, 79, 0.14)",
      duration: 0.4, overwrite: "auto",
    });
    if (on) {
      // The letters hop in a little wave as the period lands
      gsap.fromTo(titleChars.slice(0, -1), { y: 0 }, {
        keyframes: [{ y: -0.12 * parseFloat(getComputedStyle(title).fontSize), duration: 0.22, ease: "power2.out" }, { y: 0, duration: 0.5, ease: "bounce.out" }],
        stagger: { each: 0.045, from: "end" },
      });
    }
  };

  const drawLine = () => {
    if (pts.length) {
      const sY = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - innerHeight;
      // The tip starts where the divider is and settles to 60% of the screen
      const past = Math.max(0, sY - hopEnd);
      const blend = Math.min(1, past / innerHeight);
      const startOnScreen = startScreenY; // at scroll 0, divider's screen y equals its page y
      const anchor = startOnScreen + (innerHeight * 0.6 - startOnScreen) * blend;
      // Once "Say hello." is well on screen, finish the trip and drop into the period
      const endOnScreen = pts.length && pts[pts.length - 1][1] - sY < innerHeight * 0.85;
      const target = !hopDone ? -Infinity : sY >= maxScroll - 2 || endOnScreen ? Infinity : past + anchor;
      // Wait on the edge of the process section until it takes over (the dot
      // turns into its circle); come out the bottom once the section has passed
      const tgt = pz && target > pz.top && target < pz.end ? pz.top : target;
      let lo = 0, hi = maxY.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (maxY[mid] <= tgt) lo = mid; else hi = mid - 1; }
      curK = lerp(curK, lo, 0.14);
      const k = Math.min(pts.length - 1, Math.ceil(curK - 0.02));

      if (bloom) {
        // Grows with the distance the dot has travelled past the edge
        const past = Math.max(0, curK - bloom.k) * 10;
        const r = past > 0 ? Math.min(bloom.R, 6 + Math.pow(past, 1.25) * 0.6) : 0;
        const rr = Math.round(r);
        if (rr !== bloom.last) {
          bloom.last = rr;
          bloom.fill.style.clipPath = `circle(${rr}px at ${bloom.ox.toFixed(1)}px ${bloom.oy.toFixed(1)}px)`;
        }
      }

      const atEnd = k === pts.length - 1 && curK > pts.length - 1.6;
      if (atEnd !== landed) land(atEnd);


      // Bend away from the cursor (page coordinates), easing back when it leaves.
      // The last stretch into the period stays put so the landing is clean.
      const mx = mouse.cx, my = mouse.cy + sY;
      const freeze = pts.length - 25;
      let moving = false;
      for (let i = 0; i <= k; i++) {
        const [x, y] = pts[i];
        let tx = 0, ty = 0;
        if (i < freeze && mouse.active && Math.abs(y - my) < R && Math.abs(x - mx) < R) {
          const dx = x - mx, dy = y - my, dist = Math.hypot(dx, dy) || 1;
          if (dist < R) { const f = Math.pow(1 - dist / R, 2) * PUSH; tx = (dx / dist) * f; ty = (dy / dist) * f; }
        }
        const o = off[i];
        const nx = o[0] + (tx - o[0]) * 0.12, ny = o[1] + (ty - o[1]) * 0.12;
        if (Math.abs(nx - o[0]) > 0.05 || Math.abs(ny - o[1]) > 0.05) moving = true;
        o[0] = nx; o[1] = ny;
      }

      const sig = k + ":" + curK.toFixed(1) + (pz && sY > pz.top + 2 ? "p" : "");
      if (moving || dirty || sig !== lastSig) {
        let d = "";
        for (let i = 0; i <= k; i++) {
          const x = pts[i][0] + off[i][0], y = pts[i][1] + off[i][1];
          d += (i ? " L " : "M ") + x.toFixed(1) + " " + y.toFixed(1);
        }
        path.setAttribute("d", k > 0 ? d : "");
        const last = pts[k], lo2 = off[k];
        tip.style.transform = `translate3d(${last[0] + lo2[0]}px, ${last[1] + lo2[1]}px, 0) scale(${landS.s})`;
        // Sit on top of the process section while waiting on its edge, and
        // hand over to its circle the moment it pins
        // (points are 10px apart, so the nearest one may stop just short of the edge)
        const waiting = pz && tgt === pz.top && last[1] > pz.top - 14 && last[1] <= pz.top + 1;
        if (waiting) tip.style.transform = `translate3d(${pz.x}px, ${pz.top}px, 0) scale(${landS.s})`;
        tip.style.zIndex = waiting ? 4 : "";
        tip.style.opacity = waiting && sY > pz.top + 2 ? 0 : "";
        lastSig = sig; dirty = false;
      }
    }
    requestAnimationFrame(drawLine);
  };

  const iEl = $(".tittle-i");
  const measureTittle = () => {
    const cs = getComputedStyle(iEl);
    const fs = parseFloat(cs.fontSize);
    const fallback = { x: iEl.offsetWidth * 0.5, y: -0.72 * fs, d: 0.11 * fs };
    try {
      const S = Math.ceil(fs * 1.6), base = Math.round(S * 0.8), ox = Math.round(fs * 0.2);
      const c = document.createElement("canvas");
      c.width = S; c.height = S;
      const ctx = c.getContext("2d");
      ctx.font = `${cs.fontWeight} ${fs}px ${cs.fontFamily}`;
      ctx.fillText("i", ox, base);
      const px = ctx.getImageData(0, 0, S, S).data;
      let first = -1, lastRow = -1, minX = S, maxX = 0;
      for (let y = 0; y < base; y++) {
        let ink = false;
        for (let x = 0; x < S; x++) {
          if (px[(y * S + x) * 4 + 3] > 120) { ink = true; minX = Math.min(minX, x); maxX = Math.max(maxX, x); }
        }
        if (ink && first < 0) first = y;
        if (!ink && first >= 0) { lastRow = y - 1; break; }
      }
      if (first < 0 || lastRow < 0) return fallback;
      // The page uses a narrower optical size than the canvas, so scale across to fit
      const k = iEl.offsetWidth / (ctx.measureText("i").width || iEl.offsetWidth);
      return { x: ((minX + maxX) / 2 - ox) * k, y: (first + lastRow) / 2 - base, d: Math.max(maxX - minX, lastRow - first) };
    } catch (e) { return fallback; }
  };

  /* The dot rests on the "i" until you scroll. Scrolling plays the hop:
     off the letter, down onto the divider (which splashes out from where it
     lands), then a roll to the end where the line takes over. Scroll back
     up and it rewinds all the way onto the "i". */
  let G = null;
  const geo = () => {
    if (G) return G;
    const len = rule.offsetWidth;
    const rp = pagePos(rule);
    const sx = rp.x + len, sy = rp.y;
    const probeI = document.createElement("span");
    probeI.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    iEl.after(probeI);
    const ip = pagePos(iEl), baseY = pagePos(probeI).y;
    probeI.remove();
    const tt = measureTittle();
    const t0 = { x: ip.x + tt.x - sx, y: baseY + tt.y - sy };
    G = { len, t0, s0: Math.max(1, tt.d / 12), landX: Math.min(Math.max(t0.x, -len + 20), -40) };
    return G;
  };

  const setupHop = () => {
    if (!window.gsap || !iEl) { hopDone = true; return; }
    hopEnd = innerHeight * 0.45;
    // The hero has finished moving in now, so measure the divider precisely
    build();
    // Swap the letter's own dot for ours, in exactly the same spot
    iEl.textContent = "ı";
    const ink = "rgb(27, 32, 30)", moss = "rgb(67, 96, 79)";
    const ringOff = "0 0 0 0px rgba(67, 96, 79, 0)", ringOn = "0 0 0 6px rgba(67, 96, 79, 0.14)";
    gsap.set(dot, { x: () => geo().t0.x, y: () => geo().t0.y, scaleX: () => geo().s0, scaleY: () => geo().s0, backgroundColor: ink, boxShadow: ringOff, transformOrigin: "50% 50%" });
    gsap.set(rule, { scaleX: 0, transformOrigin: () => `${geo().len + geo().landX}px 50%` });
    tip.style.visibility = "visible";

    gsap.timeline({
      defaults: { ease: "none" },
      scrollTrigger: {
        trigger: document.body, start: 0, end: () => hopEnd, scrub: 0.5, invalidateOnRefresh: true,
        onUpdate: (st) => { hopDone = st.progress >= 0.999; },
        onRefreshInit: () => { G = null; hopEnd = innerHeight * 0.45; },
      },
    })
      // Starting state lives in the timeline so it's re-measured on resize
      .set(dot, { x: () => geo().t0.x, y: () => geo().t0.y, scaleX: () => geo().s0, scaleY: () => geo().s0, backgroundColor: ink, boxShadow: ringOff }, 0)
      .set(rule, { scaleX: 0, transformOrigin: () => `${geo().len + geo().landX}px 50%` }, 0)
      .to(dot, { scaleX: () => geo().s0 * 1.25, scaleY: () => geo().s0 * 0.75, duration: 0.12, ease: "power2.out" })
      .addLabel("hop")
      .to(dot, { y: () => geo().t0.y - Math.min(60, -geo().t0.y * 0.2), scaleX: () => geo().s0 * 0.85, scaleY: () => geo().s0 * 1.15, duration: 0.22, ease: "power2.out" }, "hop")
      .to(dot, { y: 0, scaleX: 1, scaleY: 1, duration: 0.36, ease: "power2.in" }, "hop+=0.22")
      .to(dot, { x: () => geo().landX, duration: 0.58, ease: "power1.inOut" }, "hop")
      .to(dot, { backgroundColor: moss, boxShadow: ringOn, duration: 0.3 }, "hop+=0.25")
      .addLabel("land", "hop+=0.58")
      .to(dot, { scaleX: 1.6, scaleY: 0.5, duration: 0.04 }, "land")
      .to(rule, { scaleX: 1, duration: 0.5, ease: "expo.out" }, "land")
      .to(dot, { scaleX: 1, scaleY: 1, y: -14, duration: 0.12, ease: "power2.out" }, "land+=0.04")
      .to(dot, { y: 0, duration: 0.1, ease: "power2.in" })
      .addLabel("roll")
      .to(dot, { x: 0, duration: 0.5, ease: "power2.inOut" }, "roll")
      .to(dot, { scaleX: 1.2, scaleY: 0.85, duration: 0.2, yoyo: true, repeat: 1, ease: "sine.inOut" }, "roll+=0.05");
  };

  (document.fonts ? Promise.all([document.fonts.ready, document.fonts.load('330 100px "Newsreader"', "\u0131").catch(() => {})]) : Promise.resolve()).then(() => {
    build();
    requestAnimationFrame(drawLine);
    // Wait for the name to finish rising before the dot takes over
    if (window.gsap) gsap.delayedCall(1.7, setupHop); else hopDone = true;
  });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(build, 200); });
  // Lazy images make the page taller as they load; re-measure so the line still lands on "Say hello."
  if (window.ResizeObserver) {
    let lastH = 0;
    new ResizeObserver(() => {
      if (Math.abs(main.scrollHeight - lastH) < 4) return;
      lastH = main.scrollHeight;
      clearTimeout(rt); rt = setTimeout(build, 150);
    }).observe(main);
  }

  if (!M.hasGsap) return;
  ScrollTrigger.addEventListener("refresh", build);
  // The real period hides only once the dot is ready to stand in for it
  gsap.set(period, { opacity: 0 });
  gsap.from(titleChars.slice(0, -1), {
    yPercent: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.04,
    scrollTrigger: { trigger: title, start: "top 85%", once: true },
  });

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

  /* ─── Work: each image opens from an arch to the full screen ─── */
  const small = innerWidth < 860;
  $$(".expand").forEach((ex) => {
    ex.addEventListener("click", () => (location.href = ex.dataset.href));
    const media = $(".expand-media", ex);
    const w = innerWidth * (small ? 0.8 : 0.36);
    const top = Math.round(w / 2);
    const from = small
      ? `inset(12% 10% 30% 10% round ${top}px ${top}px 22px 22px)`
      : `inset(18% 32% 20% 32% round ${top}px ${top}px 28px 28px)`;
    const copy = $(".expand-copy", ex);
    const fitCopy = () => ex.style.setProperty("--copy-h", copy.offsetHeight + "px");
    fitCopy();
    ScrollTrigger.addEventListener("refreshInit", fitCopy);
    // Fonts and wrapping can change the text's height after load; keep up with it
    if (window.ResizeObserver) new ResizeObserver(fitCopy).observe(copy);
    const chars = splitChars($(".expand-title", ex));
    gsap.set(chars, { yPercent: 115 });
    // Both ends written out in full, so every number has a partner to animate to
    // Each project: one screen of content, opened over a short pinned scroll
    const tl = gsap.timeline({ scrollTrigger: { trigger: ex, start: "top top", end: "+=60%", pin: true, scrub: 0.6 } });
    tl
      .fromTo(media, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0% round 0px 0px 0px 0px)", ease: "power2.inOut", duration: 1, immediateRender: true }, 0)
      .fromTo($("img", ex), { scale: 1.3 }, { scale: 1, ease: "power2.out", duration: 1 }, 0)
      .to(chars, { yPercent: 0, ease: "expo.out", stagger: 0.02, duration: 0.5 }, 0.45)
      .from($$(".expand-kicker, .expand-line, .expand-foot", ex), { opacity: 0, y: 12, duration: 0.3, stagger: 0.05 }, 0.6);
    // Numbers count up as the copy arrives. The real number is what's in the page,
    // so a skim, a screenshot or a printout never catches a 0.
    $$("[data-count]", ex).forEach((el) => {
      const end = +el.dataset.count, n = { v: end };
      tl.fromTo(n, { v: 0 }, {
        v: end, duration: 0.4, ease: "power2.out", immediateRender: false,
        // At the very start (and whenever the timeline is reset) show the real number
        onUpdate() { el.textContent = this.progress() === 0 ? end : Math.round(n.v); },
        onReverseComplete: () => (el.textContent = end),
      }, 0.62);
    });
  });


  // core.js made its pins first; put everything back in page order before measuring
  ScrollTrigger.sort();
  ScrollTrigger.refresh();

  // "Work" lands where the first project has fully opened, not on its small arch
  const firstExpand = $(".expand");
  window.landingFor = (hash) => {
    if (hash !== "#work" || !firstExpand) return null;
    const st = ScrollTrigger.getAll().find((t) => t.trigger === firstExpand && t.pin);
    return st ? st.end : null;
  };
  if (location.hash === "#work") {
    // Wait for images, so the pins are measured at their final size, and
    // override the browser's own jump to the top of the section
    const land = () => {
      ScrollTrigger.refresh();
      const y = window.landingFor("#work");
      if (y == null) return;
      if (Motion.lenis) Motion.lenis.scrollTo(y, { immediate: true, force: true });
      else scrollTo(0, y);
    };
    if (document.readyState === "complete") requestAnimationFrame(land);
    else addEventListener("load", () => requestAnimationFrame(land), { once: true });
  }
})();

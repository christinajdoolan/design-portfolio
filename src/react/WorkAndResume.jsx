// WorkAndResume: moved from work.html. Astro prepares this ahead of time, so the
// browser no longer has to translate it on every visit.
import React, { useState, useEffect, useRef, Fragment } from "react";


/* ─── Constants ─────────────────────────────────────────────────── */

const INK = "#1B201E";
const ACCENT = "#43604F";

const NAV_TABS = [
  ["home", "Home"],
  ["portfolio", "Portfolio"],
  ["resume", "Resume"],
];

const MobileCtx = React.createContext(false);
const useIsMobile = () => React.useContext(MobileCtx);
const LandscapeCtx = React.createContext(false);
const useIsLandscape = () => React.useContext(LandscapeCtx);

const navResetBtn = {
  appearance: "none",
  border: "none",
  background: "transparent",
  cursor: "pointer",
  fontFamily: '"Inter Tight", system-ui, sans-serif',
  padding: 0,
  margin: 0,
};

/* ─── OrbV2 ─────────────────────────────────────────────────────── */

const OrbV2 = ({ containerRef, themeColor = "#43604F", scrollProgress = 0 }) => {
  const orbRef = React.useRef(null);
  const rafRef = React.useRef(null);
  const targetRef = React.useRef({ x: 0.5, y: 0.5 });
  const currentRef = React.useRef({ x: 0.5, y: 0.4 });
  const tRef = React.useRef(0);

  React.useEffect(() => {
    const el = orbRef.current;
    if (!el) return;
    const container = containerRef?.current || el.parentElement;

    const onMove = (e) => {
      if (!container) return;
      const r = container.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      targetRef.current = { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
    };

    const tick = () => {
      tRef.current += 0.005;
      const t = tRef.current;
      const driftX = 0.5 + Math.sin(t * 0.6) * 0.18;
      const driftY = 0.4 + Math.cos(t * 0.5) * 0.14;
      const blend = 0.4;
      const tx = driftX * (1 - blend) + targetRef.current.x * blend;
      const ty = driftY * (1 - blend) + targetRef.current.y * blend;
      const ease = 0.05;
      currentRef.current.x += (tx - currentRef.current.x) * ease;
      currentRef.current.y += (ty - currentRef.current.y) * ease;
      const cx = currentRef.current.x * 100;
      const cy = currentRef.current.y * 100;
      el.style.transform = `translate3d(${cx - 50}%, ${cy - 50}%, 0) rotate(${Math.sin(t * 0.3) * 12}deg)`;
      rafRef.current = requestAnimationFrame(tick);
    };

    if (container) container.addEventListener("mousemove", onMove);
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (container) container.removeEventListener("mousemove", onMove);
    };
  }, [containerRef]);

  const gradient = `radial-gradient(circle at 30% 30%, #FFE3B0 0%, ${themeColor} 35%, #FFB3D1 65%, #C7DBFF 100%)`;
  const size = 600 + scrollProgress * 200;

  return (
    <div
      ref={orbRef}
      style={{
        position: "absolute",
        left: "50%",
        top: "50%",
        width: size,
        height: size,
        marginLeft: -size / 2,
        marginTop: -size / 2,
        borderRadius: "50%",
        background: gradient,
        filter: "blur(40px) saturate(1.15)",
        opacity: 0.48,
        pointerEvents: "none",
        willChange: "transform, background",
        mixBlendMode: "multiply",
        transition: "background 1.2s ease, width 1s ease, height 1s ease, margin 1s ease",
      }}
    />
  );
};

/* ─── ArtfulName ────────────────────────────────────────────────── */

const ArtfulName = () => {
  const [phase, setPhase] = React.useState(0);
  const [hover, setHover] = React.useState(-1);

  React.useEffect(() => {
    const t = setTimeout(() => setPhase(1), 120);
    return () => clearTimeout(t);
  }, []);

  const words = ["Christina", "Doolan"];
  let gi = 0;

  return (
    <div
      data-cursor="art"
      style={{ position: "relative", width: "fit-content", userSelect: "none", cursor: "none" }}
    >
      <h1
        style={{
          margin: 0,
          fontFamily: '"Inter Tight", system-ui, sans-serif',
          fontWeight: 700,
          fontSize: "clamp(72px, 13.5vw, 232px)",
          lineHeight: 0.9,
          letterSpacing: "-0.045em",
          color: INK,
        }}
      >
        {words.map((word, wi) => (
          <span key={wi} style={{ display: "block", whiteSpace: "nowrap" }}>
            {word.split("").map((ch) => {
              const i = gi++;
              const isHover = hover === i;
              const enterDelay = 0.045 * i;
              const visible = phase >= 1;
              return (
                <span
                  key={i}
                  onMouseEnter={() => setHover(i)}
                  onMouseLeave={() => setHover(-1)}
                  style={{
                    display: "inline-block",
                    transform: visible ? "translate3d(0,0,0)" : "translate3d(0, 0.42em, 0)",
                    opacity: visible ? 1 : 0,
                    transition: `opacity 0.65s cubic-bezier(0.2,0.8,0.2,1) ${enterDelay}s, transform 0.8s cubic-bezier(0.2,1.1,0.3,1) ${enterDelay}s`,
                    willChange: "transform, opacity",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      transform: isHover ? "translateY(-0.06em)" : "translateY(0)",
                      transition: "transform 0.35s cubic-bezier(0.2,1.1,0.3,1)",
                    }}
                  >
                    {ch}
                  </span>
                </span>
              );
            })}
            {wi === words.length - 1 && (
              <span
                style={{
                  display: "inline-block",
                  opacity: phase >= 1 ? 1 : 0,
                  transform: phase >= 1 ? "scale(1)" : "scale(0.4)",
                  transition: "opacity 0.6s ease 0.7s, transform 0.6s cubic-bezier(0.2,1.4,0.3,1) 0.7s",
                }}
              >
                .
              </span>
            )}
          </span>
        ))}
      </h1>
    </div>
  );
};

/* ─── ColorCursor ───────────────────────────────────────────────── */

const ColorCursor = ({ containerRef }) => {
  const [pos, setPos] = React.useState({ x: -100, y: -100 });
  const [variant, setVariant] = React.useState("default");
  const [cursorColor, setCursorColor] = React.useState(null);
  const [visible, setVisible] = React.useState(false);
  const posRef = React.useRef({ x: -100, y: -100 });

  React.useEffect(() => {
    const el = containerRef?.current;
    if (!el) return;

    const evaluate = (x, y) => {
      let target = document.elementFromPoint(x, y);
      let v = "default";
      let color = null;
      while (target && target !== el && target !== document.documentElement) {
        if (target.dataset) {
          if (!color && target.dataset.cursorColor) color = target.dataset.cursorColor;
          if (target.dataset.cursor) { v = target.dataset.cursor; break; }
        }
        target = target.parentElement;
      }
      setVariant(v);
      setCursorColor(color);
    };

    const onMove = (e) => {
      posRef.current = { x: e.clientX, y: e.clientY };
      setPos({ x: e.clientX, y: e.clientY });
      setVisible(true);
      evaluate(e.clientX, e.clientY);
    };

    const onScroll = () => {
      const { x, y } = posRef.current;
      if (x !== -100) evaluate(x, y);
    };

    const onLeave = () => setVisible(false);

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("scroll", onScroll);
    };
  }, [containerRef]);

  const variants = {
    default: { size: 16,  color: "#43604F", blend: "normal",    label: null },
    art:     { size: 28,  color: "#FFFFFF", blend: "difference", label: null },
    work:    { size: 90,  color: "#43604F", blend: "normal",     label: "VIEW" },
    project: { size: 120, color: "#43604F", blend: "normal",     label: "OPEN →" },
    footer:  { size: 60,  color: "#43604F", blend: "normal",     label: "✶" },
    link:    { size: 36,  color: "#43604F", blend: "normal",     label: null },
  };
  const v = variants[variant] || variants.default;
  const resolvedColor = cursorColor || v.color;

  return (
    <div
      style={{
        position: "fixed",
        left: pos.x,
        top: pos.y,
        width: v.size,
        height: v.size,
        marginLeft: -v.size / 2,
        marginTop: -v.size / 2,
        borderRadius: "50%",
        background: resolvedColor,
        mixBlendMode: v.blend,
        pointerEvents: "none",
        zIndex: 100,
        transition: "width 0.25s cubic-bezier(0.2,0.9,0.2,1), height 0.25s cubic-bezier(0.2,0.9,0.2,1), margin 0.25s cubic-bezier(0.2,0.9,0.2,1), background 0.5s ease, opacity 0.2s",
        opacity: (visible && (variant === "art" || variant === "project")) ? 1 : 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        color: "#fff",
        fontFamily: '"Inter Tight", sans-serif',
        fontSize: 11,
        fontWeight: 600,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
      }}
    >
      {v.label}
    </div>
  );
};

/* ─── PROJECTS_V2 + ScrollProjects ─────────────────────────────── */

const PROJECTS_V2 = [
  {
    id: "ops",
    num: "01",
    title: "Operations Control Center",
    role: "Lead Product Designer · Moonware · 2026–Present",
    desc: "Giving controllers flexible views of flights and crew to catch issues early and understand assignment changes.",
    metrics: [],
    accent: "#43604F",
    cursorColor: "#43604F",
    thumbBg: "#D3D8CE",
    thumbType: "light",
    thumbImg: "images/thumbnail-operations.png",
    thumbFit: "cover",
    link: "operations-control-center.html",
  },
  {
    id: "halo",
    num: "02",
    title: "Cross-Platform Design System",
    role: "Lead Product Designer · Moonware · 2025–26",
    desc: "One system for iOS, Android and web, built in Figma, taught to AI and shipped in code.",
    metrics: [],
    accent: "#2F7FD4",
    cursorColor: "#43604F",
    thumbBg: "#BEBEBE",
    thumbType: "light",
    thumbImg: "images/thumbnail-design-system.png",
    thumbFit: "contain",
    link: "cross-platform-design-system.html",
  },
  {
    id: "ipad",
    num: "03",
    title: "Japan Airlines Field App",
    role: "Lead Product Designer · Moonware · 2025–26",
    desc: "From phone to iPad. Designed for the ramp, not the desk.",
    metrics: ["10 months in the field", "2 proofs of concept with JAL", "3 airports"],
    accent: "#43604F",
    cursorColor: "#FF8C3D",
    thumbBg: "#BEBEBE",
    thumbType: "light",
    thumbImg: "images/thumbnail-ipad.png",
    thumbFit: "contain",
    link: "japan-airlines-field-app.html",
  },
];

const ProjectThumb = ({ p, active }) => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      background: p.thumbBg,
      borderRadius: 18,
      overflow: "hidden",
      opacity: active ? 1 : 0,
      transform: active ? "scale(1)" : "scale(1.04)",
      transition: "opacity 0.7s cubic-bezier(0.2,0.9,0.2,1), transform 0.9s cubic-bezier(0.2,0.9,0.2,1)",
    }}
  >
    {p.thumbImgDark && p.thumbImgLight ? (
      <>
        <img src={p.thumbImgDark} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"contain", objectPosition:"center center", clipPath:"polygon(0 0, 100% 0, 100% 36%, 0 64%)" }} />
        <img src={p.thumbImgLight} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"contain", objectPosition:"center center", clipPath:"polygon(0 64%, 100% 36%, 100% 100%, 0 100%)" }} />
        <div style={{ position:"absolute", left:0, right:0, top:"calc(50% - 1px)", height:2, background:"rgba(255,255,255,0.25)", transform:"rotate(-15.5deg) scaleX(1.4)", pointerEvents:"none" }} />
      </>
    ) : p.thumbDevice === "ipad" && p.thumbImg ? (
      <div style={{ position:"absolute", inset:"12% 8%", background:"#1C1C1E", borderRadius:16, overflow:"hidden", boxShadow:"0 0 0 2px #3A3A3A, 0 24px 48px rgba(0,0,0,0.35)" }}>
        <img src={p.thumbImg} alt={p.title} style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:"center top" }} />
      </div>
    ) : p.thumbImg ? (
      <img src={p.thumbImg} alt={p.title} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit: p.thumbFit || "cover", objectPosition:"center" }} />
    ) : null}
    <div style={{ position:"absolute", inset:0, background: p.thumbType === "dark" ? "linear-gradient(to top, rgba(27,32,30,0.72) 0%, rgba(27,32,30,0.1) 50%, transparent 100%)" : "linear-gradient(to top, rgba(27,32,30,0.55) 0%, rgba(27,32,30,0.05) 50%, transparent 100%)" }} />
    <div
      style={{
        position: "absolute",
        left: 28,
        bottom: 28,
        right: 28,
        color: "rgba(255,255,255,0.92)",
        fontFamily: '"Inter Tight", sans-serif',
        fontSize: 12,
        letterSpacing: "0.14em",
        textTransform: "uppercase",
        display: "flex",
        justifyContent: "space-between",
      }}
    >
      <span>{p.title}</span>
      <span>{p.num}</span>
    </div>
  </div>
);

const ScrollProjects = ({ onActiveChange }) => {
  const [active, setActive] = React.useState(0);
  const wrapperRef = React.useRef(null);
  const panelRef = React.useRef(null);
  const sectionRefs = React.useRef([]);
  const activeRef = React.useRef(0);
  const onChangeRef = React.useRef(onActiveChange);

  React.useEffect(() => { onChangeRef.current = onActiveChange; }, [onActiveChange]);

  React.useEffect(() => {
    let root = null;
    if (wrapperRef.current) {
      let p = wrapperRef.current.parentElement;
      while (p && p !== document.documentElement) {
        const ov = getComputedStyle(p).overflowY;
        if (ov === "auto" || ov === "scroll") { root = p; break; }
        p = p.parentElement;
      }
    }

    const update = () => {
      const wrapper = wrapperRef.current;
      if (!wrapper) return;

      const rootRect = root ? root.getBoundingClientRect() : { top: 0, height: window.innerHeight };

      // Active section: which section spans the scroll container center
      const screenCenter = rootRect.top + rootRect.height * 0.5;
      sectionRefs.current.forEach((el, i) => {
        if (!el) return;
        const r = el.getBoundingClientRect();
        if (r.top <= screenCenter && r.bottom >= screenCenter) {
          if (activeRef.current !== i) {
            activeRef.current = i;
            setActive(i);
            onChangeRef.current && onChangeRef.current(i, PROJECTS_V2[i]);
          }
        }
      });
    };

    const scroller = root || window;
    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    const raf = requestAnimationFrame(update);
    return () => {
      scroller.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      cancelAnimationFrame(raf);
    };
  }, []);

  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: 48 }}>
        {PROJECTS_V2.map((p, i) => (
          <a
            key={p.id}
            href={p.link || "#"}
            style={{ textDecoration: "none", color: "inherit", display: "block", borderTop: i === 0 ? "none" : "1px solid rgba(27,32,30,0.1)", paddingTop: i === 0 ? 0 : 48 }}
          >
            <div style={{ position: "relative", aspectRatio: "4/3", borderRadius: 14, overflow: "hidden", background: p.thumbBg, marginBottom: 24 }}>
              {p.thumbImg && <img src={p.thumbImg} alt={p.title} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: p.thumbFit || "cover", objectPosition: "center" }} />}
              <div style={{ position: "absolute", inset: 0, background: p.thumbType === "dark" ? "linear-gradient(to top, rgba(27,32,30,0.55) 0%, transparent 60%)" : "linear-gradient(to top, rgba(27,32,30,0.4) 0%, transparent 60%)" }} />
              <div style={{ position: "absolute", top: 14, left: 16, fontFamily: '"Inter Tight", sans-serif', fontSize: 11, letterSpacing: "0.14em", color: "rgba(255,255,255,0.8)", fontVariantNumeric: "tabular-nums" }}>{p.num} / 03</div>
            </div>
            <div style={{ fontFamily: '"Inter Tight", sans-serif', fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color: p.accent, marginBottom: 10, fontVariantNumeric: "tabular-nums" }}>
              {p.role.split("·")[0].trim()}
            </div>
            <div style={{ fontFamily: '"Inter Tight", sans-serif', fontWeight: 700, fontSize: "clamp(32px, 8vw, 52px)", lineHeight: 0.95, letterSpacing: "-0.04em", marginBottom: 16, color: "#1B201E" }}>
              {p.title}
            </div>
            <div style={{ fontSize: 16, lineHeight: 1.55, color: "rgba(27,32,30,0.78)", marginBottom: 20, textWrap: "pretty" }}>
              {p.desc}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {p.metrics.map((m) => (
                <span key={m} style={{ padding: "6px 12px", border: `1px solid ${p.accent}55`, borderRadius: 999, fontSize: 11, color: p.accent, fontFamily: '"Inter Tight", sans-serif', letterSpacing: "0.04em" }}>{m}</span>
              ))}
            </div>
            <span style={{ fontFamily: '"Inter Tight", sans-serif', fontSize: 13, letterSpacing: "0.12em", textTransform: "uppercase", color: "#1B201E", borderBottom: `1px solid ${p.accent}`, paddingBottom: 3, fontWeight: 600 }}>
              Read case study →
            </span>
          </a>
        ))}
      </div>
    );
  }

  return (
    <div ref={wrapperRef} data-cursor="project" style={{ position: "relative", display: "grid", gridTemplateColumns: "1fr 1fr", gap: 80 }}>
      <div style={{ display: "flex", flexDirection: "column" }}>
        {PROJECTS_V2.map((p, i) => (
          <div
            key={p.id}
            ref={(el) => (sectionRefs.current[i] = el)}
            data-idx={i}
            data-cursor="project"
            data-cursor-color={p.cursorColor}
            onClick={() => { if (p.link) window.location.href = p.link; }}
            style={{
              minHeight: "92vh",
              cursor: "none",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              padding: "60px 0",
              borderTop: i === 0 ? "none" : "1px solid rgba(27,32,30,0.1)",
            }}
          >
            <div
              style={{
                fontFamily: '"Inter Tight", sans-serif',
                fontSize: 12,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: p.accent,
                marginBottom: 24,
                fontVariantNumeric: "tabular-nums",
              }}
            >
              ({p.num} / 03) — {p.role.split("·")[0].trim()}
            </div>
            <div
              style={{
                fontFamily: '"Inter Tight", sans-serif',
                fontWeight: 700,
                fontSize: "clamp(64px, 8vw, 112px)",
                lineHeight: 0.92,
                letterSpacing: "-0.04em",
                marginBottom: 32,
                color: "#1B201E",
              }}
            >
              {p.title}
            </div>
            <div
              style={{
                fontSize: 11,
                letterSpacing: "0.14em",
                textTransform: "uppercase",
                color: "rgba(27,32,30,0.55)",
                marginBottom: 12,
              }}
            >
              {p.role}
            </div>
            <div
              style={{
                fontSize: 19,
                lineHeight: 1.5,
                color: "rgba(27,32,30,0.78)",
                maxWidth: 540,
                marginBottom: 40,
                textWrap: "pretty",
              }}
            >
              {p.desc}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 40 }}>
              {p.metrics.map((m) => (
                <span
                  key={m}
                  style={{
                    padding: "8px 14px",
                    border: `1px solid ${p.accent}55`,
                    borderRadius: 999,
                    fontSize: 12,
                    color: p.accent,
                    fontFamily: '"Inter Tight", sans-serif',
                    letterSpacing: "0.04em",
                  }}
                >
                  {m}
                </span>
              ))}
            </div>
            <a
              href={p.link || "#"}
              style={{
                fontFamily: '"Inter Tight", sans-serif',
                fontSize: 14,
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                color: "#1B201E",
                textDecoration: "none",
                borderBottom: `1px solid ${p.accent}`,
                paddingBottom: 4,
                alignSelf: "flex-start",
                fontWeight: 600,
              }}
            >
              Read case study →
            </a>
          </div>
        ))}
      </div>

      <div style={{ position: "relative" }}>
        <div
          ref={panelRef}
          data-cursor="project"
          data-cursor-color={PROJECTS_V2[active]?.cursorColor}
          onClick={() => { const link = PROJECTS_V2[active]?.link; if (link) window.location.href = link; }}
          style={{
            position: "sticky",
            top: 80,
            width: "100%",
            height: "calc(100vh - 200px)",
            borderRadius: 18,
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(14,20,36,0.18), 0 6px 16px rgba(14,20,36,0.08)",
            cursor: "none",
          }}
        >
          {PROJECTS_V2.map((p, i) => (
            <ProjectThumb key={p.id} p={p} active={i === active} />
          ))}
          <div
            style={{
              position: "absolute",
              top: 20,
              left: 20,
              padding: "6px 12px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.92)",
              backdropFilter: "blur(8px)",
              fontFamily: '"Inter Tight", sans-serif',
              fontSize: 12,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              color: "rgba(0,0,0,0.7)",
              fontVariantNumeric: "tabular-nums",
            }}
          >
            {String(active + 1).padStart(2, "0")} / 03
          </div>
        </div>
      </div>
    </div>
  );
};

/* ─── GlobalNav ─────────────────────────────────────────────────── */

const GlobalNav = ({ active, onNavigate }) => {
  const isMobile = useIsMobile();
  const go = (t) => { if (t === "home") { window.location.href = "/"; return; } onNavigate && onNavigate(t); };
  return (
    <div className="f-nav">
      <a className="f-pill f-pill--brand" href="/" aria-label="Christina Doolan, home"><span className="f-mono"><img src="images/mark.svg" alt="" /></span>{!isMobile && <span>Christina Doolan</span>}</a>
      <div className="f-nav-links">
              <a className="f-pill" href="/#work">Work</a>
              <a className="f-pill" href="/#archive">Gallery</a>
              <a className="f-pill f-pill--solid" href="resume.html">Resume</a>
      </div>
    </div>
  );
};

/* ─── Footer: "Say hello." ──────────────────────────────────────── */

const FFooter = () => (
  <footer id="contact" className="f-contact">
    <p className="f-eyebrow">Contact</p>
    <h2 className="f-contact-title">Say hello.</h2>
    <div className="f-contact-links">
      <a className="f-pill f-pill--lg" href="mailto:christinajdoolan@gmail.com">christinajdoolan@gmail.com</a>
      <a className="f-pill f-pill--lg" href="https://www.linkedin.com/in/christina-doolan-36b1a224a/" target="_blank" rel="noopener">LinkedIn</a>
      <a className="f-pill f-pill--lg f-pill--solid" href="images/CDoolan-Resume.pdf" download="Christina_Doolan_Resume.pdf">Download resume</a>
    </div>
    <p className="f-fine">© 2026 Christina Doolan. Designed and coded by me.</p>
  </footer>
);

/* ─── Homepage styles ───────────────────────────────────────────── */

const labelV2 = {
  fontFamily: '"Inter Tight", sans-serif',
  fontSize: 11,
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  color: "rgba(27,32,30,0.5)",
  marginBottom: 10,
  fontVariantNumeric: "tabular-nums",
};
const valV2 = {
  fontFamily: '"Inter Tight", sans-serif',
  fontSize: 18,
  fontWeight: 600,
  color: "#1B201E",
  marginBottom: 4,
  letterSpacing: "-0.01em",
};
const subV2 = {
  fontFamily: '"Inter Tight", sans-serif',
  fontSize: 13,
  color: "rgba(27,32,30,0.55)",
};
const footerLinkV2 = {
  fontFamily: '"Inter Tight", sans-serif',
  fontSize: 18,
  fontWeight: 500,
  color: "#1B201E",
  textDecoration: "none",
  letterSpacing: "-0.01em",
};

/* ─── HomepageKineticV2 ─────────────────────────────────────────── */

const HomepageKineticV2 = ({ onNavigate }) => {
  const containerRef = React.useRef(null);
  const [activeProject, setActiveProject] = React.useState(0);
  const [scrollProg, setScrollProg] = React.useState(0);

  React.useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let scroller = el.parentElement;
    while (
      scroller &&
      getComputedStyle(scroller).overflowY !== "auto" &&
      getComputedStyle(scroller).overflowY !== "scroll"
    ) {
      scroller = scroller.parentElement;
      if (!scroller || scroller === document.body) break;
    }
    const target = scroller || window;
    const onScroll = () => {
      const node = scroller || document.documentElement;
      const max = (node.scrollHeight || 0) - (node.clientHeight || 0);
      if (!max || !Number.isFinite(max) || max <= 0) { setScrollProg(0); return; }
      const raw = (node.scrollTop || 0) / max;
      const p = Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
      setScrollProg(p);
    };
    target.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => target.removeEventListener("scroll", onScroll);
  }, []);

  const themeColor = "#43604F";
  const isMobile = useIsMobile();

  return (
    <div
      ref={containerRef}
      data-cursor="default"
      style={{
        width: "100%",
        minHeight: isMobile ? "auto" : 4800,
        background: "#F2F2EC",
        position: "relative",
        overflow: "clip",
        fontFamily: '"Inter Tight", system-ui, sans-serif',
        color: "#1B201E",
      }}
    >
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
        <div style={{ position: "sticky", top: 0, width: "100%", height: "100vh", overflow: "visible" }}>
          <OrbV2 containerRef={containerRef} themeColor={themeColor} scrollProgress={scrollProg} />
        </div>
      </div>

      

      <GlobalNav active="home" onNavigate={onNavigate} accent={themeColor} />

      {/* Hero */}
      <section
        style={{
          position: "relative",
          zIndex: 2,
          padding: isMobile ? "20px 18px 48px" : "20px 48px 80px",
          minHeight: isMobile ? "auto" : "92vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: 10,
            fontSize: 12,
            letterSpacing: "0.16em",
            textTransform: "uppercase",
            color: "rgba(27,32,30,0.6)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ display: "inline-block", width: 28, height: 1, background: "rgba(27,32,30,0.4)" }} />
            <span>Design Portfolio · Custom Designed & Coded</span>
          </div>
          {!isMobile && <div>(Product Designer & Design Engineer)</div>}
        </div>

        <ArtfulName />
        {isMobile && <div style={{ fontSize: 12, letterSpacing: "0.16em", textTransform: "uppercase", color: "rgba(27,32,30,0.6)", marginTop: 12 }}>(Product Designer & Design Engineer)</div>}

        
      </section>

      {/* About */}
      <section
        id="about"
        data-cursor="default"
        style={{
          position: "relative",
          zIndex: 2,
          padding: isMobile ? "48px 18px 32px" : "130px 48px 40px",
          borderTop: "1px solid rgba(27,32,30,0.12)",
        }}
      >
        <div style={{ ...labelV2, marginBottom: 44 }}>About me</div>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr" : "0.82fr 1.18fr",
            gap: isMobile ? 32 : 64,
            alignItems: "start",
          }}
        >
          <div style={{ position: "relative" }}>
            <div style={{ borderRadius: 20, overflow: "hidden", boxShadow: "0 24px 60px rgba(14,20,36,0.14)" }}>
              <img
                src="images/Christina_bio_pic.png"
                alt="Christina Doolan"
                style={{
                  display: "block",
                  width: "100%",
                  aspectRatio: "1 / 1",
                  objectFit: "cover",
                  objectPosition: "50% 25%",
                  transform: "scale(1.25)",
                  transformOrigin: "50% 50%",
                }}
              />
            </div>
            <div
              style={{
                marginTop: 16,
                display: "flex",
                justifyContent: "space-between",
                fontSize: 11,
                letterSpacing: "0.16em",
                textTransform: "uppercase",
                color: "rgba(27,32,30,0.5)",
                fontVariantNumeric: "tabular-nums",
              }}
            >
              <span>Christina Doolan</span>
              
            </div>
          </div>

          <div>
            <div
              style={{
                fontSize: "clamp(32px, 3.4vw, 54px)",
                fontWeight: 600,
                letterSpacing: "-0.03em",
                lineHeight: 1.05,
                textWrap: "balance",
              }}
            >
              I transform complex workflows into{" "}
              <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontStyle: "normal", fontWeight: 400, color: "#1B201E" }}>
                intuitive
              </span>{" "}
              products.
            </div>
            <p
              style={{
                fontSize: 19,
                lineHeight: 1.62,
                color: "rgba(27,32,30,0.74)",
                maxWidth: 580,
                marginTop: 30,
                textWrap: "pretty",
              }}
            >
             My work spans research, product strategy, interaction design, and design systems. I partner closely with users, stakeholders, and engineers to uncover complexity, define the right problems to solve, and build solutions that scale across platforms, teams, and real-world operations.
            </p>
            <p
              style={{
                fontSize: 19,
                lineHeight: 1.62,
                color: "rgba(27,32,30,0.74)",
                maxWidth: 580,
                marginTop: 18,
                textWrap: "pretty",
              }}
            >
              Outside of design, I love painting, exploring new places, and saying yes to anything that feels like an adventure!
            </p>

            <div
              style={{
                marginTop: 48,
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "36px 40px",
                paddingTop: 32,
                borderTop: "1px solid rgba(27,32,30,0.15)",
              }}
            >
              <div>
                <div style={labelV2}>Education</div>
                <div style={valV2}>USC — BA Cognitive Science</div>
                <div style={subV2}>Summa Cum Laude · GPA 3.97 </div>
              </div>
              <div>
                <div style={labelV2}>Approach</div>
                <div style={valV2}>End-to-end product design</div>
                <div style={subV2}>Design systems · Coded prototyping · AI-assisted audits</div>
              </div>
              
            </div>
          </div>
        </div>
      </section>

      {/* Work intro */}
      <section
        id="work"
        data-cursor="work"
        style={{
          position: "relative",
          zIndex: 2,
          padding: isMobile ? "48px 18px 32px" : "120px 48px 60px",
          borderTop: "1px solid rgba(27,32,30,0.12)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            marginBottom: 20,
          }}
        >
          <div>
            <div style={{ ...labelV2, marginBottom: 16 }}>Selected work</div>
            <div
              style={{
                fontWeight: 700,
                fontSize: "clamp(48px, 7vw, 96px)",
                letterSpacing: "-0.04em",
                lineHeight: 0.9,
              }}
            >
              From discovery<br />
              <span style={{ color: "rgba(27,32,30,0.4)" }}>to delivery.</span>
            </div>
          </div>
          
        </div>
      </section>

      {/* Scroll projects */}
      <section
        data-cursor="work"
        style={{ position: "relative", zIndex: 2, padding: isMobile ? "0 18px 48px" : "0 48px 80px" }}
      >
        <ScrollProjects onActiveChange={setActiveProject} />
      </section>

      {/* Footer */}
      <footer
        id="contact"
        data-cursor="footer"
        style={{
          position: "relative",
          zIndex: 2,
          padding: isMobile ? "48px 18px 40px" : "160px 48px 48px",
          borderTop: "1px solid rgba(27,32,30,0.12)",
        }}
      >
        <div
          style={{
            fontWeight: 700,
            fontSize: "clamp(48px, 11vw, 180px)",
            letterSpacing: "-0.05em",
            lineHeight: 0.88,
            marginBottom: isMobile ? 32 : 60,
            textWrap: "balance",
          }}
        >
          Let's <span style={{ color: "#43604F" }}>talk</span>.
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: isMobile ? "1fr 1fr" : "1fr 1fr 1fr 1fr",
            gap: isMobile ? 24 : 32,
            paddingTop: 32,
            borderTop: "1px solid rgba(27,32,30,0.15)",
          }}
        >
          <div>
            <div style={labelV2}>Email</div>
            <a href="mailto:christinajdoolan@gmail.com" data-cursor="link" style={footerLinkV2}>christinajdoolan@gmail.com</a>
          </div>
          <div>
            <div style={labelV2}>LinkedIn</div>
            <a href="https://www.linkedin.com/in/christina-doolan-36b1a224a/" data-cursor="link" style={footerLinkV2}>/christina-doolan</a>
          </div>
          <div>
            <div style={labelV2}>Resume</div>
            <a
              href="#"
              data-cursor="link"
              style={footerLinkV2}
              onClick={(e) => { e.preventDefault(); onNavigate && onNavigate("resume"); }}
            >View resume →</a>
          </div>
          <div style={{ textAlign: "right" }}>
            <div style={labelV2}>Christina Doolan</div>
            <div style={{ ...footerLinkV2, fontVariantNumeric: "tabular-nums" }}>2026 ©</div>
          </div>
        </div>
      </footer>
    </div>
  );
};

/* ─── PortfolioView ─────────────────────────────────────────────── */

const CASE_LINKS = {
  ops: "operations-control-center.html",
  halo: "cross-platform-design-system.html",
  ipad: "japan-airlines-field-app.html",
};

const PortfolioCard = ({ p, idx }) => {
  const [hover, setHover] = React.useState(false);
  const href = CASE_LINKS[p.id];
  const year = (p.role.split("·")[1] || "").trim();
  const roleTitle = p.role.split("·")[0].trim();
  const dark = p.thumbType === "dark";

  const Tag = href ? "a" : "div";
  const linkProps = href ? { href } : {};

  return (
    <Tag
      {...linkProps}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "block",
        textDecoration: "none",
        color: "inherit",
        cursor: href ? "pointer" : "default",
        transform: hover ? "translateY(-6px)" : "translateY(0)",
        transition: "transform 0.5s cubic-bezier(0.2,0.9,0.2,1)",
      }}
    >
      <div
        style={{
          position: "relative",
          aspectRatio: "4 / 3",
          borderRadius: 18,
          overflow: "hidden",
          background: p.thumbBg,
          boxShadow: hover
            ? "0 36px 80px rgba(14,20,36,0.20), 0 8px 20px rgba(14,20,36,0.10)"
            : "0 18px 50px rgba(14,20,36,0.12)",
          transition: "box-shadow 0.5s ease",
        }}
      >
        {p.thumbImgDark && p.thumbImgLight ? (
          <>
            <img src={p.thumbImgDark} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"contain", objectPosition:"center center", clipPath:"polygon(0 0, 100% 0, 100% 36%, 0 64%)" }} />
            <img src={p.thumbImgLight} alt="" style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit:"contain", objectPosition:"center center", clipPath:"polygon(0 64%, 100% 36%, 100% 100%, 0 100%)" }} />
            <div style={{ position:"absolute", left:0, right:0, top:"calc(50% - 1px)", height:2, background:"rgba(255,255,255,0.18)", transform:"rotate(-15.5deg) scaleX(1.4)", pointerEvents:"none" }} />
          </>
        ) : p.thumbDevice === "ipad" && p.thumbImg ? (
          <div style={{ position:"absolute", inset:"12% 8%", background:"#1C1C1E", borderRadius:16, overflow:"hidden", boxShadow:"0 0 0 2px #3A3A3A, 0 24px 48px rgba(0,0,0,0.35)" }}>
            <img src={p.thumbImg} alt={p.title} style={{ width:"100%", height:"100%", objectFit:"cover", objectPosition:"center top" }} />
          </div>
        ) : p.thumbImg ? (
          <img src={p.thumbImg} alt={p.title} style={{ position:"absolute", inset:0, width:"100%", height:"100%", objectFit: p.thumbFit || "cover", objectPosition:"center" }} />
        ) : (
          <>
            <div style={{ position:"absolute", right:-36, bottom:-70, fontFamily:'"Inter Tight", sans-serif', fontWeight:800, fontSize:340, lineHeight:0.8, color:p.accent, opacity:dark?0.5:0.22, letterSpacing:"-0.05em", transform:hover?"scale(1.04)":"scale(1)", transition:"transform 0.7s cubic-bezier(0.2,0.9,0.2,1)" }}>{p.title[0]}</div>
            <div style={{ position:"absolute", left:32, top:32, width:96, height:96, borderRadius:"50%", background:p.accent }} />
            <div style={{ position:"absolute", left:78, top:78, width:48, height:48, borderRadius:"50%", background:dark?"#fff":p.thumbBg, mixBlendMode:dark?"screen":"normal" }} />
          </>
        )}
        <div
          style={{
            position: "absolute",
            top: 22,
            left: 24,
            fontFamily: '"Inter Tight", sans-serif',
            fontSize: 12,
            letterSpacing: "0.16em",
            color: dark ? "rgba(255,255,255,0.7)" : "rgba(27,32,30,0.55)",
            fontVariantNumeric: "tabular-nums",
          }}
        >
          {p.num} / 03
        </div>
        {href && (
          <div
            style={{
              position: "absolute",
              right: 22,
              bottom: 22,
              padding: "8px 16px",
              borderRadius: 999,
              background: p.accent,
              color: "#fff",
              fontFamily: '"Inter Tight", sans-serif',
              fontSize: 12,
              fontWeight: 600,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              opacity: hover ? 1 : 0,
              transform: hover ? "translateY(0)" : "translateY(8px)",
              transition: "opacity 0.4s ease, transform 0.4s ease",
            }}
          >
            Case study →
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 22 }}>
        <div
          style={{
            fontFamily: '"Newsreader", Georgia, serif',
            fontWeight: 350,
            fontVariationSettings: '"SOFT" 70, "opsz" 96',
            fontSize: 34,
            letterSpacing: "-0.02em",
            color: hover ? "#43604F" : "#1B201E",
            transition: "color 0.3s ease",
          }}
        >
          {p.title}
        </div>
        <div
          style={{
            fontSize: 12,
            letterSpacing: "0.1em",
            color: "rgba(27,32,30,0.5)",
            fontVariantNumeric: "tabular-nums",
            textTransform: "uppercase",
          }}
        >
          {year}
        </div>
      </div>
      <div style={{ fontSize: 13, letterSpacing: "0.06em", textTransform: "uppercase", color: "rgba(27,32,30,0.55)", marginTop: 6 }}>
        {roleTitle}
      </div>
      <div style={{ fontSize: 15.5, lineHeight: 1.5, color: "rgba(27,32,30,0.72)", marginTop: 14, maxWidth: 520, textWrap: "pretty" }}>
        {p.desc}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 18 }}>
        {p.metrics.map((m) => (
          <span
            key={m}
            style={{
              padding: "6px 12px",
              border: `1px solid ${p.accent}55`,
              borderRadius: 999,
              fontSize: 11.5,
              color: p.accent,
              fontFamily: '"Inter Tight", sans-serif',
              letterSpacing: "0.03em",
            }}
          >
            {m}
          </span>
        ))}
      </div>
    </Tag>
  );
};

const ctaBtnPrimary = {
  display: "inline-flex",
  alignItems: "center",
  padding: "14px 26px",
  borderRadius: 999,
  background: "#1B201E",
  color: "#F2F2EC",
  textDecoration: "none",
  fontFamily: '"Inter Tight", sans-serif',
  fontSize: 14,
  fontWeight: 600,
  letterSpacing: "0.04em",
};
const ctaBtnSecondary = {
  display: "inline-flex",
  alignItems: "center",
  padding: "14px 26px",
  borderRadius: 999,
  background: "transparent",
  border: "1px solid rgba(27,32,30,0.25)",
  color: "#1B201E",
  cursor: "pointer",
  fontFamily: '"Inter Tight", sans-serif',
  fontSize: 14,
  fontWeight: 600,
  letterSpacing: "0.04em",
};

const PortfolioView = ({ onNavigate }) => {
  const isMobile = useIsMobile();
  return (
  <div className="f-page" style={{ minHeight: "100%", background: "#F2F2EC", color: "#1B201E", fontFamily: '"Inter Tight", system-ui, sans-serif' }}>
    <GlobalNav active="portfolio" onNavigate={onNavigate} />

    <section style={{ padding: isMobile ? "40px 18px 8px" : "76px 48px 8px" }}>
      <div
        style={{
          fontSize: 11,
          letterSpacing: "0.18em",
          textTransform: "uppercase",
          color: "rgba(27,32,30,0.5)",
          marginBottom: 24,
          display: "flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        <span style={{ display: "inline-block", width: 28, height: 1, background: "rgba(27,32,30,0.4)" }} />
        Selected work
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", gap: 40, flexWrap: "wrap" }}>
        <h1 style={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: "clamp(56px, 9vw, 140px)", letterSpacing: "-0.035em", lineHeight: 0.92, margin: 0 }}>
          Portfolio
        </h1>
        <p style={{ maxWidth: 340, fontSize: 15.5, lineHeight: 1.55, color: "rgba(27,32,30,0.7)", margin: 0, textWrap: "pretty" }}>
          Three projects, from research to code.
        </p>
      </div>
    </section>

    <section style={{ padding: isMobile ? "32px 18px 48px" : "56px 48px 70px" }}>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(auto-fit, minmax(440px, 1fr))", gap: isMobile ? "48px" : "72px 56px" }}>
        {PROJECTS_V2.map((p, i) => (
          <PortfolioCard key={p.id} p={p} idx={i} />
        ))}
      </div>
    </section>

    <section
      style={{
        padding: isMobile ? "32px 18px 48px" : "60px 48px 90px",
        borderTop: "1px solid rgba(27,32,30,0.12)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: 24,
      }}
    >
      <div style={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: "clamp(32px, 4.4vw, 60px)", letterSpacing: "-0.02em" }}>
        Want the full story?
      </div>
      <div style={{ display: "flex", gap: 16 }}>
        <button type="button" onClick={() => onNavigate && onNavigate("resume")} style={ctaBtnSecondary}>
          View resume
        </button>
        <a href="mailto:christinajdoolan@gmail.com" style={ctaBtnPrimary}>
          Get in touch →
        </a>
      </div>
    </section>
    <FFooter />
  </div>
  );
};

/* ─── ResumeView ────────────────────────────────────────────────── */

const RESUME_EXPERIENCE = [
  {
    num: "01",
    company: "Moonware Inc.",
    location: "Santa Monica, CA",
    role: "Lead Product Designer",
    dates: "May 2025 — Present",
    current: true,
    bullets: [
      "Own end-to-end product design, from research to shipped code, for a B2B enterprise application across iOS, Android, and web, supporting global airport operations.",
      "Drive design adoption in production through front-end development, AI guidelines built from the design system, and developer documentation.",
      "Spearhead a cross-functional onboarding initiative with Engineering, Marketing, Deployment, and Commercial teams, creating auto-updating training resources that evolve with the product across 100+ airports and locations.",
      "Architected a cross-platform design system with 500+ variables and 100+ components, establishing a scalable foundation adopted by 100% of engineers across products and platforms.",
      "Led iPad app design for Japan Airlines across 3 airports, modernizing navigation and core workflows based on on-site field research and usage data.",
      "Designed a new operations control center (OCC) web experience for flight monitoring and live crew rostering, using AI to explore directions and build coded prototypes, from pitching the concept through phased delivery.",
      "Adapt designs for English, Japanese, & Spanish, optimizing layouts and components for character-dense scripts, text expansion, and font fallback, enabling international expansion.",
      "Collaborated with stakeholders to translate client requirements into product features, including service invoicing, KPI tracking, and multi-photo capture, helping secure a proof of concept with a ground operations company.",
    ],
  },
  {
    num: "02",
    company: "USC Marshall School of Business",
    location: "Los Angeles, CA",
    role: "Design & Marketing Specialist",
    dates: "Dec 2022 — May 2025",
    bullets: [
      "Drove content strategy and iteration, increasing LinkedIn impressions by 487% and engagement by 596% through data-informed design decisions.",
      "Partnered cross-functionally to align design solutions with marketing and sales goals, ensuring cohesive user experience across campaigns.",
    ],
  },
  {
    num: "03",
    company: "Bluebeam Software",
    location: "Pasadena, CA",
    role: "User Experience & Graphic Design Intern",
    dates: "Jun 2024 — Aug 2024",
    bullets: [
      "Redesigned customer training sites and videos, enhancing onboarding for Bluebeam’s 3M subscribers using Figma, jQuery, and Adobe Premiere Pro.",
      "Created 100+ thumbnails for live trainings, courses, how-to guides, and related content, ensuring cohesive, on-brand visuals and clear differentiation for intuitive navigation.",
    ],
  },
  {
    num: "04",
    company: "Ravinia College Consulting",
    location: "Virtual, USA",
    role: "UX & Brand Designer",
    dates: "Aug 2023 — Jan 2024",
    bullets: [
      "Led a comprehensive website redesign, improving usability and aligning digital experience with user needs.",
    ],
  },
];

const RESUME_SKILLS = [
  { group: "UX & Design", items: ["End-to-End Product Design", "User Research", "Prototyping", "Design Systems", "Interaction Design", "Information Architecture", "AI-Assisted Workflows", "Coded Design Implementation", "Wireframing", "Usability Testing", "Accessibility (WCAG)"] },
  { group: "Tools", items: ["Figma", "Claude Code", "HTML/CSS", "React", "Adobe Creative Suite (Premiere Pro, Illustrator, Photoshop)"] },
  { group: "Languages", items: ["English (native)", "Spanish (proficient)"] },
  { group: "Interests", items: ["Painting", "Skiing", "Travel & Food Culture"] },
];

const ExperienceEntry = ({ e }) => {
  const [hover, setHover] = React.useState(false);
  return (
    <div
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "grid",
        gridTemplateColumns: "56px 1fr",
        gap: 24,
        padding: "36px 0",
        borderTop: "1px solid rgba(27,32,30,0.14)",
      }}
    >
      <div
        style={{
          fontFamily: '"Newsreader", Georgia, serif',
          fontSize: 30,
          fontStyle: "normal",
          color: hover ? ACCENT : "rgba(27,32,30,0.35)",
          lineHeight: 1,
          transition: "color 0.3s ease",
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {e.num}
      </div>
      <div>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 20, flexWrap: "wrap" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontFamily: '"Newsreader", Georgia, serif', fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: 30, letterSpacing: "-0.02em" }}>{e.company}</span>
            {e.current && (
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 7,
                  padding: "3px 10px",
                  borderRadius: 999,
                  background: "rgba(67,96,79,0.12)",
                  color: ACCENT,
                  fontSize: 11,
                  fontWeight: 600,
                  letterSpacing: "0.08em",
                  textTransform: "uppercase",
                }}
              >
                <span style={{ width: 6, height: 6, borderRadius: "50%", background: ACCENT }} />
                Current
              </span>
            )}
          </div>
          <span
            style={{
              fontSize: 13,
              letterSpacing: "0.06em",
              color: "rgba(27,32,30,0.55)",
              fontVariantNumeric: "tabular-nums",
              textTransform: "uppercase",
              whiteSpace: "nowrap",
            }}
          >
            {e.dates}
          </span>
        </div>
        <div
          style={{
            marginTop: 6,
            fontSize: 13,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: ACCENT,
            fontWeight: 600,
          }}
        >
          {e.role} <span style={{ color: "rgba(27,32,30,0.4)", fontWeight: 500 }}>· {e.location}</span>
        </div>
        <ul style={{ margin: "20px 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
          {e.bullets.map((b, i) => (
            <li key={i} style={{ display: "grid", gridTemplateColumns: "16px 1fr", gap: 12, alignItems: "start" }}>
              <span style={{ color: ACCENT, fontSize: 16, lineHeight: 1.5 }}>—</span>
              <span style={{ fontSize: 15.5, lineHeight: 1.55, color: "rgba(27,32,30,0.78)", textWrap: "pretty" }}>{b}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

const SideBlock = ({ label, children }) => (
  <div style={{ marginBottom: 40 }}>
    <div
      style={{
        fontSize: 11,
        letterSpacing: "0.18em",
        textTransform: "uppercase",
        color: "rgba(27,32,30,0.5)",
        marginBottom: 16,
        paddingBottom: 10,
        borderBottom: `1px solid ${ACCENT}`,
      }}
    >
      {label}
    </div>
    {children}
  </div>
);

const resumeLink = { color: "#1B201E", textDecoration: "none", borderBottom: `1px solid ${ACCENT}` };

const ResumeView = ({ onNavigate }) => {
  const isMobile = useIsMobile();
  return (
  <div className="f-page" style={{ minHeight: "100%", background: "#F2F2EC", color: "#1B201E", fontFamily: '"Inter Tight", system-ui, sans-serif' }}>
    <GlobalNav active="resume" onNavigate={onNavigate} />

    <div style={{ maxWidth: 1180, margin: "0 auto", padding: isMobile ? "32px 18px 64px" : "64px 48px 110px" }}>
      <header
        style={{
          display: "grid",
          gridTemplateColumns: isMobile ? "1fr" : "1.5fr 1fr",
          gap: isMobile ? 24 : 48,
          alignItems: "end",
          paddingBottom: 40,
          borderBottom: "2px solid #1B201E",
        }}
      >
        <div>
          <div
            style={{
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(27,32,30,0.5)",
              marginBottom: 18,
            }}
          >
            Résumé · 2026
          </div>
          <h1
            style={{
              margin: 0,
              fontFamily: '"Newsreader", Georgia, serif', fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144',
              fontSize: "clamp(56px, 7.5vw, 110px)",
              letterSpacing: "-0.035em",
              lineHeight: 0.92,
            }}
          >
            Christina<br />
            Doolan
          </h1>
          <div
            style={{
              marginTop: 18,
              fontFamily: '"Newsreader", Georgia, serif',
              fontStyle: "normal",
              fontSize: 26,
              color: "rgba(27,32,30,0.7)",
            }}
          >
            Product Designer &amp; Design Engineer
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 18 }}>
          <a
            href="images/CDoolan-Resume.pdf"
            download="Christina_Doolan_Resume.pdf"
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "14px 24px",
              borderRadius: 999,
              background: "#1B201E",
              color: "#F2F2EC",
              textDecoration: "none",
              fontSize: 14,
              fontWeight: 600,
              letterSpacing: "0.04em",
            }}
          >
            ↓ Download PDF
          </a>
          <div style={{ fontSize: 14.5, lineHeight: 1.7, color: "rgba(27,32,30,0.75)" }}>
            <a href="mailto:christinajdoolan@gmail.com" style={resumeLink}>christinajdoolan@gmail.com</a><br />
            <a href="https://www.linkedin.com/in/christina-doolan-36b1a224a/" style={resumeLink}>linkedin.com/in/christina-doolan</a>
          </div>
        </div>
      </header>

      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.62fr 0.78fr", gap: isMobile ? 40 : 64, marginTop: 8 }}>
        <main>
          <div
            style={{
              fontSize: 11,
              letterSpacing: "0.18em",
              textTransform: "uppercase",
              color: "rgba(27,32,30,0.5)",
              margin: "44px 0 4px",
            }}
          >
            Professional Experience
          </div>
          {RESUME_EXPERIENCE.map((e) => (
            <ExperienceEntry key={e.num} e={e} />
          ))}
        </main>

        <aside style={{ paddingTop: 44 }}>
          <div style={{ position: "sticky", top: 96 }}>
            <SideBlock label="Education">
              <div style={{ fontWeight: 700, fontSize: 18, letterSpacing: "-0.01em" }}>
                University of Southern California
              </div>
              <div style={{ fontSize: 15, color: "rgba(27,32,30,0.75)", marginTop: 6, lineHeight: 1.5 }}>
                BA Cognitive Science
              </div>
              <div style={{ fontSize: 14, color: "rgba(27,32,30,0.6)", marginTop: 6, lineHeight: 1.5 }}>
                Minors in Communication Design &amp; Web Development
              </div>
              <div
                style={{
                  marginTop: 12,
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  fontFamily: '"Newsreader", Georgia, serif',
                  fontStyle: "normal",
                  fontSize: 18,
                  color: ACCENT,
                }}
              >
                Summa Cum Laude · GPA 3.97
              </div>
            </SideBlock>

            {RESUME_SKILLS.map((s) => (
              <SideBlock key={s.group} label={s.group}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                  {s.items.map((it) => (
                    <span
                      key={it}
                      style={{
                        padding: "6px 12px",
                        borderRadius: 999,
                        border: "1px solid rgba(27,32,30,0.18)",
                        fontSize: 12.5,
                        color: "rgba(27,32,30,0.78)",
                        letterSpacing: "0.02em",
                      }}
                    >
                      {it}
                    </span>
                  ))}
                </div>
              </SideBlock>
            ))}

            <button
              type="button"
              onClick={() => onNavigate && onNavigate("portfolio")}
              style={{
                appearance: "none",
                border: "1px solid rgba(27,32,30,0.25)",
                background: "transparent",
                cursor: "pointer",
                width: "100%",
                padding: "14px 20px",
                borderRadius: 12,
                fontFamily: '"Inter Tight", sans-serif',
                fontSize: 14,
                fontWeight: 600,
                letterSpacing: "0.04em",
                color: "#1B201E",
                textAlign: "left",
              }}
            >
              See the work →
            </button>
          </div>
        </aside>
      </div>
    </div>
    <FFooter />
  </div>
  );
};

/* ─── PortfolioApp ──────────────────────────────────────────────── */

const PortfolioApp = ({ tab }) => {
  const [isMobile, setIsMobile] = React.useState(window.innerWidth < 680);
  const [isLandscape, setIsLandscape] = React.useState(window.innerWidth >= 680 && window.innerWidth < 1024);

  React.useEffect(() => {
    const fn = () => {
      setIsMobile(window.innerWidth < 680);
      setIsLandscape(window.innerWidth >= 680 && window.innerWidth < 1024);
    };
    window.addEventListener("resize", fn);
    return () => window.removeEventListener("resize", fn);
  }, []);

  // Each view is its own page now
  const navigate = (t) => {
    window.location.href = t === "resume" ? "resume.html" : t === "portfolio" ? "work.html" : "/";
  };

  return (
    <MobileCtx.Provider value={isMobile}><LandscapeCtx.Provider value={isLandscape}>
      <div style={{ height: "100vh", display: "flex", flexDirection: "column", background: "#F2F2EC" }}>
        <main style={{ flex: 1, overflowY: "auto", overflowX: "hidden", position: "relative" }}>
          {tab === "portfolio" && <PortfolioView onNavigate={navigate} />}
          {tab === "resume"    && <ResumeView    onNavigate={navigate} />}
        </main>
      </div>
    </LandscapeCtx.Provider></MobileCtx.Provider>
  );
};

export default function Page({ tab }) {
  return <PortfolioApp tab={tab} />;
}

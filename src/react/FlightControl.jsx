// FlightControl: the ops center case study (flight control and the live roster).
// Built from the same pieces as the HALO case studies, so cs.js gives it the same motion.
import React, { useState, useEffect, useRef } from "react";

const MobileCtx = React.createContext(false);
const useIsMobile = () => React.useContext(MobileCtx);

/* ─── DESIGN TOKENS (same as the other case studies) ─── */
const C = {
  bg: "#F2F2EC",
  card: "#FFFFFF",
  ink: "#1B201E",
  ink2: "rgba(27,32,30,0.7)",
  ink3: "rgba(27,32,30,0.5)",
  rule: "rgba(27,32,30,0.12)",
  coral: "#43604F",
  coralSoft: "#DCE3DC",
  amber: "#B98A2E",
  red: "#A8452F",
};
const sans = '"Inter Tight", system-ui, sans-serif';
const serif = '"Newsreader", Georgia, serif';

/* ─── PRIMITIVES ─── */
const split = (node) => {
  if (typeof node === "string") return node.split(/(\s+)/).map((part, i) => (!part || /^\s+$/.test(part)) ? part : <span className="w" key={i}><span>{part}</span></span>);
  if (Array.isArray(node)) return node.map(split);
  if (React.isValidElement(node) && node.props.children != null) return React.cloneElement(node, {}, React.Children.map(node.props.children, split));
  return node;
};
const I = ({ children }) => <span>{children}</span>; // was a green highlight on one word; kept plain

const Label = ({ children, color = C.coral }) => (
  <div style={{ fontFamily: sans, fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color, fontWeight: 600, marginBottom: 14 }}>{children}</div>
);
const STitle = ({ children, size = 56 }) => (
  <h2 data-reveal style={{ fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: size, lineHeight: 1.04, letterSpacing: "-0.02em", color: C.ink, margin: 0 }}>{split(children)}</h2>
);
const Body = ({ children, size = 17, color = C.ink2 }) => (
  <p data-fade style={{ fontFamily: sans, fontSize: size, lineHeight: 1.6, color, margin: "0 0 16px" }}>{children}</p>
);
const Rule = () => <div className="cs-rule" />;

const Section = ({ children, bottom = 100 }) => (
  <section style={{ padding: `var(--pad-v) var(--pad-h) ${bottom}px`, maxWidth: 1280, margin: "0 auto" }}>{children}</section>
);

// A chapter opener: number and dates, then the title and a short lead
const Chapter = ({ n, when, title, children }) => {
  const isMobile = useIsMobile();
  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "35fr 60fr", gap: isMobile ? 20 : 80, marginBottom: isMobile ? 36 : 56 }}>
      <div>
        <Label>{when}</Label>
        <STitle size={isMobile ? 36 : 48}>{title}</STitle>
      </div>
      <div style={{ paddingTop: isMobile ? 0 : 34 }}>{children}</div>
    </div>
  );
};

// Small titled points, laid out in a row on wide screens
const Points = ({ items, cols = 3 }) => {
  const isMobile = useIsMobile();
  return (
    <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : `repeat(${cols}, 1fr)`, gap: isMobile ? 14 : 20, marginBottom: 40 }}>
      {items.map(([title, text, tag]) => (
        <div key={title} data-fade style={{ background: C.card, borderRadius: 18, padding: "26px 24px", border: `1px solid ${C.rule}` }}>
          {tag && <div style={{ display: "inline-block", fontFamily: sans, fontSize: 11, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", color: tag === "Coded" ? C.bg : C.coral, background: tag === "Coded" ? C.coral : C.coralSoft, borderRadius: 999, padding: "5px 10px", marginBottom: 14 }}>{tag}</div>}
          <div style={{ fontFamily: serif, fontWeight: 360, fontVariationSettings: '"SOFT" 60', fontSize: 24, letterSpacing: "-0.01em", color: C.ink, marginBottom: 10 }}>{title}</div>
          <div style={{ fontFamily: sans, fontSize: 15, lineHeight: 1.55, color: C.ink2 }}>{text}</div>
        </div>
      ))}
    </div>
  );
};

// ─── Images: three treatments only ───
// Every picture lives in public/images/ops as WebP with a JPG fallback, exported at 2x.
// STAGE: the main visual of a chapter, on a soft sage panel.
// DETAIL: a cropped close-up beside numbered notes (5/7 split, sides alternate).
// STRIP: equal small thumbnails of options; the chosen one is marked.
// Clicking any of them opens the lightbox.
const IMG = {
  "timeline-detail": [1180, 280],
  "side-panel-map": [610, 1047],
  "side-panel-flight-control": [634, 1047],
  "auto-assignment": [2400, 1313],
  "auto-assignment-detail": [510, 640],
  "shuffle-panel-detail": [880, 1150],
  "unassigned-tasks": [2400, 1308],
  "assigned-names-detail": [934, 880],
  "picker-a": [1120, 984], "picker-b": [1120, 984], "picker-c": [1120, 984], "picker-d": [1120, 1064], "picker-e": [1120, 1024],
  "connected-prototype": [2400, 1350],
  "flight-control-proto": [2400, 1350],
};
const zoom = (name, alt) => window.dispatchEvent(new CustomEvent("cs-zoom", { detail: { src: `images/ops/${name}.jpg`, alt } }));

const Pic = ({ name, alt, style, fit }) => {
  const [w, h] = IMG[name];
  return (
    <picture style={{ display: "block" }}>
      <source type="image/webp" srcSet={`images/ops/${name}.webp`} />
      <img src={`images/ops/${name}.jpg`} width={w} height={h} alt={alt} loading="lazy" decoding="async"
        onClick={() => zoom(name, alt)} data-cursor="link"
        style={{ display: "block", width: "100%", height: "auto", cursor: "zoom-in", objectFit: fit, ...style }} />
    </picture>
  );
};

// One caption style under every image. The pill marks explorations and prototypes only.
const Caption = ({ children, ai, style }) => children ? (
  <figcaption style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.5, color: C.ink3, marginTop: 14, maxWidth: 720, ...style }}>
    {ai && <span style={{ display: "inline-block", fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: C.coral, border: "1px solid rgba(67,96,79,0.4)", borderRadius: 999, padding: "2px 9px", marginRight: 10, verticalAlign: "1px" }}>AI prototype</span>}
    {children}
  </figcaption>
) : null;

const TryIt = ({ href }) => (
  <a href={href} target="_blank" rel="noopener" data-cursor="link" style={{ fontFamily: sans, fontSize: 14, fontWeight: 600, color: "#fff", background: C.coral, borderRadius: 999, padding: "10px 18px", textDecoration: "none", whiteSpace: "nowrap", boxShadow: "0 6px 18px rgba(27,32,30,0.18)" }}>Try it ↗</a>
);

const Stage = ({ name, alt, caption, ai, tryHref }) => {
  const isMobile = useIsMobile();
  return (
    <figure data-fade style={{ margin: "0 auto 32px", maxWidth: 1040 }}>
      <div style={{ position: "relative", background: C.coralSoft, borderRadius: 24, padding: isMobile ? 16 : 56, paddingBottom: tryHref ? (isMobile ? 72 : 96) : undefined }}>
        <Pic name={name} alt={alt} style={{ borderRadius: 12, boxShadow: "0 18px 40px rgba(27,32,30,0.16), 0 2px 6px rgba(27,32,30,0.08)" }} />
        {tryHref && <div style={{ position: "absolute", right: isMobile ? 16 : 32, bottom: isMobile ? 16 : 28 }}><TryIt href={tryHref} /></div>}
      </div>
      <Caption ai={ai}>{caption}</Caption>
    </figure>
  );
};

const Marker = ({ n, x, y }) => (
  <span aria-hidden="true" style={{ position: "absolute", left: `${x}%`, top: `${y}%`, transform: "translate(-50%, -50%)", width: 26, height: 26, borderRadius: "50%", background: "#F2F2EC", color: C.coral, border: `2px solid ${C.coral}`, fontFamily: sans, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 8px rgba(0,0,0,0.35)", pointerEvents: "none" }}>{n}</span>
);

const Detail = ({ name, alt, markers = [], notes = [], title, side = "right", caption, ai, tryHref, width }) => {
  const isMobile = useIsMobile();
  const [w] = IMG[name];
  const image = (
    <figure style={{ margin: "0 auto", maxWidth: width || w, width: "100%" }}>
      <div style={{ position: "relative" }}>
        <Pic name={name} alt={alt} style={{ borderRadius: 12, boxShadow: "0 14px 32px rgba(27,32,30,0.16), 0 2px 6px rgba(27,32,30,0.08)" }} />
        {markers.map(([x, y], i) => <Marker key={i} n={i + 1} x={x} y={y} />)}
      </div>
      <Caption ai={ai}>{caption}</Caption>
    </figure>
  );
  const text = (
    <div>
      {title && <div style={{ fontFamily: serif, fontWeight: 360, fontSize: 26, color: C.ink, lineHeight: 1.2, marginBottom: 18 }}>{title}</div>}
      <ol style={{ listStyle: "none", margin: 0, padding: 0 }}>
        {notes.map((t, i) => (
          <li key={i} style={{ display: "grid", gridTemplateColumns: "26px 1fr", gap: 14, alignItems: "start", padding: "14px 0", borderTop: `1px solid ${C.rule}` }}>
            <span style={{ width: 26, height: 26, borderRadius: "50%", border: `2px solid ${C.coral}`, color: C.coral, fontFamily: sans, fontSize: 13, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center" }}>{i + 1}</span>
            <span style={{ fontFamily: sans, fontSize: 16, lineHeight: 1.55, color: C.ink2 }}>{t}</span>
          </li>
        ))}
      </ol>
      {tryHref && <div style={{ marginTop: 20 }}><TryIt href={tryHref} /></div>}
    </div>
  );
  return (
    <div data-fade style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : (side === "right" ? "5fr 7fr" : "7fr 5fr"), gap: isMobile ? 24 : 56, alignItems: "center", margin: "0 auto 32px", maxWidth: 1040 }}>
      {isMobile || side === "right" ? <>{text}{image}</> : <>{image}{text}</>}
    </div>
  );
};

// Options in a row. chosen: the letter of the one that shipped (null until confirmed).
const Strip = ({ items, chosen, caption, ai }) => {
  const isMobile = useIsMobile();
  return (
    <figure data-fade style={{ margin: "0 auto 32px", maxWidth: 1040 }}>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "repeat(2, 1fr)" : `repeat(${items.length}, 1fr)`, gap: isMobile ? 10 : 14 }}>
        {items.map(([key, name, label]) => {
          const on = chosen === key;
          return (
            <button key={key} type="button" onClick={() => zoom(name, label)} data-cursor="link" style={{ all: "unset", cursor: "zoom-in", display: "block" }}>
              <div style={{ position: "relative", borderRadius: 12, overflow: "hidden", aspectRatio: "1120 / 984", border: on ? `3px solid ${C.coral}` : `1px solid ${C.rule}`, opacity: chosen && !on ? 0.55 : 1, transition: "opacity .3s" }}>
                <picture>
                  <source type="image/webp" srcSet={`images/ops/${name}.webp`} />
                  <img src={`images/ops/${name}.jpg`} width={IMG[name][0]} height={IMG[name][1]} alt={label} loading="lazy" style={{ width: "100%", height: "100%", objectFit: "cover", objectPosition: "top", display: "block" }} />
                </picture>
                {on && <span style={{ position: "absolute", top: 8, left: 8, fontFamily: sans, fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#fff", background: C.coral, borderRadius: 999, padding: "4px 9px" }}>Chosen</span>}
              </div>
              <div style={{ fontFamily: sans, fontSize: 13, color: on ? C.ink : C.ink3, marginTop: 8 }}>{label}</div>
            </button>
          );
        })}
      </div>
      <Caption ai={ai}>{caption}</Caption>
    </figure>
  );
};

// Full-size view on a dark overlay. Esc or a click closes it.
const Lightbox = () => {
  const [img, setImg] = useState(null);
  useEffect(() => {
    const open = (e) => setImg(e.detail);
    const key = (e) => { if (e.key === "Escape") setImg(null); };
    window.addEventListener("cs-zoom", open);
    window.addEventListener("keydown", key);
    return () => { window.removeEventListener("cs-zoom", open); window.removeEventListener("keydown", key); };
  }, []);
  useEffect(() => {
    const L = window.CSMotion && window.CSMotion.lenis;
    if (L) img ? L.stop() : L.start();
  }, [img]);
  if (!img) return null;
  return (
    <div role="dialog" aria-modal="true" aria-label={img.alt} onClick={() => setImg(null)} style={{ position: "fixed", inset: 0, zIndex: 100, background: "rgba(12,15,14,0.92)", display: "flex", alignItems: "center", justifyContent: "center", padding: "4vh 4vw", cursor: "zoom-out" }}>
      <img src={img.src} alt={img.alt} style={{ maxWidth: "100%", maxHeight: "100%", objectFit: "contain", borderRadius: 8, boxShadow: "0 30px 80px rgba(0,0,0,0.5)" }} />
      <button type="button" onClick={() => setImg(null)} aria-label="Close" style={{ position: "absolute", top: 20, right: 24, background: "rgba(255,255,255,0.12)", color: "#fff", border: "none", borderRadius: 999, padding: "8px 14px", fontFamily: sans, fontSize: 14, cursor: "pointer" }}>Close · Esc</button>
    </div>
  );
};

// Marks the move from the problem to the work
const Approach = () => (
  <section style={{ padding: "calc(var(--pad-v) * 1.8) var(--pad-h) 0", maxWidth: 1280, margin: "0 auto" }}>
    <div>
      <STitle size={useIsMobile() ? 44 : 88}>How I <I>approached it</I></STitle>
    </div>
  </section>
);

/* ─── NAV ─── */
const GlobalNav = () => {
  const isMobile = useIsMobile();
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

/* ─── HERO ─── */
const Hero = () => (
  <section className="cs-hero">
    <div className="cs-hero-inner">
      <span className="cs-eyebrow">Operations Control Center · Flight control · Live roster</span>
      <h1 className="cs-hero-title" data-hero-title>
        {split(<>Keeping flights and crews on track when delays <I>hit</I>.</>)}
      </h1>
      <p data-fade style={{ fontFamily: '"Inter Tight", system-ui, sans-serif', fontSize: "clamp(17px, 1.6vw, 21px)", lineHeight: 1.5, color: "rgba(27,32,30,0.75)", maxWidth: 680, margin: "20px 0 0" }}>Flight control is a new web page I designed, showing every flight’s readiness at a glance. The live roster already existed, so the work there was a redesign: controllers can now edit assignments right from it and see why each crew member was moved. The final step was making the two work together seamlessly.</p>
      <div className="cs-hero-foot">
        <span className="cs-hero-rule" aria-hidden="true" />
        <p>Lead Product Designer · Moonware · 2026–Present</p>
        <span className="cs-scroll">Scroll</span>
      </div>
    </div>

    {/* Hero image: flight control with the side panel open */}
    <div className="cs-cards" style={{ display: "flex", justifyContent: "center" }}>
      <div data-float="0.6" data-mode-swap style={{ width: "min(1040px, 100%)" }}>
        <picture>
          <source type="image/webp" srcSet="images/ops/hero-laptop.webp" />
          <img src="images/ops/hero-laptop.png" width={2400} height={1315} alt="Flight control on a laptop, with the side panel open" style={{ display: "block", width: "100%", height: "auto" }} />
        </picture>
      </div>
    </div>
  </section>
);

/* ─── OVERVIEW: the dot grows into this section ─── */
const Overview = () => {
  const isMobile = useIsMobile();
  return (
    <section className="cs-statement" data-statement>
      <div className="cs-fill" aria-hidden="true" />
      <div className="cs-statement-inner">
        <STitle size={isMobile ? 44 : 88}>The <I>problem</I></STitle>
        <div className="cs-statement-cols">
          <Body size={19}>When flights are delayed, the impact cascades. Crews get reassigned, coverage shifts, and controllers lose visibility into flight readiness and where people are needed.</Body>
          <Body size={19}>Operations controllers watch dozens of flights at once. When one runs late, the system reshuffles crews across others, and controllers found out from the radio instead of the screen. I pitched a connected design to engineering: a flight control page, a side panel for flight details and edits, and a live roster that shows why crews were moved. I spent the next 11 months designing it and building toward it.</Body>
        </div>
        <div className="cs-stats" style={{ gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(3, 1fr)" }}>
          {[["Timeline", "11 months"], ["Live", "3 pieces"], ["Scope", "Pitch to production"]].map(([k, v]) => (
            <div key={k} data-fade>
              <Label>{k}</Label>
              <div className="cs-stat">{v}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

/* ─── PITCHING IT: who it's for, and why ─── */
// Drawn only from what the rest of the case study already says.
const Users = () => {
  const isMobile = useIsMobile();
  return (
    <Section>
      <Chapter when="Jan 2026" title={<>Pitching the <I>idea</I></>}>
        <Body>Before anything was designed, I pitched a connected web experience to engineering, built around the people who would use it.</Body>
        <Body>Those people are operations controllers. They watch dozens of flights at once from the web app and keep crews where they’re needed as the day changes.</Body>
        <Body>The pitch was built on what I learned from them.</Body>
      </Chapter>
      <Label>What I learned from controllers</Label>
      <Points items={[
        ["The radio was faster than the screen", "When a flight ran late and crews moved, controllers heard about it on the radio before the app showed it."],
        ["Automatic changes felt random", "The system reshuffled assignments on its own. Without a reason on screen, people didn’t trust it."],
        ["Readiness lived in too many places", "They needed to see which flights were ready and where people were needed, without switching pages."],
      ]} />
    </Section>
  );
};

/* ─── PHASE 1 ─── */
const EndGoal = () => (
  <Section>
    <Chapter n="01" when="Feb–Mar 2026" title={<>Designing the flight control <I>page</I></>}>
      <Body>Then I designed where it was heading: flight control, a flight-centric page with every flight in progress and every flight planned.</Body>
    </Chapter>
    <Points cols={2} items={[
      ["Alerts by stage", "What it surfaces changes with each flight’s stage, so alerts stay relevant."],
      ["Urgency you can see", "Unacknowledged changes turn yellow, then red, as a turnaround nears. Progress bars appear once it starts."],
    ]} />
    <Stage name="flight-control-proto" alt="Flight control with two flights expanded to their tasks and crew, and the side panel open on MW 242-243" caption="Early thinking about the flight roster, later pared back to a simpler v1." />
    <Detail name="timeline-detail" width={480} side="right" ai alt="Close-up of one turnaround bar: schedule, slip and estimate"
      caption="Schedule vs. estimate vs. actual: one bar shows whether a turnaround is on time, slipping or early."
      markers={[[13, 26], [24, 52], [44, 84]]}
      notes={["The schedule (STA) sets where the bar should start.", "Red hatching shows how late the inbound is running.", "The estimate (ETA) moves the solid bar, so the slip reads at a glance."]} />
  </Section>
);

/* ─── PHASE 2 ─── */
const SidePanel = () => (
  <Section>
    <Chapter n="02" when="Apr" title={<>Building the <I>side panel</I> first</>}>
      <Body>The first piece engineering built was the side panel. It’s used all over the app, so we built it to be multi-functional, always with flight control in mind.</Body>
      <Body>One of our engineers and I co-built it.</Body>
    </Chapter>
    <figure data-fade style={{ margin: "0 auto 32px", maxWidth: 760 }}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: useIsMobile() ? 12 : 32, alignItems: "start" }}>
        {[["side-panel-map", "Opened from the map"], ["side-panel-flight-control", "Opened from flight control"]].map(([n, l]) => (
          <div key={n}>
            <Pic name={n} alt={`The side panel, ${l.toLowerCase()}`} style={{ borderRadius: 12, aspectRatio: "610 / 1047", objectFit: "cover", objectPosition: "top", boxShadow: "0 14px 32px rgba(27,32,30,0.16), 0 2px 6px rgba(27,32,30,0.08)" }} />
            <div style={{ fontFamily: sans, fontSize: 14, color: C.ink3, marginTop: 12 }}>{l}</div>
          </div>
        ))}
      </div>
    </figure>
  </Section>
);

/* ─── PHASE 3 ─── */
const Explaining = () => {
  const isMobile = useIsMobile();
  const stages = [
    ["Trigger", "What started the run, such as a flight delay or a shift change."],
    ["Assessment", "The conflicts it found."],
    ["Reassignment", "The result."],
  ];
  return (
    <Section>
      <Chapter n="03" when="May–Jun" title={<>Showing why assignments <I>changed</I></>}>
        <Body>The auto-assignment engine reshuffles the roster on its own, and that confused people. So I designed a way for it to show its work: a Monitoring button on the live roster opens the auto-assignment activity panel.</Body>
        <Body>In collaboration with engineering, we made crew assignments more stable and predictable, reducing unnecessary changes as operations evolve.</Body>
      </Chapter>
      <div data-fade style={{ background: C.coral, color: C.bg, borderRadius: 24, padding: isMobile ? "36px 24px" : "56px 64px", marginBottom: 40 }}>
        <div style={{ fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: isMobile ? 28 : 42, lineHeight: 1.15, letterSpacing: "-0.015em", maxWidth: 900 }}>
          Designing for automation is about trust. People accept an automated decision when they can see the reason.
        </div>
      </div>

      <Label>Every run, in three stages</Label>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr auto 1fr auto 1fr", alignItems: "stretch", gap: isMobile ? 10 : 14, marginBottom: 20 }}>
        {stages.map(([t, d], i) => (
          <React.Fragment key={t}>
            <div data-fade style={{ background: C.card, borderRadius: 18, padding: "24px 22px", border: `1px solid ${C.rule}` }}>
              <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 600, letterSpacing: "0.14em", color: C.coral, marginBottom: 10 }}>0{i + 1}</div>
              <div style={{ fontFamily: serif, fontWeight: 360, fontVariationSettings: '"SOFT" 60', fontSize: 24, color: C.ink, marginBottom: 8 }}>{t}</div>
              <div style={{ fontFamily: sans, fontSize: 15, lineHeight: 1.55, color: C.ink2 }}>{d}</div>
            </div>
            {i < stages.length - 1 && !isMobile && <div aria-hidden="true" style={{ alignSelf: "center", color: C.ink3, fontSize: 20 }}>→</div>}
          </React.Fragment>
        ))}
      </div>
      <div style={{ height: 20 }} />
      <Stage name="auto-assignment" alt="The live roster with the auto-assignment activity panel open" caption="The live roster with the auto-assignment activity panel open. Crew names are blurred." />
      <Detail name="auto-assignment-detail" width={290} side="left" alt="Close-up of one run in the activity panel: trigger, assessment and reassignment"
        markers={[[90, 30], [90, 46], [90, 66]]}
        notes={["Trigger: what started the run. Here, a flight was cloned.", "Assessment: the conflicts it found.", "Reassignment: what it changed, with counts for roster changes, people affected and task coverage."]} />
      <Detail name="shuffle-panel-detail" width={320} side="right" ai tryHref="prototypes/shuffle-panel/Shuffle%20Panel.html"
        alt="The auto-assignment activity panel prototype"
        title="Exploring it first"
        caption="An early prototype I made with AI to explore ideas for the activity panel above, before the final design."
        markers={[[93, 16], [93, 67], [93, 93]]}
        notes={["Showing what needs attention right now.", "Explaining why each shuffle happened, in plain words.", "Showing what changed, and what was left unfilled."]} />
    </Section>
  );
};

/* ─── PHASE 4 ─── */
const Usability = () => (
  <Section>
    <Chapter n="04" when="Nov" title={<>Usability fixes, shipped in <I>code</I></>}>
      <Body>A round of usability fixes across the live roster and flight control. This is where I started shipping fixes to production myself, using AI coding tools to move from design to working code.</Body>
    </Chapter>
    <Points items={[
      ["Time window", "I explored live versus a chosen date, then two picker redesigns. I shipped the simpler one: a live button and a dropdown.", "Coded"],
      ["Live roster legend", "A legend for the live roster, so controllers can read the board at a glance.", "Coded"],
      ["Live roster walkthrough", "The roster is dense and new to most people, so I chose a guided tour over scattered hints.", "Coded"],
      ["Tables", "I moved the live roster and stand control onto shared table styles, and updated the hover state to blue so shift bars remain visible.", "Coded"],
      ["Unassigned tasks", "Unassigned tasks pinned where controllers will see them, plus expandable crew per flight and a flight roster that shows readiness and which teams are on which flights.", "Designed"],
      ["Assigned names in flight control", "Showing the names of the people assigned to each flight, at the client’s request.", "Client request"],
    ]} />
    <Stage name="unassigned-tasks" alt="The live roster with unassigned tasks pinned to the bottom" caption="Unassigned tasks pinned to the bottom of the live roster. Crew names are blurred." />
    <Strip chosen="e" ai caption="Time window picker options, A to E. Click one to see it larger."
      items={[["a", "picker-a", "A · Stacked sections"], ["b", "picker-b", "B · Tabs"], ["c", "picker-c", "C · Day stepper"], ["d", "picker-d", "D · Start time and length"], ["e", "picker-e", "E · A + D, linked"]]} />
    <Detail name="assigned-names-detail" width={380} side="right" alt="Close-up of flight control with assigned names, blurred"
      caption="Names are blurred for privacy."
      markers={[[44, 44], [84, 49], [20, 52]]}
      notes={["Leads are tagged.", "Each person’s name sits on the flight they’re assigned to.", "Crew are split into inbound and outbound."]} />
  </Section>
);

/* ─── PHASE 5 ─── */
const Connecting = () => (
  <Section>
    <Chapter n="05" when="Dec" title={<>Connecting the <I>pieces</I></>}>
      <Body>It was time to bring the pieces together into a more connected experience. I extended editing into the side panel and brought that same panel into the live roster, creating consistency across both pages.</Body>
      <Body>I then used AI to prototype the connected experience and map out the next phase. Working with engineering, I planned the full implementation for early Q1, including a redesigned assign mode.</Body>
    </Chapter>
    <Stage name="connected-prototype" ai tryHref="prototypes/flight-control-live-roster.html" alt="Clickable prototype linking flight control and the live roster" caption="Flight control and the live roster, connected. Pick a flow at the top, like filling an unassigned task or jumping from a name to the live roster." />
  </Section>
);

/* ─── RESULTS ─── */
const Results = () => {
  const isMobile = useIsMobile();
  const live = [
    ["Live roster", "Fewer surprise reassignments, and every change shows why."],
    ["Flight control", "Every flight’s readiness on one page, with urgency rising as departure nears."],
    ["Side panel", "One panel for flight details and edits, opened from the map, roster or flight control."],
  ];
  return (
    <Section>
      <Rule />
      <div style={{ paddingTop: 56, marginBottom: 40 }}>
        <Label>Results</Label>
        <STitle size={isMobile ? 36 : 48}><I>Results</I></STitle>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ width: 10, height: 10, borderRadius: "50%", background: C.coral }} />
        <span style={{ fontFamily: sans, fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.ink }}>Live</span>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: isMobile ? 14 : 20 }}>
        {live.map(([t, d]) => (
          <div key={t} data-fade style={{ background: C.card, borderRadius: 18, padding: "26px 24px", border: `1px solid ${C.rule}` }}>
            <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: 24, color: C.ink, lineHeight: 1.2, marginBottom: 8 }}>{t}</div>
            <div style={{ fontFamily: sans, fontSize: 15, lineHeight: 1.5, color: C.ink2 }}>{d}</div>
          </div>
        ))}
      </div>

      {/* What comes next in Q1 */}
      <div data-fade style={{ marginTop: isMobile ? 14 : 20, borderRadius: 18, border: "1.5px dashed rgba(67,96,79,0.4)", padding: isMobile ? "26px 24px" : "36px 40px" }}>
        <div style={{ fontFamily: sans, fontSize: 12, letterSpacing: "0.14em", textTransform: "uppercase", fontWeight: 600, color: C.ink3, marginBottom: 6 }}>Coming next</div>
        {[
          [<>The new <I>assign mode</I></>, "Designed, not yet built. Planned with engineering for early Q1, it ties the live roster and flight control into one connected experience."],
          [<>A <I>draft mode</I> for the live roster</>, "A space to try out a batch of changes, then commit only the ones you like."],
        ].map(([t, d], i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 2fr", gap: isMobile ? 8 : 40, alignItems: "center", padding: "20px 0", borderTop: i ? `1px solid ${C.rule}` : "none" }}>
            <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: isMobile ? 24 : 30, color: C.ink, lineHeight: 1.15 }}>{t}</div>
            <div style={{ fontFamily: sans, fontSize: 16, lineHeight: 1.6, color: C.ink2 }}>{d}</div>
          </div>
        ))}
      </div>

      {/* Closing: the client asked for mobile */}
      <figure data-fade style={{ margin: isMobile ? "48px 0 0" : "72px 0 0", paddingTop: 40, borderTop: `1px solid ${C.rule}` }}>
        <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: 48, color: C.coral, lineHeight: 0.5, marginBottom: 18 }}>“</div>
        <blockquote style={{ margin: 0, fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: isMobile ? 26 : 38, lineHeight: 1.25, letterSpacing: "-0.01em", color: C.ink, maxWidth: 980 }}>
          Having this level of visibility on mobile would make a huge difference for our operations. Can we bring this experience to mobile?
        </blockquote>
        <figcaption style={{ fontFamily: sans, fontSize: 14, color: C.ink2, marginTop: 18 }}>Project Lead, Narita</figcaption>
        <div style={{ fontFamily: sans, fontSize: 17, lineHeight: 1.6, color: C.ink, marginTop: 32, maxWidth: 640 }}>The client liked flight control so much they asked for it on mobile. I’m starting that design in Q1.</div>
      </figure>
    </Section>
  );
};

/* ─── NEXT ─── */
const NextUp = () => (
  <section style={{ padding: "var(--pad-v) var(--pad-h) 80px", maxWidth: 1280, margin: "0 auto" }}>
    <Rule />
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, paddingTop: 48 }}>
      <a href="japan-airlines-field-app.html" data-cursor="link" style={{ textDecoration: "none", color: "inherit" }}>
        <Label>← Previous</Label>
        <div style={{ fontFamily: serif, fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.coral, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>Japan Airlines Field App</div>
      </a>
      <a href="cross-platform-design-system.html" data-cursor="link" style={{ textDecoration: "none", color: "inherit", textAlign: "right" }}>
        <Label>Next case study →</Label>
        <div style={{ fontFamily: serif, fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.coral, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>Cross-Platform Design System</div>
      </a>
    </div>
  </section>
);

/* ─── FOOTER ─── */
const Footer = () => (
  <footer id="contact" className="f-contact">
    <p className="f-eyebrow">Contact</p>
    <h2 className="f-contact-title" data-reveal>{split("Say hello.")}</h2>
    <div className="f-contact-links">
      <a className="f-pill f-pill--lg" href="mailto:christinajdoolan@gmail.com">christinajdoolan@gmail.com</a>
      <a className="f-pill f-pill--lg" href="https://www.linkedin.com/in/christina-doolan-36b1a224a/" target="_blank" rel="noopener">LinkedIn</a>
      <a className="f-pill f-pill--lg f-pill--solid" href="resume.html">Resume</a>
    </div>
    <p className="f-fine">© 2026 Christina Doolan. Designed and coded by me.</p>
  </footer>
);

/* ─── PAGE ─── */
const CaseStudy = () => {
  const [showTop, setShowTop] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 680);
  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    const onResize = () => setIsMobile(window.innerWidth < 680);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); };
  }, []);
  return (
    <MobileCtx.Provider value={isMobile}>
      <main style={{ position: "relative", overflowX: "clip" }}>
        <div className="f-page" style={{ background: C.bg, color: C.ink, position: "relative" }}>
          <GlobalNav />
          <Hero />
          <Overview />
          <Approach />
          <Users />
          <EndGoal />
          <SidePanel />
          <Explaining />
          <Usability />
          <Connecting />
          <Results />
          <NextUp />
          <Footer />
          <Lightbox />
          {showTop && (
            <button data-cursor="link" onClick={() => (window.CSMotion && window.CSMotion.lenis ? window.CSMotion.lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
              style={{ position: "fixed", bottom: 24, right: 24, width: 44, height: 44, borderRadius: "50%", background: "#fff", border: `1px solid ${C.rule}`, cursor: "pointer", fontFamily: sans, fontSize: 18, color: C.ink, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
              ↑
            </button>
          )}
        </div>
      </main>
    </MobileCtx.Provider>
  );
};

// Same gate as the other case studies, unchanged
const PasswordGate = ({ children }) => {
  const [unlocked, setUnlocked] = React.useState(() => localStorage.getItem('cs_auth') === 'ok');
  const [val, setVal] = React.useState('');
  const [err, setErr] = React.useState(false);
  if (unlocked) return children;
  const submit = (e) => {
    e.preventDefault();
    if (val === 'casestudies') { localStorage.setItem('cs_auth', 'ok'); setUnlocked(true); }
    else { setErr(true); setVal(''); }
  };
  return (
    <div style={{ minHeight:'100vh', background:'#F2F2EC', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontFamily:'"Inter Tight", system-ui, sans-serif', cursor:'default' }}>
      <div style={{ marginBottom:12, fontSize:11, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(27,32,30,0.45)' }}>Portfolio · Protected</div>
      <div style={{ fontSize:36, fontWeight:700, letterSpacing:'-0.03em', color:'#1B201E', marginBottom:10 }}>Enter password</div>
      <div style={{ fontSize:16, color:'rgba(27,32,30,0.55)', marginBottom:44 }}>This case study is password protected.</div>
      <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:12, width:320 }}>
        <input type="password" value={val} onChange={e => { setVal(e.target.value); setErr(false); }} placeholder="Password" autoFocus
          style={{ padding:'14px 18px', borderRadius:12, border:`1.5px solid ${err ? '#A8452F' : 'rgba(27,32,30,0.18)'}`, background:'#fff', fontSize:16, color:'#1B201E', outline:'none', fontFamily:'"Inter Tight", system-ui, sans-serif' }} />
        {err && <div style={{ fontSize:13, color:'#A8452F' }}>Incorrect password — try again.</div>}
        <button type="submit" style={{ padding:'14px', borderRadius:12, background:'#1B201E', color:'#F2F2EC', fontSize:13, fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', border:'none', cursor:'pointer', fontFamily:'"Inter Tight", system-ui, sans-serif' }}>Unlock →</button>
      </form>
    </div>
  );
};

export default function Page() {
  return <PasswordGate><CaseStudy /></PasswordGate>;
}

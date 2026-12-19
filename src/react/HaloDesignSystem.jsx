// HaloDesignSystem: moved from cross-platform-design-system.html. Astro prepares this ahead of time, so the
// browser no longer has to translate it on every visit.
import React, { useState, useEffect, useRef, Fragment } from "react";

      const MobileCtx = React.createContext(false);
      const useIsMobile = () => React.useContext(MobileCtx);
      const LandscapeCtx = React.createContext(false);
      const useIsLandscape = () => React.useContext(LandscapeCtx);

      /* ─── DESIGN TOKENS ──────────────────────────────────────────────── */
      const C = {
        bg:        "#F2F2EC",
        card:      "#FFFFFF",
        ink:       "#1B201E",
        ink2:      "rgba(27,32,30,0.7)",
        ink3:      "rgba(27,32,30,0.5)",
        rule:      "rgba(27,32,30,0.12)",
        coral:     "#43604F",
        coralSoft: "#DCE3DC",
        slateE:    "#181D29",
        slateD:    "#1F283A",
        slateC:    "#2B3851",
        grey100:   "#FAFAFA",
        grey300:   "#E4E9EE",
        grey500:   "#C7D0D7",
      };
      const sans  = '"Inter Tight", system-ui, sans-serif';
      const serif = '"Newsreader", Georgia, serif';
      const mono  = '"JetBrains Mono", ui-monospace, monospace';

      /* ─── ORB V2 ─────────────────────────────────────────────────────── */
      const OrbV2 = ({ containerRef, themeColor = "#1779DA", scrollProgress = 0 }) => {
        const orbRef     = useRef(null);
        const rafRef     = useRef(null);
        const targetRef  = useRef({ x: 0.5, y: 0.5 });
        const currentRef = useRef({ x: 0.5, y: 0.4 });
        const tRef       = useRef(0);

        useEffect(() => {
          const el = orbRef.current;
          if (!el) return;
          const container = containerRef?.current || el.parentElement;
          const onMove = (e) => {
            if (!container) return;
            const r = container.getBoundingClientRect();
            targetRef.current = {
              x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)),
              y: Math.max(0, Math.min(1, (e.clientY - r.top)  / r.height)),
            };
          };
          const tick = () => {
            tRef.current += 0.005;
            const t   = tRef.current;
            const driftX = 0.5 + Math.sin(t * 0.6) * 0.18;
            const driftY = 0.4 + Math.cos(t * 0.5) * 0.14;
            const blend  = 0.4;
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

        const gradient = `radial-gradient(circle at 30% 30%, #EEF2EC 0%, #B9C8BF 40%, #6E8B7B 72%, #2C3F37 100%)`;
        const size = 600 + scrollProgress * 200;
        return (
          <div ref={orbRef} style={{ position: "absolute", left: "50%", top: "50%", width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: "50%", background: gradient, filter: "blur(40px) saturate(1.15)", opacity: 0.63, pointerEvents: "none", willChange: "transform, background", mixBlendMode: "multiply", transition: "background 1.2s ease, width 1s ease, height 1s ease, margin 1s ease" }} />
        );
      };

      /* ─── COLOR CURSOR ───────────────────────────────────────────────── */
      const ColorCursor = () => null;

      /* ─── PRIMITIVES ─────────────────────────────────────────────────── */
      // Wraps each word so it can rise out of a mask (same as the home page)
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

      // IMAGE SLOT: a dashed frame with a caption saying what goes there.
      // Give it a src once the picture exists and it becomes a normal image.
      const Slot = ({ src, caption, ratio = "16 / 9", dark }) => (
        <figure data-fade style={{ margin: 0 }}>
          {src ? (
            <img src={src} alt={caption} style={{ width: "100%", display: "block", borderRadius: 18 }} />
          ) : (
            <div aria-label={caption} role="img" style={{ aspectRatio: ratio, borderRadius: 18, border: `1.5px dashed ${dark ? "rgba(255,255,255,0.22)" : "rgba(67,96,79,0.35)"}`, background: dark ? "rgba(255,255,255,0.03)" : C.coralSoft, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
              <div style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.5, color: dark ? "rgba(231,236,243,0.6)" : C.ink2, textAlign: "center", maxWidth: 440 }}>{caption}</div>
            </div>
          )}
        </figure>
      );


      // A picture of one of my prototypes. "Try it" opens the working prototype in a new tab.
      const Proto = ({ src, alt, caption, tryHref, maxWidth, ai = true }) => (
        <figure data-fade style={{ margin: "0 auto 24px", maxWidth: maxWidth || 960 }}>
          <img src={src} alt={alt} loading="lazy" style={{ width: "100%", display: "block", borderRadius: 18, border: "1px solid rgba(27,32,30,0.12)" }} />
          <figcaption style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 12, marginTop: 12 }}>
            <span style={{ fontFamily: '"Inter Tight", system-ui, sans-serif', fontSize: 14, lineHeight: 1.5, color: "rgba(27,32,30,0.7)", maxWidth: 720 }}>
              {ai && <span style={{ display: "inline-block", fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: "#43604F", border: "1px solid rgba(67,96,79,0.4)", borderRadius: 999, padding: "3px 10px", marginRight: 10, verticalAlign: "1px" }}>AI prototype</span>}
              {caption}
            </span>
            {tryHref && <a href={tryHref} target="_blank" rel="noopener" data-cursor="link" style={{ fontFamily: '"Inter Tight", system-ui, sans-serif', fontSize: 14, fontWeight: 600, color: "#fff", background: "#43604F", borderRadius: 999, padding: "9px 18px", textDecoration: "none", whiteSpace: "nowrap" }}>Try it ↗</a>}
          </figcaption>
        </figure>
      );
      
      // Marks the move from the problem to the work
      const Approach = () => (
        <section style={{ padding: "calc(var(--pad-v) * 1.8) var(--pad-h) 0", maxWidth: 1280, margin: "0 auto" }}>
          <div>
            <STitle size={useIsMobile() ? 44 : 88}>How I <I>approached it</I></STitle>
          </div>
        </section>
      );
      
      const TwoCol = ({ left, right }) => {
        const isMobile = useIsMobile();
        return (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "35fr 60fr", gap: isMobile ? 28 : 80 }}>
            <div>{left}</div>
            <div>{right}</div>
          </div>
        );
      };

      /* ─── TOKEN DATA ─────────────────────────────────────────────────── */
      const BRAND_SCALES = [
        { name: "Red",    note: "Critical, alert, error",  stops: [["100","#FDEBEC"],["200","#F8C9CE"],["300","#F09AA2"],["400","#E56A77"],["500","#CC3E52"],["600","#A82F41"],["700","#7C2330"],["800","#561822"],["900","#2E0E15"]] },
        { name: "Yellow", note: "Warning, caution",        stops: [["100","#FFFBEA"],["200","#FFF3C4"],["300","#FFE58F"],["400","#FACC55"],["500","#E0AE0F"],["600","#B98C0A"],["700","#946D08"],["800","#5E4B02"],["900","#2A2404"]] },
        { name: "Green",  note: "Positive, success",       stops: [["100","#E6F4EF"],["200","#C1E4D6"],["300","#97D1BC"],["400","#6ABF9F"],["500","#46AD85"],["600","#358A6B"],["700","#296C56"],["800","#205141"],["900","#173C32"]] },
        { name: "Blue",   note: "Info, link, system",      stops: [["100","#E6F2FC"],["200","#BFDFF9"],["300","#8AC3F2"],["400","#4DA4EB"],["500","#1779DA"],["600","#1469C0"],["700","#17579E"],["800","#1C467C"],["900","#1A345C"]] },
      ];

      const BRAND_NEUTRALS = [
        { name: "HALO-Grey",  note: "Content & surfaces",         stops: [["100","#FAFAFA"],["200","#E9EDF1"],["300","#E4E9EE"],["400","#DCE1E6"],["500","#C7D0D7"],["600","#B4BEC8"],["700","#808991"],["800","#475161"],["900","#2A3140"]] },
        { name: "HALO-Slate", note: "Content & surfaces", stops: [["A","#3A4258"],["B","#2E3748"],["C","#2B3851"],["D","#1F283A"],["E","#181D29"],["F","#141620"],["G","#0F1017"],["H","#07080B"]] },
      ];

      const SEMANTIC_GROUPS = [
        { name: "Surface", count: 20, rows: [
          ["primary",               "HALO-Slate/D", "#1F283A",  "HALO-Grey/100",  "#FAFAFA"],
          ["secondary",             "HALO-Slate/C", "#2B3851",  "HALO-Grey/300",  "#E4E9EE"],
          ["tertiary",              "HALO-Slate/B", "#2E3748",  "HALO-Grey/200",  "#E9EDF1"],
          ["invert-static",         "HALO-Grey/400","#DCE1E6",  "HALO-Grey/400",  "#DCE1E6"],
          ["bottom-sheet-primary",  "HALO-Slate/E", "#181D29",  "HALO-Grey/500",  "#C7D0D7"],
          ["nav-bar",               "HALO-Slate/E", "#181D29",  "HALO-Slate/E",   "#181D29"],
          ["critical",              "Red/800",       "#561822",  "Red/300",        "#F09AA2"],
          ["warning",               "Yellow/800",    "#5E4B02",  "Yellow/200",     "#FFF3C4"],
          ["positive",              "Green/800",     "#205141",  "Green/200",      "#C1E4D6"],
          ["info",                  "Blue/800",      "#1C467C",  "Blue/300",       "#8AC3F2"],
          ["chat",                  "HALO-Slate/C",  "#2B3851",  "HALO-Slate/C",   "#2B3851"],
        ]},
        { name: "Content", count: 21, rows: [
          ["primary",    "HALO-Grey/100", "#FAFAFA",  "HALO-Slate/E", "#181D29"],
          ["secondary",  "HALO-Grey/500", "#C7D0D7",  "HALO-Slate/D", "#1F283A"],
          ["tertiary",   "HALO-Grey/700", "#808991",  "HALO-Slate/C", "#2B3851"],
          ["invert",     "HALO-Slate/E",  "#181D29",  "HALO-Grey/100","#FAFAFA"],
          ["on-critical","HALO-Grey/100", "#FAFAFA",  "HALO-Grey/100","#FAFAFA"],
          ["on-warning", "HALO-Slate/E",  "#181D29",  "HALO-Slate/E", "#181D29"],
          ["link",       "Blue/300",      "#8AC3F2",  "Blue/700",     "#17579E"],
        ]},
        { name: "Border", count: 6, rows: [
          ["default",  "HALO-Slate/B","#2E3748", "HALO-Grey/400","#DCE1E6"],
          ["strong",   "HALO-Slate/A","#3A4258", "HALO-Grey/500","#C7D0D7"],
          ["critical", "Red/600",     "#A82F41", "Red/500",      "#CC3E52"],
          ["focus",    "Blue/400",    "#4DA4EB", "Blue/500",     "#1779DA"],
        ]},
      ];

      const SPACE_ROWS_SPACE = [
        ["100","micro",2], ["300","inline",8],
        ["400","sub-group",12], ["500","group",16],
        ["600","related",24], ["800","section",40],
      ];
      const SPACE_ROWS_PADDING = [
        ["100","micro",2], ["200","",4],
        ["300","tight",8], ["400","",12],
        ["500","",16], ["600","",24],
      ];
      const SPACE_PLATFORMS = {
        phone: [
          { group: "space", rows: SPACE_ROWS_SPACE },
          { group: "screen-padding", rows: [
            ["page","",16], ["side-sheet","",24],
            ["safe-area","",40], ["btn-text","",49],
            ["bottom-btn","",80],
          ]},
          { group: "padding", rows: SPACE_ROWS_PADDING },
        ],
        ipad: [
          { group: "space", rows: SPACE_ROWS_SPACE },
          { group: "screen-padding", rows: [
            ["page","",20], ["side-sheet","",24],
            ["safe-area","",40], ["btn-text","",49],
            ["bottom-btn","",32],
          ]},
          { group: "padding", rows: SPACE_ROWS_PADDING },
        ],
        web: [
          { group: "space", rows: [
            ["100","micro",2], ["300","inline",4],
            ["400","sub-group",8], ["500","group",12],
            ["600","related",16], ["800","section",40],
          ]},
          { group: "screen-padding", rows: [
            ["page","",16], ["side-sheet","",24],
            ["safe-area","",40], ["btn-text","",49],
            ["bottom-btn","",32],
          ]},
          { group: "padding", rows: SPACE_ROWS_PADDING },
        ],
      };

      const TYPE_FONT_FAMILY = [["Regular","Inter"],["Small","Inter"],["Large","Inter"]];

      const TYPE_SCALE = [
        ["400", 12,10,14, 20,16,24],
        ["500", 14,12,16, 22,16,24],
        ["600", 16,14,18, 24,20,28],
        ["700", 18,16,20, 28,24,31],
        ["900", 20,18,22, 32,28,32],
      ];

      const TYPE_WEIGHTS = [
        ["100",100,"Thin"],["200",200,"ExtraLight"],["300",300,"Light"],
        ["400",400,"Regular"],["500",500,"Medium"],["600",600,"SemiBold"],
        ["700",700,"Bold"],["800",800,"ExtraBold"],["900",900,"Black"],
      ];

      /* ─── STICKY NAV ─────────────────────────────────────────────────── */
      const NAV_TABS = [["home","Home"],["portfolio","Portfolio"],["resume","Resume"]];
      const navResetBtn = { appearance:"none", border:"none", background:"transparent", cursor:"pointer", fontFamily:'"Inter Tight", system-ui, sans-serif', padding:0, margin:0 };
      const GlobalNav = ({ active, onNavigate }) => {
        const isMobile = useIsMobile();
        const go = (t) => { if (t === "home") { window.location.href = "/"; return; } onNavigate ? onNavigate(t) : (window.location.href = (t === "resume" ? "resume.html" : t === "portfolio" ? "work.html" : "/")); };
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

      /* ─── HERO ───────────────────────────────────────────────────────── */
      const Hero = () => {
        const isMobile = useIsMobile();
        return (
        <section className="cs-hero">
          <div className="cs-hero-inner">
            <span className="cs-eyebrow">Tokens · Components · Cross-platform</span>
            <h1 className="cs-hero-title" data-hero-title>
              {split(<>One design system for iOS, Android and web.</>)}
            </h1>
            <p data-fade style={{ fontFamily: '"Inter Tight", system-ui, sans-serif', fontSize: "clamp(17px, 1.6vw, 21px)", lineHeight: 1.5, color: "rgba(27,32,30,0.75)", maxWidth: 680, margin: "20px 0 0" }}>Shared colors, type and components, in Figma and in code, with light and dark mode, so the product looks and works the same on every platform.</p>
            <div className="cs-hero-foot">
              <span className="cs-hero-rule" aria-hidden="true" />
              <p>Lead Product Designer · Moonware · 2025–26</p>
              <span className="cs-scroll">Scroll</span>
            </div>
            <div style={{ marginTop: isMobile ? 40 : 64 }}>
              {/* HERO IMAGE: the same iPad screen in light and dark mode, centered */}
              <figure style={{ margin: 0 }}>
                <div style={{ position: "relative", aspectRatio: "16 / 7" }}>
                  <img src="images/task+details.png" alt="Tasks and flight details on iPad, light mode" style={{ position: "absolute", left: "34%", top: 0, width: "52%" }} />
                  <img src="images/task-details.png" alt="Flight details on iPad, dark mode" style={{ position: "absolute", left: "14%", top: "14%", width: "52%" }} />
                </div>
              </figure>
            </div>
          </div>

          {/* Floating token cards, each drifting at its own speed */}
          <div className="cs-cards" style={{ display: "flex", justifyContent: "center", gap: 14, alignItems: "center", flexWrap: "wrap" }}>
            {[
              { tier: "Brand",    name: "Red/800",          val: "#561822",              swatch: "#561822",   rot: -6 },
              { tier: "Semantic", name: "surface.critical",  val: "→ Red/800 · dark",     swatch: "#561822",   rot:  3 },
              { tier: "Semantic", name: "surface.primary",   val: "→ HALO-Slate/D",       swatch: C.slateD,    rot: -2 },
              { tier: "Brand",    name: "HALO-Grey/100",     val: "#FAFAFA",              swatch: C.grey100,   rot:  5 },
              { tier: "Semantic", name: "content.primary",   val: "→ HALO-Slate/E · light",swatch: C.slateE,   rot: -4 },
              { tier: "Brand",    name: "Green/800",         val: "#205141",              swatch: "#205141",   rot:  2 },
            ].map((t, i) => (
              <div key={i} data-float={[0.5, 1.1, 0.7, 1.3, 0.6, 0.95][i]} style={{ background: "#fff", borderRadius: 14, padding: 18, width: 248, boxShadow: "0 6px 22px rgba(27,32,30,0.08)", transform: `rotate(${t.rot}deg)`, border: `1px solid ${C.rule}` }}>
                <div style={{ fontFamily: sans, fontSize: 9, letterSpacing: "0.18em", textTransform: "uppercase", color: t.tier === "Brand" ? C.coral : "#3F7BA4", fontWeight: 700, marginBottom: 8 }}>{t.tier} token</div>
                <div style={{ fontFamily: mono, fontSize: 12, color: C.ink, fontWeight: 600, marginBottom: 10 }}>{t.name}</div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <div style={{ width: 22, height: 22, borderRadius: 6, background: t.swatch, border: `1px solid ${C.rule}` }} />
                  <div style={{ fontFamily: mono, fontSize: 11, color: C.ink2 }}>{t.val}</div>
                </div>
              </div>
            ))}
          </div>
        </section>
        );
      };

      /* ─── 2. THE PROBLEM ───────────────────────────────────────────────── */
      const Overview = () => {
        const isMobile = useIsMobile();
        return (
          <section className="cs-statement" data-statement>
            <div className="cs-fill" aria-hidden="true" />
            <div className="cs-statement-inner">
              <STitle size={isMobile ? 44 : 88}>The <I>problem</I></STitle>
              <div className="cs-statement-cols">
                <Body size={19}>Moonware’s three platform teams each kept their own version of every component, color and font. Nothing matched across iOS, Android and web. And light mode kept getting pushed back.</Body>
                <Body size={19}>I designed one system all three could pull from: color, type and spacing tokens and 100+ components in Figma, followed by the AI tools we use, and shipped into the code.</Body>
              </div>
              <figure data-fade style={{ margin: isMobile ? "40px 0 0" : "64px 0 0" }}>
                <blockquote style={{ margin: 0, fontFamily: serif, fontWeight: 360, fontVariationSettings: '"SOFT" 60', fontSize: isMobile ? 28 : 44, lineHeight: 1.2, color: C.ink }}>“We had 30 different hex codes for one grey.”</blockquote>
                <figcaption style={{ fontFamily: sans, fontSize: 12, letterSpacing: "0.12em", textTransform: "uppercase", color: C.ink3, marginTop: 16 }}>Lead Web Engineer</figcaption>
              </figure>
            </div>
          </section>
        );
      };

      /* ─── 3. BUILT FOR ITS USERS ─────────────────────────────────────────── */
      const Users = () => {
        const isMobile = useIsMobile();
        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h)", maxWidth: 1280, margin: "0 auto" }}>
            <TwoCol
              left={<><Label>Who it’s for</Label><STitle size={isMobile ? 36 : 48}>Built for engineers to implement easily</STitle></>}
              right={<>
                <Body size={17}>Engineers on three platforms, who needed one source of truth with names that match how they build.</Body>
                <Body size={17}>Field crews, who need an app that’s easy to use in the real conditions of the ramp: bright sun and dim hangars (so light and dark modes) and gloved hands.</Body>
                <Body size={17}>Every decision in the system was made with both groups in mind.</Body>
              </>}
            />
          </section>
        );
      };

      /* ─── ARCHITECTURE ───────────────────────────────────────────────── */
      const Architecture = () => {
        const isMobile = useIsMobile();
        return (
        <section style={{ padding: "var(--pad-v) var(--pad-h)", maxWidth: 1280, margin: "0 auto" }}>
          <div style={{ marginBottom: 60 }}>
            <Label>Architecture</Label>
            <STitle size={48}>How the tokens are <I>structured</I></STitle>
            <div style={{ maxWidth: 720, marginTop: 16 }}>
              <Body size={17}>Brand tokens are the raw colors: our slate, grey, red, yellow, green and blue scales. Semantic tokens say what a color is for: alert background, body text, nav surface. Components only ever use semantic tokens, never brand colors. That one rule is why light mode could ship as a swap instead of a rebuild.</Body>
            </div>
          </div>

          <div data-fade style={{ background: C.card, borderRadius: 18, padding: isMobile ? "28px 20px" : "48px 40px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
            {isMobile ? (
              /* Mobile: each layer as a complete block — label then pills */
              <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
                {/* Brand block */}
                <div>
                  <div style={{ borderLeft: `3px solid ${C.coral}`, paddingLeft: 16, paddingTop: 8, paddingBottom: 8, marginBottom: 16 }}>
                    <div style={{ fontFamily: sans, fontSize: 10, letterSpacing: "0.18em", color: C.ink3, fontWeight: 600 }}>LAYER 01</div>
                    <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 30, color: C.coral, marginTop: 4 }}>Brand</div>
                    <div style={{ fontFamily: sans, fontSize: 12, color: C.ink2, marginTop: 8, lineHeight: 1.5 }}>Raw scales. The hex values themselves.</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[["Red/500","#CC3E52"],["Yellow/500","#E0AE0F"],["Green/500","#46AD85"],["Blue/500","#1779DA"],["HALO-Grey/100","#FAFAFA"],["HALO-Slate/D",C.slateD]].map(([name, hex]) => (
                      <div key={name} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", border: `1px solid ${C.rule}`, borderRadius: 8, background: "#fafafa" }}>
                        <div style={{ width: 18, height: 18, borderRadius: 4, background: hex, border: `1px solid ${C.rule}`, flexShrink: 0 }} />
                        <div style={{ fontFamily: mono, fontSize: 10, color: C.ink }}>{name}</div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Semantic block */}
                <div>
                  <div style={{ borderLeft: "3px solid #3F7BA4", paddingLeft: 16, paddingTop: 8, paddingBottom: 8, marginBottom: 16 }}>
                    <div style={{ fontFamily: sans, fontSize: 10, letterSpacing: "0.18em", color: C.ink3, fontWeight: 600 }}>LAYER 02</div>
                    <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 30, color: "#3F7BA4", marginTop: 4 }}>Semantic</div>
                    <div style={{ fontFamily: sans, fontSize: 12, color: C.ink2, marginTop: 8, lineHeight: 1.5 }}>Carries dark + light source. Names what the value does.</div>
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    {[
                      ["surface.primary",  C.slateD,  C.grey100],
                      ["surface.critical", "#561822",  "#F09AA2"],
                      ["surface.warning",  "#5E4B02",  "#FFF3C4"],
                      ["content.primary",  C.grey100,  C.slateE],
                      ["content.link",     "#8AC3F2",  "#17579E"],
                      ["border.focus",     "#4DA4EB",  "#1779DA"],
                    ].map(([name, dark, light]) => (
                      <div key={name} style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 8px", border: `1px solid ${C.rule}`, borderRadius: 8, background: "#fff" }}>
                        <div style={{ display: "flex" }}>
                          <div style={{ width: 12, height: 18, borderRadius: "4px 0 0 4px", background: dark }} />
                          <div style={{ width: 12, height: 18, borderRadius: "0 4px 4px 0", background: light }} />
                        </div>
                        <div style={{ fontFamily: mono, fontSize: 10, color: C.ink }}>{name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Desktop: 2-column grid — labels left, pills right */
              <div style={{ display: "grid", gridTemplateColumns: "200px 1fr", gap: 40, alignItems: "stretch" }}>
                <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-around", gap: 24 }}>
                  {[
                    ["01","Brand",   C.coral,  "Raw scales. The hex values themselves."],
                    ["02","Semantic","#3F7BA4","Carries dark + light source. Names what the value does."],
                  ].map(([n, label, color, sub]) => (
                    <div key={label} style={{ borderLeft: `3px solid ${color}`, paddingLeft: 16, paddingTop: 8, paddingBottom: 8 }}>
                      <div style={{ fontFamily: sans, fontSize: 10, letterSpacing: "0.18em", color: C.ink3, fontWeight: 600 }}>LAYER {n}</div>
                      <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 30, color, marginTop: 4 }}>{label}</div>
                      <div style={{ fontFamily: sans, fontSize: 12, color: C.ink2, marginTop: 8, lineHeight: 1.5 }}>{sub}</div>
                    </div>
                  ))}
                </div>
                <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: 22 }}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignContent: "flex-start" }}>
                    {[["Red/500","#CC3E52"],["Yellow/500","#E0AE0F"],["Green/500","#46AD85"],["Blue/500","#1779DA"],["HALO-Grey/100","#FAFAFA"],["HALO-Slate/D",C.slateD]].map(([name, hex]) => (
                      <div key={name} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", border: `1px solid ${C.rule}`, borderRadius: 8, background: "#fafafa" }}>
                        <div style={{ width: 18, height: 18, borderRadius: 4, background: hex, border: `1px solid ${C.rule}`, flexShrink: 0 }} />
                        <div style={{ fontFamily: mono, fontSize: 11, color: C.ink }}>{name}</div>
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignContent: "flex-start" }}>
                    {[
                      ["surface.primary",  C.slateD,  C.grey100],
                      ["surface.critical", "#561822",  "#F09AA2"],
                      ["surface.warning",  "#5E4B02",  "#FFF3C4"],
                      ["content.primary",  C.grey100,  C.slateE],
                      ["content.link",     "#8AC3F2",  "#17579E"],
                      ["border.focus",     "#4DA4EB",  "#1779DA"],
                    ].map(([name, dark, light]) => (
                      <div key={name} style={{ display: "flex", alignItems: "center", gap: 6, padding: "8px 12px", border: `1px solid ${C.rule}`, borderRadius: 8, background: "#fff" }}>
                        <div style={{ display: "flex" }}>
                          <div style={{ width: 12, height: 18, borderRadius: "4px 0 0 4px", background: dark }} />
                          <div style={{ width: 12, height: 18, borderRadius: "0 4px 4px 0", background: light }} />
                        </div>
                        <div style={{ fontFamily: mono, fontSize: 11, color: C.ink }}>{name}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginTop: 40, paddingTop: 28, borderTop: `1px solid ${C.rule}`, display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr 1fr", gap: 32 }}>
              {[
                ["Light mode is a swap.",  "Each semantic token holds two values, one per mode. Components never need to know which mode is on."],
                ["No platform drift.",     "Web, iOS and Android use the same token names, so they can’t quietly drift apart."],
                ["Built to extend.",       "A new accent or surface is one change at the brand layer. Everything above it follows."],
              ].map(([t, d]) => (
                <div key={t}>
                  <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 22, color: C.ink, marginBottom: 8 }}>{t}</div>
                  <div style={{ fontFamily: sans, fontSize: 14, color: C.ink2, lineHeight: 1.55 }}>{d}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
        );
      };

      /* ─── MODES ──────────────────────────────────────────────────────── */
      const MODE_PAIRS = [
        { label: "Map",           device: "iPad",   dark: "images/Map.png",                             light: "images/Map-LM.png" },
        { label: "Events",        device: "Mobile", dark: "images/Events-(mobile).png",                 light: "images/Events(mobile).png" },
        { label: "Chat",          device: "iPad",   dark: "images/Chat-1-1.png",                        light: "images/Chat-1-1-LM.png" },
        { label: "Map turnaround",device: "Mobile", dark: "images/Map-turnaround-(Mobile).png",         light: "images/Map-turnaround-(Mobile)-LM.png" },
        { label: "Task details",  device: "iPad",   dark: "images/task-details.png",                    light: "images/task+details-LM.png" },
        { label: "Task queue",    device: "Mobile", dark: "images/TaskQueue(Mobile).png",               light: "images/Task-Queue-(Mobile)-LM.png" },
      ];

      const Modes = () => {
        const [idx, setIdx] = useState(0);
        const [fade, setFade] = useState(true);
        const isMobile = useIsMobile();

        useEffect(() => {
          MODE_PAIRS.forEach(p => {
            [p.dark, p.light].forEach(src => { const img = new Image(); img.src = src; });
          });
        }, []);

        useEffect(() => {
          const advance = () => {
            setFade(false);
            setTimeout(() => {
              setIdx(i => (i + 1) % MODE_PAIRS.length);
              requestAnimationFrame(() => requestAnimationFrame(() => setFade(true)));
            }, 420);
          };
          const timer = setInterval(advance, 4000);
          return () => clearInterval(timer);
        }, []);

        const goTo = (i) => {
          setFade(false);
          setTimeout(() => {
            setIdx(i);
            requestAnimationFrame(() => requestAnimationFrame(() => setFade(true)));
          }, 420);
        };
        const pair = MODE_PAIRS[idx];

        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h) 80px", maxWidth: 1280, margin: "0 auto" }}>
            <div>
              <Label>Color modes</Label>
              <STitle size={48}>Light and dark <I>mode</I></STitle>
            </div>
            <div style={{ marginTop: 60 }}>
              {isMobile ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 16, opacity: fade ? 1 : 0, transition: "opacity 0.42s ease", willChange: "opacity" }}>
                  {[["Dark mode", pair.dark, false], ["Light mode", pair.light, true]].map(([label, src, isLight]) => (
                    <div key={label}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                        <div style={{ fontFamily: sans, fontSize: 11, letterSpacing: "0.18em", color: C.ink3, fontWeight: 600, textTransform: "uppercase" }}>{label}</div>
                        <div style={{ flex: 1, height: 1, background: C.rule }} />
                      </div>
                      <div data-media style={{ background: "#EBEDF0", borderRadius: 18, overflow: "hidden", border: isLight ? `1px solid ${C.rule}` : "none", display: "flex", alignItems: "center", justifyContent: "center", height: 260 }}>
                        <img src={src} alt={`${pair.label} ${label}`}
                          style={pair.device === 'iPad'
                            ? { width: "100%", height: "auto", maxHeight: "100%", display: "block", objectFit: "contain" }
                            : { height: "76%", width: "auto", display: "block" }
                          }
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, marginBottom: 12 }}>
                    {["Dark mode", "Light mode"].map((label) => (
                      <div key={label} style={{ display: "flex", alignItems: "center", gap: 10 }}>
                        <div style={{ fontFamily: sans, fontSize: 11, letterSpacing: "0.18em", color: C.ink3, fontWeight: 600, textTransform: "uppercase" }}>{label}</div>
                        <div style={{ flex: 1, height: 1, background: C.rule }} />
                      </div>
                    ))}
                  </div>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, opacity: fade ? 1 : 0, transition: "opacity 0.42s ease", willChange: "opacity" }}>
                    {[pair.dark, pair.light].map((src, si) => (
                      <div key={si} data-media style={{ background: "#EBEDF0", borderRadius: 18, overflow: "hidden", border: si === 1 ? `1px solid ${C.rule}` : "none", display: "flex", alignItems: "center", justifyContent: "center", height: 520 }}>
                        <img src={src} alt={si === 0 ? `${pair.label} dark` : `${pair.label} light`}
                          style={pair.device === 'iPad'
                            ? { width: "100%", height: "auto", maxHeight: "100%", display: "block", objectFit: "contain" }
                            : { height: "76%", width: "auto", display: "block" }
                          }
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 18 }}>
                <div style={{ fontFamily: sans, fontSize: 12, color: C.ink3 }}>{pair.label} · {pair.device}</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {MODE_PAIRS.map((_, i) => (
                    <button key={i} onClick={() => goTo(i)} style={{ width: i === idx ? 20 : 8, height: 8, borderRadius: 999, border: "none", background: i === idx ? C.coral : C.rule, cursor: "pointer", transition: "width 0.3s ease, background 0.3s ease", padding: 0 }} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      };

      /* ─── 5. KEY DECISIONS ──────────────────────────────────────────────── */
      // A handful of semantic tokens to show the dark/light pairing
      const SEMANTIC_EXAMPLES = [
        ["surface.primary",  "HALO-Slate/D", C.slateD,   "HALO-Grey/100", C.grey100],
        ["surface.critical", "Red/800",      "#561822",  "Red/300",       "#F09AA2"],
        ["surface.warning",  "Yellow/800",   "#5E4B02",  "Yellow/200",    "#FFF3C4"],
        ["content.primary",  "HALO-Grey/100",C.grey100,  "HALO-Slate/E",  C.slateE],
        ["content.link",     "Blue/300",     "#8AC3F2",  "Blue/700",      "#17579E"],
        ["border.focus",     "Blue/400",     "#4DA4EB",  "Blue/500",      "#1779DA"],
      ];

      const Swatch = ({ ref_, hex }) => (
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 18, height: 18, borderRadius: 4, background: hex, border: `1px solid ${C.rule}`, flexShrink: 0 }} />
          <span style={{ fontFamily: mono, fontSize: 12, color: C.ink }}>{ref_}</span>
        </div>
      );

      // The full semantic tables, shown only when someone asks for them
      const SemanticTables = () => {
        const isMobile = useIsMobile();
        return SEMANTIC_GROUPS.map((g) => (
          <div key={g.name} style={{ background: C.card, borderRadius: 14, marginTop: 16, overflow: "hidden", border: `1px solid ${C.rule}` }}>
            <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", padding: isMobile ? "16px" : "18px 28px", borderBottom: `1px solid ${C.rule}` }}>
              <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: 22, color: C.ink }}>{g.name}</div>
              <div style={{ fontFamily: sans, fontSize: 12, color: C.ink3, letterSpacing: "0.1em", textTransform: "uppercase" }}>{g.count} tokens</div>
            </div>
            <div style={{ overflowX: isMobile ? "auto" : "visible" }}>
              <div style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", padding: isMobile ? "10px 16px" : "12px 28px", borderBottom: `1px solid ${C.rule}`, fontFamily: sans, fontSize: 11, fontWeight: 600, letterSpacing: "0.12em", textTransform: "uppercase", color: C.ink3, minWidth: isMobile ? 480 : "auto" }}>
                <div>Name</div><div>Dark mode</div><div>Light mode</div>
              </div>
              {g.rows.map((row, i) => (
                <div key={row[0]} style={{ display: "grid", gridTemplateColumns: "1.4fr 1fr 1fr", padding: isMobile ? "10px 16px" : "12px 28px", alignItems: "center", borderBottom: i === g.rows.length - 1 ? "none" : `1px solid ${C.rule}`, minWidth: isMobile ? 480 : "auto" }}>
                  <div style={{ fontFamily: mono, fontSize: isMobile ? 11 : 13, color: C.ink }}>{row[0]}</div>
                  <Swatch ref_={row[1]} hex={row[2]} />
                  <Swatch ref_={row[3]} hex={row[4]} />
                </div>
              ))}
            </div>
          </div>
        ));
      };

      const ColorBlock = () => {
        const isMobile = useIsMobile();
        const [mode, setMode] = useState("dark");
        const [all, setAll] = useState(false);
        const ramps = [...BRAND_SCALES, ...BRAND_NEUTRALS];
        const pill = (on) => ({ padding: "6px 16px", borderRadius: 999, border: `1px solid ${on ? "#fff" : "rgba(255,255,255,0.2)"}`, background: on ? "#fff" : "transparent", color: on ? C.slateE : "rgba(255,255,255,0.75)", fontFamily: sans, fontSize: 12, fontWeight: 500, cursor: "pointer" });
        return (
          <div style={{ marginTop: 40 }}>
            <div data-arch data-swatches style={{ background: C.slateE, borderRadius: 18, padding: isMobile ? "24px 18px" : "36px 36px", color: "#fff", display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1.2fr 1fr", gap: isMobile ? 32 : 48 }}>
              <div>
                <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 14, marginBottom: 18 }}>Brand · six ramps</div>
                {ramps.map((r) => (
                  <div key={r.name} style={{ display: "grid", gridTemplateColumns: "84px 1fr", alignItems: "center", gap: 10, marginBottom: 10 }}>
                    <div style={{ fontFamily: sans, fontSize: 12, color: "rgba(255,255,255,0.8)" }}>{r.name.replace("HALO-", "")}</div>
                    <div style={{ display: "grid", gridTemplateColumns: `repeat(${r.stops.length}, 1fr)`, gap: 4 }}>
                      {r.stops.map(([n, hex]) => <div key={n} title={`${r.name}/${n} ${hex}`} style={{ background: hex, height: 20, borderRadius: 4, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.1)" }} />)}
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 18, gap: 12 }}>
                  <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 14 }}>Semantic · examples</div>
                  <div style={{ display: "flex", gap: 6 }}>
                    <button data-cursor="link" style={pill(mode === "dark")} onClick={() => setMode("dark")}>Dark</button>
                    <button data-cursor="link" style={pill(mode === "light")} onClick={() => setMode("light")}>Light</button>
                  </div>
                </div>
                {SEMANTIC_EXAMPLES.map(([name, dRef, dHex, lRef, lHex]) => (
                  <div key={name} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, padding: "9px 0", borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
                    <span style={{ fontFamily: mono, fontSize: 12, color: "rgba(255,255,255,0.9)" }}>{name}</span>
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <span style={{ fontFamily: mono, fontSize: 11, color: "rgba(255,255,255,0.5)" }}>{mode === "dark" ? dRef : lRef}</span>
                      <span style={{ width: 22, height: 22, borderRadius: 6, background: mode === "dark" ? dHex : lHex, border: "1px solid rgba(255,255,255,0.15)", transition: "background 0.3s" }} />
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <button data-cursor="link" onClick={() => setAll(!all)} style={{ marginTop: 16, padding: "10px 20px", borderRadius: 999, border: `1px solid ${C.rule}`, background: C.card, fontFamily: sans, fontSize: 14, color: C.ink, cursor: "pointer" }}>
              {all ? "Hide the full token tables" : "See all tokens"}
            </button>
            {all && <SemanticTables />}
          </div>
        );
      };

      const SpacingBlock = () => {
        const isMobile = useIsMobile();
        const plats = [["iPhone", SPACE_PLATFORMS.phone[0].rows], ["iPad", SPACE_PLATFORMS.ipad[0].rows], ["Web", SPACE_PLATFORMS.web[0].rows]];
        return (
          <div data-fade style={{ background: C.card, borderRadius: 18, border: `1px solid ${C.rule}`, padding: isMobile ? "22px 18px" : "28px 32px" }}>
            <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: 24, color: C.ink, marginBottom: 6 }}>Spacing</div>
            <div style={{ fontFamily: sans, fontSize: 14, color: C.ink2, marginBottom: 20, lineHeight: 1.5 }}>Named by how elements relate, with values tuned to each platform.</div>
            <div style={{ display: "grid", gridTemplateColumns: "92px repeat(3, 1fr)", gap: "8px 12px", alignItems: "center" }}>
              <div />
              {plats.map(([p]) => <div key={p} style={{ fontFamily: sans, fontSize: 11, letterSpacing: "0.1em", textTransform: "uppercase", color: C.ink3, fontWeight: 600 }}>{p}</div>)}
              {SPACE_ROWS_SPACE.map(([, name], r) => (
                <Fragment key={name}>
                  <div style={{ fontFamily: mono, fontSize: 12, color: C.ink }}>{name}</div>
                  {plats.map(([p, rows]) => (
                    <div key={p} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <div style={{ width: rows[r][2] * 1.5, height: 6, background: C.coral, borderRadius: 3 }} />
                      <span style={{ fontFamily: mono, fontSize: 11, color: C.ink2 }}>{rows[r][2]}</span>
                    </div>
                  ))}
                </Fragment>
              ))}
            </div>
          </div>
        );
      };

      const TypeBlock = () => {
        const isMobile = useIsMobile();
        const layers = [["600", "title-medium"], ["500", "button-medium"], ["400", "description-small"]];
        return (
          <div data-fade style={{ background: C.card, borderRadius: 18, border: `1px solid ${C.rule}`, padding: isMobile ? "22px 18px" : "28px 32px" }}>
            <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: 24, color: C.ink, marginBottom: 6 }}>Typography</div>
            <div style={{ fontFamily: sans, fontSize: 14, color: C.ink2, marginBottom: 20, lineHeight: 1.5 }}>Three size layers, tested at small and large system font sizes.</div>
            {layers.map(([tok, name]) => {
              const row = TYPE_SCALE.find((t) => t[0] === tok);
              return (
                <div key={tok} style={{ display: "grid", gridTemplateColumns: "1fr auto", alignItems: "baseline", gap: 12, padding: "12px 0", borderTop: `1px solid ${C.rule}` }}>
                  <div style={{ fontFamily: sans, fontSize: row[1], lineHeight: `${row[4]}px`, fontWeight: tok === "600" ? 600 : 500, color: C.ink, whiteSpace: "nowrap" }}>{name}</div>
                  <div style={{ fontFamily: mono, fontSize: 11, color: C.ink3, whiteSpace: "nowrap" }}>S {row[2]} · R {row[1]} · L {row[3]}</div>
                </div>
              );
            })}
          </div>
        );
      };

      const Decisions = () => {
        const isMobile = useIsMobile();
        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h) 100px", maxWidth: 1280, margin: "0 auto" }}>
            <TwoCol
              left={<><Label>Key decision</Label><STitle size={isMobile ? 36 : 48}>Every style reads from a <I>semantic</I> variable, never a raw value.</STitle></>}
              right={<Body size={17}>That’s what keeps three platforms in sync and makes new modes possible.</Body>}
            />
            <ColorBlock />
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 14 : 20, marginTop: 20 }}>
              <SpacingBlock />
              <TypeBlock />
            </div>
          </section>
        );
      };

      /* ─── COMPONENT LIBRARY ──────────────────────────────────────────── */
      const P = {
        bg:    "#10141C",
        card:  "#1B2230",
        ink:   "rgba(255,255,255,0.92)",
        ink2:  "rgba(255,255,255,0.5)",
        ink3:  "rgba(255,255,255,0.22)",
        rule:  "rgba(255,255,255,0.07)",
        coral: "#1779DA",
        blue:  "#6FA8D6",
        green: "#5FBE97",
        amber: "#E0AE0F",
        red:   "#E56A77",
      };

      const CompCard = ({ name, token, tokenColor, children, fullWidth, minHeight }) => (
        <div style={{ background: P.card, borderRadius: 12, overflow: "hidden", display: "flex", flexDirection: "column" }}>
          <div style={{ flex: 1, padding: "20px 20px 16px", display: "flex", alignItems: "center", justifyContent: "center", minHeight: minHeight ?? (fullWidth ? 140 : 190) }}>
            {children}
          </div>
          <div style={{ padding: "12px 16px", borderTop: `1px solid ${P.rule}` }}>
            <div style={{ fontFamily: sans, fontSize: 12, fontWeight: 600, color: P.ink, marginBottom: 3 }}>{name}</div>
            <div style={{ fontFamily: mono, fontSize: 10, color: tokenColor || P.ink2 }}>{token}</div>
          </div>
        </div>
      );

      const SecHead = ({ num, cat, desc }) => (
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "11px 16px", borderRadius: 8, background: "rgba(255,255,255,0.04)", marginBottom: 12 }}>
          <span style={{ width: 7, height: 7, borderRadius: "50%", background: P.coral, flexShrink: 0 }} />
          <span style={{ fontFamily: mono, fontSize: 10, color: P.ink2, letterSpacing: "0.14em" }}>{num} · {cat}</span>
          <span style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 15, color: P.ink, marginLeft: 2 }}>{desc}</span>
        </div>
      );

      const Library = () => {
        const isMobile = useIsMobile();
        const row = [
          ["Status icons", "images/Task-status.svg"],
          ["Button states", "images/Button.svg"],
          ["Flight card", "images/Flight-card-lead.svg"],
          ["Event status tag", "images/Tag-eventstatus.svg"],
        ];
        return (
        <section style={{ padding: "var(--pad-v) var(--pad-h) 80px", maxWidth: 1280, margin: "0 auto" }}>
          <Label>Components</Label>
          <STitle size={isMobile ? 36 : 48}>100+ components, all built on the same system.</STitle>
          <div data-arch style={{ marginTop: 40, background: P.bg, borderRadius: 18, padding: isMobile ? 14 : 20, display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: 12 }}>
            {row.map(([name, src]) => (
              <CompCard key={name} name={name} minHeight={isMobile ? 130 : 170}>
                <img src={src} alt={name} style={{ maxHeight: isMobile ? 110 : 150, maxWidth: "100%", objectFit: "contain" }} />
              </CompCard>
            ))}
          </div>
          <div style={{ fontFamily: sans, fontSize: 14, color: C.ink2, marginTop: 14 }}>A sample from the live product. Each one reads only semantic tokens and is designed through every state.</div>
        </section>
        );
      };

      /* ─── 8. TEACHING THE SYSTEM TO AI ────────────────────────────────── */
      const SKILLS = ["Color", "Typography", "Spacing", "Buttons", "Cards", "Headers", "Navigation", "Icons", "Progress", "UI components"];
      const RULES = [
        "Never hard-code a color. Every color is a semantic token.",
        "Primary text never sits on a critical surface. Use the matching ‘on-critical’ content token.",
        "Header buttons get a 44px tap target, even when the icon is 24px.",
      ];
      const TeachingAI = () => {
        const isMobile = useIsMobile();
        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h) 100px", maxWidth: 1280, margin: "0 auto" }}>
            <TwoCol
              left={<><Label>Teaching the system to AI</Label><STitle size={isMobile ? 36 : 48}>Teaching the system to <I>AI tools</I></STitle></>}
              right={<>
                <Body size={17}>I turned the system into Claude skills (color, typography, spacing, buttons, cards, headers, navigation, icons, progress and UI components) so every prototype follows the same rules.</Body>
                <Body size={17}>I taught the typography rules to our company’s AI tools using real screens, checked their choices across every mobile screen, and turned it into a reusable script engineers use in their own AI workflows.</Body>
              </>}
            />
            <div data-fade style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 40 }}>
              {SKILLS.map((k) => <span key={k} style={{ fontFamily: mono, fontSize: 12, color: C.ink, padding: "6px 12px", borderRadius: 999, border: `1px solid ${C.rule}`, background: C.card }}>{k}</span>)}
            </div>
            <div data-slide style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: isMobile ? 14 : 20, marginTop: 24 }}>
              {RULES.map((r) => (
                <div key={r} style={{ background: C.slateE, color: "#E7ECF3", borderRadius: 18, padding: "24px 24px" }}>
                  <div style={{ fontFamily: mono, fontSize: 10, letterSpacing: "0.16em", textTransform: "uppercase", color: "#8B7CFF", marginBottom: 12 }}>Rule from a skill</div>
                  <div style={{ fontFamily: serif, fontWeight: 360, fontVariationSettings: '"SOFT" 60', fontSize: 20, lineHeight: 1.35 }}>“{r}”</div>
                </div>
              ))}
            </div>
            <div style={{ marginTop: isMobile ? 32 : 48 }}>
              <Proto src="images/protos/web-typography.jpg" alt="The HALO Web Typography package" caption="For web, I packaged the type system so engineers and AI tools apply it the same way: 16 named text styles in two layers, with docs for every component." />
            </div>
          </section>
        );
      };

      /* ─── 10. SHIPPING IT MYSELF ────────────────────────────────────────── */
      const Shipping = () => {
        const isMobile = useIsMobile();
        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h) 100px", maxWidth: 1280, margin: "0 auto" }}>
            <TwoCol
              left={<><Label>Shipping it</Label><STitle size={isMobile ? 36 : 52}>Built into the <I>codebase</I></STitle></>}
              right={<>
                <Body size={17}>I moved the web app onto the color and font variables myself, and added consistent hover and selected states.</Body>
                <Body size={17}>On mobile, engineers adopted the system through documentation I created for every foundation: color, typography, and spacing. I also built a script that reads directly from Figma and automatically syncs color variables, eliminating manual updates for engineers.</Body>
              </>}
            />
            <div style={{ marginTop: 48 }}>
              <Proto ai={false} maxWidth={1100} src="images/hds-variables-audit.webp" alt="The web dashboard with each text style and color labeled with its variable, and an audit panel counting them"
                caption="The web dashboard on the variables. An audit view labels every text style and color with the variable it uses: 1,056 text nodes, 11 type styles, 18 color variables, 0 raw hex codes." />
            </div>
          </section>
        );
      };

      /* ─── 11. IMPACT ─────────────────────────────────────────────────────── */
      const Adoption = () => {
        const isMobile = useIsMobile();
        return (
        <section style={{ padding: "var(--pad-v) var(--pad-h) 100px", maxWidth: 1280, margin: "0 auto" }}>
          <STitle size={48}>Impact</STitle>
          <div style={{ marginTop: 48, display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 14 : 24 }}>
            {[
              "The official design system, used company wide",
              "Consistent design across iOS, Android and web",
            ].map((t) => (
              <div key={t} data-fade style={{ background: C.card, borderRadius: 18, padding: isMobile ? "24px 20px" : 36, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                <div style={{ fontFamily: serif, fontWeight: 360, fontVariationSettings: '"SOFT" 60', fontSize: isMobile ? 26 : 34, color: C.ink, lineHeight: 1.2 }}>{t}</div>
              </div>
            ))}
          </div>

          <div data-fade style={{ marginTop: 80, maxWidth: 880 }}>
            <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: 56, color: C.coral, lineHeight: 0.5, marginBottom: 12 }}>"</div>
            <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: isMobile ? 22 : 28, color: C.ink, lineHeight: 1.35, marginBottom: 14 }}>Changing a color used to mean hunting through every file. Now it’s one variable, and if it’s not a variable, it’s wrong.</div>
            <div style={{ fontFamily: sans, fontSize: 12, color: C.ink3, letterSpacing: "0.1em", textTransform: "uppercase" }}>iOS Lead Engineer</div>
          </div>
        </section>
        );
      };

      /* ─── 12. WHAT'S NEXT ────────────────────────────────────────────────── */
      const WhatsNext = () => (
        <section style={{ padding: "0 var(--pad-h) 80px", maxWidth: 1280, margin: "0 auto" }}>
          <Label>What’s next</Label>
          <Body size={17}>Next: bringing spacing and corner radius to web. Both are already in place on mobile.</Body>
        </section>
      );

      /* ─── PREV / NEXT ────────────────────────────────────────────────── */
      const NextUp = () => (
        <section style={{ padding: "var(--pad-v) var(--pad-h) 80px", maxWidth: 1280, margin: "0 auto" }}>
          <Rule />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, paddingTop: 48 }}>
            <a href="operations-control-center.html" data-cursor="link" style={{ textDecoration: "none", color: "inherit" }}>
              <Label>← Previous</Label>
              <div style={{ fontFamily: serif, fontStyle: "normal", fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.ink, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>Operations Control Center</div>
            </a>
            <a href="japan-airlines-field-app.html" data-cursor="link" style={{ textDecoration: "none", color: "inherit", textAlign: "right" }}>
              <Label>Next case study →</Label>
              <div style={{ fontFamily: serif, fontStyle: "normal", fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.coral, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>Japan Airlines Field App</div>
            </a>
          </div>
        </section>
      );

      /* ─── FOOTER ─────────────────────────────────────────────────────── */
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

      /* ─── PAGE ───────────────────────────────────────────────────────── */
      const CaseStudy2 = () => {
        const containerRef = useRef(null);
        const [showTop, setShowTop] = useState(false);
        const [isMobile, setIsMobile] = useState(window.innerWidth < 680);
        const [isLandscape, setIsLandscape] = useState(window.innerWidth >= 680 && window.innerWidth < 1024);

        useEffect(() => {
          const onScroll = () => setShowTop(window.scrollY > 400);
          window.addEventListener("scroll", onScroll, { passive: true });
          return () => window.removeEventListener("scroll", onScroll);
        }, []);

        useEffect(() => {
          const fn = () => {
            setIsMobile(window.innerWidth < 680);
            setIsLandscape(window.innerWidth >= 680 && window.innerWidth < 1024);
          };
          window.addEventListener("resize", fn);
          return () => window.removeEventListener("resize", fn);
        }, []);

        return (
          <MobileCtx.Provider value={isMobile}><LandscapeCtx.Provider value={isLandscape}>
          <main style={{ position: "relative", overflowX: "clip" }}>
          <div ref={containerRef} className="f-page" style={{ background: C.bg, color: C.ink, position: "relative" }}>
            <GlobalNav onNavigate={(t) => { window.location.href = t === "home" ? "/" : (t === "resume" ? "resume.html" : t === "portfolio" ? "work.html" : "/"); }} />
            <Hero />
            <Overview />
            <Approach />
            <Users />
            <Architecture />
            <Decisions />
            <Modes />
            <Library />
            <TeachingAI />
            <Shipping />
            <Adoption />
            <WhatsNext />
            <NextUp />
            <Footer />

            {showTop && (
              <button data-cursor="link" onClick={() => (window.CSMotion && window.CSMotion.lenis ? window.CSMotion.lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
                style={{ position: "fixed", bottom: 24, right: 24, width: 44, height: 44, borderRadius: "50%", background: "#fff", border: `1px solid ${C.rule}`, cursor: "pointer", fontFamily: sans, fontSize: 18, color: C.ink, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
                ↑
              </button>
            )}
          </div>
          </main>
          </LandscapeCtx.Provider></MobileCtx.Provider>
        );
      };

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
  return <PasswordGate><CaseStudy2 /></PasswordGate>;
}

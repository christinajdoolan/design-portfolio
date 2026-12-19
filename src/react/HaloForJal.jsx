// HaloForJal: moved from japan-airlines-field-app.html. Astro prepares this ahead of time, so the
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
        brand:     "#1779DA",
        brandSoft: "#DCEEFF",
      };
      const sans  = '"Inter Tight", system-ui, sans-serif';
      const serif = '"Newsreader", Georgia, serif';

      /* ─── ORB V2 ─────────────────────────────────────────────────────── */
      const OrbV2 = ({ containerRef, themeColor = "#1779DA", scrollProgress = 0 }) => {
        const orbRef = useRef(null);
        const rafRef = useRef(null);
        const targetRef  = useRef({ x: 0.5, y: 0.5 });
        const currentRef = useRef({ x: 0.5, y: 0.4 });
        const tRef = useRef(0);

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
            const t = tRef.current;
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
          <div ref={orbRef} style={{
            position: "absolute", left: "50%", top: "50%",
            width: size, height: size,
            marginLeft: -size / 2, marginTop: -size / 2,
            borderRadius: "50%",
            background: gradient,
            filter: "blur(40px) saturate(1.15)",
            opacity: 0.63,
            pointerEvents: "none",
            willChange: "transform, background",
            mixBlendMode: "multiply",
            transition: "background 1.2s ease, width 1s ease, height 1s ease, margin 1s ease",
          }} />
        );
      };

      /* ─── COLOR CURSOR ───────────────────────────────────────────────── */
      /* ─── COLOR CURSOR (commented out — revisit later) ─────────────────
      const ColorCursor = ({ containerRef }) => {
        const [pos,     setPos]     = useState({ x: -200, y: -200 });
        const [variant, setVariant] = useState("default");
        const [visible, setVisible] = useState(false);

        useEffect(() => {
          const el = containerRef?.current;
          if (!el) return;
          const onMove = (e) => {
            const r = el.getBoundingClientRect();
            setPos({ x: e.clientX - r.left, y: e.clientY - r.top });
            setVisible(true);
            let t = e.target; let v = "default";
            while (t && t !== el) {
              if (t.dataset?.cursor) { v = t.dataset.cursor; break; }
              t = t.parentElement;
            }
            setVariant(v);
          };
          const onLeave = () => setVisible(false);
          el.addEventListener("mousemove", onMove);
          el.addEventListener("mouseleave", onLeave);
          return () => { el.removeEventListener("mousemove", onMove); el.removeEventListener("mouseleave", onLeave); };
        }, [containerRef]);

        const variants = {
          default: { size: 16,  color: "#43604F", blend: "normal",    label: null },
          art:     { size: 28,  color: "#FFFFFF", blend: "difference", label: null },
          footer:  { size: 60,  color: "#43604F", blend: "normal",     label: "✶" },
          link:    { size: 36,  color: "#43604F", blend: "normal",     label: null },
        };
        const v = variants[variant] || variants.default;

        return (
          <div style={{
            position: "fixed",
            left: pos.x, top: pos.y,
            width: v.size, height: v.size,
            marginLeft: -v.size / 2, marginTop: -v.size / 2,
            borderRadius: "50%", background: v.color,
            mixBlendMode: v.blend,
            pointerEvents: "none", zIndex: 9999,
            transition: "width .25s cubic-bezier(.2,.9,.2,1), height .25s cubic-bezier(.2,.9,.2,1), margin .25s cubic-bezier(.2,.9,.2,1), background .25s, opacity .2s",
            opacity: visible ? 1 : 0,
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontFamily: sans, fontSize: 11, fontWeight: 600,
            letterSpacing: "0.14em", textTransform: "uppercase",
          }}>
            {v.label}
          </div>
        );
      };
      ─── END COLOR CURSOR ─────────────────────────────────────────────── */

      /* ─── REUSABLE PRIMITIVES ────────────────────────────────────────── */
      const I = ({ children }) => <span>{children}</span>; // was a green highlight on one word; kept plain
      // Wraps each word so it can rise out of a mask (same as the home page)
      const split = (node) => {
        if (typeof node === "string") return node.split(/(\s+)/).map((part, i) => (!part || /^\s+$/.test(part)) ? part : <span className="w" key={i}><span>{part}</span></span>);
        if (Array.isArray(node)) return node.map(split);
        if (React.isValidElement(node) && node.props.children != null) return React.cloneElement(node, {}, React.Children.map(node.props.children, split));
        return node;
      };

      const Label = ({ children, color = C.coral }) => (
        <div style={{ fontFamily: sans, fontSize: 11, letterSpacing: "0.18em", textTransform: "uppercase", color, fontWeight: 600, marginBottom: 14 }}>{children}</div>
      );

      const SectionTitle = ({ children, italic = false, size = 56 }) => (
        <h2 data-reveal style={{ fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: size, lineHeight: 1.04, letterSpacing: "-0.02em", color: C.ink, margin: 0 }}>{split(children)}</h2>
      );

      const Body = ({ children, size = 17, color = C.ink2 }) => (
        <p data-fade style={{ fontFamily: sans, fontSize: size, lineHeight: 1.6, color, margin: "0 0 16px" }}>{children}</p>
      );

      const Rule = () => <div className="cs-rule" />;

      // IMAGE SLOT: a dashed frame with a caption saying what goes there.
      // Give it a src once the picture exists and it becomes a normal image.
      const Slot = ({ src, caption, ratio = "16 / 9" }) => (
        <figure data-fade style={{ margin: 0 }}>
          {src ? (
            <img src={src} alt={caption} style={{ width: "100%", display: "block", borderRadius: 18 }} />
          ) : (
            <div aria-label={caption} role="img" style={{ aspectRatio: ratio, borderRadius: 18, border: "1.5px dashed rgba(67,96,79,0.35)", background: C.coralSoft, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
              <div style={{ fontFamily: sans, fontSize: 14, lineHeight: 1.5, color: C.ink2, textAlign: "center", maxWidth: 440 }}>{caption}</div>
            </div>
          )}
        </figure>
      );

      const TwoCol = ({ left, right, gap = 80 }) => {
        const isMobile = useIsMobile();
        return (
          <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "35fr 60fr", gap: isMobile ? 28 : gap }}>
            <div>{left}</div>
            <div>{right}</div>
          </div>
        );
      };

      /* ─── IPAD FRAME ─────────────────────────────────────────────────── */
      const IPad = ({ children, label, style = {}, screenBg = "#fff" }) => (
        <div style={{ width: "100%", ...style }}>
          <div style={{ aspectRatio: "4 / 3", borderRadius: 22, border: `2px solid ${C.ink}`, background: "#0A0E1A", padding: 10, position: "relative", boxShadow: "0 4px 20px rgba(10,14,26,0.08)" }}>
            <div style={{ position: "absolute", inset: 10, borderRadius: 14, background: screenBg, overflow: "hidden" }}>
              {/* Status bar */}
              <div style={{ height: 22, display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 14px", fontFamily: sans, fontSize: 9, color: C.ink, fontWeight: 600, letterSpacing: "0.04em" }}>
                <span>09:41 · HND</span>
                <span style={{ display: "flex", gap: 6, alignItems: "center" }}>
                  <span>5G</span><span>·</span>
                  <span style={{ display: "inline-block", width: 18, height: 8, border: `1px solid ${C.ink}`, borderRadius: 2, position: "relative" }}>
                    <span style={{ position: "absolute", inset: 1, right: 6, background: C.ink, borderRadius: 1 }} />
                  </span>
                </span>
              </div>
              <div style={{ position: "absolute", inset: "22px 0 0 0" }}>{children}</div>
            </div>
          </div>
          {label && (
            <div style={{ fontFamily: sans, fontSize: 10, letterSpacing: "0.14em", textTransform: "uppercase", color: C.ink3, textAlign: "center", marginTop: 10 }}>{label}</div>
          )}
        </div>
      );

      /* ─── RAMP OPS SCREEN MOCK ───────────────────────────────────────── */
      const RampOpsScreen = ({ variant = "task", light = true }) => {
        const bg      = light ? "#F8F6F1" : "#0F121C";
        const surface = light ? "#FFFFFF"  : "#181C28";
        const text    = light ? C.ink      : "#F5F3EE";
        const subtext = light ? C.ink3     : "rgba(245,243,238,0.55)";
        const ruleC   = light ? C.rule     : "rgba(255,255,255,0.08)";

        if (variant === "nav") {
          return (
            <div style={{ width: "100%", height: "100%", background: bg, display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", gap: 4, padding: "10px 14px", borderBottom: `1px solid ${ruleC}`, alignItems: "center" }}>
                <div style={{ width: 18, height: 18, borderRadius: 4, background: C.brand }} />
                {["Shift", "Flights", "Crew", "Tasks", "Equip."].map((t, i) => (
                  <div key={t} style={{ fontFamily: sans, fontSize: 9, fontWeight: 600, color: i === 2 ? "#fff" : text, background: i === 2 ? C.ink : "transparent", padding: "4px 9px", borderRadius: 999, letterSpacing: "0.02em" }}>{t}</div>
                ))}
                <div style={{ marginLeft: "auto", display: "flex", gap: 6, alignItems: "center" }}>
                  <div style={{ width: 6, height: 6, borderRadius: 999, background: "#2E7B4E" }} />
                  <span style={{ fontFamily: sans, fontSize: 8, color: subtext, letterSpacing: "0.08em" }}>RADIO 7 · LIVE</span>
                </div>
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "120px 1fr 130px", gap: 0, flex: 1 }}>
                <div style={{ borderRight: `1px solid ${ruleC}`, padding: "10px 8px" }}>
                  {["LM K. Sato", "Crew of 8", "Bay 18 · 21 · 24"].map((s, i) => (
                    <div key={s} style={{ fontFamily: sans, fontSize: 8, color: i === 0 ? text : subtext, fontWeight: i === 0 ? 700 : 500, marginBottom: 6, lineHeight: 1.4 }}>{s}</div>
                  ))}
                  <div style={{ marginTop: 10, fontFamily: sans, fontSize: 7, color: subtext, letterSpacing: "0.14em" }}>CREW</div>
                  {["Tanaka", "Suzuki", "Watanabe", "Ito"].map((n, i) => (
                    <div key={n} style={{ display: "flex", alignItems: "center", gap: 4, marginTop: 4 }}>
                      <div style={{ width: 12, height: 12, borderRadius: 999, background: i === 1 ? "#FFE3CC" : ruleC, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 6, color: text, fontWeight: 700 }}>{n[0]}</div>
                      <div style={{ fontFamily: sans, fontSize: 7, color: text }}>{n}</div>
                      {i === 1 && <div style={{ marginLeft: "auto", width: 5, height: 5, borderRadius: 999, background: C.brand }} />}
                    </div>
                  ))}
                </div>
                <div style={{ padding: "10px 12px", overflow: "hidden" }}>
                  {[
                    { code: "NH204", time: "09:18 → 10:05", bay: "Bay 18", state: "OFFBLOCK · 18m",    warn: false, due: "Pushback 09:36" },
                    { code: "NH872", time: "09:42 → 11:20", bay: "Bay 21", state: "Fueling 02:14",     warn: false, due: "Bag offload due" },
                    { code: "NH318", time: "10:05 → 12:40", bay: "Bay 24", state: "Crew unassigned",   warn: true,  due: "Action required" },
                    { code: "NH426", time: "10:30 → 13:15", bay: "Bay 18", state: "Tentative",         warn: false, due: "Holds until 09:55" },
                  ].map((t) => (
                    <div key={t.code} style={{ background: surface, border: `1px solid ${t.warn ? C.brand : ruleC}`, borderRadius: 8, padding: "8px 10px", marginBottom: 6, display: "grid", gridTemplateColumns: "44px 1fr 90px 60px", alignItems: "center", gap: 8 }}>
                      <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 11, color: text, letterSpacing: "-0.01em" }}>{t.code}</div>
                      <div>
                        <div style={{ fontFamily: sans, fontSize: 8, color: subtext, fontVariantNumeric: "tabular-nums" }}>{t.time}</div>
                        <div style={{ fontFamily: sans, fontSize: 8, color: text, fontWeight: 600, marginTop: 2 }}>{t.bay}</div>
                      </div>
                      <div style={{ fontFamily: sans, fontSize: 8, color: t.warn ? C.brand : text, fontWeight: 600 }}>{t.state}</div>
                      <div style={{ fontFamily: sans, fontSize: 7, color: subtext, fontVariantNumeric: "tabular-nums", textAlign: "right" }}>{t.due}</div>
                    </div>
                  ))}
                </div>
                <div style={{ borderLeft: `1px solid ${ruleC}`, padding: "10px 8px" }}>
                  <div style={{ fontFamily: sans, fontSize: 7, color: subtext, letterSpacing: "0.14em" }}>NEXT UP</div>
                  <div style={{ fontFamily: sans, fontSize: 10, fontWeight: 700, color: text, marginTop: 6 }}>09:36</div>
                  <div style={{ fontFamily: sans, fontSize: 8, color: subtext }}>Pushback NH204</div>
                  <button style={{ marginTop: 10, width: "100%", background: C.brand, color: "#fff", border: "none", padding: "8px 6px", borderRadius: 6, fontFamily: sans, fontSize: 9, fontWeight: 700, letterSpacing: "0.04em", cursor: "none" }}>ACKNOWLEDGE</button>
                  <div style={{ marginTop: 10, fontFamily: sans, fontSize: 7, color: subtext, letterSpacing: "0.14em" }}>BATTERY</div>
                  <div style={{ marginTop: 4, fontFamily: sans, fontSize: 11, fontWeight: 700, color: text, fontVariantNumeric: "tabular-nums" }}>74%</div>
                </div>
              </div>
            </div>
          );
        }

        // task / shift view
        return (
          <div style={{ width: "100%", height: "100%", background: bg, display: "flex", flexDirection: "column" }}>
            <div style={{ display: "flex", gap: 4, padding: "10px 14px", borderBottom: `1px solid ${ruleC}`, alignItems: "center" }}>
              <div style={{ width: 18, height: 18, borderRadius: 4, background: C.brand }} />
              {["Shift", "Flights", "Crew", "Tasks", "Equip."].map((t, i) => (
                <div key={t} style={{ fontFamily: sans, fontSize: 9, fontWeight: 600, color: i === 3 ? "#fff" : text, background: i === 3 ? C.ink : "transparent", padding: "4px 9px", borderRadius: 999 }}>{t}</div>
              ))}
              <div style={{ marginLeft: "auto", fontFamily: sans, fontSize: 8, color: subtext, letterSpacing: "0.08em" }}>SHIFT 06:00–18:00 · LM K. SATO</div>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 220px", flex: 1 }}>
              <div style={{ padding: "10px 14px", overflow: "hidden" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginBottom: 8 }}>
                  <div>
                    <div style={{ fontFamily: sans, fontSize: 8, color: subtext, letterSpacing: "0.14em" }}>NH204 · BAY 18 · A350-900</div>
                    <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 16, color: text, letterSpacing: "-0.02em", marginTop: 2 }}>Turnaround · 18 min to pushback</div>
                  </div>
                  <div style={{ fontFamily: sans, fontSize: 9, fontWeight: 700, color: C.brand, padding: "3px 8px", border: `1px solid ${C.brand}`, borderRadius: 999, letterSpacing: "0.08em" }}>OFFBLOCK</div>
                </div>
                {/* progress bar */}
                <div style={{ height: 8, borderRadius: 4, background: ruleC, position: "relative", marginBottom: 12 }}>
                  <div style={{ position: "absolute", inset: 0, width: "62%", background: C.brand, borderRadius: 4 }} />
                  <div style={{ position: "absolute", left: "62%", top: -3, width: 14, height: 14, borderRadius: 999, background: "#fff", border: `2px solid ${C.brand}` }} />
                </div>
                {[
                  { t: "Walk-around", time: "08:58",         state: "Confirmed",         by: "Tanaka",    done: true  },
                  { t: "Fueling",     time: "09:02 — 09:24", state: "In progress · 02:14", by: "Suzuki",  active: true },
                  { t: "Bag offload", time: "09:08",         state: "Awaiting ack",      by: "Watanabe",  warn: true  },
                  { t: "Catering",    time: "09:14",         state: "On-time",           by: "Ito"                    },
                ].map((row, i) => (
                  <div key={i} style={{ display: "grid", gridTemplateColumns: "16px 1fr 110px 60px", gap: 8, alignItems: "center", background: row.active ? (light ? "#EEF5FF" : "rgba(23,121,218,0.12)") : surface, border: `1px solid ${row.warn ? C.brand : ruleC}`, borderRadius: 8, padding: "8px 10px", marginBottom: 5 }}>
                    <div style={{ width: 14, height: 14, borderRadius: 4, border: `2px solid ${row.done ? "#2E7B4E" : row.warn ? C.brand : subtext}`, background: row.done ? "#2E7B4E" : "transparent", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 8, fontWeight: 800 }}>{row.done ? "✓" : ""}</div>
                    <div>
                      <div style={{ fontFamily: sans, fontSize: 10, fontWeight: 700, color: text }}>{row.t}</div>
                      <div style={{ fontFamily: sans, fontSize: 8, color: subtext, fontVariantNumeric: "tabular-nums", marginTop: 1 }}>{row.time}</div>
                    </div>
                    <div style={{ fontFamily: sans, fontSize: 9, color: row.warn ? C.brand : text, fontWeight: 600 }}>{row.state}</div>
                    <div style={{ fontFamily: sans, fontSize: 8, color: subtext, textAlign: "right" }}>{row.by}</div>
                  </div>
                ))}
              </div>
              <div style={{ borderLeft: `1px solid ${ruleC}`, padding: "10px 12px" }}>
                <div style={{ fontFamily: sans, fontSize: 7, color: subtext, letterSpacing: "0.14em" }}>UPCOMING · UNCONFIRMED</div>
                {[["09:42","NH872 · fuel"],["10:05","NH318 · tow"],["10:30","NH426 · bag load"]].map(([t, l]) => (
                  <div key={t} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: `1px dashed ${ruleC}` }}>
                    <div style={{ fontFamily: sans, fontSize: 9, color: text, fontWeight: 700, fontVariantNumeric: "tabular-nums" }}>{t}</div>
                    <div style={{ fontFamily: sans, fontSize: 8, color: subtext }}>{l}</div>
                  </div>
                ))}
                <div style={{ marginTop: 14, fontFamily: sans, fontSize: 7, color: subtext, letterSpacing: "0.14em" }}>BREAK</div>
                <div style={{ marginTop: 4, fontFamily: sans, fontSize: 11, fontWeight: 700, color: text, fontVariantNumeric: "tabular-nums" }}>11:15 — 11:45</div>
                <button style={{ marginTop: 14, width: "100%", background: C.ink, color: "#fff", border: "none", padding: "10px 8px", borderRadius: 8, fontFamily: sans, fontSize: 10, fontWeight: 700, letterSpacing: "0.06em", cursor: "none" }}>ACKNOWLEDGE TASK</button>
              </div>
            </div>
          </div>
        );
      };

      /* ─── WIREFRAME BODIES ───────────────────────────────────────────── */
      const WireBody = ({ kind }) => {
        const bar = (key, h, w = "100%", color = C.rule) => (
          <div key={key} style={{ height: h, width: w, background: color, borderRadius: 3 }} />
        );
        if (kind === "left") return (
          <div style={{ display: "grid", gridTemplateColumns: "70px 1fr", gap: 0, height: "100%", padding: 10 }}>
            <div style={{ background: C.rule, borderRadius: 6, padding: 6, display: "flex", flexDirection: "column", gap: 6 }}>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ height: 8, background: "rgba(255,255,255,0.6)", borderRadius: 2 }} />)}
            </div>
            <div style={{ padding: 8, display: "flex", flexDirection: "column", gap: 6 }}>
              {bar("a",10,"50%")}{bar("b",28)}{bar("c",28)}{bar("d",28)}{bar("e",28)}
            </div>
          </div>
        );
        if (kind === "topcards") return (
          <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 6 }}>
            <div style={{ display: "flex", gap: 4 }}>{Array.from({ length: 5 }).map((_, i) => bar("t"+i, 10, 44, i===1 ? C.brand : C.rule))}</div>
            {[1,2,3,4].map(i => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 4 }}>
                {bar("a",20)}{bar("b",20)}{bar("c",20)}
              </div>
            ))}
          </div>
        );
        if (kind === "rightcrew") return (
          <div style={{ display: "grid", gridTemplateColumns: "1fr 80px", gap: 0, height: "100%", padding: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>{bar("a",12,"60%")}{bar("b",34)}{bar("c",34)}{bar("d",34)}</div>
            <div style={{ background: C.rule, marginLeft: 8, borderRadius: 6, padding: 8 }}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} style={{ display: "flex", gap: 4, alignItems: "center", marginBottom: 5 }}>
                  <div style={{ width: 10, height: 10, borderRadius: 999, background: "rgba(255,255,255,0.65)" }} />
                  <div style={{ flex: 1, height: 4, background: "rgba(255,255,255,0.55)", borderRadius: 2 }} />
                </div>
              ))}
            </div>
          </div>
        );
        if (kind === "timeline") return (
          <div style={{ padding: 10 }}>
            {bar("hdr", 8, "40%")}
            <div style={{ height: 12, background: C.rule, borderRadius: 6, marginTop: 12, position: "relative" }}>
              <div style={{ position: "absolute", left: "20%", top: 0, bottom: 0, width: "35%", background: C.brand, borderRadius: 6 }} />
            </div>
            <div style={{ marginTop: 14, display: "grid", gridTemplateColumns: "repeat(8, 1fr)", gap: 3 }}>
              {Array.from({ length: 8 }).map((_, i) => bar("col"+i, 28, "auto"))}
            </div>
          </div>
        );
        if (kind === "grid") return (
          <div style={{ padding: 10, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gridAutoRows: "1fr", gap: 5, height: "100%" }}>
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} style={{ background: i === 5 ? C.brand : C.rule, borderRadius: 4 }} />
            ))}
          </div>
        );
        return (
          <div style={{ padding: 10, display: "flex", flexDirection: "column", gap: 5 }}>
            {bar(10, "30%")}
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ display: "flex", gap: 4, alignItems: "center", background: i===0 ? C.brandSoft : "transparent", border: i===0 ? `1px solid ${C.brand}` : `1px solid ${C.rule}`, borderRadius: 6, padding: 5 }}>
                <div style={{ width: 6, height: 6, borderRadius: 999, background: i===0 ? C.brand : C.rule }} />
                <div style={{ flex: 1, height: 4, background: C.rule, borderRadius: 2 }} />
              </div>
            ))}
          </div>
        );
      };

      /* ─── BEFORE SCREENS ─────────────────────────────────────────────── */
      const BeforeScreen = ({ kind }) => {
        if (kind === "list") return (
          <div style={{ padding: 14, height: "100%", background: "#EDE7DC" }}>
            <div style={{ display: "flex", gap: 4, marginBottom: 10 }}>
              {Array.from({ length: 4 }).map((_, i) => <div key={i} style={{ height: 8, flex: 1, background: C.rule, borderRadius: 2 }} />)}
            </div>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 4, marginBottom: 4, padding: "5px 4px", background: "rgba(255,255,255,0.4)", borderRadius: 3 }}>
                {[0,1,2,3].map(j => <div key={j} style={{ height: 6, background: C.rule, borderRadius: 2 }} />)}
              </div>
            ))}
            <div style={{ marginTop: 8, fontFamily: sans, fontSize: 8, color: C.ink3, fontStyle: "normal" }}>(detail screens one tap deeper)</div>
          </div>
        );
        if (kind === "bottomnav") return (
          <div style={{ padding: 14, height: "100%", background: "#EDE7DC", display: "flex", flexDirection: "column" }}>
            <div style={{ flex: 1, background: "rgba(255,255,255,0.4)", borderRadius: 4, marginBottom: 6 }} />
            <div style={{ height: 28, background: C.ink, borderRadius: 4, display: "flex", justifyContent: "space-around", alignItems: "center", padding: "0 8px" }}>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ width: 14, height: 14, borderRadius: 999, background: "rgba(255,255,255,0.4)" }} />)}
            </div>
            <div style={{ marginTop: 8, fontFamily: sans, fontSize: 8, color: C.ink3, fontStyle: "normal" }}>(mobile-inherited bottom bar)</div>
          </div>
        );
        return (
          <div style={{ padding: 14, height: "100%", background: "#0F121C", color: "#fff" }}>
            <div style={{ fontFamily: sans, fontSize: 9, color: "rgba(255,255,255,0.5)", letterSpacing: "0.1em" }}>DARK MODE · ALWAYS</div>
            <div style={{ marginTop: 10 }}>
              {Array.from({ length: 5 }).map((_, i) => <div key={i} style={{ height: 18, background: "rgba(255,255,255,0.07)", borderRadius: 4, marginBottom: 4 }} />)}
            </div>
            <div style={{ marginTop: 8, fontFamily: sans, fontSize: 8, color: "rgba(255,255,255,0.45)", fontStyle: "normal" }}>(unreadable under direct sun)</div>
          </div>
        );
      };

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

      /* ─── HOVER IMAGE ───────────────────────────────────────────────── */
      const HoverImage = ({ dark, light, alt, style }) => {
        const [hovered, setHovered] = useState(false);
        return (
          <div
            data-mode-swap
            style={{ position: "relative", ...style }}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
          >
            <img src={dark} alt={alt} style={{ width: "100%", display: "block", transition: "opacity 0.5s ease", opacity: hovered ? 0 : 1 }} />
            <img src={light} alt={alt} style={{ width: "100%", display: "block", position: "absolute", inset: 0, transition: "opacity 0.5s ease", opacity: hovered ? 1 : 0 }} />
          </div>
        );
      };

      /* ─── HERO ───────────────────────────────────────────────────────── */
      const Hero = () => {
        const isMobile = useIsMobile();
        return (
          <section className="cs-hero">
            <div className="cs-hero-inner">
              <span className="cs-eyebrow">Japan Airlines Field App</span>
              <h1 className="cs-hero-title" data-hero-title style={{ maxWidth: "19ch" }}>
                {split(<>Redesigning JAL’s ramp app for iPad, then adding new features.</>)}
              </h1>
              <p data-fade style={{ fontFamily: '"Inter Tight", system-ui, sans-serif', fontSize: "clamp(17px, 1.6vw, 21px)", lineHeight: 1.5, color: "rgba(27,32,30,0.75)", maxWidth: 680, margin: "20px 0 0" }}>I took HALO from phone to the iPad Mini JAL’s ramp crews use, then designed the new features JAL asked for after launch: Lead View, aircraft towing and more.</p>
              <div className="cs-hero-foot">
                <span className="cs-hero-rule" aria-hidden="true" />
                <p>Lead Product Designer · Moonware · 2025–26</p>
                <span className="cs-scroll">Scroll</span>
              </div>
              <div style={{ display: "flex", gap: isMobile ? 28 : 56, flexWrap: "wrap", marginTop: isMobile ? 28 : 40 }}>
                {[["10", "months"], ["2", "proofs of concept with JAL"], ["3", "airports"]].map(([n, l]) => (
                  <div key={l} style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                    <span style={{ fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: isMobile ? 34 : 44, color: C.coral, lineHeight: 1 }}>{n}</span>
                    <span style={{ fontFamily: sans, fontSize: 14, color: C.ink2 }}>{l}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="cs-cards" style={{ display: "flex", flexDirection: isMobile ? "column" : "row", gap: isMobile ? 24 : 40, justifyContent: "center", alignItems: "center" }}>
              <div data-float="0.6" data-mode-swap style={{ width: isMobile ? "92%" : 520, transform: isMobile ? "none" : "rotate(-4deg) translateY(20px)" }}>
                <HoverImage dark="images/task-Events.png" light="images/Events-LM.png" alt="Moonware task management screen" />
              </div>
              <div data-float="1.2" data-mode-swap style={{ width: isMobile ? "92%" : 520, transform: isMobile ? "none" : "rotate(3deg) translateY(-20px)" }}>
                <HoverImage dark="images/Chat-flight.png" light="images/Chat-flight-LM.png" alt="Moonware chat screen" />
              </div>
            </div>
          </section>
        );
      };

      /* ─── PROJECT OVERVIEW ───────────────────────────────────────────── */
      const Overview = () => {
        const isMobile = useIsMobile();
        return (
          <section className="cs-statement" data-statement>
            <div className="cs-fill" aria-hidden="true" />
            <div className="cs-statement-inner">
              <SectionTitle size={isMobile ? 44 : 88}>The <I>problem</I></SectionTitle>
              <div className="cs-statement-cols">
                <div><Body size={19}>HALO was built for phones. Japan Airlines ran it on iPad Minis. On the bigger screen, the old layout was slow and hard to read, and every extra tap cost time.</Body>
                <Body size={19}>I led design during two proofs of concept with JAL, over 10 months: first the iPad redesign, then new features as JAL expanded to more airports.</Body></div>
                <div><Body size={19}>It had to work in bright sun, dim hangars, gloves and freezing weather, on a battery that lasts a shift.</Body></div>
              </div>
              <div className="cs-stats">
                {[["Client","Japan Airlines (JAL)"],["My Role","Lead Product Designer"],["Platform","iPad Mini"],["Tools","Figma · Claude · Xcode"]].map(([k, v]) => (
                  <div key={k} data-fade><Label>{k}</Label><div style={{ fontFamily: sans, fontSize: 17, color: C.ink, lineHeight: 1.5 }}>{v}</div></div>
                ))}
              </div>
            </div>
          </section>
        );
      };

      /* ─── RESEARCH ───────────────────────────────────────────────────── */
      const ResearchMethods = () => {
        const isMobile = useIsMobile();
        const methods = [
          ["Field observations",    "Ramp agents across active shifts, on site with JAL"],
          ["Stakeholder workshops", "Weekly sessions with JAL operations leaders"],
          ["Workflow audit",        "Where the phone flows were deep or slow"],
          ["Platform research",     "iPad navigation patterns and landscape use"],
        ];
        return (
          <div data-fade style={{ marginTop: isMobile ? 36 : 56, background: C.card, borderRadius: 18, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)" }}>
            {methods.map(([title, line], i) => (
              <div key={title} style={{ padding: isMobile ? 18 : "24px 26px", borderRight: isMobile ? (i % 2 === 0 ? `1px solid ${C.rule}` : "none") : (i < 3 ? `1px solid ${C.rule}` : "none"), borderBottom: isMobile && i < 2 ? `1px solid ${C.rule}` : "none" }}>
                <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 12, color: C.ink, letterSpacing: "0.06em", textTransform: "uppercase" }}>{title}</div>
                <div style={{ fontFamily: sans, fontSize: 14, color: C.ink2, marginTop: 8, lineHeight: 1.5 }}>{line}</div>
              </div>
            ))}
          </div>
        );
      };

      const Research = () => (
        <section id="phase-research" style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
          <TwoCol
            left={<SectionTitle>Field research</SectionTitle>}
            right={<Body size={19}>Before designing anything, I went to see the work. What I found shaped the navigation, the hierarchy and the landscape-first layout.</Body>}
          />

          <ResearchMethods />

        </section>
      );

      /* ─── SYNTHESIZE ─────────────────────────────────────────────────── */
      const Synthesize = () => {
        const isMobile = useIsMobile();
        return (
        <section id="phase-synthesize" style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
          <TwoCol
            left={<SectionTitle>What we <I>learned</I></SectionTitle>}
            right={<>
              <Body size={19}>The challenge wasn't just a bigger screen. It was using the additional space to reduce clicks and get agents the information they needed faster.</Body>
            </>}
          />

          {/* What we found */}
          <div style={{ marginTop: isMobile ? 48 : 72 }}>
            {[
              ["Critical operational context was missing.",  "Agents needed task, event and aircraft status fast, but some of it only lived outside HALO."],
              ["Operational updates competed for attention.", "Arrivals, tail swaps and reassignments came in one stream. Agents couldn’t tell routine updates from urgent ones."],
              ["Agents think beyond the current task.",       "Crews wanted to see upcoming assignments so they could prepare equipment and plan their shift."],
            ].map(([title, desc], i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "35fr 60fr", gap: isMobile ? 12 : 80, padding: "32px 0", borderTop: `1px solid ${C.rule}` }}>
                <div style={{ background: C.card, borderRadius: 12, padding: 24, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: isMobile ? 20 : 26, color: C.ink, lineHeight: 1.2, alignSelf: "start" }}>{title}</div>
                <Body size={17}>{desc}</Body>
              </div>
            ))}
          </div>

          {/* The agents, in their own words */}
          <div style={{ marginTop: isMobile ? 40 : 64, paddingTop: 40, borderTop: `1px solid ${C.rule}` }}>
            <Label color={C.coral}>In their own words</Label>
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)", gap: 32, marginTop: 20 }}>
              {[
                "I know the assignment can change, but I still want to know what's planned next.",
                "When I'm outside, I have to turn the brightness all the way up just to read the screen. The battery was down to 30% in less than 3 hours.",
                "I need to know who on my team has acknowledged their assignments and who hasn't.",
              ].map((q) => (
                <div key={q} data-fade style={{ padding: "8px 0" }}>
                  <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 48, color: C.coral, lineHeight: 0.5, marginBottom: 14 }}>"</div>
                  <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 19, color: C.ink, lineHeight: 1.4 }}>{q}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
        );
      };

      /* ─── PERSONAS ───────────────────────────────────────────────────── */
      const Personas = () => {
        const isMobile = useIsMobile();
        const personas = [
          { name: "The Ramp Agent", line: "Works the tarmac in gloves, checking the iPad in quick glances between tasks.", bg: "#EEF2EC", needs: ["Times right on the task card", "Readable in direct sun", "A battery that lasts the shift"] },
          { name: "The Turnaround Lead", line: "Runs the whole turnaround and catches what falls through.", bg: "#E2E9E2", needs: ["The whole flight in one view", "Who has acknowledged", "Crew gaps flagged early"] },
        ];
        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
            <TwoCol
              left={<SectionTitle size={48}>Who we <I>designed for</I></SectionTitle>}
              right={<Body size={19}>Two groups used the app every shift.</Body>}
            />
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1fr", gap: isMobile ? 14 : 20, marginTop: isMobile ? 32 : 48 }}>
              {personas.map((p) => (
                <div key={p.name} data-fade style={{ background: C.card, borderRadius: 18, padding: isMobile ? "26px 22px" : "34px 34px 30px", boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                  <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: isMobile ? 26 : 32, color: C.ink, lineHeight: 1.15, letterSpacing: "-0.01em" }}>{p.name.replace(/^The /, "")}</div>
                  <div style={{ fontFamily: sans, fontSize: 16, color: C.ink2, marginTop: 10, lineHeight: 1.55, maxWidth: 440 }}>{p.line}</div>
                  <div style={{ marginTop: 28 }}>
                    <Label color={C.coral}>Needs</Label>
                    <ul style={{ listStyle: "none", margin: 0, padding: 0, fontFamily: sans, fontSize: 15, color: C.ink }}>
                      {p.needs.map(it => <li key={it} style={{ padding: "12px 0", borderTop: `1px solid ${C.rule}` }}>{it}</li>)}
                    </ul>
                  </div>
                </div>
              ))}
            </div>

          </section>
        );
      };

      /* ─── POV / HMW ──────────────────────────────────────────────────── */
      const POVHMW = () => (
        <section style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
          <TwoCol
            left={<><Label>POV</Label><SectionTitle size={48}>Points of <I>view</I></SectionTitle></>}
            right={
              <ol style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
                {["Ramp agents glancing at a dimmed screen with gloved hands need critical task info on the card itself — without tapping into a detail screen they may not have time to open.",
                  "Ground coordinators routing crew across a flight need acknowledgement state at a glance — confirmed, unconfirmed, missing — so radio calls become the exception, not the workflow.",
                  "Leads accountable for the full turnaround need a single, trustworthy source of truth that matches what's being said on the radio in real time.",
                ].map((p, i) => (
                  <li key={i} style={{ display: "grid", gridTemplateColumns: "32px 1fr", gap: 16, padding: "20px 0", borderTop: i===0 ? "none" : `1px solid ${C.rule}` }}>
                    <span style={{ fontFamily: sans, fontSize: 14, color: C.coral, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>0{i+1}</span>
                    <span style={{ fontFamily: sans, fontSize: 17, color: C.ink, lineHeight: 1.55 }}>{p}</span>
                  </li>
                ))}
              </ol>
            }
          />
          <div style={{ height: 80 }} />
          <TwoCol
            left={<><Label>HMW</Label><SectionTitle size={48}>How <I>might</I> we</SectionTitle></>}
            right={
              <ol style={{ margin: 0, paddingLeft: 0, listStyle: "none" }}>
                {["How might we surface times, assignments, and status on the task card itself so agents don't need to drill in during time-critical moments?",
                  "How might we redesign the nav for iPad landscape so coordinators and leads keep persistent access to flights, crew, and tasks?",
                  "How might we cut notification noise so the alerts that actually matter — a reassignment, a gate change — break through?",
                  "How might we treat light mode as a first-class theme, designed for sunlight and dimmed brightness from day one?",
                ].map((p, i) => (
                  <li key={i} style={{ display: "grid", gridTemplateColumns: "32px 1fr", gap: 16, padding: "20px 0", borderTop: i===0 ? "none" : `1px solid ${C.rule}` }}>
                    <span style={{ fontFamily: sans, fontSize: 14, color: C.coral, fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>0{i+1}</span>
                    <span style={{ fontFamily: sans, fontSize: 17, color: C.ink, lineHeight: 1.55 }}>{p}</span>
                  </li>
                ))}
              </ol>
            }
          />
        </section>
      );

      /* ─── USER FLOW ──────────────────────────────────────────────────── */
      const Flow = () => (
        <section style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
          <TwoCol
            left={<SectionTitle size={48}>Turnaround <I>flow</I></SectionTitle>}
            right={<Body size={19}>I mapped the turnaround — the choreography from arrival to pushback — across all three roles, surfacing the handoffs where information loss happened most.</Body>}
          />
          <div style={{ marginTop: 60, background: C.card, borderRadius: 18, padding: 40, boxShadow: "0 2px 12px rgba(0,0,0,0.06)", overflowX: "auto" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 1100 }}>
              {[
                { t: "Arrival ping",   s: "rect",    c: "#9CCBA0" },
                { t: "Crew assigned?", s: "diamond", c: "#FFC9A8" },
                { t: "Acknowledge",    s: "rect",    c: C.coralSoft },
                { t: "Walk-around",    s: "rect",    c: C.coralSoft },
                { t: "Refuel ready?",  s: "diamond", c: "#FFC9A8" },
                { t: "Begin fuel",     s: "rect",    c: C.coralSoft },
                { t: "Bag offload",    s: "rect",    c: C.coralSoft },
                { t: "Cleared",        s: "circle",  c: "#9CCBA0" },
              ].map((n, i, arr) => (
                <Fragment key={i}>
                  <div style={{ width: n.s==="diamond"?100:110, height: n.s==="diamond"?100:56, background: n.c, borderRadius: n.s==="circle"?"50%":8, transform: n.s==="diamond"?"rotate(45deg)":"none", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: sans, fontSize: 11, fontWeight: 600, color: C.ink, textAlign: "center", padding: 8, flexShrink: 0 }}>
                    <span style={{ transform: n.s==="diamond"?"rotate(-45deg)":"none" }}>{n.t}</span>
                  </div>
                  {i < arr.length - 1 && <div style={{ color: C.ink3, fontSize: 18 }}>→</div>}
                </Fragment>
              ))}
            </div>
          </div>
        </section>
      );

      /* ─── WIREFRAMES ─────────────────────────────────────────────────── */

      /* ─── HIGH FIDELITY ──────────────────────────────────────────────── */
      /* ─── DESIGN (STEP THREE) ───────────────────────────────────────── */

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
            <SectionTitle size={useIsMobile() ? 44 : 88}>How I <I>approached it</I></SectionTitle>
          </div>
        </section>
      );
      
      /* ─── LIGHTBOX ──────────────────────────────────────────────────── */
      const Lightbox = ({ src, onClose }) => {
        useEffect(() => {
          const onKey = (e) => { if (e.key === "Escape") onClose(); };
          document.addEventListener("keydown", onKey);
          document.body.style.overflow = "hidden";
          return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
          };
        }, [onClose]);

        return (
          <div
            onClick={onClose}
            style={{
              position: "fixed", inset: 0, zIndex: 1000,
              background: "rgba(27,32,30,0.85)",
              backdropFilter: "blur(8px)",
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: 32,
            }}
          >
            <img
              src={src}
              onClick={(e) => e.stopPropagation()}
              style={{
                maxWidth: "90vw", maxHeight: "90vh",
                borderRadius: 16,
                boxShadow: "0 32px 80px rgba(0,0,0,0.5)",
                display: "block",
              }}
            />
            <button
              onClick={onClose}
              style={{
                position: "fixed", top: 24, right: 24,
                width: 44, height: 44, borderRadius: "50%",
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.2)",
                color: "#fff", fontSize: 20, lineHeight: 1,
                cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
              }}
            >×</button>
          </div>
        );
      };

      /* ─── BEFORE & AFTER ─────────────────────────────────────────────── */
      const BeforeAfter = () => {
        const [lightbox, setLightbox] = useState(null);
        const isMobile = useIsMobile();
        const isLandscape = useIsLandscape();

        const items = [
          { title: "Tablet-first navigation", desc: "The old layout came straight from the phone, so much of the iPad sat empty. I designed a two-column landscape layout and navigation, so agents and leads see context and detail side by side. I prototyped the nav expand and the auto-opening side panel in code with AI, so engineers could see the motion a static spec can’t show.", images: ["images/chat.png", "images/Map.png"] },
          { title: "Critical information at a glance", answers: "I know the assignment can change, but I still want to know what’s planned next.", desc: "The next task shows at a glance, with upcoming work below it so crews can prepare. Touch targets got bigger for gloved hands.", images: ["images/task-Events.png", "images/task-details.png"] },
          { title: "Light mode for the ramp", answers: "When I’m outside, I have to turn the brightness all the way up just to read the screen.", desc: "A light mode built for direct sun, with stronger contrast and a hierarchy that holds up outdoors. Agents no longer max out brightness to read the screen, which also saves battery.", images: ["images/Events-LM.png", "images/Chat-1-1-LM.png"] },
          { title: "Task awareness and coordination", answers: "I need to know who on my team has acknowledged their assignments and who hasn’t.", desc: "Agents acknowledge their tasks, and leads see who hasn’t (yellow alert icon) and which tasks aren’t confirmed yet (grey circle).", images: ["images/acknowledge.png", "images/Acknowledge-LM.png"] },
        ];

        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
            {lightbox && <Lightbox src={lightbox} onClose={() => setLightbox(null)} />}
            <SectionTitle size={48}>What I <I>designed</I></SectionTitle>
            {items.map((it, i) => (
              <div key={i} style={{ display: "grid", gridTemplateColumns: isMobile || isLandscape ? "1fr" : "1fr 1fr 1fr", gap: isMobile || isLandscape ? 20 : 32, alignItems: "center", padding: "48px 0", borderTop: `1px solid ${C.rule}` }}>
                <div>
                  <Label>0{i+1}</Label>
                  <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 30, color: C.ink, marginBottom: 14, lineHeight: 1.15 }}>{it.title}</div>
                  <Body size={15}>{it.desc}</Body>
                  {it.answers && (
                    <div style={{ marginTop: 16, paddingLeft: 14, borderLeft: `2px solid ${C.coral}` }}>
                      <div style={{ fontFamily: sans, fontSize: 11, fontWeight: 600, letterSpacing: "0.16em", textTransform: "uppercase", color: C.coral, marginBottom: 6 }}>Answers the field</div>
                      <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: 16, lineHeight: 1.4, color: C.ink }}>“{it.answers}”</div>
                    </div>
                  )}
                </div>
                {it.images ? (
                  <>
                    <img
                      src={it.images[0]} alt={it.title + " screen 1"}
                      onClick={() => setLightbox(it.images[0])}
                      style={{ width: "100%", display: "block", borderRadius: 12, cursor: "zoom-in", transition: "opacity 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
                      onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                    />
                    <img
                      src={it.images[1]} alt={it.title + " screen 2"}
                      onClick={() => setLightbox(it.images[1])}
                      style={{ width: "100%", display: "block", borderRadius: 12, cursor: "zoom-in", transition: "opacity 0.15s" }}
                      onMouseEnter={e => e.currentTarget.style.opacity = "0.85"}
                      onMouseLeave={e => e.currentTarget.style.opacity = "1"}
                    />
                  </>
                ) : (
                  <>
                    <div>
                      <div style={{ fontFamily: sans, fontSize: 11, color: C.ink3, letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: 8 }}>Before</div>
                      <IPad screenBg={it.before === "darkonly" ? "#0F121C" : "#E4E8E3"}><BeforeScreen kind={it.before} /></IPad>
                    </div>
                    <div>
                      <div style={{ fontFamily: sans, fontSize: 11, color: C.coral, letterSpacing: "0.16em", textTransform: "uppercase", marginBottom: 8 }}>After</div>
                      <IPad screenBg="#FAFAF6"><RampOpsScreen variant={it.after} light /></IPad>
                    </div>
                  </>
                )}
                {it.slot && <div style={{ gridColumn: "1 / -1" }}>{it.slot}</div>}
              </div>
            ))}
          </section>
        );
      };

      /* ─── RESULTS ────────────────────────────────────────────────────── */
      const Results = () => {
        const isMobile = useIsMobile();
        return (
        <section style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
          <SectionTitle size={48}>Results</SectionTitle>
          <div style={{ maxWidth: 720, marginTop: 24 }}>
            <Body size={19}>The iPad app launched at Haneda in Q4 2025, and JAL extended it to Okinawa and Narita.</Body>
          </div>
          {/* TODO(Christina): usage numbers from JAL's use of the app. Each card shows only once it has a value. */}
          {(() => {
            const usage = [
              ["", "photos uploaded by ramp crews"],
              ["", "tasks completed in the app"],
              ["", "active users"],
            ].filter(([n]) => n);
            return usage.length > 0 && (
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : `repeat(${usage.length}, 1fr)`, gap: isMobile ? 10 : 16, marginTop: 40 }}>
                {usage.map(([n, d]) => (
                  <div key={d} data-fade style={{ background: C.card, borderRadius: 18, padding: isMobile ? "24px 20px" : 32, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" }}>
                    <div style={{ fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: isMobile ? 44 : 60, color: C.coral, lineHeight: 1 }}>{n}</div>
                    <div style={{ fontFamily: sans, fontSize: 14, color: C.ink2, marginTop: 16, lineHeight: 1.5 }}>{d}</div>
                  </div>
                ))}
              </div>
            );
          })()}

          <div style={{ marginTop: 80, borderTop: `1px solid ${C.rule}`, paddingTop: 64 }}>
            <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 48, color: C.coral, lineHeight: 0.5, marginBottom: 20 }}>"</div>
            <blockquote style={{ margin: 0, fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: 26, color: C.ink, lineHeight: 1.45, maxWidth: 860 }}>
              Our collaboration with Moonware has been exceptional. Their team pairs a profound understanding of airfield operations with an impressive pace of execution, consistently turning our operational requirements into practical, high-performing solutions.
            </blockquote>
            <div style={{ marginTop: 28, display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ width: 40, height: 1, background: C.coral }} />
              <div>
                <div style={{ fontFamily: sans, fontWeight: 700, fontSize: 14, color: C.ink, letterSpacing: "-0.01em" }}>Yudai Kada</div>
                <div style={{ fontFamily: sans, fontSize: 13, color: C.ink2, marginTop: 3 }}>Director of Innovation & Emerging Technology, Ground Handling · Japan Airlines</div>
              </div>
            </div>
          </div>
        </section>
        );
      };

      /* ─── FINAL MOCKUP ───────────────────────────────────────────────── */
      const FinalMockup = () => {
        const [isLight, setIsLight] = useState(false);
        const [visible, setVisible] = useState(true);

        const switchTo = (light) => {
          setVisible(false);
          setTimeout(() => {
            setIsLight(light);
            setVisible(true);
          }, 350);
        };

        useEffect(() => {
          const id = setInterval(() => {
            setVisible(false);
            setTimeout(() => {
              setIsLight(v => !v);
              setVisible(true);
            }, 350);
          }, 3500);
          return () => clearInterval(id);
        }, []);

        const src = isLight ? "images/Events-LM.png" : "images/task-Events.png";

        return (
          <section style={{ padding: "100px 64px 120px", maxWidth: 1280, margin: "0 auto", textAlign: "center" }}>
            <img
              src={src}
              alt="Moonware iPad app final screen"
              style={{
                width: 880, maxWidth: "100%", display: "block", margin: "0 auto",
                borderRadius: 20,
                transform: "rotate(-1.5deg)",
                opacity: visible ? 1 : 0,
                transition: "opacity 0.35s ease",
              }}
            />
            <div style={{ marginTop: 28, display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <button
                onClick={() => switchTo(false)}
                style={{
                  fontFamily: sans, fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase",
                  fontWeight: 600, border: "none", cursor: "pointer", padding: "6px 14px",
                  borderRadius: 999, transition: "background 0.2s, color 0.2s",
                  background: !isLight ? C.ink : "transparent",
                  color: !isLight ? "#fff" : C.ink3,
                }}
              >Dark</button>
              <button
                onClick={() => switchTo(true)}
                style={{
                  fontFamily: sans, fontSize: 11, letterSpacing: "0.16em", textTransform: "uppercase",
                  fontWeight: 600, border: "none", cursor: "pointer", padding: "6px 14px",
                  borderRadius: 999, transition: "background 0.2s, color 0.2s",
                  background: isLight ? C.ink : "transparent",
                  color: isLight ? "#fff" : C.ink3,
                }}
              >Light</button>
            </div>
          </section>
        );
      };

      /* ─── THEN JAL ASKED FOR MORE ─────────────────────────────────────── */
      const REQUESTS = [
        ["Stand labels", null],
        ["Operation notes for hard stands", null],
        ["Start/stop timing per operation", "Planned times turn yellow when a start or end passes with no action."],
        ["More visible overdue events", null],
      ];
      const MoreAsks = () => {
        const isMobile = useIsMobile();
        const card = { background: C.card, borderRadius: 18, boxShadow: "0 2px 12px rgba(0,0,0,0.06)" };
        const h3 = { fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontSize: isMobile ? 26 : 32, color: C.ink, lineHeight: 1.15, margin: "0 0 14px" };
        return (
          <section style={{ padding: "var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth: 1280, margin: "0 auto" }}>
            <TwoCol
              left={<><SectionTitle size={isMobile ? 40 : 56}>Then JAL asked for more</SectionTitle></>}
              right={<Body size={19}>As JAL expanded from Haneda to Okinawa and Narita, field requests grew, and I continued translating them into new features.</Body>}
            />

            {/* Lead View */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1.3fr", gap: isMobile ? 24 : 48, alignItems: "center", marginTop: isMobile ? 48 : 80, paddingTop: 48, borderTop: `1px solid ${C.rule}` }}>
              <div>
                <Label>01</Label>
                <div style={h3}>Lead View</div>
                <Body size={16}>Leads’ task queues were flooded with every task on the flight. I designed a dedicated lead screen that shows assignees and who has acknowledged, overdue events, crew and tasks.</Body>
                <Body size={16}>It became the main screen for leads and supervisors, and the team uses it internally too.</Body>
              </div>
              <div data-fade style={{ display: "flex", gap: isMobile ? 12 : 24, justifyContent: "center" }}>
                <img src="images/Lead-view-1.png" alt="Lead View: crew and who has acknowledged" loading="lazy" style={{ width: "46%", maxWidth: 280, display: "block" }} />
                <img src="images/Lead-view-2.png" alt="Lead View: tasks and progress" loading="lazy" style={{ width: "46%", maxWidth: 280, display: "block" }} />
              </div>
            </div>

            {/* Towing */}
            <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr" : "1fr 1.3fr", gap: isMobile ? 24 : 48, alignItems: "center", marginTop: 48, paddingTop: 48, borderTop: `1px solid ${C.rule}` }}>
              <div>
                <Label>02</Label>
                <div style={h3}>Aircraft towing</div>
                <Body size={16}>When a plane is towed, its signal is off, so no one could see where it was. I designed towing so the aircraft’s position follows the crew member towing it, with a labeled tow marker on the map, stand selection from a list, and start and end times recorded automatically.</Body>
                <Body size={16}>I prototyped the mobile flow in code with AI and shipped the web interface myself.</Body>
                <div style={{ marginTop: 20 }}>
                  <Proto src="images/protos/towed-aircraft-marker.jpg" alt="Towed aircraft map marker options" caption="While a plane is towed its heading is unknown, so I designed a marker that shows position without pointing anywhere." />
                </div>
              </div>
              <Proto src="images/protos/tow-stand-picker.jpg" alt="Inline stand picker trial for the mobile tow flow" caption="A coded trial of the inline stand picker in the mobile tow flow." tryHref="prototypes/tow-stand-picker.html" />
            </div>

            {/* Other requests: a compact grid of four */}
            <div style={{ marginTop: 48, paddingTop: 48, borderTop: `1px solid ${C.rule}` }}>
              <Label>03</Label>
              <div style={h3}>Other requests</div>
              <div style={{ display: "grid", gridTemplateColumns: isMobile ? "1fr 1fr" : "repeat(4, 1fr)", gap: isMobile ? 12 : 16, marginTop: 20 }}>
                {REQUESTS.map(([t, d]) => (
                  <div key={t} data-fade style={{ ...card, padding: "20px 20px 22px" }}>
                    <div style={{ fontFamily: sans, fontSize: 16, fontWeight: 600, color: C.ink, lineHeight: 1.3 }}>{t}</div>
                    {d && <div style={{ fontFamily: sans, fontSize: 14, color: C.ink2, marginTop: 6, lineHeight: 1.5 }}>{d}</div>}
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      };

      /* ─── PHASE DIVIDER ─────────────────────────────────────────────── */
      const PhaseDivider = () => (
        <div style={{ display: "flex", justifyContent: "center", padding: "8px 0" }}>
          <div style={{ width: 48, height: 1, background: C.coral }} />
        </div>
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
      const CaseStudy = () => {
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
          <div ref={containerRef} className="f-page" data-cursor="default" style={{ background: C.bg, color: C.ink, position: "relative" }}>
            {/* <ColorCursor containerRef={containerRef} /> */}
            <GlobalNav onNavigate={(t) => { window.location.href = t === "home" ? "/" : (t === "resume" ? "resume.html" : t === "portfolio" ? "work.html" : "/"); }} />
            <Hero />
            <Overview />
            <Approach />
            <Research />
            <PhaseDivider />
            <Synthesize />
            <Personas />
            <PhaseDivider />
            <BeforeAfter />
            <FinalMockup />
            <MoreAsks />
            <Results />

            {/* Prev / Next */}
            <section style={{ padding: "var(--pad-v) var(--pad-h) 80px", maxWidth: 1280, margin: "0 auto" }}>
              <Rule />
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 24, paddingTop: 48 }}>
                <a href="cross-platform-design-system.html" data-cursor="link" style={{ textDecoration: "none", color: "inherit" }}>
                  <Label>← Previous</Label>
                  <div style={{ fontFamily: serif, fontStyle: "normal", fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.ink, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>Cross-Platform Design System</div>
                </a>
                <a href="operations-control-center.html" data-cursor="link" style={{ textDecoration: "none", color: "inherit", textAlign: "right" }}>
                  <Label>Next case study →</Label>
                  <div style={{ fontFamily: serif, fontStyle: "normal", fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.ink, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>Operations Control Center</div>
                </a>
              </div>
            </section>

            <Footer />

            {/* Back to top */}
            {showTop && (
              <button data-cursor="link" onClick={() => (window.CSMotion && window.CSMotion.lenis ? window.CSMotion.lenis.scrollTo(0, { duration: 1.6 }) : window.scrollTo({ top: 0, behavior: "smooth" }))}
                style={{ position: "fixed", bottom: 24, right: 24, width: 44, height: 44, borderRadius: "50%", background: "#fff", border: `1px solid ${C.rule}`, cursor: "none", fontFamily: sans, fontSize: 18, color: C.ink, zIndex: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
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
  return <PasswordGate><CaseStudy /></PasswordGate>;
}

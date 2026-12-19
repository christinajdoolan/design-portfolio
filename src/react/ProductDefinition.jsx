// ProductDefinition: moved from product-definition.html. Astro prepares this ahead of time, so the
// browser no longer has to translate it on every visit.
import React, { useState, useEffect, useRef, Fragment } from "react";

      const MobileCtx = React.createContext(false);
      const useIsMobile = () => React.useContext(MobileCtx);
      const LandscapeCtx = React.createContext(false);
      const useIsLandscape = () => React.useContext(LandscapeCtx);

      const C = { bg:"#F2F2EC", card:"#FFFFFF", ink:"#1B201E", ink2:"rgba(27,32,30,0.7)", ink3:"rgba(27,32,30,0.5)", rule:"rgba(27,32,30,0.12)", coral:"#43604F", coralSoft:"#DCE3DC", gap:"#DC2626", blue:"#3F7BA4", green:"#2E7B4E", amber:"#B26B1E" };
      const sans  = '"Inter Tight", system-ui, sans-serif';
      const serif = '"Newsreader", Georgia, serif';

      /* ── ORB ── */
      const OrbV2 = ({ containerRef, themeColor = "#1779DA" }) => {
        const orbRef = useRef(null); const rafRef = useRef(null);
        const targetRef = useRef({ x:0.5, y:0.5 }); const currentRef = useRef({ x:0.5, y:0.4 }); const tRef = useRef(0);
        useEffect(() => {
          const el = orbRef.current; if (!el) return;
          const container = containerRef?.current || el.parentElement;
          const onMove = (e) => { if (!container) return; const r = container.getBoundingClientRect(); targetRef.current = { x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)), y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height)) }; };
          const tick = () => { tRef.current+=0.005; const t=tRef.current; const dx=0.5+Math.sin(t*0.6)*0.18; const dy=0.4+Math.cos(t*0.5)*0.14; const b=0.4; const tx=dx*(1-b)+targetRef.current.x*b; const ty=dy*(1-b)+targetRef.current.y*b; const e=0.05; currentRef.current.x+=(tx-currentRef.current.x)*e; currentRef.current.y+=(ty-currentRef.current.y)*e; el.style.transform=`translate3d(${currentRef.current.x*100-50}%,${currentRef.current.y*100-50}%,0) rotate(${Math.sin(t*0.3)*12}deg)`; rafRef.current=requestAnimationFrame(tick); };
          if (container) container.addEventListener("mousemove",onMove);
          rafRef.current = requestAnimationFrame(tick);
          return () => { cancelAnimationFrame(rafRef.current); if (container) container.removeEventListener("mousemove",onMove); };
        }, [containerRef]);
        const gradient = `radial-gradient(circle at 30% 30%, #EEF2EC 0%, #B9C8BF 40%, #6E8B7B 72%, #2C3F37 100%)`;
        return <div ref={orbRef} style={{ position:"absolute", left:"50%", top:"50%", width:600, height:600, marginLeft:-300, marginTop:-300, borderRadius:"50%", background:gradient, filter:"blur(40px) saturate(1.15)", opacity:0.38, pointerEvents:"none", willChange:"transform", mixBlendMode:"multiply" }} />;
      };

      /* ── CURSOR ── */
      const ColorCursor = () => null;

      /* ── PASSWORD GATE ── */
      const PasswordGate = ({ children }) => {
        const [unlocked,setUnlocked]=useState(()=>localStorage.getItem('cs_auth')==='ok');
        const [val,setVal]=useState(''); const [err,setErr]=useState(false);
        if (unlocked) return children;
        const submit = (e) => { e.preventDefault(); if(val==='casestudies'){localStorage.setItem('cs_auth','ok');setUnlocked(true);}else{setErr(true);setVal('');} };
        return (
          <div style={{ minHeight:'100vh', background:'#F2F2EC', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', fontFamily:sans, cursor:'default' }}>
            <div style={{ marginBottom:12, fontSize:11, letterSpacing:'0.18em', textTransform:'uppercase', color:'rgba(27,32,30,0.45)' }}>Portfolio · Protected</div>
            <div style={{ fontSize:36, fontWeight:700, letterSpacing:'-0.03em', color:'#1B201E', marginBottom:10 }}>Enter password</div>
            <div style={{ fontSize:16, color:'rgba(27,32,30,0.55)', marginBottom:44 }}>This case study is password protected.</div>
            <form onSubmit={submit} style={{ display:'flex', flexDirection:'column', gap:12, width:320 }}>
              <input type="password" value={val} onChange={e=>{setVal(e.target.value);setErr(false);}} placeholder="Password" autoFocus
                style={{ padding:'14px 18px', borderRadius:12, border:`1.5px solid ${err?'#A8452F':'rgba(27,32,30,0.18)'}`, background:'#fff', fontSize:16, color:'#1B201E', outline:'none', fontFamily:sans }} />
              {err && <div style={{ fontSize:13, color:'#A8452F' }}>Incorrect password — try again.</div>}
              <button type="submit" style={{ padding:'14px', borderRadius:12, background:'#1B201E', color:'#F2F2EC', fontSize:13, fontWeight:600, letterSpacing:'0.1em', textTransform:'uppercase', border:'none', cursor:'pointer', fontFamily:sans }}>Unlock →</button>
            </form>
          </div>
        );
      };

      /* ── LIGHTBOX ── */
      const LightboxContext = React.createContext(null);
      const Lightbox = ({ children }) => {
        const [src, setSrc] = useState(null);
        return (
          <LightboxContext.Provider value={setSrc}>
            {children}
            {src && (
              <div onClick={()=>setSrc(null)} style={{ position:"fixed", inset:0, zIndex:999, background:"rgba(27,32,30,0.88)", display:"flex", alignItems:"center", justifyContent:"center", cursor:"zoom-out", backdropFilter:"blur(6px)" }}>
                <img src={src} onClick={e=>e.stopPropagation()} style={{ maxWidth:"92vw", maxHeight:"92vh", objectFit:"contain", borderRadius:12, boxShadow:"0 32px 80px rgba(0,0,0,0.5)", cursor:"default" }} />
                <button onClick={()=>setSrc(null)} style={{ position:"fixed", top:24, right:32, background:"rgba(255,255,255,0.12)", border:"none", color:"#fff", fontSize:28, width:44, height:44, borderRadius:"50%", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", lineHeight:1 }}>×</button>
              </div>
            )}
          </LightboxContext.Provider>
        );
      };
      const Img = ({ src, alt, style }) => {
        const open = React.useContext(LightboxContext);
        return <img src={src} alt={alt} onClick={()=>open&&open(src)} style={{ ...style, cursor:"zoom-in" }} />;
      };

      /* ── NAV ── */
      const navBtn = { appearance:"none", border:"none", background:"transparent", cursor:"pointer", fontFamily:sans, padding:0, margin:0 };
      const nav = (t) => { window.location.href = t==="home" ? "/" : (t === "resume" ? "resume.html" : t === "portfolio" ? "work.html" : "/"); };
      const Nav = ({ active, onNavigate }) => {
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

      /* ── SHARED PRIMITIVES ── */
      const Label = ({ children, color=C.coral }) => <div style={{ fontFamily:sans, fontSize:11, letterSpacing:"0.18em", textTransform:"uppercase", color, fontWeight:600, marginBottom:14 }}>{children}</div>;
      // Wraps each word so it can rise out of a mask (same as the home page)
      const split = (node) => {
        if (typeof node === "string") return node.split(/(\s+)/).map((part, i) => (!part || /^\s+$/.test(part)) ? part : <span className="w" key={i}><span>{part}</span></span>);
        if (Array.isArray(node)) return node.map(split);
        if (React.isValidElement(node) && node.props.children != null) return React.cloneElement(node, {}, React.Children.map(node.props.children, split));
        return node;
      };
      const STitle = ({ children, size=56 }) => <h2 data-reveal style={{ fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 70, "opsz" 144', fontSize: size, lineHeight: 1.04, letterSpacing: "-0.02em", color:C.ink, margin:0 }}>{split(children)}</h2>;
      const I = ({ children }) => <span style={{ color: C.coral }}>{children}</span>;
      const Body = ({ children, size=17, color=C.ink2 }) => <p data-fade style={{ fontFamily:sans, fontSize:size, lineHeight:1.6, color, margin:"0 0 16px", textWrap:"pretty" }}>{children}</p>;
      const Rule = () => <div className="cs-rule" />;
      const TwoCol = ({ left, right }) => {
        const isMobile = useIsMobile();
        return <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "35fr 60fr", gap: isMobile ? 28 : 80 }}><div>{left}</div><div>{right}</div></div>;
      };
      const Phone = ({ children, tall=true, style={} }) => (
        <div style={{ borderRadius:32, border:`2px solid ${C.ink}`, background:"#E4E8E3", aspectRatio:tall?"9/19.5":"9/18", position:"relative", overflow:"hidden", ...style }}>
          <div style={{ position:"absolute", top:8, left:"50%", transform:"translateX(-50%)", width:90, height:22, borderRadius:999, background:C.ink }} />
          <div style={{ position:"absolute", top:14, left:18, fontFamily:sans, fontSize:11, color:C.ink, fontWeight:600 }}>9:41</div>
          {children}
        </div>
      );
      const Card = ({ children, style={} }) => <div style={{ background:C.card, borderRadius:18, padding:32, boxShadow:"0 2px 12px rgba(0,0,0,0.06)", boxSizing:"border-box", width:"100%", minWidth:0, ...style }}>{children}</div>;

      /* ── HERO ── */
      const Hero = () => {
        const isMobile = useIsMobile();
        const cards = [
          { lab:"The RFP", items:["Operations & workflow","Billing & contracts","Reporting & dashboards","Mobile & compliance"], bg:"rgba(255,255,255,0.7)", color:C.ink2, note:"dozens of requirements" },
          { lab:"Our evaluation", items:["What already exists","What's partially supported","What's a true gap","What's feasible to commit"], bg:"rgba(255,255,255,0.85)", color:C.ink, note:"capability mapping" },
          { lab:"Commited features", items:["Billing","KPI Tracking","OTP Dashboard","Compliance dashboard"], bg:C.coralSoft, color:C.ink, note:"what we'll deliver" },
        ];
        return (
          <section className="cs-hero">
            <div className="cs-hero-inner">
              <span className="cs-eyebrow">Stakeholder Pipeline · Product Definition</span>
              <h1 className="cs-hero-title" data-hero-title>
                {split(<>Turning client requests into <I>shipped products.</I></>)}
              </h1>
              <div className="cs-hero-foot">
                <span className="cs-hero-rule" aria-hidden="true" />
                <p>Lead Product Designer · RFP evaluation · Feature development</p>
                <span className="cs-scroll">Scroll</span>
              </div>
            </div>
            {isMobile ? (
              <div className="cs-cards" style={{ display:"flex", flexDirection:"column", gap:12, maxWidth:1140, margin:"40px auto 0" }}>
                {cards.map((c,i) => (
                  <div key={i} style={{ background:c.bg, border:`1px solid ${C.rule}`, borderRadius:14, padding:18, backdropFilter:"blur(6px)" }}>
                    <Label color={C.coral}>{c.lab}</Label>
                    <ul style={{ margin:"0 0 8px", paddingLeft:16, fontFamily:sans, fontSize:13, color:c.color, lineHeight:1.6 }}>{c.items.map(it=><li key={it}>{it}</li>)}</ul>
                    <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize:13, color:C.ink3 }}>{c.note}</div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="cs-cards cs-cards--grid" style={{ display:"grid", gridTemplateColumns:"1fr auto 1fr auto 1fr", gap:18, alignItems:"stretch", maxWidth:1140, margin:"80px auto 0" }}>
                {[cards[0], null, cards[1], null, cards[2]].map((c,i)=>c==null
                  ? <div key={i} style={{ display:"flex", alignItems:"center", fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize:28, color:C.coral }}>→</div>
                  : <div key={i} data-float={[0.6, 0, 1.0, 0, 1.4][i]} style={{ background:c.bg, border:`1px solid ${C.rule}`, borderRadius:14, padding:22, backdropFilter:"blur(6px)", display:"flex", flexDirection:"column" }}>
                      <Label color={C.coral}>{c.lab}</Label>
                      <ul style={{ margin:"0 0 14px", paddingLeft:16, fontFamily:sans, fontSize:13, color:c.color, lineHeight:1.7, flex:1 }}>{c.items.map(it=><li key={it}>{it}</li>)}</ul>
                      <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize:14, color:C.ink3 }}>{c.note}</div>
                    </div>
                )}
              </div>
            )}
          </section>
        );
      };

      /* ── 01 OVERVIEW ── */
      const Overview = () => {
        const isMobile = useIsMobile();
        return (
        <section className="cs-statement" data-statement>
          <div className="cs-fill" aria-hidden="true" />
          <div className="cs-statement-inner">
            <STitle size={isMobile ? 44 : 88}>The product<I> definition</I> problem</STitle>
            <div className="cs-statement-cols">
              <Body size={19}>The client didn't have a feature request. They had a 29 page RFP spanning billing, contracts, reporting, mobile workflows, dashboards, and operational tooling. While many requirements already existed in HALO, others represented significant gaps—and not everything could be built at once.</Body>
              <Body size={19}>The challenge wasn't just about designing a feature. It was determining which requirements would deliver the most value, fit within technical constraints, and could realistically be committed to within the project timeline. Before a single screen could be designed, we needed a clear plan for what to build, what to defer, and why.</Body>
            </div>
            <div className="cs-stats" style={{ gridTemplateColumns: isMobile ? "1fr" : "repeat(3, 1fr)" }}>
              {[["Role","Lead Product Designer"],["Work","RFP eval · Feature development"],["Cadence","Weekly sessions + onsite"]].map(([k,v])=>(
                <div key={k} data-fade><Label>{k}</Label><div style={{ fontFamily:sans, fontSize:18, color:C.ink, fontWeight:500 }}>{v}</div></div>
              ))}
            </div>
          </div>
        </section>
        );
      };

      /* ── 03 RFP REVIEW ── */
      const RFPReview = () => {
        const rows=[
          ["Flight & Task Management",        88,  7,  5],
          ["Contracts & Service Config",       78, 12, 10],
          ["Mobile App Functionality",         78, 12, 10],
          ["Initial Configuration Mgmt",       78, 12, 10],
          ["Security, Access & Compliance",    72, 15, 13],
          ["Workforce Management",             55, 20, 25],
          ["Dashboard & Reporting",            45, 25, 30],
          ["AI & Communication",               10, 10, 80],
          ["Billing & Invoicing",               5, 10, 85],
          ["Flight Classification & Billing",   0,  0,100],
          ["Billing Flexibility & Config",      0,  0,100],
        ];
        return (
          <section style={{ padding:"var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth:1280, margin:"0 auto" }}>
            <TwoCol
              left={<>
                <Label>01 · Reviewing the RFP</Label>
                <STitle size={46}>Mapping every ask to what we <I>already had</I></STitle>
                <div style={{ marginTop:20 }}>
                  <Body>We went through the RFP line by line and scored each requirement against the live platform: fully supported, partially supported, or a true gap. This turned an intimidating document into a decision-making instrument.</Body>
                  <Body>The pattern emerged fast. Operational features were largely covered. As you moved toward billing and contracts, the platform fell away almost entirely.</Body>
                </div>
                <div style={{ display:"flex", gap:20, marginTop:24 }}>
                  {[["Exists",C.green],["Partial",C.amber],["Gap",C.gap]].map(([l,c])=>(
                    <div key={l} style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <span style={{ width:12, height:12, borderRadius:3, background:c }} />
                      <span style={{ fontFamily:sans, fontSize:13, color:C.ink2 }}>{l}</span>
                    </div>
                  ))}
                </div>
              </>}
              right={
                <Card style={{ padding:36 }}>
                  {rows.map(([name,ex,pa,ga],i)=>(
                    <div key={name} style={{ marginBottom:i===rows.length-1?0:22 }}>
                      <div style={{ display:"flex", justifyContent:"space-between", marginBottom:8 }}>
                        <span style={{ fontFamily:sans, fontSize:14, fontWeight:600, color:C.ink }}>{name}</span>
                        <span style={{ fontFamily:sans, fontSize:12, color:ga>=50?C.gap:C.ink3, fontWeight:ga>=50?700:500 }}>{ga>=50?"Major gap":ga>=25?"Partial gap":"Covered"}</span>
                      </div>
                      <div style={{ display:"flex", height:12, borderRadius:6, overflow:"hidden", background:C.rule }}>
                        <div style={{ width:`${ex}%`, background:C.green }} /><div style={{ width:`${pa}%`, background:C.amber }} /><div style={{ width:`${ga}%`, background:C.gap }} />
                      </div>
                    </div>
                  ))}
                </Card>
              }
            />
          </section>
        );
      };

      /* ── 06 WORKING WITH WFS ── */
      const WorkingWith = () => (
        <section style={{ padding:"var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth:1280, margin:"0 auto" }}>
          <TwoCol
            left={<>
              <Label>03 · Working with the Client</Label>
              <STitle size={46}>Every commitment required a <I>conversation</I></STitle>
              <div style={{ marginTop:20 }}>
                <Body size={18}>Once billing surfaced as the priority, the work became deeply collaborative. We established weekly working sessions with the client to understand their real billing workflows, approval structures, reporting needs, and contract rules — then traveled onsite to align on scope and lock commitments face to face.</Body>
              </div>
            </>}
            right={
              <Card style={{ padding:36 }}>
                <Label>Engagement cadence</Label>
                <div style={{ marginTop:12 }}>
                  {[["Weekly working sessions","Walk current workflows, review proposed flows, gather feedback"],["Product reviews","Demo iterations against real billing scenarios"],["Onsite alignment","Travel to the client to pressure-test scope and priorities in person"],["Commitment sign-off","Convert agreed scope into the committed roadmap"]].map(([t,d],i)=>(
                    <div key={t} style={{ display:"grid", gridTemplateColumns:"auto 1fr", gap:18, paddingBottom:i===3?0:22 }}>
                      <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
                        <div style={{ width:30, height:30, borderRadius:"50%", background:i===3?C.coral:C.coralSoft, color:i===3?"#fff":C.coral, display:"flex", alignItems:"center", justifyContent:"center", fontFamily:sans, fontWeight:700, fontSize:13 }}>{i+1}</div>
                        {i<3&&<div style={{ width:2, flex:1, background:C.rule, marginTop:4 }} />}
                      </div>
                      <div>
                        <div style={{ fontFamily:sans, fontSize:15.5, fontWeight:600, color:C.ink, marginBottom:4 }}>{t}</div>
                        <div style={{ fontFamily:sans, fontSize:13.5, color:C.ink2, lineHeight:1.5 }}>{d}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            }
          />
        </section>
      );

      /* ── 07 ROADMAP ── */
      const Roadmap = () => {
        const isMobile = useIsMobile();
        const tiers=[{tier:"Priority 1",note:"Commit & build first",color:C.coral,items:["Billing","Multi-Airport Support","Events as KPIs","Turnaround Progress Tracking","Delay Coding"]},{tier:"Priority 2",note:"Fast-follow once P1 lands",color:C.blue,items:["KPI Performance Metrics", "complience dashboard"]}];
        return (
          <section style={{ padding:"var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth:1280, margin:"0 auto" }}>
            <Label>02 · Defining the roadmap</Label>
            <STitle size={48}>What we <I>committed</I> to</STitle>
            <div style={{ maxWidth:760, marginTop:16, marginBottom:56 }}>
              <Body size={17}>Mapping the RFP against the existing platform made the priorities clear. Billing stood out as the largest gap—an opportunity to unlock significant value for the client while addressing functionality the platform didn't yet support. Rather than promising everything in the RFP, we committed to a focused set of deliverables sequenced by impact, complexity, and dependencies. Saying no to the rest—for now—was what made the yeses credible.</Body>
            </div>
            <div style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "repeat(2,1fr)", gap:24, maxWidth:860, margin:"0 auto" }}>
              {tiers.map(t=>(
                <div key={t.tier} style={{ background:"#fff", borderRadius:18, padding:28, boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
                  <span style={{ fontFamily:sans, fontWeight:700, fontSize:18, color:t.color }}>{t.tier}</span>
                  <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize:15, color:C.ink3, marginBottom:20, marginTop:6 }}>{t.note}</div>
                  <div style={{ display:"grid", gap:10 }}>
                    {t.items.map(it=>(
                      <div key={it} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", background:"#FAFAF6", borderRadius:10 }}>
                        <span style={{ width:8, height:8, borderRadius:2, background:t.color, flexShrink:0 }} />
                        <span style={{ fontFamily:sans, fontSize:14.5, fontWeight:500, color:C.ink }}>{it}</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        );
      };

      /* ── 08 BILLING DEEP DIVE ── */
      const billingSteps = [
        { n:1, t:"Closing a turnaround", d:"Billing begins where operations end. When someone in the OCC closes a turnaround, the system locks the operational record and surfaces every event that may be billable",
          mock:<Img src="images/turnarounds.png" alt="Closing a turnaround" style={{ width:"100%", display:"block", borderRadius:8 }} />
        },
        { n:2, t:"Delay code assignment", d:"Before anything bills cleanly, delays have to be coded. Agents assign IATA delay codes to any late event — driving both billing accuracy and the OTP and compliance reporting downstream.",
          mock:<Img src="images/Close-turnaround.png" alt="Delay code assignment" style={{ width:"100%", display:"block", borderRadius:8 }} />
        },
        { n:3, t:"Service ticket review", d:"Closing a turnaround generates service tickets — one per billable service. The OCC reviews each ticket against the operational record and contract rate card, catching mismatches before anything reaches finance.",
          mock:<Img src="images/OCC-review-overview.png" alt="Service ticket review" style={{ width:"100%", display:"block", borderRadius:8 }} />
        },
        { n:4, t:"Approval workflow", d:"Reviewed tickets route through an approval chain that mirrors the client's real org — agent submits, OCC approves, finance signs off. Every state change is timestamped into an audit trail that resolves disputes later.",
          mock:<Img src="images/pending-approval.png" alt="Approval workflow" style={{ width:"100%", display:"block", borderRadius:8 }} />
        },
        { n:5, t:"Manual billable items", d:"Not everything is captured automatically. Managers can add manual billable items — extra equipment, ad-hoc services — with required justification and proof, so manual entries stay as defensible as system-generated ones.",
          mock:<Img src="images/occ-turnaround-review-web.png" alt="Manual billable items" style={{ width:"100%", display:"block", borderRadius:8 }} />
        },
        { n:6, t:"Export workflow (V1)", d:"The V1 finish line: a clean export the client could drop into their existing finance system. Rather than building payment processing, we shipped a reliable, auditable export — the fastest path to real invoices going out the door.",
          mock:<Img src="images/export.png" alt="Export workflow" style={{ width:"100%", display:"block", borderRadius:8 }} />
        },
      ];

      const BillingDeepDive = () => {
        const isMobile = useIsMobile();
        return (
        <section style={{ padding: isMobile ? "60px var(--pad-h) 80px" : "80px 64px 120px", background:"#fff", borderTop:`1px solid ${C.rule}`, borderBottom:`1px solid ${C.rule}` }}>
          <div style={{ maxWidth:1280, margin:"0 auto" }}>
            <div style={{ display:"flex", alignItems:"baseline", gap:24, marginBottom:24 }}>
              <div><Label color={C.coral}>Deep dive · the priority build</Label><STitle size={56}>Billing, <I>end to end</I></STitle></div>
            </div>
            <div style={{ maxWidth:820, marginBottom:64 }}>
              <Body size={19}>Billing was the largest gap and the headline commitment, so it got the deepest design investment. The V1 traces a single, unbroken path from a closed turnaround to an exportable invoice — six steps, each scoped to remove ambiguity for the agents, leads, and finance staff who live in it daily.</Body>
            </div>
            <div style={{ padding:"32px 0", borderBottom:`1px solid ${C.rule}`, marginBottom:8 }}>
              <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:14 }}>
                <span style={{ fontFamily:sans, fontWeight:700, fontSize:13, color:"#fff", background:C.coral, padding:"6px 14px", borderRadius:999, display:"inline-flex", alignItems:"center" }}>Workflow</span>
              </div>
              <h3 style={{ fontFamily:serif, fontWeight:360, fontVariationSettings:'"SOFT" 70, "opsz" 96', fontSize:34, letterSpacing:"-0.02em", color:C.ink, margin:"0 0 20px" }}>The end-to-end billing flow</h3>
              <div style={{ background:"#FAFAF6", borderRadius:16, padding:26, border:`1px solid ${C.rule}` }}>
                <Img src="images/Billing-flow.png" alt="Billing workflow" style={{ width:"100%", display:"block", borderRadius:8 }} />
              </div>
            </div>
            <div style={{ display:"grid", gap:20 }}>
              {billingSteps.map((s,i)=>(
                <div key={s.n} style={{ display:"grid", gridTemplateColumns: isMobile ? "1fr" : "1.15fr 1fr", gap: isMobile ? 20 : 56, alignItems:"center", padding:"32px 0", borderTop:i===0?"none":`1px solid ${C.rule}` }}>
                  <div style={{ order: isMobile ? 1 : (i%2===0?1:2) }}>
                    <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:14 }}>
                      <span style={{ fontFamily:sans, fontWeight:700, fontSize:13, color:"#fff", background:C.coral, width:30, height:30, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center" }}>{s.n}</span>
                      <span style={{ fontFamily:sans, fontSize:11, letterSpacing:"0.14em", textTransform:"uppercase", color:C.ink3 }}>Step {s.n} of 6</span>
                    </div>
                    <h3 style={{ fontFamily:serif, fontWeight:360, fontVariationSettings:'"SOFT" 70, "opsz" 96', fontSize:34, letterSpacing:"-0.02em", color:C.ink, margin:"0 0 14px" }}>{s.t}</h3>
                    <Body size={16}>{s.d}</Body>
                  </div>
                  <div style={{ order: isMobile ? 2 : (i%2===0?2:1) }}>
                    <div style={{ background:"#FAFAF6", borderRadius:16, padding:26, border:`1px solid ${C.rule}` }}>{s.mock}</div>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ marginTop:48, padding:32, background:C.coralSoft, borderRadius:18 }}>
              <Label color={C.coral}>Why this scope</Label>
              <div style={{ fontFamily: serif, fontWeight: 370, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize:28, color:C.ink, lineHeight:1.3, textWrap:"pretty", maxWidth:980 }}>
                We deliberately drew V1's line at export, not payments. Shipping a clean, auditable handoff to the client's existing finance system
              </div>
            </div>
          </div>
        </section>
        );
      };

      /* ── 04 ADDITIONAL ── */
      const Additional = () => {
        const isMobile = useIsMobile();
        const isLandscape = useIsLandscape();
        const items=[
          { t:"Mobile Event Deadlines", c:C.blue, badge:"Mobile", d:"Field-facing deadline tracking so agents see what's due next, on the ramp, without returning to a workstation.",
            mock:<div style={{ display:"flex", gap:12, alignItems:"stretch", width:"100%", height:280 }}>
              <Img src="images/event-deadlines.png" alt="Event deadlines mobile" style={{ flex:1, minWidth:0, height:"100%", objectFit:"contain", display:"block", borderRadius:8 }} />
              <Img src="images/kpi-event.png" alt="KPI event mobile" style={{ flex:1, minWidth:0, height:"100%", objectFit:"contain", display:"block", borderRadius:8 }} />
            </div>
          },
          { t:"OTP Dashboard", c:C.green, badge:"Reporting", d:"On-time-performance reporting built on the delay codes captured upstream — turning operational data into an accountability view.",
            mock:<Img src="images/OTP-web.png" alt="OTP Dashboard" style={{ width:"100%", maxWidth:"100%", display:"block", borderRadius:8 }} />
          },
          { t:"Compliance Dashboard", c:C.amber, badge:"Compliance", d:"A mobile adoption dashboard tracking task completion, submission rates, and on-time event reporting, helping station managers ensure agents were consistently using the platform as intended.",
            mock:<Img src="images/complience-web.png" alt="Compliance Dashboard" style={{ width:"100%", maxWidth:"100%", display:"block", borderRadius:8 }} />
          },
        ];
        return (
          <section style={{ padding: isMobile ? "60px var(--pad-h) 80px" : "100px 64px 120px", maxWidth:1280, margin:"0 auto" }}>
            <Label>04 · Additional deliverables</Label>
            <STitle size={48}>Breadth of <I>ownership</I></STitle>
            <div style={{ maxWidth:760, marginTop:16, marginBottom:56 }}>
              <Body size={17}>Beyond billing, I owned design for three further committed initiatives. Each reused data the priority features generated — proof that the roadmap was a connected system, not a list of disconnected screens.</Body>
            </div>
            <div style={{ display:"grid", gridTemplateColumns: isMobile || isLandscape ? "1fr" : "repeat(3,1fr)", gap:24 }}>
              {items.map(it=>(
                <Card key={it.t} style={{ display:"flex", flexDirection:"column", padding: isMobile ? 20 : 32 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:16 }}>
                    <span style={{ fontFamily:sans, fontSize:10, fontWeight:700, letterSpacing:"0.12em", textTransform:"uppercase", color:it.c, background:`${it.c}1A`, padding:"5px 10px", borderRadius:999 }}>{it.badge}</span>
                  </div>
                  <div style={{ minHeight:180, width:"100%", overflow:"hidden", display:"flex", alignItems:"center", justifyContent:"center", background:"#FAFAF6", borderRadius:12, padding:16, marginBottom:18, boxSizing:"border-box" }}>{it.mock}</div>
                  <h3 style={{ fontFamily:sans, fontWeight:600, fontSize:21, letterSpacing:"-0.02em", color:C.ink, margin:"0 0 10px" }}>{it.t}</h3>
                  <div style={{ fontFamily:sans, fontSize:14, color:C.ink2, lineHeight:1.55 }}>{it.d}</div>
                </Card>
              ))}
            </div>
          </section>
        );
      };

      /* ── 10 OUTCOME ── */
      const Outcome = () => (
        <section style={{ padding:"var(--pad-v) var(--pad-h) var(--pad-v-lg)", maxWidth:1280, margin:"0 auto" }}>
          <Label>05 · Outcome</Label>
          <STitle size={48}>From committed plan to <I>proof of concept</I></STitle>
          <div style={{ marginTop:32, maxWidth:820 }}>
            <Body size={17}>The client agreed to move forward with a proof of concept — and the conversation has since expanded. We're now in active discussions with their parent organization about taking the project further across their broader operations.</Body>
          </div>
          <div style={{ marginTop:40, padding:36, background:"#fff", borderRadius:18, boxShadow:"0 2px 12px rgba(0,0,0,0.06)" }}>
            <Label>What this project was really about</Label>
            <div style={{ fontFamily: serif, fontWeight: 340, fontVariationSettings: '"SOFT" 60', fontStyle: "normal", fontSize: "clamp(23px, 2.6vw, 32px)", color:C.ink, lineHeight:1.3, textWrap:"pretty", maxWidth:1000 }}>
              The outcome wasn't just a roadmap or a billing workflow—it was credibility. The client saw that we could turn a complex set of requirements into a focused, deliverable plan.
            </div>
          </div>
        </section>
      );

      /* ── NEXT UP ── */
      const NextUp = () => (
        <section style={{ padding:"var(--pad-v) var(--pad-h) 80px", maxWidth:1280, margin:"0 auto" }}>
          <Rule />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:24, paddingTop:48 }}>
            <a href="japan-airlines-field-app.html">
              <Label>← Previous</Label>
              <div style={{ fontFamily:serif, fontStyle: "normal", fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.ink, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>iPad Navigation & Core Flow</div>
            </a>
            <a href="cross-platform-design-system.html" style={{ textAlign:"right" }}>
              <Label>Next case study →</Label>
              <div style={{ fontFamily:serif, fontStyle: "normal", fontWeight: 360, fontSize: "clamp(22px, 3vw, 36px)", color: C.coral, lineHeight: 1.12, letterSpacing: "-0.015em", textWrap: "balance" }}>Cross-Platform Design System</div>
            </a>
          </div>
        </section>
      );

      /* ── FOOTER ── */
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

      /* ── PAGE ROOT ── */
      const CaseStudy3 = () => {
        const containerRef = useRef(null);
        const [isMobile, setIsMobile] = useState(window.innerWidth < 680);
        const [isLandscape, setIsLandscape] = useState(window.innerWidth >= 680 && window.innerWidth < 1024);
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
          <div ref={containerRef} className="f-page" data-cursor="default" style={{ background:C.bg, color:C.ink, position:"relative" }}>
            <Nav />
            <Hero />
            <Overview />
            <RFPReview />
            <Roadmap />
            <WorkingWith />
            <BillingDeepDive />
            <Additional />
            <Outcome />
            <NextUp />
            <Footer />
          </div>
          </main>
          </LandscapeCtx.Provider></MobileCtx.Provider>
        );
      };

export default function Page() {
  return <PasswordGate><Lightbox><CaseStudy3 /></Lightbox></PasswordGate>;
}

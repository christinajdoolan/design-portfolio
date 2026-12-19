/* global React */
/* MW Mobile (Moonware) — primitive components.
   These mirror the canonical Moonware mobile design language: terse all-caps
   labels with strong values beneath, deep slate surfaces, single brand blue,
   colored progress rings (yellow / green / white) for task state. */
const { useState } = React;

/* ───────────── Icons ─────────────
   Moonware uses a hand-drawn glyph set. These are reductive recreations:
   simple, 24×24, ~2px stroke, square caps. Not Lucide. */
const MW_ICON = {
  /* Tab bar — filled when selected */
  tasks: '<rect x="4" y="6" width="16" height="2.5" rx="1.25"/><rect x="4" y="11" width="16" height="2.5" rx="1.25"/><rect x="4" y="16" width="16" height="2.5" rx="1.25"/>',
  flights: '<path d="M21 14.5L13.5 9V4.5a1.5 1.5 0 0 0-3 0V9L3 14.5v2l7.5-2v5L8.5 21v1.5l3.5-1 3.5 1V21l-2-1.5v-5l7.5 2v-2z"/>',
  map: '<path d="M2 6v15l7-3 6 3 7-3V3l-7 3-6-3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 3v15M15 6v15" fill="none" stroke="currentColor" stroke-width="2"/>',
  chat: '<path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-7l-4 4v-4H5a2 2 0 0 1-2-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="10" r="1" fill="currentColor"/><circle cx="13" cy="10" r="1" fill="currentColor"/><circle cx="17" cy="10" r="1" fill="currentColor"/>',
  /* Header / chrome */
  bell: '<path d="M6 17h12l-1.5-2V11a4.5 4.5 0 0 0-9 0v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M10.5 19.5a1.5 1.5 0 0 0 3 0" fill="none" stroke="currentColor" stroke-width="2"/>',
  hamburger: '<path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>',
  back: '<path d="M14 6l-6 6 6 6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>',
  chevron: '<path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>',
  chevronDown: '<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>',
  close: '<path d="M6 6l12 12M18 6l-12 12" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>',
  search: '<circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="m20 20-4.5-4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  filter: '<path d="M3 5h18M6 12h12M10 19h4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  /* Status / actions */
  alert: '<path d="M12 3l10 18H2L12 3z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5M12 18.5v.01" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>',
  info: '<circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v6M12 7.5v.01" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>',
  check: '<path d="M5 12l5 5 9-11" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>',
  camera: '<rect x="3" y="7" width="18" height="13" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 7l1.5-2h3L15 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="12" cy="13.5" r="3.5" fill="none" stroke="currentColor" stroke-width="2"/>',
  notes: '<path d="M5 4h11l4 4v12a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M16 4v4h4M8 12h8M8 16h6" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  send: '<path d="M3 12l18-9-7 18-3-7-8-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  plus: '<path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.25" stroke-linecap="round"/>',
  pencil: '<path d="M4 20h4l11-11-4-4L4 16v4z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  /* Domain glyphs */
  turnaround: '<path d="M5 9a7 7 0 0 1 12-3l1 1M19 15a7 7 0 0 1-12 3l-1-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="m18 4 1 3-3 1M6 20l-1-3 3-1" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>',
  airplane: '<path d="M21 14.5L13.5 9V4.5a1.5 1.5 0 0 0-3 0V9L3 14.5v2l7.5-2v5L8.5 21v1.5l3.5-1 3.5 1V21l-2-1.5v-5l7.5 2v-2z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>',
  gear: '<circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.5 5.5l2 2M16.5 16.5l2 2M5.5 18.5l2-2M16.5 7.5l2-2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  user: '<circle cx="12" cy="8.5" r="4" fill="none" stroke="currentColor" stroke-width="2"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  battery: '<rect x="3" y="8" width="16" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><rect x="20" y="11" width="2" height="3" rx="0.5" fill="currentColor"/>',
  wifi: '<path d="M5 11.5a11 11 0 0 1 14 0M3 8a16 16 0 0 1 18 0M8.5 15a6 6 0 0 1 7 0M12 19v.01" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  more: '<circle cx="6" cy="12" r="1.5" fill="currentColor"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/><circle cx="18" cy="12" r="1.5" fill="currentColor"/>',
  expand: '<path d="m7 9 5-5 5 5M7 15l5 5 5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
};

function Icon({ name, size = 20, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}
      dangerouslySetInnerHTML={{ __html: MW_ICON[name] || '' }} {...rest} />
  );
}

/* ───────────── Brand mark ─────────────
   The real Moonware mark: a thin ring containing the interlocking "M+W"
   ligature. Renders in currentColor — pass color via parent or `color` prop. */
function MoonwareMark({ size = 28, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="139.6 78.2 496.6 496.6" fill={color} style={{ flexShrink: 0 }}>
      <path d="M387.9,574.8c-136.9,0-248.3-111.4-248.3-248.3S251,78.2,387.9,78.2s248.3,111.4,248.3,248.3S524.9,574.8,387.9,574.8z M387.9,87.3c-131.9,0-239.3,107.3-239.3,239.3c0,131.9,107.3,239.3,239.3,239.3c131.9,0,239.3-107.3,239.3-239.3C627.2,194.6,519.9,87.3,387.9,87.3z"/>
      <polygon points="406.9,296.8 336.4,192.8 293.4,192.8 293.4,460.2 336.4,460.2 383.2,394.9 336.4,394.9 336.4,254.7 365.3,296.8"/>
      <polygon points="369,356.2 439.5,460.2 482.5,460.2 482.5,192.8 439.5,192.8 392.7,258.2 439.5,258.2 439.5,398.3 410.6,356.2"/>
    </svg>
  );
}
/* Full lockup: mark + wordmark. height controls the rendered height; the
   wordmark scales proportionally via the SVG's intrinsic aspect ratio. */
function MoonwareLogo({ height = 24, color = 'currentColor' }) {
  return (
    <svg height={height} viewBox="139.6 78.2 2413.7 496.6" fill={color} style={{ flexShrink: 0, display: 'block' }} preserveAspectRatio="xMinYMid meet">
      {/* Mark */}
      <path d="M387.9,574.8c-136.9,0-248.3-111.4-248.3-248.3S251,78.2,387.9,78.2s248.3,111.4,248.3,248.3S524.9,574.8,387.9,574.8z M387.9,87.3c-131.9,0-239.3,107.3-239.3,239.3c0,131.9,107.3,239.3,239.3,239.3c131.9,0,239.3-107.3,239.3-239.3C627.2,194.6,519.9,87.3,387.9,87.3z"/>
      <polygon points="406.9,296.8 336.4,192.8 293.4,192.8 293.4,460.2 336.4,460.2 383.2,394.9 336.4,394.9 336.4,254.7 365.3,296.8"/>
      <polygon points="369,356.2 439.5,460.2 482.5,460.2 482.5,192.8 439.5,192.8 392.7,258.2 439.5,258.2 439.5,398.3 410.6,356.2"/>
      {/* Wordmark: MOONWARE */}
      <polygon points="895.6,312.7 833.9,231 802,231 802,422.1 833.4,422.1 833.4,283.3 895.6,362.1 956.8,283.5 956.8,422.1 988.2,422.1 988.2,231 956.2,231"/>
      <path d="M1177,257.4c-8.6-9-18.9-16.2-30.8-21.2c-11.9-5-25.1-7.5-39.4-7.5c-14.3,0-27.5,2.5-39.4,7.5c-11.9,5-22.3,12.1-30.8,21.2c-8.5,9-15.2,19.5-19.8,31.2c-4.6,11.7-6.9,24.4-6.9,37.9c0,13.3,2.3,26,6.9,37.8c4.6,11.8,11.2,22.3,19.8,31.3c8.6,9,18.9,16.2,30.8,21.2c11.9,5,25.1,7.5,39.4,7.5c14.3,0,27.5-2.5,39.4-7.5c11.9-5,22.3-12.1,30.8-21.2c8.5-9,15.2-19.5,19.8-31.3c4.6-11.7,6.9-24.5,6.9-37.8c0-13.5-2.3-26.3-6.9-37.9C1192.2,276.9,1185.5,266.4,1177,257.4z M1172.3,326.5c0,12.5-2.7,23.9-7.9,34.1c-5.2,10-12.8,18.1-22.5,24c-9.7,5.9-21.5,8.9-35.1,8.9c-13.4,0-25.2-3-35-8.9c-9.8-5.9-17.4-13.9-22.6-23.9c-5.3-10.1-7.9-21.6-7.9-34.1c0-12.6,2.7-24.1,7.9-34.2c5.2-9.9,12.8-17.9,22.6-23.8c9.8-5.9,21.6-8.9,35-8.9c13.6,0,25.4,3,35.1,8.9c9.7,5.9,17.3,13.9,22.5,23.8C1169.6,302.4,1172.3,313.9,1172.3,326.5z"/>
      <path d="M1381,257.4c-8.6-9-18.9-16.2-30.8-21.2c-11.9-5-25.1-7.5-39.4-7.5c-14.3,0-27.5,2.5-39.4,7.5c-11.9,5-22.3,12.1-30.8,21.2c-8.5,9-15.2,19.5-19.8,31.2c-4.6,11.7-6.9,24.4-6.9,37.9c0,13.3,2.3,26,6.9,37.8c4.6,11.8,11.2,22.3,19.8,31.3c8.6,9,18.9,16.2,30.8,21.2c11.9,5,25.1,7.5,39.4,7.5c14.3,0,27.5-2.5,39.4-7.5c11.9-5,22.3-12.1,30.8-21.2c8.5-9,15.2-19.5,19.8-31.3c4.6-11.7,6.9-24.5,6.9-37.8c0-13.5-2.3-26.3-6.9-37.9C1396.2,276.9,1389.6,266.4,1381,257.4z M1376.3,326.5c0,12.5-2.7,23.9-7.9,34.1c-5.2,10-12.8,18.1-22.5,24c-9.7,5.9-21.5,8.9-35.1,8.9c-13.4,0-25.2-3-35-8.9c-9.8-5.9-17.4-13.9-22.6-23.9c-5.3-10.1-7.9-21.6-7.9-34.1c0-12.6,2.7-24.1,7.9-34.2c5.2-9.9,12.8-17.9,22.6-23.8c9.8-5.9,21.6-8.9,35-8.9c13.6,0,25.4,3,35.1,8.9c9.7,5.9,17.3,13.9,22.5,23.8C1373.6,302.4,1376.3,313.9,1376.3,326.5z"/>
      <polygon points="1564.3,371.2 1461.3,231 1429.4,231 1429.4,422.1 1460.8,422.1 1460.8,281.3 1563.8,422.1 1595.7,422.1 1595.7,231 1564.3,231"/>
      <polygon points="1844.9,231 1802.6,369.3 1758.3,231 1726.9,231 1682.6,369.3 1640.3,231 1607.2,231 1666.7,422.1 1697.9,422.1 1742.6,283.2 1787.3,422.1 1818.5,422.1 1877.9,231"/>
      <path d="M1937.6,231l-81.1,191.1h34.5l22-52.2h81.9l22,52.2h34.5L1970.4,231H1937.6z M1982.5,340.1h-56.9l28.5-68.1L1982.5,340.1z"/>
      <path d="M2192.2,341c7.5-4,13.8-9.9,18.8-17.5c5-7.8,7.5-18.1,7.5-30.7c0-18.7-6.1-33.9-18.2-45.1c-12-11.1-28.1-16.7-47.9-16.7h-91.7v191.1h31.4V353h54l43.5,69.1h37.4l-48.8-74.9C2182.8,345.5,2187.5,343.5,2192.2,341z M2092,261.3h57.9c11.5,0,20.7,2.9,27.5,8.6c6.6,5.6,9.8,13.1,9.8,22.9c0,7.8-1.9,13.9-5.5,18c-4,4.4-8.7,7.4-14.5,9.1c-6.2,1.8-12.3,2.8-18.3,2.8H2092V261.3z"/>
      <polygon points="2386.1,261.5 2386.1,231 2242.6,231 2242.6,422.1 2386.1,422.1 2386.1,391.5 2274,391.5 2274,341.8 2374.1,341.8 2374.1,310.9 2274,310.9 2274,261.5"/>
    </svg>
  );
}

/* ───────────── Button ─────────────
   Three types from Figma: Primary (Blue/500), Secondary (slate), Tertiary
   (dark grey card surface). Heights: lg=48, md=40, sm=32. */
function Button({ variant = 'primary', size = 'lg', children, onClick, disabled, leadingIcon, fullWidth, badge }) {
  const sizes = {
    lg: { height: 48, padding: '12px 20px', fontSize: 16, radius: 12 },
    md: { height: 40, padding: '10px 16px', fontSize: 14, radius: 10 },
    sm: { height: 32, padding: '6px 12px',  fontSize: 14, radius: 8  },
  };
  const variants = {
    primary:   { bg: 'var(--button-surface-primary)',   fg: '#fafafa' },
    secondary: { bg: 'var(--button-surface-secondary)', fg: 'var(--content-primary)' },
    tertiary:  { bg: 'var(--button-surface-tertiary)',  fg: 'var(--content-primary)' },
    critical:  { bg: 'var(--red-500)',                  fg: '#fafafa' },
    ghost:     { bg: 'transparent',                     fg: 'var(--content-primary)' },
  };
  const sz = sizes[size]; const v = variants[variant];
  const dis = disabled ? { background: 'var(--button-surface-disabled)', color: 'var(--button-content-disabled)' } : {};
  return (
    <button onClick={onClick} disabled={disabled}
      style={{
        height: sz.height, padding: sz.padding,
        borderRadius: sz.radius, border: 0,
        background: v.bg, color: v.fg,
        fontFamily: 'var(--font-family-halo)', fontWeight: 500, fontSize: sz.fontSize, lineHeight: '20px',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        width: fullWidth ? '100%' : undefined,
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'transform .12s ease, opacity .15s ease',
        ...dis,
      }}
      onMouseDown={e => !disabled && (e.currentTarget.style.transform = 'scale(0.97)')}
      onMouseUp={e => (e.currentTarget.style.transform = 'scale(1)')}
      onMouseLeave={e => (e.currentTarget.style.transform = 'scale(1)')}>
      {leadingIcon && <Icon name={leadingIcon} size={size === 'sm' ? 16 : 20} />}
      <span>{children}</span>
      {badge != null && (
        <span style={{
          minWidth: 20, height: 20, padding: '0 6px', borderRadius: 999,
          background: '#fafafa', color: variants[variant].bg,
          font: '600 12px/20px var(--font-family-halo)', textAlign: 'center',
        }}>{badge}</span>
      )}
    </button>
  );
}

/* ───────────── Input ───────────── */
function Input({ label, value, onChange, placeholder, type='text', error, leadingIcon, trailing }) {
  const [focused, setFocused] = useState(false);
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <span className="mw-status-meta-400-cap" style={{ color: 'var(--content-tertiary)' }}>{label}</span>}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8,
        background: 'var(--input-surface)',
        border: `1px solid ${error ? 'var(--content-critical)' : focused ? 'var(--border-selected)' : 'var(--input-border)'}`,
        padding: '10px 14px', borderRadius: 8, minHeight: 48, boxSizing: 'border-box',
      }}>
        {leadingIcon && <Icon name={leadingIcon} size={20} style={{ color: 'var(--content-muted)' }} />}
        <input type={type} value={value ?? ''} onChange={e => onChange?.(e.target.value)} placeholder={placeholder}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={{
            flex: 1, background: 'transparent', border: 0, outline: 'none',
            color: 'var(--content-primary)',
            font: '400 16px/24px var(--font-family-halo)', minWidth: 0,
          }} />
        {trailing}
      </div>
      {error && <span style={{ font: '400 12px/20px var(--font-family-halo)', color: 'var(--content-critical)' }}>{error}</span>}
    </label>
  );
}

/* ───────────── Pill / status tag ─────────────
   Used everywhere: "INBOUND", "DUE SOON", "IN PROGRESS", "LATE". Caps. */
function Pill({ tone = 'default', children, dot, size = 'md' }) {
  const tones = {
    default:  { bg: 'var(--surface-pill-default)',  fg: 'var(--content-primary)' },
    info:     { bg: 'var(--surface-info)',          fg: 'var(--content-info)' },
    positive: { bg: 'var(--surface-positive)',      fg: 'var(--content-positive)' },
    warning:  { bg: 'var(--surface-warning)',       fg: 'var(--content-warning)' },
    critical: { bg: 'var(--surface-critical)',      fg: 'var(--content-critical)' },
    brand:    { bg: 'var(--button-surface-primary)', fg: '#fafafa' },
    outline:  { bg: 'transparent',                   fg: 'var(--content-secondary)', border: '1px solid var(--border-primary)' },
  };
  const t = tones[tone];
  const sz = size === 'sm'
    ? { padding: '2px 8px',  font: '600 10px/16px var(--font-family-halo)' }
    : { padding: '4px 10px', font: '600 12px/20px var(--font-family-halo)' };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 6,
      background: t.bg, color: t.fg, border: t.border ?? 'none',
      borderRadius: 6, letterSpacing: '0.05em', textTransform: 'uppercase',
      ...sz,
    }}>
      {dot && <span style={{ width: 6, height: 6, borderRadius: 999, background: 'currentColor' }} />}
      {children}
    </span>
  );
}

/* ───────────── Switch ───────────── */
function Switch({ on, onChange }) {
  return (
    <button onClick={() => onChange?.(!on)} aria-pressed={on}
      style={{
        width: 44, height: 26, borderRadius: 999, border: 0, padding: 0, cursor: 'pointer',
        background: on ? 'var(--button-surface-primary)' : 'var(--input-surface-switch)',
        position: 'relative', transition: 'background .15s', flexShrink: 0,
      }}>
      <span style={{
        position: 'absolute', top: 3, left: on ? 21 : 3, width: 20, height: 20,
        borderRadius: '50%', background: '#fafafa', transition: 'left .15s',
      }} />
    </button>
  );
}

/* ───────────── ProgressRing ─────────────
   Canonical Moonware task progress: a 64px ring with a fraction in the
   center. Fill color encodes state. */
function ProgressRing({ value = 0, total = 10, state = 'inProgress', size = 64, label }) {
  /* state: inProgress (white / content-primary), complete (green),
     pending (white-25), incomplete (yellow / content-static-warning) */
  const STATE = {
    inProgress: { stroke: 'var(--content-primary)' },
    complete:   { stroke: 'var(--content-static-positive)' },
    pending:    { stroke: 'rgba(250,250,250,0.25)' },
    incomplete: { stroke: 'var(--content-static-warning)' },
  }[state] || {};
  const stroke = STATE.stroke;
  const r = (size - 6) / 2;
  const c = 2 * Math.PI * r;
  const pct = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ transform: 'rotate(-90deg)' }}>
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke="rgba(250,250,250,0.10)" strokeWidth={3.5} />
        <circle cx={size/2} cy={size/2} r={r} fill="none"
          stroke={stroke} strokeWidth={3.5} strokeLinecap="round"
          strokeDasharray={`${c * pct} ${c}`} strokeDashoffset={0}
          style={{ transition: 'stroke-dasharray .25s ease' }} />
      </svg>
      <div style={{
        position: 'absolute', inset: 0, display: 'grid', placeItems: 'center',
        font: '500 14px/18px var(--font-family-halo)', color: 'var(--content-primary)',
      }}>{label ?? `${value}/${total}`}</div>
    </div>
  );
}

/* ───────────── StatusBar (iOS chrome) ───────────── */
function StatusBar({ time = '9:41' }) {
  return (
    <div style={{
      display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      padding: '14px 24px 6px', color: 'var(--content-primary)',
      font: '600 15px/20px var(--font-family-halo)',
    }}>
      <span>{time}</span>
      <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
        <Icon name="wifi" size={16} />
        <Icon name="battery" size={22} />
      </div>
    </div>
  );
}

/* ───────────── Header (page top with logo + bell + menu) ───────────── */
function Header({ left, right, sub }) {
  return (
    <div style={{
      background: 'var(--surface-secondary)', padding: '16px 16px 12px',
      display: 'flex', flexDirection: 'column', gap: 12,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 36 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {left ?? <MoonwareLogo height={26} />}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {right ?? (<>
            <IconButton name="bell" badge />
            <IconButton name="hamburger" />
          </>)}
        </div>
      </div>
      {sub}
    </div>
  );
}
function IconButton({ name, badge, onClick }) {
  return (
    <button onClick={onClick} style={{
      position: 'relative', width: 40, height: 40, borderRadius: 8, border: 0,
      background: 'transparent', color: 'var(--content-primary)', cursor: 'pointer',
      display: 'grid', placeItems: 'center',
    }}>
      <Icon name={name} size={22} />
      {badge && <span style={{
        position: 'absolute', top: 8, right: 9, width: 8, height: 8, borderRadius: 999,
        background: 'var(--blue-500)', border: '2px solid var(--surface-secondary)',
      }} />}
    </button>
  );
}

/* ───────────── NavBar (page-level back/title) ───────────── */
function NavBar({ title, leading, trailing, onBack }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '8px 12px', minHeight: 56,
      background: 'var(--surface-nav-bar)',
      borderBottom: '1px solid var(--border-divider)',
    }}>
      <div style={{ width: 80, display: 'flex' }}>
        {leading ?? (onBack && <IconButton name="back" onClick={onBack} />)}
      </div>
      <div className="mw-title-700" style={{ flex: 1, textAlign: 'center' }}>{title}</div>
      <div style={{ width: 80, display: 'flex', justifyContent: 'flex-end' }}>{trailing}</div>
    </div>
  );
}

/* ───────────── BottomNav (Tab navbar) ─────────────
   Matches the canonical Moonware nav: TASKS / FLIGHTS / MAP / CHAT.
   Selected tab gets a rounded white tile; inactive tabs are content-muted. */
function BottomNav({ active, onChange, items }) {
  return (
    <div style={{
      padding: '4px 16px 16px', background: 'var(--surface-nav-bar)',
      display: 'flex', justifyContent: 'center',
    }}>
      <div style={{
        display: 'flex', flex: 1, gap: 2, padding: 4,
        background: 'var(--halo-slate-e)', borderRadius: 12,
        backdropFilter: 'blur(4px)',
      }}>
        {items.map(it => {
          const sel = it.key === active;
          return (
            <button key={it.key} onClick={() => onChange?.(it.key)} style={{
              flex: 1, border: 0, cursor: 'pointer',
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              gap: 2, padding: '6px 0', borderRadius: 10,
              background: sel ? '#fafafa' : 'transparent',
              color: sel ? 'var(--halo-slate-e)' : 'var(--content-primary)',
            }}>
              <Icon name={it.icon} size={20} fill="currentColor" stroke="currentColor" />
              <span style={{
                font: '600 10px/14px var(--font-family-halo)',
                letterSpacing: '0.06em', textTransform: 'uppercase',
              }}>{it.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* ───────────── Card primitives ─────────────
   The canonical card is dark slate-B with a 1px slate-A inner border, 12px
   radius, 20px inner padding. */
function Card({ children, padded = true, style, onClick }) {
  return (
    <div onClick={onClick} style={{
      background: 'var(--halo-slate-b)',
      border: '1px solid var(--halo-grey-800)',
      borderRadius: 12, padding: padded ? 20 : 0,
      cursor: onClick ? 'pointer' : 'default',
      ...style,
    }}>{children}</div>
  );
}

/* ───────────── DataField ─────────────
   The "INBOUND / MW180" label-over-value pattern used dozens of times. */
function DataField({ label, value, sub, muted, align = 'left' }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', textAlign: align, minWidth: 0 }}>
      <span className="mw-status-meta-400-cap" style={{
        color: muted ? 'rgba(228,233,238,0.5)' : 'var(--content-tertiary)',
        whiteSpace: 'nowrap',
      }}>{label}</span>
      <span style={{
        font: '500 16px/24px var(--font-family-halo)',
        color: 'var(--content-primary)', whiteSpace: 'nowrap',
      }}>{value}</span>
      {sub && <span style={{
        font: '400 12px/16px var(--font-family-halo)',
        color: 'var(--content-tertiary)',
      }}>{sub}</span>}
    </div>
  );
}

/* ───────────── CardTurnaround ─────────────
   Canonical 3-row card: Inbound / Progress / Outbound. */
function CardTurnaround({ inbound, ata, origin, progress, total, stand, outbound, std, dest, onPress }) {
  return (
    <Card onClick={onPress} style={{ padding: 20 }}>
      {/* Inbound row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 70px', gap: 12, alignItems: 'start' }}>
        <DataField label="INBOUND" value={inbound} />
        <DataField label="ATA" value={ata} />
        <DataField label="ORIGIN" value={origin} muted />
      </div>
      {/* Progress row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 70px', gap: 12, alignItems: 'center', margin: '14px 0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon name="turnaround" size={18} />
          <span style={{ font: '700 18px/20px var(--font-family-halo)', color: 'var(--content-primary)' }}>{progress}/{total}</span>
          <div style={{
            flex: 1, height: 7, borderRadius: 999, background: 'var(--halo-grey-800)', overflow: 'hidden',
          }}>
            <div style={{
              width: `${(progress / total) * 100}%`, height: '100%',
              background: '#fafafa', borderRadius: 999,
            }} />
          </div>
        </div>
        <DataField label="STAND" value={stand} muted />
      </div>
      {/* Outbound row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 70px', gap: 12, alignItems: 'start' }}>
        <DataField label="OUTBOUND" value={outbound} />
        <DataField label="STD" value={std} />
        <DataField label="DEST" value={dest} muted />
      </div>
    </Card>
  );
}

/* ───────────── CardFlight ─────────────
   The compact horizontal card from the "Flights" subtab. */
function CardFlight({ direction='INBOUND', flightNo, eta, etaMuted, dest, stand, status, etaSub, onPress, statusTone='warning' }) {
  return (
    <Card onClick={onPress} style={{ padding: 16 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{
          width: 36, height: 28, borderRadius: 6, background: 'var(--blue-500)',
          display: 'grid', placeItems: 'center', flexShrink: 0,
        }}>
          <MoonwareMark size={14} color="#fafafa" />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            font: '600 10px/14px var(--font-family-halo)',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            color: 'var(--content-tertiary)',
          }}>{direction}</div>
          <div style={{ font: '700 14px/18px var(--font-family-halo)', color: 'var(--content-primary)' }}>{flightNo}</div>
        </div>
        <DataField label={direction === 'INBOUND' ? 'ETA' : 'ETD'} value={eta} sub={etaSub} muted={etaMuted} />
        <DataField label="STAND" value={stand} muted />
        {status && <Pill tone={statusTone} size="sm">{status}</Pill>}
      </div>
    </Card>
  );
}

/* ───────────── ListRow (settings, contacts, conversations) ───────────── */
function ListRow({ icon, iconBg = 'var(--button-surface-card)', avatar, title, subtitle, right, onPress, divider }) {
  return (
    <div onClick={onPress} style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 16px',
      cursor: onPress ? 'pointer' : 'default',
      borderBottom: divider ? '1px solid var(--border-divider-secondary)' : 'none',
    }}>
      {avatar && <div style={{
        width: 40, height: 40, borderRadius: '50%', background: 'var(--halo-grey-800)',
        display: 'grid', placeItems: 'center', color: 'var(--content-primary)', flexShrink: 0,
        font: '600 14px/20px var(--font-family-halo)',
      }}>{avatar}</div>}
      {icon && !avatar && <div style={{
        width: 40, height: 40, borderRadius: 10, background: iconBg,
        display: 'grid', placeItems: 'center', color: 'var(--content-primary)', flexShrink: 0,
      }}><Icon name={icon} size={20} /></div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1, minWidth: 0 }}>
        <div className="mw-description-600" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{title}</div>
        {subtitle && <div className="mw-description-400" style={{
          color: 'var(--content-tertiary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>{subtitle}</div>}
      </div>
      {right}
    </div>
  );
}

/* ───────────── Alert (in-line banner) ───────────── */
function Alert({ tone = 'info', title, body, action }) {
  const tones = {
    info:     { bg: 'var(--surface-info)',     fg: 'var(--content-info)',     icon: 'info' },
    positive: { bg: 'var(--surface-positive)', fg: 'var(--content-positive)', icon: 'check' },
    warning:  { bg: 'var(--surface-warning)',  fg: 'var(--content-warning)',  icon: 'alert' },
    critical: { bg: 'var(--surface-critical)', fg: 'var(--content-critical)', icon: 'alert' },
  };
  const t = tones[tone];
  return (
    <div style={{
      background: t.bg, color: t.fg, padding: '12px 16px', borderRadius: 12,
      display: 'flex', alignItems: 'flex-start', gap: 12,
    }}>
      <Icon name={t.icon} size={20} style={{ marginTop: 2, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="mw-description-600">{title}</div>
        {body && <div className="mw-description-400" style={{ opacity: 0.9, marginTop: 2 }}>{body}</div>}
      </div>
      {action}
    </div>
  );
}

/* ───────────── TaskRow (inside the Tasks card stack) ─────────────
   The hero pattern: time range + label + status pill + progress ring + chevron. */
function TaskRow({ start, end, title, statusLabel, statusTone='outline', progress, total, ringState='pending', ringLabel, onPress }) {
  return (
    <div onClick={onPress} style={{
      display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', cursor: onPress ? 'pointer' : 'default',
    }}>
      <div style={{ width: 38, textAlign: 'center', color: 'var(--content-secondary)' }}>
        <div style={{ font: '500 12px/18px var(--font-family-halo)' }}>{start}</div>
        <div style={{ font: '500 10px/14px var(--font-family-halo)', color: 'var(--content-muted)' }}>—</div>
        <div style={{ font: '500 12px/18px var(--font-family-halo)' }}>{end}</div>
      </div>
      <div style={{
        flex: 1, padding: '12px 14px', borderRadius: 10,
        background: 'var(--halo-slate-c)',
        display: 'flex', alignItems: 'center', gap: 12,
      }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="mw-description-600">{title}</div>
          {statusLabel && <div style={{ marginTop: 6 }}><Pill tone={statusTone} size="sm">{statusLabel}</Pill></div>}
        </div>
        <ProgressRing value={progress} total={total} state={ringState} size={56} label={ringLabel} />
        <Icon name="chevron" size={20} style={{ color: 'var(--content-tertiary)' }} />
      </div>
    </div>
  );
}

/* ───────────── Avatar ───────────── */
function Avatar({ initials, size = 36, color = 'var(--blue-500)' }) {
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%', background: color,
      display: 'grid', placeItems: 'center', color: '#fafafa',
      font: `600 ${size * 0.4}px/1 var(--font-family-halo)`,
      flexShrink: 0,
    }}>{initials}</div>
  );
}

/* ───────────── ChatBubble ───────────── */
function ChatBubble({ from = 'them', name, text, time, avatar }) {
  const me = from === 'me';
  return (
    <div style={{
      display: 'flex', gap: 8,
      flexDirection: me ? 'row-reverse' : 'row',
      alignItems: 'flex-end',
    }}>
      {!me && <Avatar initials={avatar || (name && name[0])} size={28} color="var(--halo-grey-800)" />}
      <div style={{ maxWidth: '70%', display: 'flex', flexDirection: 'column', alignItems: me ? 'flex-end' : 'flex-start' }}>
        {!me && name && <div style={{
          font: '500 12px/16px var(--font-family-halo)', color: 'var(--content-tertiary)',
          marginBottom: 4, marginLeft: 8,
        }}>{name}</div>}
        <div style={{
          padding: '10px 14px', borderRadius: 14,
          borderBottomRightRadius: me ? 4 : 14,
          borderBottomLeftRadius: me ? 14 : 4,
          background: me ? 'var(--blue-500)' : 'var(--halo-slate-c)',
          color: me ? '#fafafa' : 'var(--content-primary)',
          font: '400 14px/20px var(--font-family-halo)',
          wordBreak: 'break-word',
        }}>{text}</div>
        {time && <div style={{
          font: '400 10px/14px var(--font-family-halo)',
          color: 'var(--content-muted)', marginTop: 2,
          marginLeft: me ? 0 : 8, marginRight: me ? 8 : 0,
        }}>{time}</div>}
      </div>
    </div>
  );
}

Object.assign(window, {
  Icon, MoonwareMark, MoonwareLogo, Button, Input, Pill, Switch, ProgressRing,
  StatusBar, Header, IconButton, NavBar, BottomNav, Card, DataField,
  CardTurnaround, CardFlight, ListRow, Alert, TaskRow, Avatar, ChatBubble,
});

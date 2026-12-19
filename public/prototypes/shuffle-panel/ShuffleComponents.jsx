/* global React, Icon, Pill, Avatar */
const { useState, useMemo } = React;

/* ───────────── helpers ───────────── */

function initials(name) {
  return name.split(" ").map(p => p[0]).slice(0, 2).join("").toUpperCase();
}

/* Avatar color from name hash, picked from a constrained slate-friendly set. */
const AV_COLORS = [
  "var(--blue-500)", "var(--halo-grey-800)", "var(--green-600)",
  "var(--blue-800)", "var(--halo-grey-900)", "#5d4d7a", "#6b4a3e",
];
function avColor(name) {
  let h = 0;
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) & 0xff;
  return AV_COLORS[h % AV_COLORS.length];
}

/* ───────────── small atoms ───────────── */

function TaskTag({ flight, task }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6,
      font: '500 11px/14px var(--font-family-halo)',
      color: 'var(--content-secondary)',
    }}>
      <span style={{
        font: '600 11px/14px var(--font-family-halo)',
        color: 'var(--content-primary)', letterSpacing: '0.02em',
      }}>{flight}</span>
      <span style={{ color: 'var(--content-muted)' }}>·</span>
      <span>{task}</span>
    </span>
  );
}

function StatusPip({ tone = "default", children }) {
  const tones = {
    default:  { bg: 'var(--halo-grey-900)', fg: 'var(--content-secondary)' },
    info:     { bg: 'var(--blue-900)',      fg: 'var(--blue-300)' },
    positive: { bg: 'var(--green-800)',     fg: 'var(--green-500)' },
    warning:  { bg: 'var(--yellow-800)',    fg: 'var(--yellow-400)' },
    critical: { bg: 'var(--red-800)',       fg: 'var(--red-400)' },
  }[tone];
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: '2px 7px', borderRadius: 4,
      background: tones.bg, color: tones.fg,
      font: '600 10px/14px var(--font-family-halo)',
      letterSpacing: '0.06em', textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}>{children}</span>
  );
}

/* The priority badge — small, mono-feel */
function PriorityBadge({ level }) {
  const tone = level === "P1" ? "critical" : level === "P2" ? "warning" : "default";
  return <StatusPip tone={tone}>{level}</StatusPip>;
}

/* ───────────── Person chip — used in removed/added rows ─────────────
   The chip is colored by intent: red for removed, green for added, yellow
   for an unfilled gap. The chip itself is restrained — colored hairline +
   tinted icon, not a big bright block. */
function PersonRow({ kind, person, link, linkLabel, note }) {
  const palette = {
    removed: {
      fg:      'var(--red-400)',
      bg:      'rgba(229, 106, 119, 0.06)',
      border:  'rgba(229, 106, 119, 0.22)',
      glyph:   'minus',
    },
    added: {
      fg:      'var(--green-500)',
      bg:      'rgba(70, 173, 133, 0.06)',
      border:  'rgba(70, 173, 133, 0.24)',
      glyph:   'plus',
    },
    gap: {
      fg:      'var(--yellow-400)',
      bg:      'rgba(255, 217, 100, 0.06)',
      border:  'rgba(255, 217, 100, 0.24)',
      glyph:   'alert',
    },
  }[kind];

  const glyph = kind === "removed"
    ? <span style={{ color: palette.fg, font: '700 13px/1 var(--font-family-halo)' }}>−</span>
    : kind === "added"
      ? <span style={{ color: palette.fg, font: '700 13px/1 var(--font-family-halo)' }}>+</span>
      : <Icon name="alert" size={12} style={{ color: palette.fg }} />;

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '8px 10px', borderRadius: 8,
      background: palette.bg,
      border: `1px solid ${palette.border}`,
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: 4,
        display: 'grid', placeItems: 'center',
        background: 'rgba(0,0,0,0.18)',
        border: `1px solid ${palette.border}`,
        flexShrink: 0,
      }}>{glyph}</div>

      {person && (
        <Avatar initials={initials(person.name)} size={22} color={avColor(person.name)} />
      )}

      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{
          font: '500 13px/16px var(--font-family-halo)',
          color: kind === 'gap' ? 'var(--yellow-400)' : 'var(--content-primary)',
          display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap',
        }}>
          {kind === "gap" ? (
            <span style={{ textTransform: 'uppercase', letterSpacing: '0.05em', font: '600 11px/16px var(--font-family-halo)' }}>
              Unfilled
            </span>
          ) : (
            <>
              <span style={{
                textDecoration: kind === "removed" ? 'line-through' : 'none',
                textDecorationColor: kind === "removed" ? 'rgba(229,106,119,0.5)' : undefined,
                textDecorationThickness: '1px',
              }}>{person.name}</span>
              {person.role && (
                <span style={{ color: 'var(--content-muted)', font: '500 11px/16px var(--font-family-halo)' }}>
                  · {person.role}
                </span>
              )}
            </>
          )}
        </div>
        {(link || note) && (
          <div style={{
            font: '400 11px/16px var(--font-family-halo)',
            color: 'var(--content-tertiary)',
            marginTop: 1,
            display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap',
          }}>
            {note && <span>{note}</span>}
            {link && (
              <>
                {note && <span style={{ color: 'var(--content-muted)' }}>·</span>}
                <span style={{ color: 'var(--content-muted)' }}>{linkLabel}</span>
                <TaskTag flight={link.flight} task={link.task} />
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ───────────── CascadeStep ─────────────
   One step in the resolution chain. Renders:
     - left rail (step number + dependency line down)
     - task header (flight · task · stand · window · priority · slot)
     - removed row (red)
     - added row (green) OR gap row (yellow)
*/
function CascadeStep({ step, isLast }) {
  const isTrigger = step.step === 1;
  const isGap = step.kind === "gap";

  // Left-rail step number color
  const railColor = isTrigger
    ? 'var(--blue-500)'
    : isGap
      ? 'var(--yellow-500)'
      : 'var(--content-muted)';

  return (
    <div style={{ display: 'flex', gap: 12 }}>
      {/* Left rail */}
      <div style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        flexShrink: 0, paddingTop: 2,
      }}>
        <div style={{
          width: 22, height: 22, borderRadius: '50%',
          border: `1.5px solid ${railColor}`,
          background: 'var(--halo-slate-e)',
          display: 'grid', placeItems: 'center',
          font: '600 11px/1 var(--font-family-halo)', color: railColor,
        }}>{step.step}</div>
        {!isLast && (
          <div style={{
            width: 1.5, flex: 1, marginTop: 4, marginBottom: 4,
            background: 'var(--halo-grey-800)',
            backgroundImage: isGap
              ? 'linear-gradient(to bottom, var(--halo-grey-800) 50%, transparent 50%)'
              : undefined,
            backgroundSize: '1.5px 6px',
          }} />
        )}
      </div>

      {/* Step content */}
      <div style={{ flex: 1, minWidth: 0, paddingBottom: isLast ? 0 : 16 }}>
        {/* Step reason label */}
        <div style={{
          font: '600 10px/14px var(--font-family-halo)',
          letterSpacing: '0.06em', textTransform: 'uppercase',
          color: isTrigger ? 'var(--blue-400)' : isGap ? 'var(--yellow-400)' : 'var(--content-muted)',
          marginBottom: 6,
        }}>{step.reason}</div>

        {/* Task header card */}
        <div style={{
          padding: '10px 12px', borderRadius: 8,
          background: 'var(--halo-slate-c)',
          border: '1px solid var(--halo-grey-900)',
          marginBottom: 8,
        }}>
          <div style={{
            display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
            gap: 8, marginBottom: 4,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                font: '700 13px/18px var(--font-family-halo)',
                color: 'var(--content-primary)',
              }}>{step.task.flight}</span>
              <span style={{
                font: '500 13px/18px var(--font-family-halo)',
                color: 'var(--content-secondary)',
              }}>{step.task.name}</span>
            </div>
            <PriorityBadge level={step.task.priority} />
          </div>
          <div style={{
            display: 'flex', gap: 12, flexWrap: 'wrap',
            font: '500 11px/16px var(--font-family-halo)',
            color: 'var(--content-tertiary)',
            letterSpacing: '0.04em', textTransform: 'uppercase',
          }}>
            <span>STAND {step.task.stand}</span>
            <span>{step.task.window}</span>
            <span>SLOT {step.task.slot}</span>
          </div>
        </div>

        {/* Removed / Added / Gap rows */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {step.removed && (
            <PersonRow
              kind="removed"
              person={step.removed}
              note={step.removed.note}
              link={step.removed.to}
              linkLabel="→ to"
            />
          )}
          {step.added && (
            <PersonRow
              kind="added"
              person={step.added}
              link={step.added.from}
              linkLabel="← from"
            />
          )}
          {isGap && (
            <PersonRow kind="gap" note={step.gapReason} />
          )}
        </div>
      </div>
    </div>
  );
}

/* ───────────── ExpandedShuffle ───────────── */
function ExpandedShuffle({ shuffle, showHidden, onCollapse }) {
  const { trigger, aiSummary, counters, cascade } = shuffle;
  const triggerToneByKind = {
    "Agent unavailable": "critical",
    "Flight delay":      "warning",
    "Break window shifted": "warning",
    "Flight added":      "info",
    "Agent clocked in":  "positive",
    "Stand change":      "info",
  };

  return (
    <div style={{
      background: 'var(--halo-slate-b)',
      border: '1px solid var(--halo-grey-800)',
      borderRadius: 12,
      overflow: 'hidden',
      marginBottom: 12,
    }}>
      {/* Header — trigger event */}
      <div style={{
        padding: '14px 16px',
        background: 'linear-gradient(to bottom, rgba(23,121,218,0.06), transparent)',
        borderBottom: '1px solid var(--halo-grey-900)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 8, marginBottom: 8,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{
              font: '600 11px/14px var(--font-family-halo)',
              color: 'var(--content-primary)',
              letterSpacing: '0.02em',
            }}>{shuffle.time}</span>
            <span style={{
              font: '500 11px/14px var(--font-family-halo)',
              color: 'var(--content-muted)',
            }}>· {shuffle.relative}</span>
          </div>
          <button onClick={onCollapse} style={{
            background: 'transparent', border: 0, padding: 4,
            color: 'var(--content-muted)', cursor: 'pointer',
            display: 'grid', placeItems: 'center',
          }}>
            <Icon name="chevronDown" size={16} style={{ transform: 'rotate(180deg)' }} />
          </button>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6, flexWrap: 'wrap' }}>
          <StatusPip tone={triggerToneByKind[trigger.kind] || 'default'}>{trigger.kind}</StatusPip>
        </div>

        <div style={{
          font: '600 16px/22px var(--font-family-halo)',
          color: 'var(--content-primary)',
        }}>{trigger.headline}</div>
        <div style={{
          font: '400 12px/18px var(--font-family-halo)',
          color: 'var(--content-tertiary)',
          marginTop: 2,
        }}>{trigger.detail}</div>
      </div>

      {/* AI summary */}
      <div style={{
        padding: '12px 16px',
        background: 'var(--halo-slate-a)',
        borderBottom: '1px solid var(--halo-grey-900)',
        display: 'flex', gap: 10,
      }}>
        <div style={{
          width: 22, height: 22, borderRadius: 6,
          background: 'rgba(23,121,218,0.16)',
          border: '1px solid rgba(23,121,218,0.4)',
          display: 'grid', placeItems: 'center',
          flexShrink: 0,
          color: 'var(--blue-400)',
          font: '700 10px/1 var(--font-family-halo)',
          letterSpacing: '0.02em',
        }}>AI</div>
        <div>
          <div style={{
            font: '600 10px/14px var(--font-family-halo)',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            color: 'var(--content-muted)',
            marginBottom: 2,
          }}>Why this shuffle</div>
          <div style={{
            font: '400 13px/19px var(--font-family-halo)',
            color: 'var(--content-secondary)',
            textWrap: 'pretty',
          }}>{aiSummary}</div>
        </div>
      </div>

      {/* Counters strip */}
      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)',
        gap: 1, background: 'var(--halo-grey-900)',
        borderBottom: '1px solid var(--halo-grey-900)',
      }}>
        <CounterCell label="Changed" value={counters.changed} />
        <CounterCell label="Unfilled" value={counters.unfilled} tone={counters.unfilled > 0 ? 'critical' : 'default'} />
        <CounterCell label="Hidden" value={counters.hidden} muted />
        <CounterCell label="Unassigned" value={counters.totalUnassignedAfter} tone={counters.totalUnassignedAfter > 0 ? 'warning' : 'default'} emphasis />
      </div>

      {/* Cascade chain */}
      {cascade.length > 0 ? (
        <div style={{ padding: '16px 16px 14px' }}>
          <div style={{
            font: '600 10px/14px var(--font-family-halo)',
            letterSpacing: '0.06em', textTransform: 'uppercase',
            color: 'var(--content-muted)',
            marginBottom: 12,
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          }}>
            <span>Cascade · {cascade.length} step{cascade.length === 1 ? '' : 's'}</span>
            {counters.hidden > 0 && showHidden && (
              <span style={{
                font: '500 11px/14px var(--font-family-halo)',
                color: 'var(--content-tertiary)',
                textTransform: 'none', letterSpacing: 0,
              }}>+{counters.hidden} efficiency swaps hidden</span>
            )}
          </div>

          {cascade.map((step, i) => (
            <CascadeStep key={i} step={step} isLast={i === cascade.length - 1} />
          ))}

          {counters.hidden > 0 && !showHidden && (
            <button style={{
              width: '100%', marginTop: 4,
              background: 'transparent',
              border: '1px dashed var(--halo-grey-800)',
              padding: '10px 12px', borderRadius: 8,
              color: 'var(--content-tertiary)',
              font: '500 12px/16px var(--font-family-halo)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
            }}>
              <Icon name="more" size={16} />
              Show {counters.hidden} efficiency swap{counters.hidden === 1 ? '' : 's'}
            </button>
          )}
        </div>
      ) : (
        <div style={{
          padding: '16px',
          font: '400 12px/18px var(--font-family-halo)',
          color: 'var(--content-tertiary)',
        }}>
          <em>Cascade detail not modeled for this shuffle — collapse to see other events.</em>
        </div>
      )}
    </div>
  );
}

function CounterCell({ label, value, tone = 'default', muted, emphasis }) {
  const fg = {
    default:  'var(--content-primary)',
    critical: 'var(--red-400)',
    warning:  'var(--yellow-400)',
    positive: 'var(--green-500)',
  }[tone];

  return (
    <div style={{
      padding: '10px 12px',
      background: 'var(--halo-slate-b)',
      display: 'flex', flexDirection: 'column', gap: 2,
    }}>
      <div style={{
        font: '600 9px/12px var(--font-family-halo)',
        letterSpacing: '0.06em', textTransform: 'uppercase',
        color: 'var(--content-muted)',
      }}>{label}</div>
      <div style={{
        font: `${emphasis ? 700 : 600} 18px/22px var(--font-family-halo)`,
        color: muted ? 'var(--content-muted)' : fg,
      }}>{value}</div>
    </div>
  );
}

/* ───────────── CollapsedShuffle ───────────── */
function CollapsedShuffle({ shuffle, onExpand }) {
  const { trigger, counters } = shuffle;
  const triggerToneByKind = {
    "Agent unavailable": "critical",
    "Flight delay":      "warning",
    "Break window shifted": "warning",
    "Flight added":      "info",
    "Agent clocked in":  "positive",
    "Stand change":      "info",
  };

  return (
    <button onClick={onExpand} style={{
      width: '100%',
      background: 'var(--halo-slate-b)',
      border: '1px solid var(--halo-grey-900)',
      borderRadius: 10,
      padding: '12px 14px',
      marginBottom: 8,
      cursor: 'pointer',
      textAlign: 'left',
      display: 'flex', flexDirection: 'column', gap: 6,
      transition: 'border-color .12s, background .12s',
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--halo-grey-800)'}
    onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--halo-grey-900)'}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            font: '600 11px/14px var(--font-family-halo)',
            color: 'var(--content-primary)',
          }}>{shuffle.time}</span>
          <span style={{
            font: '500 11px/14px var(--font-family-halo)',
            color: 'var(--content-muted)',
          }}>· {shuffle.relative}</span>
        </div>
        <StatusPip tone={triggerToneByKind[trigger.kind] || 'default'}>{trigger.kind}</StatusPip>
      </div>

      <div style={{
        font: '500 13px/18px var(--font-family-halo)',
        color: 'var(--content-primary)',
      }}>{trigger.headline}</div>

      <div style={{
        display: 'flex', alignItems: 'center', gap: 10,
        font: '500 11px/14px var(--font-family-halo)',
        color: 'var(--content-tertiary)',
        letterSpacing: '0.04em', textTransform: 'uppercase',
      }}>
        <span style={{ color: 'var(--content-secondary)' }}>{counters.changed} changes</span>
        {counters.unfilled > 0 && (
          <>
            <span style={{ color: 'var(--halo-grey-800)' }}>|</span>
            <span style={{ color: 'var(--red-400)' }}>{counters.unfilled} unfilled</span>
          </>
        )}
        <span style={{ color: 'var(--halo-grey-800)' }}>|</span>
        <span>
          <span style={{ color: 'var(--content-secondary)' }}>{counters.totalUnassignedAfter}</span>{" "}
          unassigned total
        </span>
        <span style={{ marginLeft: 'auto', display: 'inline-flex', alignItems: 'center', color: 'var(--content-muted)' }}>
          <Icon name="chevron" size={14} />
        </span>
      </div>
    </button>
  );
}

window.ExpandedShuffle = ExpandedShuffle;
window.CollapsedShuffle = CollapsedShuffle;

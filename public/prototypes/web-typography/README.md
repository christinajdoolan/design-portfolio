Every piece of text in the HALO web app sets its font with **one text style**: `font: var(--Status-meta-medium);`. Never set a raw size, weight or line height. In MUI `sx` objects write `font: "var(--Status-meta-medium)"`.

Style names use size words, not numbers (`--Title-large`, `--Title-medium`, `--Title-small`). Numbers stay in the base variables (`--Font-size-500`), the same way colors keep numbers in the palette (`--Blue-500`) and names in the semantic layer (`--Content-primary`). Medium is the default size in every family. Status-meta-medium is the default for most text.

## Two layers

| Layer | File | What it holds | Color equivalent |
| --- | --- | --- | --- |
| Base variables | `web/src/variables.css` | Font sizes, line heights, weights | `--Blue-500`, `--HALO-Grey-700` |
| Text styles | `web/src/variablesCommon.css` | 16 named styles, each one size + line height + weight + family | `--Content-primary`, `--Surface-secondary` |

### Base variables

Seven steps, 300 to 900, each with one line height. 400–700 match mobile; 800 and 900 are web only. Nothing goes below 10px.

| Step | Size | Line height | Stored as |
| --- | --- | --- | --- |
| 300 | 10px | 12px | `calc(12 / 10)` |
| 400 | 12px | 16px | `calc(16 / 12)` |
| 500 | 14px | 18px | `calc(18 / 14)` |
| 600 | 16px | 20px | `calc(20 / 16)` |
| 700 | 18px | 22px | `calc(22 / 18)` |
| 800 | 24px | 28px | `calc(28 / 24)` |
| 900 | 32px | 40px | `calc(40 / 32)` |

- **Weights:** 400, 500 and 600 only.
- **Family:** `"Inter", "Noto Sans JP", sans-serif`.
- **Line heights are ratios** so each gives an exact pixel value at its own size, and a child that changes only its size scales its line height instead of inheriting a fixed one.
- **They are tighter than mobile Figma** (14/20, 16/24) so the web keeps its dense tables.

## Text styles

| Style | Size / line / weight | Use it for |
| --- | --- | --- |
| `--Title-large` | 24 / 28 / 600 | Page title, one per page; on two-column pages, the selected item's name in the main panel |
| `--Title-medium` | 18 / 22 / 600 | Anything directly on a page: panel, section, widget and modal titles, confirmation questions, every empty-state headline |
| `--Title-small` | 16 / 20 / 600 | Titles nested inside a region: card titles and sub-sections |
| `--Description-medium` | 14 / 18 / 500 | The line under any title, messages, banners, the explanation under an empty-state headline |
| `--Description-small` | 12 / 16 / 400 | Help text, hints, errors, Required markers, "(optional)", event notes |
| `--Status-meta-xlarge-strong` | 32 / 40 / 600 | Dashboard KPI numbers |
| `--Status-meta-medium` | 14 / 18 / 500 | **Default.** Values, table cells, inputs, every table header, labels above a form field |
| `--Status-meta-medium-strong` | 14 / 18 / 600 | Identity of a row or item, side-panel group headers and item names, labels to the left of a field |
| `--Status-meta-small` | 12 / 16 / 500 | Read-only labels over a medium value, the line under an identity, compact data, simple hovers |
| `--Status-meta-small-strong` | 12 / 16 / 600 | Pills, counts, timeline bar labels |
| `--Status-meta-xsmall` | 10 / 12 / 500 | Captions and timestamps in dense timelines and maps; labels over a small value |
| `--Status-meta-xsmall-strong` | 10 / 12 / 600 | Tiny badges and counters, small pills, a pill inside a pill or bar |
| `--Button-medium` | 14 / 18 / 600 | Buttons, tabs, sub-tabs, segmented options, nav items |
| `--Button-small` | 12 / 16 / 600 | Small buttons and text links, Expand all / Collapse all |
| `--Chat-medium` | 14 / 18 / 400 | Chat message bodies only |

## Which style for which text

Choose the family by the text's job, then the size by its level.

| Kind of text | Style | Example |
| --- | --- | --- |
| Page title | Title-large | "Dashboard" |
| Description under any title (page, modal, card) | Description-medium | Live Roster subtitle |
| Region title (on a page, or a modal title) | Title-medium | "Turnaround alerts" |
| Nested title (card, sub-section) | Title-small | Card title in the crew shift modal |
| Settings page header | Title-large (a nested section: Title-medium) | "Admin console" |
| Large data stat | Status-meta-xlarge-strong | Dashboard alert counts |
| Empty-state headline, anywhere | Title-medium, Content-muted | "No activity" |
| Text under an empty-state headline | Description-medium, Content-muted | The explanation under "No activity" |
| Label above a form field | Status-meta-medium | "Work email" |
| Label to the left of a field | Status-meta-medium-strong | "Online" toggle label |
| Read-only label above a value | One step below the value | Status-meta-small over Status-meta-medium |
| The value it names | Status-meta-medium | "JAL Ground Services" |
| Setting or radio option name | Status-meta-medium | "Assigned airport" |
| Identity of a list row | Status-meta-medium-strong | Flight number in Departures |
| Secondary line under it | Status-meta-small | "Stand 12 • JA123A" |
| Help, hint, error | Description-small | Password requirements |
| Button / link | Button-medium / Button-small | Log in / Forgot password |
| Table column header | Status-meta-medium, Content-tertiary on Surface-tertiary | Every table |
| Side-panel group header and item name | Status-meta-medium-strong | "SUNDAY", "Team Eclipse" |
| Pill | Status-meta-small-strong (small or nested: Status-meta-xsmall-strong) | Status pill / LEAD |

## Rules

1. **One Title-large per page.** Title styles never go on table cells, cards in a list, or pills.
2. **Labels go by position.** In a form, a label above a field is Status-meta-medium, the same as its value; a label to the left is Status-meta-medium-strong. Anywhere else (read-only), a label is one size smaller than its value: small over medium, xsmall over small.
3. **Charts are the exception.** ECharts and Chart.js draw on a canvas and can't read CSS variables, so chart configs keep numeric sizes at the scale's values (10, 12, 14).
4. **A crossed-out time is one size smaller than the time beside it**, and its day marker (-1) matches it.

## Cards and panels

Map cards and the turnaround details panel share one pattern: a bold title, a lighter line under it, and labels one size smaller than their values. Map cards are dense, so their text is one size smaller than the panel's.

| Element | Map cards | Details panel |
| --- | --- | --- |
| Title | Status-meta-medium-strong | Status-meta-medium-strong |
| Line under the title | Status-meta-small (crew and GSE: Status-meta-xsmall) | — |
| Label | Status-meta-xsmall | Status-meta-small |
| Value, times and counts | Status-meta-small | Status-meta-medium |
| Line under a value | — | Status-meta-small |
| Event notes, photo details | — | Description-small |

## Hovers

Bordered hovers: grey text Status-meta-xsmall, white text Status-meta-small (bold white text Status-meta-small-strong), long lists Status-meta-xsmall, buttons Button-small. Simple one-line hovers: Status-meta-small.

## Not yet converted

Two things still use raw sizes: the 16px input size in App.css (it stops iPhones zooming in on inputs), and labels drawn directly on the map (markers, airports, stands and cluster counts). Map labels need text styles decided with design.

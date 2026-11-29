# 04: Design System (as currently coded)

Everything here comes from `hazy.css`. The character builder has its own unrelated styles (`builder.css`).

## Color palette

Defined as CSS custom properties in `:root`:

| Token | Hex | Role today |
|---|---|---|
| `--color-dark-blue` | `#292D39` | Page background, header, footer |
| `--color-deep-blue` | `#2D3343` | Defined, unused |
| `--color-charcoal` | `#3A3A3C` | Defined, unused |
| `--color-light-cream` | `#F6E2CA` | Card background |
| `--color-muted-gold` | `#B19E70` | Card border (4px) |
| `--color-teal` | `#28606C` | Panel border (2px) |
| `--color-muted-teal` | `#769BA3` | Panel background |
| `--color-soft-pink` | `#DABDB7` | Unvisited links |
| `--color-text-title` | `#CEAB67` | Site title (gold) |
| `--color-text-light` | `#FFFFFF` | Nav text, **list items** (causes the contrast bug) |
| `--color-text-light-accent` | `#F6E2CA` | Nav hover, subtitle |
| `--color-text-dark` | `#000000` | `.dark` class |
| `--color-text-dark-accent` | `#170024` | Defined, unused |

Hard-coded colors outside the palette: `pink` (visited links), `orange` (hover), `red` (active), `#FEFAEB` (dropdown background), `#FAA00F` (dropdown active), `#111` (mobile menu), plus the debug `h2` colors in the media queries.

**Feel:** midnight navy outer frame → dusty teal panels → parchment cards with gold borders. It reads as "fantasy tavern notice board", which suits the brand.

## Typography

All from Google Fonts in one `@import`:

| Element | Font | Size | Notes |
|---|---|---|---|
| Site title `#titleText` | **Tangerine** (calligraphic script) | 5rem | Gold `#CEAB67` |
| `h1` (default) | MedievalSharp | 5rem | Overridden by Tangerine on the title |
| `h2` page titles | **Modern Antiqua** | 3rem | Underlined |
| `h3` card titles | Modern Antiqua | 1.5rem | |
| `h4` subtitle | Modern Antiqua | 1rem (subtitle 1.5rem bold) | "It's Magic!" |
| `p` body | **Nova Cut** | 1rem | Max width 420px, centered |
| `li` lists, nav | **Nova Flat** | 0.8rem (lists) / 1.5rem (nav) | Lists capped at 250px wide, no bullets |

Things to notice:
- Five decorative display fonts and no plain readable body font. Nova Cut and Nova Flat are stylized and tiring to read at length, especially for the 15 KB rules page.
- Lists at 0.8rem in a stylized font, white on cream, 250px wide, makes them the least readable part of the site.
- Everything is center-aligned, including multi-paragraph text and bulleted features.
- The fallback is `cursive`, so if Google Fonts fails, the browser uses Comic Sans–style fonts.

## Layout

```
┌──────────────── header (dark blue) ────────────────┐
│     Hazy Wizard Studios   (Tangerine, gold)         │
│          It's Magic!                                │
│     Projects ▾   Media ▾   News                     │
├──────────────── main#bodyMain (80vh) ──────────────┤
│  <object> → pages/X.html                            │
│   ┌──── .panel (muted teal, 99vw) ────┐             │
│   │   H2 underlined                   │             │
│   │   ┌── .card (cream, gold border) ┐│             │
│   │   │ h3 / p / li                  ││             │
│   │   └──────────────────────────────┘│             │
│   └───────────────────────────────────┘             │
├──── footer (position:absolute; bottom:0) ──────────┤
│   email · © 2024 · Web Design by Skippy_zk          │
└─────────────────────────────────────────────────────┘
```

- Fixed heights: main `80vh`, News body `880px`, iframes `680px`
- `.panel` is `99vw`, which can cause a small horizontal scroll
- Cards have no max width; their text is narrowed by `p`/`li` max widths instead
- No spacing scale; margins and padding mix `em`, `rem` and `px` values
- No border radius, shadows or images

## Responsive behavior

| Breakpoint | What actually happens |
|---|---|
| ≤576px portrait | Desktop nav hidden, hamburger shown, subtitle hidden, `h1` 3rem, `h2` 2.5rem **and yellow**, main 70vh |
| ≤576px tall landscape | `h2` red (debug only) |
| 577–767px portrait | `h2` black (debug only) |
| 577–767px tall landscape | `h2` pink (debug only) |
| Tablet / laptop / large | **Ignored**: values are missing `px` |

So in practice there are two layouts: phone-portrait and everything else.

## Interaction states

| Element | Hover | Active |
|---|---|---|
| Links | orange | red |
| Visited links | pink | n/a |
| Nav links | cream | cream background |
| Dropdown items | `#FEFAEB` (same as the background, so no visible change) | orange `#FAA00F` |

No `:focus-visible` styles, so keyboard users can't see where they are.

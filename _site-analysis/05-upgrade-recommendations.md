# 05: Upgrade Recommendations

Ordered so each step pays off by itself. Steps 1–2 can be done in an evening on the current code. Step 3 is the real rebuild.

## Step 1: Quick fixes on the current site (about 1 hour)

These make the live site presentable while the rebuild happens:

- [ ] Fix the three case-mismatched links (`Discord.html`, `FullRpg.html`, `Builder.html`)
- [ ] Change `li` color to a dark color inside `.card` (e.g. `.card li { color: var(--color-text-dark); }`)
- [ ] Delete the debug `h2{color:…}` rules from every media query
- [ ] Fix the news date (2025 → 2026?) and the footer year
- [ ] Add Only Guns to `Projects.html`
- [ ] Delete the stray `et --hard 9acec…` file
- [ ] Fix the typos listed in `03-issues-and-bugs.md`
- [ ] Remove `<script src="hazy.js">` from the `pages/*.html` files

## Step 2: Make the broken features work

- [ ] **Character builder:** move both `<script>` tags to the end of `<body>`, with jQuery first (or wrap `builder.js` in `$(function(){ … })`). Either remove the "Generate PDF" button or make it `window.print()` with a print stylesheet until a real PDF export exists.
- [ ] **YouTube:** replace the channel iframe with an embed of the latest video or an uploads playlist (`youtube.com/embed/videoseries?list=UU…`), or just use a big "Watch on YouTube" card.
- [ ] **Instagram:** embed 2–3 specific posts, or use a link card with a few images taken from `img/`.
- [ ] Add a close (✕) button to the mobile menu.

## Step 3: Rebuild the structure

### Replace the `<object>` loader with real pages
Each page should be its own URL (`/projects/only-guns/`, `/about/`, `/news/`). The simplest way to keep one shared header and footer without copy-pasting:

| Option | Effort | Notes |
|---|---|---|
| **Jekyll** (already built into GitHub Pages) | Low | `_layouts/default.html` holds the header and footer; each page is a short `.md` or `.html` file. News posts become `_posts/2026-01-17-only-guns-demo.md`. No build tools to install. |
| Astro / Eleventy + GitHub Action | Medium | More flexible, components, still static |
| Copy header and footer into each page | Lowest | Works, but every nav change means editing every file |

Jekyll is the most natural fit: zero hosting changes, and news, projects and the rules all become easy-to-edit Markdown.

### Suggested information architecture

```
Home            ← hero (logo + current flagship game), latest news, featured projects
Games
  ├─ [Flagship JRPG]   ← the current main project
  ├─ Only Guns
  ├─ Spooky Investigation  (Play the demo)
  ├─ Hordes of Vera
  └─ VR Game          (or hide until there's more to say)
Crown and Blood
  ├─ Player Rules
  ├─ Character Builder
  └─ GM Rules (when ready)
News / Devlog
About           ← studio pillars + team (skippy, Mike)
Community       ← Discord, YouTube, Instagram, Whatnot, email
```

Changes from today: About gets a nav slot, Media becomes "Community", Projects becomes "Games", Crown and Blood gets its own section, and the main game leads the home page.

### A consistent project page template
Every game page should have the same sections, so placeholders are obvious and easy to fill in:

1. Key art / header image
2. One-line hook + 2–3 sentence pitch
3. Screenshots or concept art (3–6)
4. Feature list (bulleted, left-aligned, readable)
5. Status badge: *In development · Internal demo · Demo available · Released*
6. Call to action: Play demo / Join Discord / Wishlist / Follow

## Step 4: Design refresh (keep the identity, fix readability)

- **Keep:** the palette, Tangerine for the logo, Modern Antiqua for headings, the parchment-card motif.
- **Change:** use a readable body font (e.g. a clean serif like *Crimson Pro* or *EB Garamond*, or a humanist sans) for paragraphs and lists; keep Nova fonts for nav and accents at most.
- Left-align body text and lists; center only titles.
- Make sure every text/background pair meets 4.5:1 contrast (dark text on cream, light text on navy).
- Add real imagery: logo, key art, screenshots. Convert the 8 MB GIF to MP4/WebM, or drop it.
- Use real breakpoints (with units), fluid widths and a footer that sits after the content instead of on top of it.
- Visible `:focus-visible` outlines, keyboard-openable menus.
- Give the character builder the site theme.

## Step 5: Polish and discoverability

- Unique `<title>` and `<meta name="description">` per page
- Open Graph image and tags so links shared on Discord, socials or Whatnot show a proper preview card
- Favicon (a wizard hat), `404.html`, `sitemap.xml`
- Optional: simple privacy-friendly analytics (e.g. GoatCounter or Plausible) to see which games get attention
- Optional: newsletter signup for demo announcements
- Replace the two-line README with dev notes (how to run locally, how to add a news post or project)

## Content to-dos (owner: studio)

- [ ] Decide what The Meridian is today: is it the current flagship JRPG, or should it be retired?
- [ ] Write or refresh the flagship game's page
- [ ] Post Only Guns demo news (or a status update), plus a recent devlog
- [ ] Decide whether the VR Game stays public
- [ ] Resolve the Stone Skin Media / Hazy Wizard Studios naming on itch.io
- [ ] Rewrite the studio pillars in a public voice for the About page
- [ ] Gather images: logo, key art, screenshots, concept art (the 6 `wiz` images may already be usable)
- [ ] Confirm the contact email

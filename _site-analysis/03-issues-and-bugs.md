# 03: Issues and Bugs

Ordered by how much a visitor would notice. Line numbers refer to the files as of Nov 29, 2026.

## 🔴 Critical: broken for visitors

### 1. Case-mismatched links return 404 on GitHub Pages
GitHub Pages is case-sensitive. These work on Windows locally but fail live:

| File:line | Link | Real file |
|---|---|---|
| `pages/Media.html:18` | `discord.html` | `Discord.html` |
| `pages/Projects.html:28` | `FullRPG.html` | `FullRpg.html` |
| `pages/CrownAndBlood.html:19` | `charBuilder/builder.html` | `charBuilder/Builder.html` |

### 2. Feature lists are white text on a cream background
`hazy.css` sets every `li` to `color: var(--color-text-light)` (#FFFFFF), and lists sit inside `.card` (background #F6E2CA). Every feature list on Only Guns, Spooky, Hordes of Vera, The Meridian, VR Game and the About Us pillars is nearly invisible. Contrast ratio is about 1.2:1; WCAG asks for at least 4.5:1.

### 3. Character builder doesn't work
`pages/charBuilder/Builder.html` loads `builder.js` **before** jQuery and in the `<head>`, before the buttons exist. `builder.js` calls `$('.up-button')` right away, so it fails with "`$` is not defined" and no click handlers are attached. The +/− buttons do nothing, the stats stay at 8 and the secondary stats at 32.
- The `$(document).ready` wrapper that would have fixed half of this is commented out (`builder.js`, around lines 108 and 136).
- "Generate PDF" is a plain form submit with no handler, so it just reloads the page.

### 4. Debug colors are still in the live CSS
`hazy.css:412–464`: each media query recolors `h2` as a test marker. On a phone in portrait mode **every page heading is yellow** (`:414`). Landscape phones get red, mid-size phones black or pink.
The tablet, laptop and large-screen queries (`:447`, `:452`, `:457`, `:462`) have no units (`768` instead of `768px`), so browsers ignore them completely.

### 5. YouTube and Instagram pages are probably blank
- `pages/Youtube.html`: YouTube sends `X-Frame-Options` on channel pages, so the iframe stays empty. Embedding works for `youtube.com/embed/<videoId>` or a playlist embed.
- `pages/Instagram.html`: `/embed` on a profile URL isn't a supported Instagram embed. Only individual posts can be embedded.

## 🟠 High: structural problems

### 6. Every page has the same URL (`<object>` loader)
See `01-site-structure.md`. No deep links, the back button doesn't work as expected, search engines see empty content, and every subpage reloads jQuery and fonts.

### 7. Subpages request a `hazy.js` that doesn't exist
Every `pages/*.html` has `<script src="hazy.js">`, which resolves to `pages/hazy.js`, and there's no file there. The result is a 404 in the console on every page view. These pages don't need the script anyway.

### 8. Footer overlaps content
`hazy.css:103`: `footer { position: absolute; bottom: 0 }` combined with fixed heights (`#newsBody { height: 880px }` at `:68`, `iframe { height: 680px }` at `:124`, `#bodyMain { height: 80vh }`). On long pages (Rules, Spooky) or short screens, the footer floats over the content, or the content gets cut off with a second scrollbar inside the object box.

### 9. Mobile menu can't be closed
`hazy.js` `toggleMenu()` only ever *opens* the overlay. There's no close button and no second-tap toggle. You can only leave by picking a page.

### 10. Dropdowns are mouse-only
The Projects and Media dropdowns open only on CSS `:hover`. They don't open from a keyboard (Tab) or reliably on tablets.

## 🟡 Medium: content and consistency

| # | Issue | Where |
|---|---|---|
| 11 | Newest news is dated **January 17, 2025**. The commit is Jan 17, 2026, so the year is probably wrong. Either way, it's the only update in about 10 months. | `pages/News.html:25` |
| 12 | Footer says © **2024** | `index.html` footer |
| 13 | **Only Guns** is missing from the Projects page; **VR Game** is missing from the nav dropdown | `Projects.html`, `index.html:25–31` |
| 14 | Hordes of Vera: "12 stages" on Projects vs "3 maps × 5 stages" on its own page | `Projects.html`, `WaveGame.html` |
| 15 | "Rules for Game Masters" is listed but isn't a link and has no page | `pages/CrownAndBlood.html:20` |
| 16 | Spooky Investigation demo is under **stone-skin-media**.itch.io, a different brand name | `pages/Spooky.html` |
| 17 | The Meridian says "Also High Score visible on website", which doesn't fit a story RPG | `pages/FullRpg.html` |
| 18 | Hordes of Vera says "Character armor concept art." with no image | `pages/WaveGame.html` |
| 19 | VR Game "There's More" card is empty | `pages/VrGame.html` |
| 20 | About Us is reachable only from one sentence on News | nav |
| 21 | No images on the site at all, while 7 sit unused in `img/` (one is an 8.2 MB GIF) | `img/` |

## 🔵 Low: markup, code hygiene, typos

### Invalid or sloppy HTML
- `index.html:44`: `<span class="material-icons">menu</menu></span>` has a stray `</menu>`
- `index.html:23–41`: `<div>` elements placed directly inside `<ul>` (only `<li>` is allowed)
- `index.html:26,29,30`: `id="crownButton"` is used **three times**. IDs must be unique.
- `index.html:27`: `id="Button"` (leftover placeholder)
- `index.html:47–48`: burger links have `onclick` but no `href`, so they aren't keyboard-focusable
- Cards on `Projects.html` and `Media.html`: `<h3><a …>Title</h3></a>` closes the tags in the wrong order
- `pages/OnlyGuns.html`: stray `</a>` in "Stay tuned, join us on Discord!"
- `pages/CrownAndBlood.html:18–20`: a `<p>` nested inside a `<p>`
- Unquoted `href` values throughout (`href=Ruleset/PlayerRules-1.html`)
- `pages/charBuilder/Builder.html:41`: option value `Elf=Blooded` (should be `Elf-Blooded`)
- `pages/charBuilder/Builder.html`: `<tbody>` is never closed

### JS hygiene
- `hazy.js:2`: `document.querySelector("#hambuger")` is a typo for "hamburger" and is never used
- `hazy.js`: leftover `console.log` calls
- `builder.js`: 15 `calculateX()` functions are defined but never called; the same math is copied out inline in `updateSecondaryStats()`
- jQuery is loaded on every page but only the builder uses it

### Repo hygiene
- **Stray file** at the root: `et --hard 9acec78b4c003a749db5a06033fa9e85944094bf`. It's a 2022 `git log` dump, probably from a mistyped `git reset --hard`. It's publicly served on the site. Safe to delete.
- `.vscode/launch.json` uses port 8080 while Live Server is set to 5501
- No `.nojekyll`, `favicon.ico`, `404.html`, `robots.txt` or `sitemap.xml`
- `README.md` is two lines

### Typos

| Text | Fix | File |
|---|---|---|
| Avialable (×4) | Available | OnlyGuns, Spooky, WaveGame, FullRpg, VrGame |
| Dialgoue | Dialogue | FullRpg.html:27 |
| single-plyaer | single-player | Projects.html:29 |
| intrueing | intriguing | Spooky.html:31 |
| unlcok | unlock | Spooky.html:34 |
| "A system to rules for TTRPG" | "A rules system for tabletop RPGs" | Projects.html:19 |
| "Please Check out" | "Please check out" | News.html:20 |
| "About US" (commit msg) | n/a | |

### SEO and sharing
- No `<meta name="description">`
- No Open Graph or Twitter card tags, so links shared on Discord or social media have no preview image
- Every page has the identical `<title>` "Hazy Wizard Studios"
- No favicon

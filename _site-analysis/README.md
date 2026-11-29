# Hazy Wizard Studios Website: Analysis

A snapshot of the website repo `HazyWizardStudios.github.io` as of **November 29, 2026**, written as a starting point for the site upgrade.

> This folder starts with an underscore on purpose. GitHub Pages (Jekyll) does not publish folders whose names start with `_`, so these notes stay in the repo without showing up on the live site.

## Documents

| File | What's in it |
|---|---|
| [01-site-structure.md](01-site-structure.md) | File map, how page loading works, navigation, tech stack, git branches and history |
| [02-content-inventory.md](02-content-inventory.md) | Every page and what it says: projects, studio pillars, socials, the Crown and Blood rules and character builder |
| [03-issues-and-bugs.md](03-issues-and-bugs.md) | Broken links, bugs, invalid markup, readability problems and typos, most serious first, with file and line |
| [04-design-system.md](04-design-system.md) | Colors, fonts, layout and responsive behavior as currently coded |
| [05-upgrade-recommendations.md](05-upgrade-recommendations.md) | Suggestions for the rebuild, in priority order |

## Summary

**What it is:** a hand-written static site (HTML, CSS, a few lines of JS, jQuery 3.6 from a CDN) hosted on GitHub Pages. It has one shell page (`index.html`) with a header, nav and footer. Clicking a nav item loads a separate HTML file from `pages/` into the middle of the page through an `<object>` tag. Nothing needs to be built.

**What's on it:** a News page (the landing page), an About Us page with 18 studio pillars, project pages for **Only Guns**, **Spooky Investigation**, **Hordes of Vera**, **The Meridian**, a **VR Game** and the **Crown and Blood** TTRPG ruleset (player rules plus a character builder), and a Media hub that embeds Discord, YouTube and Instagram.

**Overall state:** the visual identity is solid (fantasy fonts, a warm cream, gold and teal palette, a clear "It's Magic!" voice), and the studio pillars and project pitches are good raw material. The technical base is fragile, though, and much of the content is out of date.

### Top problems

1. **Several internal links return 404 on the live site.** GitHub Pages treats file names as case-sensitive: `discord.html`, `FullRPG.html` and `charBuilder/builder.html` don't match the real file names.
2. **List text is white on a cream background** almost everywhere, which makes every feature list hard or impossible to read.
3. **The character builder doesn't work.** Its script runs before jQuery loads, so the +/− buttons do nothing, and "Generate PDF" just reloads the page.
4. **Every page has the same URL.** Because pages load into an `<object>`, you can't link to a specific page, the back button doesn't work as expected, and search engines only see an empty shell.
5. **Debug colors are still live.** On phones the page headings turn **yellow**, plus other colors at other sizes, from leftover test media queries.
6. **The content is stale.** The footer says © 2024, and the newest news post (dated "January 17, 2025", though the commit is from January 17, **2026**) announces an internal Only Guns demo. The VR Game and The Meridian pages are mostly placeholders.
7. **The YouTube and Instagram embeds most likely show up blank.** Those services block being framed this way.

### Quick stats

| | |
|---|---|
| Pages | 1 shell + 13 content pages + rules page + character builder |
| Code | ~8.7 KB CSS, ~0.5 KB site JS, ~4 KB builder JS |
| Images in `img/` | 7 files (~10.3 MB), **none used anywhere** |
| Last commit | Jan 17, 2026: "Updated News and added About US" |
| Branches | `main` (live), `Test`, `Dev` (both last touched July 2024) |

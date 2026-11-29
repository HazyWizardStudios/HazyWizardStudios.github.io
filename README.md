# Hazy Wizard Studios website

Art deco, mobile-first studio site. Plain HTML, CSS and jQuery: no build step.
Hosted on GitHub Pages at https://hazywizardstudios.github.io

## Run it locally
Open the folder in VS Code and start **Live Server** (port 5501). Pages need a
local server (not `file://`) because the home page reads `news.html` and the lair loads modules.

## Where things live
| File | What it does |
|---|---|
| `hazy-config.js` | **Links, email, Firebase + Steam settings.** Start here. |
| `hazy.css` | The whole design system (colors, fonts, cards, layout) |
| `hazy.js` | Shared header, footer, menu, toasts, scroll effects |
| `hazy-auth.js` | Login, roles (member / officer / admin) and the database layer |
| `hazy-wiki.js` | The wiki (`wiki.html`) |
| `hazy-arcade.js` | Leaderboards + the Wisp Catcher cabinet (`arcade.html`) |
| `hazy-builder.js` | Crown and Blood character builder (`builder.html`) |
| `lair.js` | The three.js Wizard's Lair (`lair.html`) |
| `data/wiki-seed.js` | Starter wiki pages |
| `firebase/` | Database security rules + the optional Steam login function |
| `vendor/` | jQuery, three.js, marked, DOMPurify, Firebase (local copies) |
| `pages/` | Old addresses that now redirect to the new pages |

## Common jobs
- **Post news:** copy an `<article class="newsItem">` block to the top of the list in `news.html`. The home page shows the newest three automatically.
- **Add a game page:** copy `only-guns.html`, change the text, link it from `games.html`.
- **Turn on real logins:** see `_site-analysis/06-redesign-and-setup.md`.

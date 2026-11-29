# 01: Site Structure

## Hosting

- **Host:** GitHub Pages, org/user site → served at the domain root (`https://hazywizardstudios.github.io/`)
- **Repo:** `https://github.com/HazyWizardStudios/HazyWizardStudios.github.io.git`
- **Build step:** none. Plain static files. GitHub Pages will still run Jekyll over the repo by default, because there is no `.nojekyll` file.
- **Local dev:** VS Code Live Server on port 5501 (`.vscode/settings.json`), plus a Chrome debug config pointing at `localhost:8080` (`.vscode/launch.json`). The two ports don't match.

## File map

```
HazyWizardStudios.github.io/
├── index.html            ← the only real "page": header, nav, empty <main>, footer
├── hazy.css              ← all site styles (~465 lines)
├── hazy.js               ← page loader + hamburger toggle (~15 lines)
├── README.md             ← "HWS website" (2 lines)
├── .gitattributes
├── et --hard 9acec78…    ← stray file: an old `git log` dump from 2022 (see 03-issues)
├── .vscode/              ← launch.json, settings.json
├── img/                  ← wiz1–wiz6 (jpg/png), jabjabcross.gif (8.2 MB). Unused.
└── pages/
    ├── News.html         ← default page on load
    ├── AboutHWS.html     ← studio pillars (linked only from News)
    ├── Projects.html     ← project hub
    ├── OnlyGuns.html
    ├── Spooky.html       ← Spooky Investigation
    ├── WaveGame.html     ← Hordes of Vera
    ├── FullRpg.html      ← The Meridian
    ├── VrGame.html       ← VR Game (not in the nav dropdown)
    ├── CrownAndBlood.html← ruleset hub
    ├── Ruleset/PlayerRules-1.html
    ├── charBuilder/Builder.html, builder.css, builder.js
    ├── Media.html        ← social hub
    ├── Discord.html      ← Discord widget iframe
    ├── Youtube.html      ← YouTube channel iframe
    └── Instagram.html    ← Instagram embed iframe
```

## How page loading works

`hazy.js`:

```js
function changePage(newPage){
  document.getElementById("bodyMain").innerHTML =
    `<object type="text/html" data=pages/${newPage}></object>`;
  document.getElementById("hamburgerMenu").style.display = "none";
}
window.addEventListener("load", () => changePage("News.html"));
```

- Every nav click swaps an `<object>` into `<main id="bodyMain">`. Each content page is a **complete HTML document** with its own `<head>`, its own copy of jQuery, the Material Icons font and `/hazy.css`.
- Links *inside* a content page (for example the cards on Projects or the "About Us" link on News) navigate **inside the object box**, not the main window. The header stays put, but the address bar never changes.
- What follows from this:
  - Every page shares one URL, so you can't share a link to the Only Guns page.
  - The browser back button leaves the site instead of going to the previous page.
  - Search engines index `index.html` with an empty `<main>`. The content pages can still be indexed on their own, but without the header, nav or footer.
  - Each page load pulls jQuery and fonts again.

## Navigation

### Desktop (`.notBurger` items)

| Nav item | Type | Loads | Dropdown items |
|---|---|---|---|
| **Projects** | button | `Projects.html` | Crown and Blood Ruleset, Hordes of Vera, The Meridian, Only Guns, Spooky Investigation |
| **Media** | button | `Media.html` | Discord, Youtube, Instagram |
| **News** | link | `News.html` | n/a |

Dropdowns open on CSS `:hover`, so they don't work on touch screens or with a keyboard.

### Mobile (≤576px portrait)

Desktop nav is hidden and a Material Icons "menu" button appears. It opens a full-screen black overlay with **Projects / Media / News**. The overlay only closes when you pick a page, because there's no close button.

### Pages not reachable from the nav

- **About Us**: only linked from a sentence on the News page
- **VR Game**: only linked from the Projects page
- **Player Rules / Character Builder**: only from the Crown and Blood page

## Tech stack

| Thing | Version / source | Used for |
|---|---|---|
| jQuery | 3.6.0 via Google CDN | Only the character builder actually uses it. Every page loads it. |
| Google Fonts | MedievalSharp, Modern Antiqua, Nova Cut, Nova Flat, Tangerine | Typography (see 04) |
| Material Icons | Google Fonts | The hamburger icon only |
| Discord widget | server id `926975608066560010` | Discord page |

No analytics, no favicon, no meta description, no Open Graph/social preview tags.

## Git

- **Branches:** `main` (live), `Test` and `Dev`. Test and Dev sit at the same commit from July 2024 and are behind `main`.
- **Recent history on `main`:**

| Date | Commit |
|---|---|
| Feb 13, 2024 | added basic player rules page |
| Feb 13, 2024 | wow i closed an anchor in the wrong place |
| Apr 4, 2024 | Update index.html |
| May 21, 2024 | color updates / color updates 1 |
| Jul 29, 2024 | Ruleset Update 1 |
| Jul 30, 2024 | updated builder |
| Jan 17, 2026 | added Only Guns to Projects |
| Jan 17, 2026 | Updated News and added About US |

The site goes back to early 2022 (from the stray log file): it was first set up around Feb 2022, with jQuery and the Discord invite added soon after.

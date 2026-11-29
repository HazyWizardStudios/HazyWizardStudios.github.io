# 06: Redesign and Setup Guide

The site was rebuilt on **November 29, 2026**: art deco, mobile first, still plain HTML, CSS and jQuery with no build step. This guide covers what changed and the few things only you can do (they need your Google account).

## What's new

| Page | What it is |
|---|---|
| `index.html` | Home: The Meridian hero, pillars ticker, game bento grid, lair teaser, latest news (pulled live from `news.html`), Discord band |
| `meridian.html` | Flagship page for The Meridian |
| `only-guns.html`, `spooky-investigation.html` | Rebuilt game pages with concept images |
| `games.html` | Every project, including Hordes of Vera (with the combat clip) and the VR concept |
| `crown-and-blood.html` + `builder.html` | Ruleset hub + the character builder, now working (print / save as PDF, save in browser) |
| `wiki.html` | Wiki for Crown and Blood and The Meridian. Anyone reads; officers edit |
| `arcade.html` | Leaderboards + a first playable cabinet, *Wisp Catcher* |
| `lair.html` | The three.js Wizard's Lair. Drag to look around; every gold diamond is a link |
| `account.html` | Profile, display name, and (for admins) the roles panel |
| `about.html`, `news.html`, `community.html`, `404.html` | Polished pillars + team, devlog, socials, a themed not-found page |

Every page has its own URL, title, description and social preview image. Old `pages/*.html` links still work: they redirect to the new pages.

## Demo mode vs. live mode

Until Firebase is set up, the site runs in **demo mode**: the sign-in window offers *Member / Officer / Admin* buttons so you can try everything, and all edits and scores stay in **your browser only**. Nothing is shared and nothing is secure. That's expected.

## Turning on real logins (about 15 minutes, free)

1. Go to https://console.firebase.google.com and sign in with **hazywizardstudios@gmail.com**. Create a project (e.g. `hazy-wizard-studios`). Analytics: off is fine.
2. **Build → Authentication → Get started → Sign-in method → Google → Enable.**
3. **Authentication → Settings → Authorized domains:** add `hazywizardstudios.github.io` (and keep `localhost`; add `127.0.0.1` for Live Server).
4. **Build → Firestore Database → Create database** (production mode, any nearby region).
5. **Firestore → Rules:** paste the contents of `firebase/firestore.rules` and **Publish**.
6. **Project settings (gear) → Your apps → Web app `</>`**: register it and copy `apiKey`, `authDomain`, `projectId`, `appId` into `firebase` in `hazy-config.js`. (These keys are meant to be public. The rules are what protect the data.)
7. Push to GitHub, open the site, **sign in with hazywizardstudios@gmail.com**. That account is always an **admin** (it's hard-coded in both `hazy-config.js` and `firestore.rules`).
8. Open the **Wiki** and click **Import starter pages** to copy the starter content into the database.

## Roles

| Role | Can do |
|---|---|
| Member | Default for everyone who signs in. Post arcade scores. |
| Officer | Plus: create and edit wiki pages, see page history, restore old versions. |
| Admin | Plus: delete wiki pages, change anyone's role. |

**To make someone an officer:** they sign in once → you open **Account** → *Members and roles* → change their dropdown. Admins can't change their own role (ask another admin). To add more permanent owners, add their email to `ownerEmails` in `hazy-config.js` **and** to the list in `firestore.rules`.

The website hides buttons people can't use, but the real lock is `firestore.rules`: even someone poking at the code can't edit the wiki or change roles without the right role.

## Steam login (optional, later)

Steam can't log in from a static site alone. It needs a tiny server step, which is in `firebase/functions/index.js`.
1. Upgrade the Firebase project to **Blaze** (pay-as-you-go; this usage stays in the free allowance).
2. Get a Steam Web API key: https://steamcommunity.com/dev/apikey
3. Install the Firebase CLI, then from the `firebase/` folder: `firebase use --add`, `firebase functions:secrets:set STEAM_API_KEY`, `firebase deploy --only functions,firestore:rules`.
4. Paste the function URL into `steamLoginUrl` in `hazy-config.js`. The Steam button switches on automatically.

## Arcade: adding a game later

Any page can post and show scores:
```js
HWS.data.scores.submit('only-guns', 12345);   // signed-in players only
HWS.data.scores.top('only-guns', 10).then(rows => ...);
```
Add a tab button with `data-game="your-game-id"` in `arcade.html` and the board picks it up. Note: browser-submitted scores can be faked by a determined player. That's fine for fun; for prizes, verify scores in a Cloud Function.

## The Wizard's Lair

Built entirely in code: no models or textures to download. You stand in the middle of the room and **drag or swipe to look around** (inertia, pinch or scroll to zoom, arrow keys too). Tap any gold diamond, or use **Explore ✦**, for the links: orb → Meridian, shelves → Wiki, cabinet → Arcade, portrait → Spooky Investigation, door → About, target → Only Guns, cauldron → Character builder, telescope → News. **Midnight / Dusk / Arcane** re-light the whole room.

Inspiration came from three.js posts on X from the past month: rooms built only from code (@LexnLin, @MengTo), one-tap room re-lighting (@MengTo's studio-glass), a single drifting light in haze (@MariuszMitkow) and mrdoob's procedural-cathedral Codevember piece.

## Please review

- **The Meridian story:** the pages describe a time loop, a stolen bell and a framed rogue, with no level-ups and MMO-style rotations, based on your design notes. Trim anything you'd rather keep secret.
- **Only Guns / Spooky images are concept mockups**, labeled as such on the pages. Swap in real screenshots when you have them (`img/only-guns-1..3.jpg`, `img/spooky-1..3.png`).
- **Sgt. Impolite's lines** on the Only Guns page and in the mockups are placeholders I wrote. Replace them with real barks.
- **itch.io:** links now point to `hazywizardstudios.itch.io/spooky-investigation` (set in `hazy-config.js`). That page doesn't exist yet: move or re-upload the game under a Hazy Wizard Studios itch account.
- **News date:** the old site said "January 17, 2025" for the Only Guns demo, but it was committed January 17, **2026**, so the new news page uses 2026.
- **Team section** on About lists skippy (Executive Producer) and Mike (Executive Director).
- **Safe to delete later:** `pages/charBuilder/builder.css`, `pages/charBuilder/builder.js`, `img/wiz1-6`, `img/jabjabcross.gif` (now an MP4), and the stray `et --hard 9acec…` file.

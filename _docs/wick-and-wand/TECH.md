# Wick & Wand: tech notes

## Files (site repo: HazyWizardStudios.github.io)
- `wick-and-wand.html` — the whole game. Loads `vendor/jquery.min.js`, `hazy-config.js`, `hazy.js`, `hazy-auth.js` at the end only for login + score posting (`HWS.data.scores.submit(gameId, score)`); the game runs fine without them.
- `arcade.html` — Cabinet 02 (cover image, play button) + leaderboard tabs `wick-wand-s2-*`.
- `img/wick-and-wand.jpg` — 1200×630 cover / og:image.
- The claude.ai preview artifact is the same file minus the 4 site `<script>` tags and the "Back to the Arcade" link.

## Rendering
- 2D canvas at a fixed **240px height** (width follows aspect), scaled up with `image-rendering: pixelated`.
- Sprites are ASCII grids → canvases (`spr()`), with flipped and white-flash variants.
- Darkness: an offscreen canvas filled dark, light pools cut out with banded radial gradients (`destination-out`), then additive colour glows. Anything that must read in the dark (eyes, shots, lightning, meteors, aim rings, player) is drawn after the darkness pass.

## Code map (search these names)
- Data: `WIZARDS`, `T` (enemy book: behaviour + `wk` weaknesses), `MAPS`, `CARDS` (+ `OWNER` filters cards by wizard), `KITS`.
- Arena: `buildArena(map)` (seeded walls, ruins, braziers), `buildGrid` + `flowField` + `pathDir` (pathfinding), `collide`, `blocked`.
- Spells: `castBasic/castQ/castE` dispatch per wizard → `fireMissile, castChain, fireShotgun, castIce, castGust, castHole, castFire, castThorn, castMeteor, castLight`. Areas live in `Z` with `k` = gust/hole/thorn/meteor/fx (fire and ice zones have no `k`).
- Aiming: `startAim / releaseAim / pendPoint`; preview ring drawn in `draw()`.
- Damage: `damage(e, amt, kind)` → `mult()` (weakness, light-only, frozen-vs-fire, boss stun) → `label()` (WEAK/RESIST/IMMUNE).
- Loop: `update(dt)`, `draw()`, `hud()`; flow `begin / victory / gameOver / setPause / renderUpgrades`.
- Stats: `freshStats()` holds every tunable number; wizard passives in `WIZARDS[].mod`.

## Test hooks
`window.HW` exposes `E, P, ST, st, A (arena), boss, mote, time, xp, spawn, spawnAt, setMap(i), setWiz(i), castIce/castFire/castLight`.
Typical checks (headless Chrome + Playwright, SwiftShader): play each wizard × map with random input for errors; teleport to braziers and park the mote; set `boss.hp=1` and confirm the run ends; screenshot spells.

## Shipping
1. Edit `wick-and-wand.html` (and `arcade.html` if the cabinet changes).
2. Commit + push from VS Code or GitHub Desktop (Claude can write files into the local repo; GitHub sign-in stays with skippy).
3. GitHub Pages is live in ~2 minutes.

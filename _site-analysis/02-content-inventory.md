# 02: Content Inventory

Everything the site currently says, page by page. Status key: ✅ has real content · 🟡 thin · 🔴 placeholder.

## Global (header and footer)

- **Title:** Hazy Wizard Studios (Tangerine script, gold)
- **Tagline:** "It's Magic!"
- **Footer:** `Hazywizardstudios@gmail.com` · "Hazy Wizard Studios 2024. All rights reserved." · "Web Design by Skippy_zk"
  - Copyright year is out of date.
  - The commit email in older history is `hazywizardstudio@gmail.com` (no "s"), so it's worth confirming which address is the real one.

## News ✅ (default landing page)

1. **"Well Met, Traveller!"**: welcome message, link to About Us, Discord invite (`discord.gg/JgwjzeVDH6`).
2. **"January 17, 2025"**: "We have an Internal Demo for Only Guns!" (The commit that added this is from Jan 17, **2026**, so the year is probably a typo.)

That's the whole news feed: two cards.

## About Us ✅ (`AboutHWS.html`)

"Hazy Wizard Studios Pillars". 18 numbered principles, paraphrased:

1. Give players what *they* want; make features toggleable
2. No microtransactions, no DLC, only old-school expansions
3. Design for PvP first
4. Choices must be meaningful
5. RPGs are built on the Crown and Blood system
6. Stylized over realistic
7. Players shouldn't get lost; in-game journal if needed
8. Modest budgets, low prices, high value
9. Simple but deep: appeal to casual and hardcore players
10. Enthusiastic devs, not mercenaries
11. Great rewards
12. Rule of Cool, but consistent
13. Don't chase fads; draw on old games and non-video games
14. Excellent music, all out
15. Always make a demo; no CGI trailers
16. No filler
17. Replayable
18. Complete and well-running at launch (Early Access if needed)

> This is the strongest "who we are" content on the site, but it's hidden behind one inline link. Some lines read like internal notes ("Avoid using purely mercenaries", "no stupid CGI trailers"), so they may need a public-facing rewrite.

## Projects hub (`Projects.html`)

| Card | Blurb | Links to |
|---|---|---|
| Crown and Blood Ruleset | "A system to rules for TTRPG" | CrownAndBlood.html |
| Hordes of Vera | "Battle through 12 stages of enemy waves" | WaveGame.html |
| The Meridian | "A whole single-plyaer RPG" | FullRPG.html ⚠️ 404 |
| VR Game | "Tabletop Simulator Based on Crown and Blood Ruleset" | VrGame.html |
| Spooky Investigation | "An old-school 2d JRPG" | Spooky.html |

**Only Guns is missing from this page** even though it's in the nav dropdown and is the current news headline. The VR Game is the reverse: it's on this page but not in the dropdown.

Hordes of Vera's blurb says "12 stages", but its own page says "3 maps with 5 stages each" (15 stages).

## Project pages

### Only Guns ✅ (most recent project)
- **Pitch:** "Sick of boring games that feel like chores? … You think you're good at video games? Here's a chance to prove it."
- **Pillars:** pistol and sniper only; jump, ledge grab, mantle · skill expression · challenging, not frustrating, with difficulty options · "Violence. Speed. Momentum." · competitive high-score board · absurd humor, rule of cool · small and performant · "a little jank is fine" · vocal barks from **Sgt Impolite** (parody of military training)
- **Specifics:** 4 levels; puzzles plus platforming; on-screen timer; checkpoints scale with difficulty (Easy: many, Ultra: none)
- **Status:** "Demo Available Soon, join us on Discord"

### Spooky Investigation ✅ (only project with a playable demo)
- Sci-fi fantasy 2D JRPG: an investigator searches for their missing brother. Pixel art, original soundtrack, encounters can be done in any order.
- **Features:** turn-based strategic combat, equipment system, weapons unlock abilities, alignment system, multiple endings, boss fights, secrets.
- **Demo:** `https://stone-skin-media.itch.io/spooky-investigation`. Note that this is under a different name ("Stone Skin Media"), not Hazy Wizard Studios.

### Hordes of Vera 🟡 (`WaveGame.html`)
- Intro is just "waves of enemies"
- "Character armor concept art." is written as text, but there's no image
- **Features:** walk/jog/run/sprint/crouch/crawl/climb/hide/jump · directional melee (horizontal/vertical/special) · dodge/roll · block and parry · 3 maps × 5 stages · level cap 12 · 8 classes with multiclassing · 16 feat trees · 25 weapon types · many armors
- **Extra:** Arena PvP
- **Status:** "When Available: Follow us on social media!"

### The Meridian 🟡 (`FullRpg.html`)
- "Single-player story RPG"
- **Features:** epic story, exploration, NPCs/dialogue/shops/quests, level cap 24
- "Also High Score visible on website." (an odd fit for a story RPG; may be copied from another page)
- **Status:** "When Available"
- The site has nothing on the studio's current main project, the FF6-style JRPG now being built as a three.js web game. If The Meridian *is* that game, this page is the place to update. If not, the main project has no page at all.

### VR Game 🔴 (`VrGame.html`)
- "Immersive Game" · "Experience fantasy in full VR" · "Play with friends all over the world"
- The "There's More" card is empty.

## Crown and Blood (TTRPG system)

### Hub (`CrownAndBlood.html`) 🟡
- Link: Rules For Players ✅
- Link: character builder ⚠️ 404 (`builder.html` vs `Builder.html`)
- "Rules for Game Masters": plain text, no page exists

### Player Rules (`Ruleset/PlayerRules-1.html`) ✅
About 15 KB of real rules content in cards:

- **Stats:** Health (0 = unconscious; a critical hit that drops you to 0 kills you, and you must be resurrected at a settlement), Stamina (regenerates 25% per turn; at 0 you're Vulnerable), Mana (regenerates only by resting near a Leyline)
- **Combat:** ~5–6 second rounds, turns in initiative order, a fixed 5-step turn sequence
- **Actions:** two Basic Actions per turn (Movement 25 ft, Dodge/Roll, Attack, Off-Hand Attack, Guard, Spell, Skill, Sheathe, Jump, Stance) or one Full Action (combos, Weapon Arts, 1–2 turn casts)
- **Systems:** Guard, Combo Attacks, Momentum → Special Attacks, Dodge/Roll, Knocked Down, Vulnerable, Critical Hit, Glancing Blow, Parry, Feats, Skills, Spells, Interrupt

### Character Builder (`charBuilder/Builder.html`) 🔴 broken
- **Choices:** Name (max 24 characters) · Origin (Freehold, Forest, Lavosi, Mages, Outsider) · Background (Athlete, Noble, Outsider, Peasant, Scholar, Thief) · Trait (Void-Touched, Elf-Blooded) · Covenant (None, Dragon, Green Goblet) · Starting Class (Fighter, Ranger, Rogue, Bard, Mage, Druid, Cleric, Paladin)
- **Primary stats** (start at 8, max 18, 24 points to spend): Power, Endurance, Agility, Ego, Empathy, Initiative
- **15 secondary stats**, each `(statA × statB) / 2`:

| Secondary | Formula | Secondary | Formula |
|---|---|---|---|
| Vitality | Power × Endurance | Faith | Empathy × Endurance |
| Prowess | Power × Agility | Charisma | Empathy × Agility |
| Accuracy | Agility × Endurance | Id | Empathy × Ego |
| Focus | Power × Ego | Ferocity | Power × Initiative |
| Willpower | Ego × Endurance | Conditioning | Endurance × Initiative |
| Wit | Ego × Agility | Reflexes | Agility × Initiative |
| Resolve | Empathy × Power | Intelligence | Ego × Initiative |
| Perception | Empathy × Initiative | | |

- "Generate PDF" button: not implemented
- Uses its own plain gray styling (Times New Roman, green submit button), unrelated to the site theme

## Media

| Page | What it does | Likely result |
|---|---|---|
| Media hub | 3 cards: Discord ("chat and test games"), YouTube ("videos about our games"), Instagram ("art concepts") | Discord card link is a 404 (case) |
| Discord | Discord server widget iframe (dark theme) | Works if the widget is enabled in server settings |
| YouTube | iframe of `youtube.com/@hazywizardstudios` | Blank: YouTube refuses to be framed |
| Instagram | iframe of `instagram.com/hazywizardstudios/embed` | Probably blank: profile embeds aren't supported |

## Unused assets

`img/wiz1.jpg`, `wiz2.png`, `wiz3.jpg`, `wiz4.png`, `wiz5.jpg`, `wiz6.jpg`, `jabjabcross.gif` (8.2 MB). Not referenced by any page. The site currently shows **no images at all**: no logo, screenshots, key art or concept art.

# Wick & Wand: handoff (Dec 3, 2026)

## Status
- v7 is live on the site and in the preview artifact: 3 wizards (Hazel, Rowan, Vela), 4 nights, braziers + sanctum + boss victory, pause shows upgrades, per-night leaderboards (season 2, fresh).
- Fog City (the other arcade game) is separate and still needs iterating; not part of this project.

## Decisions already made (keep unless skippy changes them)
- No auto-attack. Spells use hold-to-aim, release-to-cast with a target ring.
- No light around the player; the mote is the light. Gems only come to you in light.
- Basic enemies die in ~2–3 basic hits; tanks are the exception.
- Ice freezes only (no damage bonus); frozen enemies are immune to fire.
- Flamestrike lasts exactly as long as its cooldown; Kindling speeds ticks and recast together.
- Each night is its own run and its own leaderboard; the boss kill ends the run.
- Braziers need levels 5 / 10 / 15 and are guarded.
- Tagline: "Carry the light · Survive the night".

## Feedback still worth watching in playtests
- Boss HP and the length of runs now that brazier 3 needs level 15.
- Balance of the two new wizards (Rowan, Vela) against Hazel.
- Hearthlight (now 1 HP/s per level) and Sunmote (ticks every 0.5s).

## Ideas not built yet
- Spell evolutions (maxing two cards fuses them).
- Daily seeded night with its own board.
- More nights / bosses, more wizards.
- Clear old season-1 scores in Firebase (`arcade/wick-wand-{wood,crypt,frost,ember}`) — optional, they're already hidden.

## Kickoff prompt for a new session
> This is the Wick & Wand project, a Hazy Wizard Studios arcade game. Read `_docs/wick-and-wand/` in my site repo (README, DESIGN, TECH, HANDOFF) before doing anything. The game is one file, `wick-and-wand.html`, in the root of HazyWizardStudios.github.io (cloned at Documents\GitHub on my PC). Keep the decisions in HANDOFF.md unless I change them, test changes in a headless browser before handing them over, and update these docs when the design changes. First up: [your request].

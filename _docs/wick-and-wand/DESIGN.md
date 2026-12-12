# Wick & Wand: design (as built, v7, Dec 2026)

## Core loop
1. Pick a **wizard** and a **night** (map) on one screen.
2. Survive in the dark, level up from gems, pick 1 of 3 **spell cards** per level.
3. Light **3 braziers** with your mote. They need **levels 5, 10, 15** (nearest to farthest) and wake elite guardians when you approach.
4. All 3 lit opens the **sanctum gate** (north). Enter, the boss wakes, enemy spawns stop.
5. **Killing the boss ends the run** (victory). Dying ends it too.

## Light
- The wizard has **no light of their own**; their sprite is drawn above the dark with a pale outline so it always reads.
- The **mote** moves to where you aim (RMB / Space / LIGHT). It lights the area, reveals enemies (others show only red eyes) and **only gems inside light fly to you** (or ones you walk over).
- Wraiths can only be hurt while lit. Shades refuse to enter the mote's light.
- Flames, missiles, lightning, meteors and lit braziers also light the dark.

## Controls
- Desktop: WASD move, mouse aim, hold LMB basic attack, **hold Q / E / RMB to show a target ring, release to cast**, P / Esc / Tab pause (pause shows your upgrades).
- Phone: left thumb move, right thumb aim + hold to attack, hold a spell button and drag to aim, release to cast. II = pause.

## Wizards
| Wizard | Basic (LMB) | Q (control) | E (burst) | Passive |
|---|---|---|---|---|
| **Hazel the Lanternkeeper** | Magic Missile (6 dmg, 0.21s) | Ice Block: freezes an area; frozen enemies are immune to fire | Flamestrike: ground burn, r48, lasts as long as its 7s cooldown | +25% light, +20 HP |
| **Rowan the Thornwarden** (druid) | Chain Lightning (9 dmg, jumps to 2 more at 85% each) | Gust of Wind: whirlwind pushes out + slows (2.5s) | Thorn Eruption: telegraphed burst, 45 dmg | +10 HP |
| **Vela the Starmage** | Stellar Shotgun (5 short-range stars x4 dmg) | Black Hole: pulls enemies to its centre (3s) | Meteor: shadow warning then 60 dmg impact | Star-shaped mote |

## Spell cards
Each wizard only sees their own spell cards plus shared LIGHT and BODY cards. Pause lists everything taken.
- **Hazel:** Arcane Edge, Split Bolt, Piercing Bolt, Quickcast · Deep Freeze, Glacial Reach, Cold Snap, Permafrost · Kindling (ticks + recasts faster, duration stays = cooldown), Wildfire, Inferno, Detonation (flame explodes at burnout)
- **Rowan:** Forked Lightning (+1 jump), Overcharge, Static Haste, Long Arc · Gale (area), Squall (+1s), Tailwind (cd), Shear Wind (dmg) · Bramble Wrath, Wild Growth, Quickroot, Entangle (root survivors 1.5s)
- **Vela:** Nova Spread (+1 star), Starfire, Comet Shards (pierce), Rapid Pulse · Impact, Crater, Starfall, Meteor Shower (+1 meteor) · Event Horizon (radius), Singularity (+1s), Gravity Well (cd), Spaghettify (dmg)
- **Shared LIGHT:** Radiance (+20% light), Swift Mote, Sunmote (mote light ticks damage every 0.5s), Hearthlight (heal 1 HP/s per level in mote light)
- **Shared BODY:** Vitality (+25 max HP), Fleetfoot (+12% speed)

## Enemies & weaknesses
Weakness kinds: **m** (missile / lightning / stars), **i** (ice), **f** (fire). 2 = WEAK, <1 = RESIST, 0 = IMMUNE; hits show the label. Rowan's thorns/gust and Vela's meteor/black hole are neutral (no weaknesses).
Behaviours: swoop (weaving), chase, split (splits in two unless frozen), shy (avoids mote light), ranged (keeps distance, shoots), phase (only hurt in light), charge (stops, flashes, lunges). Any non-ranged enemy that hangs at 60–250px for 2.5s+ starts shooting slow glowing shots.

| Night | Danger | Enemies | Boss |
|---|---|---|---|
| Whispering Wood | ◆◇◇ | Bat (weak m), Ghoul (weak f, resist m), Bog Slime (split, weak i), Shade (shy) | The Rotting King |
| Sunken Crypt | ◆◆◇ | Skeleton (resist m, weak f), Bone Archer (ranged), Wraith (phase), Grave Knight (tank, weak i) | The Bone Abbot |
| Frostfang Wastes | ◆◆◇ | Frost Wolf (charge, weak f), Frost Wisp (ranged, slows you), Frost Slime, Yeti (tank) — all ice-immune | Old Whitemaw |
| Ember Hollow | ◆◆◆ | Imp (ranged), Ember Bat, Cinder Slime, Magma Brute — all fire-immune, weak to ice | The Slag Tyrant |

**Boss kit:** alternates a **telegraphed charge** (red lane + "!", ~1s to dodge; slamming a wall stuns it 2s and it takes +50%) and **ring bursts**. Below 50% HP it enrages: double charges, faster warnings, bigger rings, summons minions.

## Arenas
1800×1800 walled arena per night, fixed layout per map (seeded) so leaderboards are fair: ~46 long/L-shaped walls, ~70 rocks/trees/pillars, ruins around each brazier (2 gaps), sanctum in the north behind a gate. Enemies path around walls with a flow field.

## Scoring (separate board per night)
- Clear: `10000 + max(0, (1200 − seconds) × 10) + kills × 5`; fastest clear also saved.
- Death: `seconds × 5 + kills × 5 + 500 per lit brazier`.
- Firestore game ids: `wick-wand-s2-{wood|crypt|frost|ember}` (season 2; the old `wick-wand-*` boards are retired).

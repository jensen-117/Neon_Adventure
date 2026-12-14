# Neon Adventure · Beat 0 — Building the Stage

[Start here](START_HERE.md) · [Design philosophy](DESIGN_PHILOSOPHY.md) · **Starting point** · [v0.3](https://github.com/jensen-117/Neon_Adventure/tree/deaa544ef3acff4ba5cfe7293e934c876c17ac5d) · [v0.4 The Machine](MACHINE.md) · [Working ledger](LEDGER.md)

> **Mixed.** The pitch, Haven and the Beat 1 seed are current. The milestone plans record how v0.4–v0.6 began. For the current state, see [START_HERE](START_HERE.md).

Imagine finding a little handheld with a cartridge already in it. You can learn the controls in a minute. A week later you're still finding places you had no idea existed.

We're building a stage for stories we can invent while playing. Write enough rules to surprise ourselves, take a walk, and let the interesting discoveries tell us what to build next. Keep the everyday world warm, funny and comfortable. Leave room for a very strange afternoon.

## Where we stop

| Milestone | What we build | How we'll know it works |
|---|---|---|
| v0.4 · The Machine | A comfortable handheld, consistent inputs and a readable viewer | We enjoy operating it with our thumbs. We can play the current loop using the controls alone. |
| v0.5 · The World | Three biomes, rune addresses, an Atlas and persistent visits | Discover a destination, leave, close the game and deliberately return to the same place. |
| v0.6 · Wilderness & Dressing | Distinct terrain, signals, things to do, occasional puzzles and regional peculiarities | Dial an unfamiliar address, spend about fifteen enjoyable minutes exploring, discover something and want to return. |

**Pause after v0.6.** Play the stage together before deciding what Beat 1 needs. Our first adventurer, formal quests, combat, character advancement and the economy can wait. A lever that opens a gate needs only enough state to remember that gate.

## What already works in v0.3

Haven Avenue leads to the Rune Gate. The Guild Hall, Forge, Alchemist and Hearth Inn have short descriptions. The gate launches fresh 10×10 expeditions. A central Return Rune, directional movement, scouting, active fog-of-war maps, a travel log and a stack of 5×5 interiors support a complete round trip. Retreat restores the parent position and facing. A discarded interior can currently regenerate.

Keep the headless rules in `engine.js` independent of the browser. The procedural 96×48 vistas, quiet turns, dithered transitions, compass and physical controls give the machine its character. Let the prose do the close-up work.

## v0.4 · The Machine

Treat the phone as a handheld with a fixed control deck. Whether the adventurer can see that device is an entertaining question we can leave unanswered.

**Layout to prototype** — left-hand directional pad, four circular face buttons on the right in two staggered pairs rising like parallel slashes, four narrow horizontal utility buttons underneath. Start around 48–56 CSS pixels for face targets. Give recovered space to the viewer. Judge the result by thumb comfort and legibility on a phone.

| Input | On the trail | In a viewer |
|---|---|---|
| Up / Down | Advance / turn 180° | Previous / next |
| Left / Right | Turn a quarter turn | Change category, ring or target |
| A · ACT | Engage the current feature | Choose or confirm |
| B · BACK | Cancel or withdraw when offered | Return one level |
| X · LOOK | Observe here and ahead | Examine selection |
| Y · USE | Use an object or contextual ability | Secondary action |
| MAP | Toggle the live chart | Keep walking while charting |
| SELF | Character and condition | Reserved for the adventurer |
| PACK | Belongings | Reserved for possessions |
| MENU | Expedition options | Later home for journal and settings |

These labels and mappings are the first prototype. Keep all twelve inputs available through touch and keyboard. Direct taps on menu entries are shortcuts. Give reserved controls a small in-world response until their screens exist. Avoid building empty subsystems to fill the deck.

The **viewer** changes jobs while the hardware stays put. Travel, map and menus come first. Later it can host a conversation, text battle, book, dream or inventory. The vista can become a portrait or the compass can disappear when the scene calls for it.

- LOOK on a Return Rune or threshold must leave us standing there. Preserve ACT for crossing, speaking and entering.
- Make important responses visible from the map. A short observation can use the legend. A longer encounter can take over the viewer and return us to the chart.
- Keep turning quiet. Keep reduced-motion support. Fit the chart between its heading and legend, even on short screens.
- Test a complete Haven → Gate → trail → map → encounter → retreat → Haven loop. Try both hands on a real phone and run a keyboard-only pass. See [v0.4 checks](LEDGER.md#v04-play-check).

## v0.5 · The World

Choose a biome, then dial one word from each of three rings. Each column below is independent. Rows have no special pairing. The rings describe **character**, **terrain** and **geography**. Some words may initially affect only palette or prose. Keep words local to their biome for now. Universal words in each ring are a later possibility.

### Sunlit Plains

| I · Character | II · Terrain | III · Geography |
|---|---|---|
| Sunlit | Grassy | Meadow |
| Golden | Dusty | Prairie |
| Bleached | Parched | Pasture |
| Vast | Rolling | Steppe |
| Cloudless | Rutted | Expanse |
| Shimmering | Tufted | Flats |
| Windswept | Dry | Heath |
| Whistling | Sprawling | Reach |
| Restless | Arid | |

### Deep Forest

| I · Character | II · Terrain | III · Geography |
|---|---|---|
| Verdant | Canopied | Glade |
| Shaded | Overgrown | Clearing |
| Lofty | Tangled | Grove |
| Rustling | Mossy | Thicket |
| Hushed | Loamy | Copse |
| Creaking | Gnarled | Undergrowth |
| Resinous | Damp | Hollow |
| Sylvan | Brambly | Weald |
| Primeval | Leaf-strewn | Woods |

### Peat Swamps

| I · Character | II · Terrain | III · Geography |
|---|---|---|
| Murky | Boggy | Marsh |
| Stagnant | Sodden | Fen |
| Squelching | Peaty | Slough |
| Rotting | Brackish | Bog |
| Fetid | Mossy | Mire |
| Dank | Sunken | Quagmire |
| Noxious | Tangled | Bayou |
| Misty | Overgrown | Morass |
| Eerie | Humid | |

**79 rune entries, 2,025 addresses** — 648 Plains, 729 Forest, 648 Swamp. At 100 cells each, that's 202,500 possible overworld cells before interiors. Generate on demand. Leave the occasional Squelching Boggy Bog in circulation.

### What an address does

Take **Murky Humid Bayou**. Peat Swamps supplies the baseline palette, descriptions and landmark pool. Murky darkens the water and shortens sight lines. Humid favors dense growth and condensation. Bayou encourages winding channels, banks, islands and Great Cypresses. The seed decides what actually grows where. These effects illustrate the design and can arrive incrementally.

Use palette changes, scenery placement and small moving layers over existing vistas. Try grass waves, dust and heat shimmer on the Plains, leaves, rain and shafts of light in the Forest, and mist, bubbles and wandering lights in the Swamp. A few words of prose can carry a sensation the pixels can't show.

### Finding and remembering places

- A **learned rune** can be combined freely within its ring. Rumors, rewards, inscriptions, books, conversations, contracts and story events can teach words.
- A **known address** can be recorded before visiting. A rumor might only say “Hushed … Hollow.” Whether a complete borrowed address can bypass an unknown word is open.
- A **visited address** gains an Atlas entry. Record charted cells, discovered landmarks, explored floors and a way to dial it again. Leave space for acquaintances and notes. Keep undiscovered contents secret.
- Give ourselves access to every word for Beat 0 playtesting. Decide the newcomer's vocabulary in Beat 1.

### Persistence contract

1. Use stable identifiers such as `swamp/murky/humid/bayou`. Reordering the menu or editing display text shouldn't move a tree.
2. Derive reproducible geography from the address and generator version. Aim for the same base geography across fresh saves. Give each landmark instance and floor its own derived seed so two Cypresses can differ and one Cypress survives reentry.
3. Save personal history separately from the original layout. Remember discovery, opened passages, removed obstacles, local events and collected rewards. The live traversal stack tracks where we are. The save also remembers where we've been.
4. Protect visited regions when generation rules change. Storing small visited layouts is a reasonable first option. Record save and generation versions. Pick the migration strategy before relying on old saves.
5. Test two trees in one region, retreat and reenter, recall home, visit somewhere else, close the browser and return through the Atlas. Check stairs, explored cells and changed objects on both trees.

Physical routes between regions and a walkable world around Haven can come later. Rune travel is enough for Beat 0.

## v0.6 · Wilderness & Dressing

[D series · D5c and D5d ready for phone review](WILDERNESS.md) · [v0.5 release](RELEASE_0_5.md)

Give each location a recognizable shape. Start with 5×5 interiors and use the space deliberately.

| Existing landmark | Biomes | First direction to explore |
|---|---|---|
| Wild Camp · 1 area | Plains | Open firepit, tents around the edge, occupied niches |
| The Warrens · 2 depths | Plains, Forest | Irregular chambers joined by single-cell tunnels, dead ends and shortcuts |
| Merchant Train · vignette | All three | Bells, a lit wagon and a visible exchange with the driver |
| Old Growth · 2 depths | Forest | Broad trunks and winding paths between roots |
| Enchanted Copse · 2 depths | Forest | Small clearings linked by peculiar paths |
| Great Cypress · 3 tiers | Swamp | Flooded root hollow, ledges around heartwood, bright crown and rain pools |
| Blight Mire · 2 depths | Swamp | Stable islands linked by narrow peat ridges |
| Wisp Fen · 3 depths | Swamp | Stepping stones and lights that may mislead |

**Perception.** Signal important places through prose before arrival. Crossing a distance threshold might produce “A faint metallic chime carries across the marsh.” LOOK can narrow that to “Three bells, then the creak of a wheel. Northwest.” Vary strength and reach by landmark. Repeat when the signal changes or we deliberately listen. Avoid narrating every turn.

**Passage.** A trunk occupies a cell. A door can block the edge between two cells. Connect chambers, choose entry and onward routes, identify optional branches, place obstacles and solutions, then populate and check reachability. An Iron Key might open an ordinary chest. A Flame Pot might clear a Cypress Rootmass. A guardian can eventually serve the same purpose as a door.

For required paths, check that a solution is reachable before its obstacle. Account for consumables and optional uses. If bringing a tool from home is intentional, give fair warning and allow a return trip. An ordinary cache rewards curiosity, a locked chest spends a key, and a treasure behind a difficult obstacle can simply be open.

**Things to do.** Search a campsite, read an inscription, move a lever, investigate a suspicious wall, find a lookout or solve a local puzzle. Remember the result. Give the far end of a climb or descent a reason to exist. A view, shortcut or useful clue counts.

**Regional peculiarities.** W6.4e shipped 27 stories in 405 regions. The original idea follows. Occasionally let the address seed select a surprise that persists across visits. Most regions can be ordinary. A vast tree, a silent marsh, a shared passage between landmarks or a staircase beneath a sheep pasture can make one place memorable. Keep the odds and catalog adjustable. Let us discover the surprise ourselves.

## A few things we know about Haven

Nobody knows whether Haven or its ancient Rune Gate came first. People pass through with what they can carry. A wagonload of riches still has to come back one sack at a time. Some travelers settle on the far side. Exploration and personal combat are useful trades. The Guild Hall, Forge, Alchemist and Hearth Inn all have reasons to be here.

Our first adventurer is an unremarkable newcomer. The world has room for cozy errands, demons, cults and the occasional deeply unsettling expedition. Invent the rest as we go.

**Working idea for death** — the Gate returns us empty-handed. Someone carts us to the Infirmary. “Morning. We've put it on your tab.” Monthly payment, loss rules and voluntary Recall remain open.

## Beat 1 seed · A Measure of Green

The Alchemist lends us a stoppered flask and asks for Nutrient Water from a living pool in the crown of a Great Cypress. Several trees rise above the mist. Which one do we climb first?

One basin might be dry and occupied by a nest. Another might be fouled. A third might contain clear green water, a guardian and a broken flask exactly like ours. Who else came looking? Leave that question for the day we find it.

A contract can point to an existing discovery, constrain an unexplored destination or cause a believable change such as rain refilling a pool. Respect what the player already knows. Finding the water before accepting the errand is a perfectly good story.

This is a prompt for play. Decide what we need when we get there.

# v0.5 · The World

[Beat 0 and the three word suites](BEAT_0.md#v05--the-world) · [Ledger](LEDGER.md) · [v0.4 baseline](https://github.com/jensen-117/Neon_Adventure/tree/ee94380b8d8a703f1c02057c18b9382251487a2e)

> **Historical record** of v0.5 The World, now complete. Its rules still hold. For the current state, see [START_HERE](START_HERE.md) and the code.

**Complete · [Release notes and final proof](RELEASE_0_5.md).** [Open the Landscape Workshop](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp). All three rings now shape the landscape in all 2,025 regions.

You remember a particular Great Cypress. Yesterday you climbed to the second tier, found the passage up, then went home. Today you can dial the same swamp, find the same tree and pick up the trail on your own chart.

## What we already agreed

- Keep the approved handheld, fixed vista and compass. Put every new interaction inside the contextual viewer. Preserve touch, keyboard, BACK, reduced motion and isolated previews.
- Choose a biome and one word from each independent ring. The rings describe atmosphere, physical texture and geography. Keep words biome-specific. Give Beat 0 testers the whole vocabulary.
- Share base geography across fresh saves on the same generator version. Each save owns its discoveries. Generate places on demand.
- Keep physical connections between regions, universal runes, starting vocabulary and quest rewards for later. Winding corridors, obstacles, sensory signals, and puzzles belong to v0.6. Regional peculiarities shipped in W6.4e. The first adventurer arrives in Beat 1.

| Biome | Character × Terrain × Geography | Entries | Addresses |
|---|---|---:|---:|
| Sunlit Plains | 9 × 9 × 8 | 26 | 648 |
| Deep Forest | 9 × 9 × 9 | 27 | 729 |
| Peat Swamps | 9 × 9 × 8 | 26 | 648 |
| **Total** | | **79** | **2,025** |

Use the existing [word tables](BEAT_0.md#sunlit-plains) as the starting vocabulary. A blank final cell contributes no option. Keep the funny combinations.

## W series

| Pass | Build | Completion test |
|---|---|---|
| W0 · Address book | Give every word a stable ID, display name, biome and ring. Add address parsing, validation and a headless test harness. Record the v0.4 travel checks before changing them. | Enumerate exactly 2,025 distinct addresses. Reject missing, misplaced and foreign words. Reordering rows or editing a label leaves identity intact. |
| W1 · The Rune Gate | Prototype the three-ring dial in the existing viewer. Preserve the six painted stones as artwork. Show the assembled name and a deliberate crossing action. Give testers a way to try the dial without writing saves. | Dial Murky Humid Bayou, change one word, change it back and cancel. Try the longest names on a small phone. No accidental departure. **Pause for feel.** |
| W2 · The same place twice | Feed the dial into deterministic generation. Derive independent seeds for region, landmark instance and floor. Set geography rune effects on landmark mix here, before saves. Retain parent position and facing. | Return on a different day and in a fresh session. Base landmarks and stairs match. Visiting in a different order has no effect. Two trees have independent identities. |
| W3 · A personal chart | Keep an in-memory record of visited regions, interiors, explored cells and local changes outside the traversal stack. Restore it on entry. | Explore two trees differently. Withdraw, recall, visit another biome and return. Each floor remembers only its own marks. Fresh player history starts blank. **Pause for a return trip.** |
| W4 · Close the cartridge | Add versioned local saves, restoration and visible failure handling. Keep storage outside the headless engine. | Close and reopen during an expedition and after recall. Verify the chosen resume rule, recovery from interrupted writes and a safe response to unreadable data. |
| W5 · The Atlas | Browse visited addresses at the Gate, inspect discoveries, then redial. Preserve selection and scroll. Handle empty and long lists. | Find the right tree from the Atlas after reopening. No undiscovered sites, unseen floors or unvisited destinations leak. BACK preserves the previous dial. |
| W6 · A place of its own | Give each ring a visible contribution and integrate the full journey. Repeat the v0.4 checks and update the ledger. | Compare three pairs of addresses differing by one word each. Explain a difference from the prose, vista or landmark mix. Pass the journey below with the deck alone. |

### W1 dial

Choose Peat Swamps as today. ACT opens three rows with the assembled address above them. Up/down selects a row, left/right cycles that word with wraparound. ACT on a word opens its full list for quick selection. BACK cancels the list. A separate **Cross** row is the only way to depart. A tap on a word opens the same list. Remember the last combination per biome. Start with Murky Humid Bayou as the first Swamp example.

The Atlas sits alongside the biome choices in W5. Choosing an entry fills the dial and focuses Cross. That makes changing just one word easy. Keep the address readable from the local map and the expedition menu without sacrificing the current floor label.

**Random Attunement.** USE spins within the selected biome from the biome picker, dial or word list. Skip the current address when possible. When both pools exist, choose an unvisited destination 85% of the time and a familiar one otherwise, then pick uniformly within that pool. The odds are a tuning choice. Return focus to the first word. Only Cross travels.

**Coverage.** LOOK on the biome picker or Cross shows the percentage of destinations visited by this adventurer. The dial shows the biome percentage. Keep the totals hidden in play. A second crossing adds no new discovery. Keep this denominator even if future adventurers know fewer words. Track currently reachable combinations and local chart coverage separately.

**Story spine.** An authored encounter can be scribed at a universal address with a stable event ID. For example, the first kobold parley might anchor a story at a particular warren. Other warrens can reuse the dialogue branches, fights and reward rules with different local details. Each instance keeps its own outcomes per adventurer. Settling a dispute in a mirror encounter must never advance the canon story or claim its unique reward. This is a future use of W0 keys.

**Checks.** Run `node --test tests/addresses.mjs` and, with the game served locally, `python tests/gate.py`. See [the ledger](LEDGER.md) for regression coverage.

## Agreed direction

| Decision | Default | Consequence |
|---|---|---|
| How much should the dial reveal? | Show the name and a little weather or scenery as words change. Keep the map and landmark list secret. | Players can learn the language by experimenting. Turning a ring never counts as a visit. |
| Where do we stand on return? | A deliberate crossing starts at the return rune. Deliberate interior reentry starts at its threshold. A browser restart resumes the exact cell, facing and parent path. | Closing a phone mid-climb costs no progress. Recall still means going home. Resume in the trail log, with no half-open prompts. |
| What does the Atlas record? | One entry per visited address. Show chart progress and discovered landmarks with map coordinates, plus deepest visited tier or depth. Most recent first. | Two Great Cypresses can be told apart. Known but unvisited leads can be added later. An example address learned from a rumor need not teach its individual words. |
| What survives a world update? | Keep the first generated layout of each visited map and store personal changes separately. Pin the region's generation version for future floors. | Previously charted stairs stay put. Before retiring an old generator, migrate its regions or preserve the old rules for unopened interiors. |

## W2 and W3 · Returning to a place

**Density.** On the first generator version, a seeded roll chooses 4–10 landmarks uniformly 90% of the time. The remaining 10% roll 1–15 uniformly, including the middle results. Of 2,025 regions, 190 took the d15 roll. Fifteen have one landmark and eleven have fifteen. The Return Rune is separate. At least one landmark is two or three steps away. Start with three steps between sites and relax spacing only if needed.

**Geography.** Each geography word gives one site type three extra tickets in the biome pool. A Bayou favors Great Cypresses. A Fen favors Wisp Fens. Any eligible site can still appear. See [world.js](world.js) for all 25 preferences. Keep the world version, address, coordinate and tier in mind when changing generation. The 38,561 region, site and floor keys in version one have distinct layout seeds. Flavor and density have independent streams.

**Memory.** The engine records visits by address, with a chart per region and floor. For example, `swamp/murky/humid/bayou@5,2/2` is Tier II of the northern Cypress. Charts keep revealed cells and sparse object changes outside the travel stack. Ordinary reentry starts at the threshold facing north. Withdrawing restores the parent position and facing. Only a new crossing increments visits. Random Attunement and the dial read the same records.

**Playtest.** Cross to Murky Humid Bayou. Open MAP, walk north three times, ACT, walk north four times and ACT again. Explore Tier II. Recall through MENU, then cross again and compare both charts. Try a different tree. In a new adventure the same paths should work with a clean chart. [World checks](tests/world.mjs) cover this route and a detour through the Forest. [Navigation](tests/navigation.py) checks keyboard and touch. [Console](tests/console.py) also verifies stable map bounds.

## W4 · Close the cartridge

An adventure is one cartridge. The browser has three places to keep adventures loaded. David, Tiffany and Gregory can live side by side. Each gets a unique ID independent of name or slot. Keep any number of exported adventures elsewhere.

| Pass | Status | Scope |
|---|---|---|
| W4.0 | Built | Versioned adventure records, atomic local writes, independent histories and conflict checks |
| W4.1 | Built | Haven at twilight, Continue, New Game, the registry clerk and device options |
| W4.2 | Built | Resume, manual and quick saves, three rotating event checkpoints, load and return to title |
| W4.3 | Built | Export Adventure and Import Adventure, recovery and save management |
| W4.4 | Built | Device checks, compatibility fixtures, large histories, interrupted writes and transfer polish |

### Playing on one device

Choose New Game and an empty slot. The clerk asks for a name. Tap to type or sign as Adventurer with ACT. Leave the full introduction for Beat 1. An occupied slot requires a separate confirmation that defaults to Cancel. A replacement moves the outgoing adventure to the recovery position for that slot. Export before replacing if you want a lasting copy.

Continue opens the shelf. Select an adventure to see six timestamped entries. The title screen favors Continue when a readable adventure exists. In Haven or on an expedition, MENU opens the same save actions. Return to Title leaves the adventure loaded. No browser Exit command.

| State | Behavior |
|---|---|
| Resume | Tracks movement, facing, parent floors, exploration, changes and per-biome dial settings. Reopen at the trail log or in Haven. Menus and transient prompts close. |
| Manual save | MENU → Save Adventure. Only another explicit manual save with confirmation can replace it during play. |
| Quick save | MENU → USE or Quick Save. Replaces the previous quick save immediately. |
| Auto I–III | Newest first. Record arrival after crossing, changing floors, withdrawing or returning home. Walking and turning update Resume alone. |

Loading a checkpoint restores that entire moment, including discoveries. Confirm before replacing Resume. Keep the other checkpoints available. Future triggers include quests, combat and consequential decisions. Consider taking the checkpoint before those decisions. Keep combat save rules open.

### Storage and portability

[Cartridge records](cartridge.js) use IndexedDB and a separate per-slot revision token. Write both in the same transaction. A stale tab cannot replace newer progress. An interrupted transaction leaves the last committed state intact. Rapid moves may share a write. If storage fails the console warns the player. Unreadable and unsupported records stay protected. The previews bypass the shelf. Keep the format version independent of generator versions. Charts preserve the first layout of landmarks and passages. Maintain generation support for unvisited floors or migrate before changing the generator.

Browser data belongs to this browser profile and site. Clearing site data can erase the shelf and its recovery copies. Keep downloaded files somewhere safe.

### Moving an adventure

1. Select **Export Adventure** on the title screen and pick a name, or use **MENU → Export Adventure** to download the active adventure in the middle of a trip. Check Downloads for a file such as `NeonAdventure_David_2026-12-13-20-10-45Z.json`. The time in the filename is UTC.
2. On the receiving device choose **Import Adventure** at the title or through MENU. Select the file. Review the name, location, timestamp and number of populated states. BACK cancels without changing the shelf.
3. Select **Choose slot**. Empty slots take priority. Selecting an empty slot imports and resumes. Replacing an occupied one requires a second choice with Cancel selected. A second loaded copy of the same adventure gets its own ID so the two can diverge.
4. Saving updates the browser copy. Export again to capture later progress. The previous file stays unchanged.

### Recovery

Open **Title → Options → Manage saves**. Select a slot to export or unload its adventure, export the recovery copy or restore that copy. Each slot remembers one displaced adventure. Replacing or unloading another occupied adventure in that slot updates its recovery copy. Restoring into an occupied slot swaps them. A local write failure still leaves the active in-memory adventure available for export. A protected slot cannot be replaced.

The [file format](transfer.js) stores a JSON envelope with a file version, export date, CRC-32 over the serialized adventure and the complete cartridge. Slot numbers, browser write tokens, recovery copies and device preferences stay local. CRC-32 checks accidental damage. Imports also validate versions, addresses, visited cells, layouts, current grids and the parent path for each populated state. W4.2 format 1 remains readable. Unsupported versions, incomplete data and files above 64 MiB are declined before a slot is written.

### Release checks

Run `node --test tests/*.mjs`, then serve the game locally and run [the browser profile test](tests/cartridge.py) and [transfer test](tests/transfer.py). The latter downloads and imports a six-state expedition between independent Chromium profiles, cancels and interrupts replacements, restores occupied and unloaded slots, and exercises a journal with all 2,025 regions. Try a real phone file picker and Downloads folder as a follow-up.

## W5 · Adventurer’s field journal

| Pass | Status | Scope |
|---|---|---|
| W5.0 | Built | Save-local chronology, A1–J10 surface coordinates, A1–E5 interiors and inherited discoveries |
| W5.1 | Built | Global access, recent visits, biome catalogs, statistics and discovery notices |
| W5.2 | Built | Regional records, landmark and floor records, Gate attunement. Approved in play. |
| W5.3 | Built | Inspect visited maps remotely with a cursor and LOOK. No movement or new discoveries. |
| W5.4 | Built | Favorites, field notes, landmark notes and nicknames used in play |
| W5.5 | Built | Navigation and long-list polish, compatibility, transfers and the two-tree journey |

**Consultation.** Select MENU → Atlas in Haven, on the trail or inside a dungeon. At the Rune Gate use the Atlas row or press MENU from the biome picker, dial or word list. BACK returns one page. MENU closes the journal. At the Gate alone, Attune sets all three rings and selects Cross. The player must still confirm travel.

**Disclosure.** Present world and biome discovery percentages without denominators. Catalogs sort by most recent crossing, twelve records per page. Show a landmark only after stepping on its cell, even if LOOK hinted at it. Never reveal unvisited floors or hidden sites. Chart all surface cells to complete a region regardless of interior progress. Each floor has separate coverage. Announce new regions, landmarks, floors and completed charts in the log, with feedback in MAP as appropriate.

**History.** The sequence counts crossings, arrivals on landmarks and entries into floors. It measures order only. Each snapshot carries its own records. Loading an older state rewinds knowledge, including personal annotations. Existing format 1 saves and exports derive records from their visited cells and floor charts. Unknown earlier visit order stays unknown. Older records sort alphabetically after dated visits. Reentering an older place establishes a last visit without inventing its first.

**Remote charts.** Choose View chart in a region or select a visited floor in a landmark record. The vista and compass stay with the traveler. The gold cursor moves by D-pad or tap. The arrow shows the traveler only on their actual chart. LOOK inspects the selected cell. ACT opens a discovered landmark. BACK returns to the same cursor. Browsing leaves the traveler, chart coverage and visit history alone.

**Writing.** USE stars or unstars a highlighted region. Favorites has no separate limit. A pencil marks a note. Field notes allow 500 characters per region. Each visited region accepts a 24-character nickname and keeps its rune address. Every discovered landmark, including a vignette, allows a 250-character note and a 24-character nickname. ACT opens the editor. Save explicitly, or BACK out and confirm discarding changes. Save an empty note to erase it. Remove nickname restores the original name after confirmation.

**In play.** Name the Great Cypress at F3 “Old Crooked” and its second floor becomes “Old Crooked · Tier II.” The trail, map, pause menu and save descriptions adopt the name. The record retains Great Cypress. The tree at C4 and another adventurer’s F3 keep their own names. [Journal checks](tests/journal.mjs) and [mobile transfer journey](tests/journal.py) cover identity, fog, editing, rollback and import.

**Identity.** Keep the address and original coordinates as the permanent key. A Great Cypress at F3 has type Great Cypress and may someday have an authored proper name, an adventurer’s nickname or both. Neither name changes the underlying key. A rumor may mention a place without marking it visited.

**Playtest.** Cross to Murky Humid Bayou and walk north three steps to F3. Visit Tier II and compare the two floors in MENU → Atlas. Recall to Haven, reopen the game, then approach the Gate and select Atlas → Recent visits → Murky Humid Bayou → Attune. Check that the Gate waits on Cross. Try loading a pre-expedition save. [Journal tests](tests/atlas.mjs) and [browser journey](tests/atlas.py) cover the records and controls.

## W6 · Regional atmosphere

| Phase | Scope |
|---|---|
| W6.0 | Built · Derive character, terrain and geography from the permanent address. Swamp supplies the first light profiles. |
| W6.1 | Built · All 27 character runes have animated panoramas. Landmarks inherit regional light. |
| W6.2a | Built · Shared panoramic drawing tools, deterministic scenery by address and cell, three-ring Landscape Workshop |
| W6.2b | Built · Nine Swamp terrains and eight shorelines, with all 648 combinations available in play |
| W6.2c | Built · Plains · Terrain and geography, preserving the Golden Rolling Prairie baseline |
| W6.2d | Built · Forest · Terrain and geography, preserving the Verdant Canopied Woods baseline |
| W6.2d.1 | Built · Panoramic continuity for the Reach, ruts, Slough and forest light |
| W6.2e.0 | Built · Shared landmark art, stable identities, Workshop scene, design and tier controls |
| W6.2e.1 | Built · Merchant Train across Plains, Forest and Swamp |
| W6.2e.2 | Built · Great Cypress, Blight Mire and Wisp Fen from entrance to final level |
| W6.2e.3 | Built · Warrens in Plains and Forest, Wild Camp in Plains |
| W6.2e.4 | Built · Old Growth and Enchanted Copse in Forest |
| W6.2e.5 | Reviewed all eight landmarks through Workshop previews and in-game routes |
| W6.2f | Verified · One-ring comparisons, return visits, panoramic turns and portable saves across all 2,025 addresses |
| W6.3 | Built · A stone iris opens onto the north-facing arrival panorama. Tuning reveals no sites and records no visits. |
| W6.4a | Built · Deterministic regional narration and a Workshop preview |
| W6.4b | Built · First impressions and return visits across all three biomes |
| W6.4c | Built · Footsteps and twelve-step practice walks |
| W6.4d | Built · Three layers of LOOK in the wilderness, at landmarks and in the Workshop |
| W6.4e.1–3 | Built · Regional assignments, 27 stories, recognition and Workshop prose previews. Approved. |
| W6.4e.4–6 | Built · Six visual treatments, the Atlas collection, save compatibility and final checks |
| W6.4f A · F1 | Built · [Reading Room](https://neon-adventure.joseph-jensen17.workers.dev/docs/reading), [manuscript baseline](EDITORIAL.md) and [voice guide](VOICE.md). Approved. |
| W6.4f B · F2–4 | Built · The Red Pen · Voice, continuity, reading rhythm. Approved. |
| W6.4f C · F5–6 | [The Final Proof](RELEASE_0_5.md) · Phone layout, compatibility, regressions and closing journey passed. |
| W6.5 | Compare one change per ring, repeat console and save checks and play the closing journey. |

**Art direction.** The vista should feel appreciably alive, with stillness where a word calls for it. Keep the approved 96 × 48 display and five ambient frames per second. Reduced motion holds the scene still. Pan through a continuous 144-pixel horizon. Reflections follow the trees above them. Landmark scenes borrow regional light while retaining their own colors. The physical scene stays with the adventurer during Atlas inspection.

**Plains study.** Hold Rolling Prairie fixed. Sunlit sends pools of light across the grass. Golden hangs a low sun above drifting chaff. Bleached carries pale dust. Vast makes space for a flock. Cloudless clears the blue sky for wheeling birds. Shimmering bends the distant ridge. Windswept flattens the clouds and grass, Whistling sends tufts of seed aloft and Restless reverses the wind.

**Forest study.** Hold Canopied Woods fixed. Verdant scatters bright leaves, Shaded moves patches of shadow and Lofty lifts the view. Rustling showers the path in autumn leaves. Hushed holds the branches still around a few drifting lights. Creaking leans the boughs, Resinous suspends amber pollen, Sylvan casts strong beams across the trail and Primeval thickens the trunks beneath hanging vines.

**Swamp study.** Hold Humid Bayou fixed. Murky has dark water and hovering lights. Stagnant has gnats over a still mirror. Squelching bubbles, Rotting sheds leaves and Fetid gathers flies. Dank brings rain, Noxious lifts spores and Misty rolls banks of vapor across the trees. In Eerie a second ripple follows the first. Use [the comparison page](docs/swamp.html) to switch character, turn, step or pause without opening a save. Then cross in the game, enter a Great Cypress and return.

### W6.2 · Terrain and Geography

**Map boundary.** W6.2 changes the view from a cell. Preserve the existing 10 × 10 surfaces, 5 × 5 interiors, traversability, passages, landmarks, rune preferences, generator version and chart history. A painted channel or root mass carries no movement cost, blocks no route and grants no action. Reserve changes to map shape for later wilderness work.

**Composition.** Character sets light and motion. Terrain describes what is close enough to touch. Geography sets the silhouette and broad arrangement of land and water. Let geography substantially rearrange a panorama while retaining the three familiar default compositions. Keep every combination legal. A Canopied Clearing can frame open ground with branches overhead. A Stagnant Slough keeps a winding channel and a still mirror.

**Panoramic continuity.** The viewer shows 96 pixels of a 144-pixel circle. Each quarter turn advances 36 pixels. Adjacent views share 60 pixels. Anchor a distinctive feature once on that circle. Use the signed distance from its center across the wrap seam. Reserve short repeating patterns for small textures. Check a full turn with animation paused, including the seam going west to north.

At [Restless Dusty Reach](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/restless/dusty/reach), look north along the narrow land, east across water, south toward a broad wooded bank and west across the other side. A feature can remain visible near the edge after turning. A second copy should never appear beside it. Rutted terrain has one pair of tracks that follows the Reach when combined. A Slough winds north with a sheltered pool behind. The Forest has a single main break for sunlight. Headings describe the artwork only and give no route or landmark hints.

**Persistence.** Derive scenery from the canonical address and surface coordinates using a separate scenery seed. Facing selects the window on the panorama. A walk back to the same spot restores the foreground even after a different route or a transfer. Ambient motion may be at a different point in its cycle. Save no decorative state. Mushrooms, broken limbs, stones, lilies and shoots are local Swamp details. Their presence reveals nothing about encounters.

**W6.2f verification.** [Landscape tests](tests/atmosphere.mjs) hold two rings and the foreground constant, then compare every choice on the remaining ring. All 693 groups have distinct north-facing images. This catches identical renders. Judging whether a visual difference is easy to read still takes a playtest.

At every address, walk north from F6, turn west at F5, step to E5 and retrace the route. Compare the west-facing view on return and again after exporting and importing. Match the animation tick for these comparisons. Keep landmarks in the sample when they appear at F5.

[Mobile transfer](tests/transfer.py) repeats the Golden Rolling Prairie walk in Chromium. Compare the Workshop after three right turns with a single left turn in play, a local save and resume at 390 × 844, then an import into an independent 320 × 568 profile. Check the compass and the canvas separately.

**Swamp.** Compare Marsh reeds, Fen islands, a Slough channel, floating Bog mats, exposed Mire mud, broken Quagmire crust, open Bayou water and dense Morass vegetation. Near the traveler, compare trembling Boggy banks, Sodden pools, dark Peaty deposits, Brackish salt, Mossy knees, Sunken stumps, Tangled roots, Overgrown reeds and Humid droplets.

**Plains.** Meadow fills the low ground with flowers. Prairie retains its bands of tall grass. Pasture carries broken rails through the hills. Steppe rises to bare, sharp ridges. Expanse opens the sky, Flats levels the horizon, Heath raises banks of scrub and Reach narrows the distant land. Compare Grassy blades, Dusty gusts, Parched cracks, Rolling waves, Rutted tracks, Tufted clumps, Dry seed heads, Sprawling slopes and Arid stones.

**Beyond Haven.** Leave the origin and age of the fence and wagon tracks uncertain. A broken post can turn up beside an old rut. Keep the ground wild, with no sign of current occupants or implied services. These traces are decorative and never appear as sites on the chart. [Golden Rutted Pasture](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rutted/pasture) brings the traces together.

**Forest.** Glade pools light among trees. Clearing opens a wider view of the horizon. Grove groups mature trunks, Thicket crowds them together, Copse isolates small stands and Undergrowth raises the fern beds. Hollow sinks between banks, Weald recedes in wooded ridges and Woods retains the winding trail. A Canopied roof can frame any of them. The other close details are Overgrown ferns, Tangled vines, Mossy stones, Loamy soil, Gnarled roots, Damp needles, Brambly thorns and Leaf-strewn ground. Compare [Hushed Canopied Clearing](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/canopied/clearing) with a Thicket by changing Geography alone.

**Workshop.** Choose a biome and then a ring. Thumbnails vary only that word. Tap one to keep it while changing another ring. The URL records the address. Turn and Step sample surface scenery within the grid, and the coordinate button resets to F6 facing north. This isolated viewer contains no save, fog, sites or discovery logic. [Try Eerie Tangled Slough](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/eerie/tangled/slough).

### W6.2e · Landmark inheritance

**What travels inside.** Keep the subject recognizable at 96 × 48. Character supplies the light and weather. Terrain dresses the edges. Geographic silhouettes stay outdoors. Enclosed tiers reduce the weather to hints such as a drip through the roof. Allow restrained changes between floors and save more elaborate interior scenes for future dungeon work.

**What stays with a place.** Use the original surface site key and a dedicated portrait seed. Derive silhouette and small details independently of player name, nickname, visit count, direction and floor. Two landmarks can share traits. The six Workshop designs are representative samples. The live game also varies the fine detail within each design. No new saved data, obstacles, rewards or changes to travel.

**Merchant Train.** Keep the cart, canvas, wheel spokes and swinging lamp. Vary the cloth, badge, load and pennant. Compare [Golden Rolling Prairie](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rolling/prairie/merchant_train/1/0), [Rustling Leaf-strewn Weald](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/rustling/leaf-strewn/weald/merchant_train/1/0) and [Dank Overgrown Fen](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/dank/overgrown/fen/merchant_train/1/0) with the same wagon. The train remains a vignette.

**Great Cypress.** [Variation 2](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/great_cypress/2/0) shows the pronounced bend of F3 in Murky Humid Bayou. Follow the same bark and fungi from its threshold to water among the roots, broad fungal shelves and filtered light beneath the crown. Nicknaming it Old Crooked is up to the adventurer. Compare C4 with [Variation 4](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/great_cypress/4/0).

**Blight Mire.** A forked snag stands over two pools of bubbling pitch. A strip of peat winds between the vents at Depth I. By [Depth II](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/noxious/peaty/mire/blight_mire/3/2) the crust has cracked around one black basin. Follow the snag and the sulfur plumes to recognize the site.

**Wisp Fen.** Three lights greet you beneath a willow. Six stepping stones lead into Depth I. Only three remain at Depth II, where a pair of wisps drift together and apart. At [Depth III](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/eerie/tangled/fen/wisp_fen/2/3) the stones are gone. Nine little lights form a crown over a single flame. Watch the reflections move with them.

**The Warrens.** Compare the same mouth in [Sunlit Grassy Prairie](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/sunlit/grassy/prairie/warrens/3/0) and [Verdant Canopied Woods](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/verdant/canopied/woods/warrens/3/0). A comb of roots and three claw marks carry through the low clay arch at Depth I to the divided hollow at Depth II. A drop breaks the surface of a shallow pool. The two openings suggest branching burrows without promising a particular map layout.

**Wild Camp.** Follow the smoke past the stakes of [Golden Rolling Prairie](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rolling/prairie/wild_camp/3/0). Look for the same pennant and patched canvas in the clearing. The fire comes closer, the crates come into view and the sky stays open. The scene leaves the occupants to the imagination.

**Old Growth.** Look up between the mossy pillars of [Primeval Gnarled Grove](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/primeval/gnarled/grove/old_growth/3/0). The same shelf fungi mark one side of the passage on both depths. At Depth I light runs along a silk thread. At Depth II a hollow trunk supports a little stand of ferns.

**Shelf fungi and candlelight.** Old Growth and Great Cypress share rust-coloured caps with a pale, tapered underside. Cypress stays wild. In Old Growth, some trees have an iron candle bracket across the clearing from the fungi. No one in Haven has offered an explanation.

Compare the same light in Hushed Mossy Glade using the Workshop’s Variations tab.

| Sample | What to look for |
|---|---|
| [1](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/1/0) and [2](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/2/0) | Two or three fungi attached directly to the bark |
| [3](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/3/0) | Three uneven candles with independently flickering amber flames |
| [4](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/4/0) | Two candles, one still burning |
| [5](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/5/0) | A cold wax stub on a short bracket |
| [6](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/6/0) | One blue flame changes wicks every 1.4 seconds |

The samples deliberately show uncommon sights. Nine of thirteen possible detail values leave a tree wild. Each other value selects one candle treatment. The original surface seed fixes the arrangement through both depths. Animation follows the ambient clock. The lights reveal nothing on the map and have no gameplay effect.

**Enchanted Copse.** In [Hushed Mossy Glade](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/enchanted_copse/2/0), follow the lights between the silver birches. The branches meet overhead at Depth I. At Depth II the lights stop drifting and a star pulses in their midst. Their number and colour belong to the site. The ferns keep swaying.

**Workshop controls.** Select a supported scene in the biome. Compare Character, Terrain or Variations at the same level. The selector follows the site’s climb, descent or passage into a clearing and hides for single scenes. Geography remains part of the address. Switch back to Landscape to change it. The link includes the scene, sample number and level. The Workshop never queries a save or tests whether a selected landmark exists at an address. Surface and Atlas views continue to respect discovery.

**Keep for later.** Visibility, movement costs, encounters, hazards and other mechanical consequences are open ideas with no scheduled milestone. Atmosphere uses no world generation rolls and writes nothing into an adventure. Keep time of day separate from these palettes.

### W6.3 · The Aperture

**W6.3a · Stone iris.** Keep the sky above Haven, the masonry and the six wisp stones. Choosing a biome leaves a 13-pixel pool of light. Opening the dial spreads six bevelled stone segments around a 21-pixel window. Selecting CROSS widens the view to 27 pixels, aligns the active stone at the top and pulses the stones together. Moving back to a word contracts the opening.

**W6.3b · Attunement.** The opening samples an upright crop of the destination's north-facing landscape at F6. Character colours the inner rim. The scene comes from the same landscape renderer as travel, without visiting a region or consulting its map. USE clouds the window while the reels spin. Destination light returns at 270 ms, the foreground at 405 ms and the full view at 540 ms. The word list keeps the last committed choice until ACT.

**W6.3c · Crossing.** Atlas attunement opens on CROSS and waits for confirmation. Travel and discovery happen immediately on activation. The destination fills the display over 330 ms. Another input finishes that reveal immediately and acts on the new location. Reduced motion skips the transitions.

**W6.3d · Playtest.** Try [Golden Rolling Prairie](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rolling/prairie/rune_gate/1/1), [Verdant Canopied Woods](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/verdant/canopied/woods/rune_gate/1/2) and [Eerie Tangled Slough](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/eerie/tangled/slough/rune_gate/1/2) in the Workshop. Compare Dormant, Tuning and Aligned. Preview crossing opens the full landscape without loading a save. Back to Gate returns to the chosen stage. In play, try spinning twice in quick succession, crossing while the reels turn and walking immediately.

### W6.4 · Giving the wilderness a voice

**Voice.** Write in the second person, as a delighted guide who takes this world quite seriously. Give the player room to decide how they feel. Most places are comfortably fantastic. Save real unease for the occasional detail that refuses to behave. A carving can suggest a history. A locked chest is a promise of interaction, so leave it out until we can keep that promise.

**First impressions.** The narrator gets the address and the existing crossing count. Character gives the opening its mood, Geography puts it somewhere and Terrain brings it down to the adventurer’s boots. Keep the return rune in sight. The ordinary repertoire cycles through three openings and two endings in six combinations. Visit-specific passages can take over the whole entry. No prose or new counters go into a save. A legacy journal with an unknown count gets a neutral regional description without a claim about previous visits.

**Playtest.** In [Murky Humid Bayou](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/narration/1), compare visits 1, 2 and 3. Try [Hushed Mossy Glade](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/narration/1) and [Restless Dusty Reach](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/restless/dusty/reach/narration/1). Change one word while holding the visit number fixed. The Workshop faces north at the arrival tile and simulates the first six visits without touching an adventure.

**Footsteps.** On new ground, aim for 40% quiet, 30% short travel lines, 20% local details and 10% little incidents outdoors. Indoors the mix is 25%, 35%, 30% and 10%. On previously visited squares, raise silence to 60% outdoors and 50% indoors. A repeating twenty-step pattern starts at a different position or runs in reverse according to the place and visit. It leaves at most three consecutive ordinary steps quiet. Discoveries, navigation cues and passages take priority. A successful step lights the center of the compass and gives the picture a one-pixel bob unless reduced motion is on, in which case only the compass lights up.

Local details belong to a square. Passing incidents vary with the walk. Give routine movement at least ten intervening spoken footsteps, and a square’s detail at least sixteen. Incidents play once per log across all sites and floors. Fill spent slots with ordinary movement. The memory clears with the log, including on reload. Existing charts and visit counts supply everything else.

**Practice walk.** Try [twelve steps in Murky Humid Bayou](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/walk/surface/0/1/new). Tap New ground to retrace the route on familiar ground or Next walk to hear another visit. Dots mark silence in the Workshop. These sample coordinates use the game's narrator without consulting actual site placements or writing a save.

### W6.4d · Observation

**W6.4d.1 · Sight lines.** LOOK and ACT on open ground read one cell ahead. Repeat to move from a first impression to a detail and its follow-up, then cycle. Every reading includes the same practical direction. The live map puts it first. A successful step, turn or change of floor restarts the sequence. The counter lives in the interface. Loading an adventure gives the opening observation again. Looking never marks a discovery, advances travel or edits the Atlas. Remote charts keep their existing inspection rules.

**W6.4d.2 · Wilderness.** A regional word sets the scene, a local detail places the traveler, and a second and third LOOK reward lingering. The three rings take turns across neighboring squares. Position, address and facing keep the little stories stable on a return visit. Let the guide be amused, let the player draw conclusions, and leave room for an unexplained oddity. No observation demands an action or promises a reward.

**W6.4d.3 · Portraits.** Read the same site and level the viewer displays. All eight landmarks and fifteen interior floors have observations. A fixed portrait holds its details when turning, while the practical direction changes. Old Growth uses the renderer’s candle setting. Great Cypress carries its bend and the Enchanted Copse its lights. Longer-range sounds and hints belong to v0.6.

**W6.4d.4 · Workshop.** Tap LOOK on a landscape or landmark. Compare [the Bayou at F6](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/look/1) with the next square north. In [Old Growth](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/6/0/look/2), read the third line, then compare a spent candle and a living fungus. Links retain the observation, position and facing. The Workshop supplies the description alone, with no real map, adventure or neighboring sites.

### W6.4e · Peculiarities

**Batch A · The peculiar world.** An address owns at most one phenomenon. In the first 2,025 destinations there are 405 unusual places, split across 133 Plains, 142 Forest and 130 Swamp. Each biome has five common, three uncommon and one exceptional story. The actual totals are 263 common, 122 uncommon, 20 exceptional and 1,620 ordinary. Keep rarity, undiscovered entries and totals out of the game.

**Identity.** [Assignments](peculiarities.js) use a dedicated version-one roll. [Stories](folklore.js) have permanent IDs and explicit bands so reordering text or adding a new tale cannot shift the old assignments. Allocate new bands in unused space. A canon override can bind an address to a specific local tale or leave it ordinary. Review the assignment fixture when intentionally changing the world. Never draw from the geography stream.

**Manifestation.** A hint accompanies one crossing in three. A shorter terrain sentence makes room for the sign when the combined entry would exceed 160 characters. The Workshop narration preview includes the sign. A later crossing can give a familiar greeting. A travel sign replaces an ordinary spoken footstep after 8–12 eligible ordinary steps, waiting through quiet slots. Boundaries, discoveries, passages and return cues retain priority. Three outdoor signs rotate. There are 26 compatible interior settings with two signs and a closer reading each. The Late Reflection can follow an adventurer to the pool on Cypress Tier I. The Second Sun stays outside the Warrens.

**Recognition.** A sign remains available for the next deliberate LOOK on compatible ground. Lingering for two LOOKs in one place can reveal a peculiarity even without a sign. The special reading preserves the sight line and leaves the next ordinary observation waiting. The first recognition names the phenomenon. A pending sign lasts for the crossing and resets on load. Once recorded, a finding belongs to the current adventure. Earlier saves have no findings until the adventurer identifies them through LOOK.

**Batch A review · Approved.** Enter Golden Parched Prairie and read the arrival. Leave the rune and try LOOK. Compare [The Returning Leaf](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/peculiarities/returning_leaf/arrival), [The Empty Gallop](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rolling/prairie/peculiarities/empty_gallop/trail) and [The Late Reflection](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/peculiarities/late_reflection/inside). Workshop stories are deliberately selectable samples. They reveal no real assignments.

**W6.4e.4 · Seeing.** The effects appear after crossing. Turning carries them with the same panorama. The Gate remains a preview of the landscape alone. In the Workshop choose Peculiarities, then toggle Effect on or off to compare a single frame. Pause keeps the comparison still. Inside shows the first compatible interior as an illustration and lists all applicable readings.

| Biome | Workshop samples | What to watch |
|---|---|---|
| Plains | [The Second Sun](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rolling/prairie/peculiarities/second_sun/look) · [The Procession](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/parched/prairie/peculiarities/procession/trail) | A pale companion shares the main sun’s sky. Beetles file past in the foreground and cross camp or burrow floors. |
| Forest | [The Returning Leaf](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/peculiarities/returning_leaf/look) · [The Hanging Rain](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/peculiarities/hanging_rain/inside) | A red leaf has a little hole through the blade. The suspended drops glint in place. Both can follow you into Old Growth and the Enchanted Copse. |
| Swamp | [The Wandering Lights](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/peculiarities/wandering_lights/look) · [The Upstream](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/peculiarities/upstream/trail) | Two amber lights follow you into a Cypress. Floating scraps pass against water streaks and disappear behind banks. |

**W6.4e.5 · Remembering.** The first deliberate identification in each region records the tale ID and its setting. Opening MENU → Atlas → Peculiarities groups those findings by name. Choose a phenomenon to read the actual observation at each documented location. ACT opens its region record. Names reflect the traveler’s current nicknames, including the landmark and floor when identified there. A region nickname leaves its original address available for attunement. The Atlas has no empty collection, missing-entry placeholders or rarity labels.

**W6.4e.6 · Compatibility.** Each checkpoint owns its findings. Loading, rewinding, exporting and importing follow the snapshot. Old saves work without an upgrade. Imports reject foreign IDs, unknown locations and incompatible floors. The Workshop does not read discoveries. The published assignment check covers 405 places and 27 stories. Both batches approved. The editorial pass precedes the closing journey.

## The journey that closes v0.5

1. Start fresh. Confirm the Atlas is empty. Dial **Murky Humid Bayou**. Use a verified two-Cypress fixture for the test if the ordinary address lacks two trees.
2. Chart one tree through Tier II. In a second tree explore only the entrance. Check that the two entries are distinguishable without revealing their remaining floors.
3. Close the browser inside the second tree. Reopen, check the agreed resume behavior, withdraw and verify the parent location and facing.
4. Recall to Haven. Visit a Forest address. Return home and close the browser again.
5. Redial the Bayou by Atlas. Compare positions, stairs, revealed cells and a fixture change against the original trip. Repeat with a fresh profile to confirm shared geography and independent history.
6. Run both preview cartridges. Verify the real save is unchanged. Try reordering the rune menu and loading a pre-update save.
7. Stop and play. Can we recognize a favorite place and find our way back without reading a seed or a debug menu?

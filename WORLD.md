# v0.5 · The World

[Beat 0 and the three word suites](BEAT_0.md#v05--the-world) · [Ledger](LEDGER.md) · [v0.4 baseline](https://github.com/jensen-117/Neon_Adventure/tree/ee94380b8d8a703f1c02057c18b9382251487a2e)

**W0–W3 built. Gate approved. Pause for a return trip.** Reloading reproduces the terrain and clears personal history until W4. W5 adds the Atlas. W6 brings the words to life.

You remember a particular Great Cypress. Yesterday you climbed to the second tier, found the passage up, then went home. Today you can dial the same swamp, find the same tree and pick up the trail on your own chart.

## What we already agreed

- Keep the approved handheld, fixed vista and compass. Put every new interaction inside the contextual viewer. Preserve touch, keyboard, BACK, reduced motion and isolated previews.
- Choose a biome and one word from each independent ring. The rings describe atmosphere, physical texture and geography. Keep words biome-specific. Give Beat 0 testers the whole vocabulary.
- Share base geography across fresh saves on the same generator version. Each save owns its discoveries. Generate places on demand.
- Keep physical connections between regions, universal runes, starting vocabulary and quest rewards for later. Winding corridors, obstacles, sensory signals, puzzles and regional peculiarities belong to v0.6. The first adventurer arrives in Beat 1.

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

**Coverage.** LOOK on the biome picker or Cross shows distinct destinations visited this session out of 2,025 and the percentage. The dial counts visits by biome. A second crossing adds no new discovery. Keep this denominator even if future adventurers know fewer words. Track currently reachable combinations and local chart coverage separately.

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

**Playtest.** Cross to Murky Humid Bayou. Open MAP, walk north three times, ACT, walk north four times and ACT again. Explore Tier II. Recall through MENU, then cross again and compare both charts. Try a different tree. In a fresh tab the same paths should work with a clean chart. [World checks](tests/world.mjs) cover this route and a detour through the Forest. [Navigation](tests/navigation.py) checks keyboard and touch. [Console](tests/console.py) also verifies stable map bounds.

## Engineering notes for W4 onward

- **Saving.** Start with one browser-local profile on the same origin. Consider IndexedDB for per-region records and atomic updates. Save meaningful changes as they occur. Keep separate save-format and generation versions. Never silently overwrite an unreadable or newer save. Surface unavailable storage, quota exhaustion and failed writes. Test interrupted writes, a previous version, missing data and preview isolation. Local browser data can be cleared and does not automatically follow someone to another device.
- **Word effects.** Start with inexpensive shared parameters. Murky can darken distant water, Humid can add condensation, Bayou can favor Cypresses. Keep one-word comparisons reproducible. A different random arrangement alone does not demonstrate meaning. Establish any placement rules that affect saved layouts before W4 freezes the first generator version.

## The journey that closes v0.5

1. Start fresh. Confirm the Atlas is empty. Dial **Murky Humid Bayou**. Use a verified two-Cypress fixture for the test if the ordinary address lacks two trees.
2. Chart one tree through Tier II. In a second tree explore only the entrance. Check that the two entries are distinguishable without revealing their remaining floors.
3. Close the browser inside the second tree. Reopen, check the agreed resume behavior, withdraw and verify the parent location and facing.
4. Recall to Haven. Visit a Forest address. Return home and close the browser again.
5. Redial the Bayou by Atlas. Compare positions, stairs, revealed cells and a fixture change against the original trip. Repeat with a fresh profile to confirm shared geography and independent history.
6. Run both preview cartridges. Verify the real save is unchanged. Try reordering the rune menu and loading a pre-update save.
7. Stop and play. Can we recognize a favorite place and find our way back without reading a seed or a debug menu?

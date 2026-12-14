# Neon Adventure · Working ledger

[Start here](START_HERE.md) · [Design philosophy](DESIGN_PHILOSOPHY.md) · [Beat 0 design](BEAT_0.md) · Baseline [v0.3](https://github.com/jensen-117/Neon_Adventure/tree/deaa544ef3acff4ba5cfe7293e934c876c17ac5d) · [The Machine](MACHINE.md) · v0.4 complete · [v0.5 The World](WORLD.md) · [v0.5 complete](RELEASE_0_5.md)

Entries start open unless marked decided or verified. Targets indicate a useful time to revisit an item. Keep IDs stable, link fixes to commits and record the check that passed. Add discoveries from play here.

## v0.6 · [Wilderness & Dressing](WILDERNESS.md)

- **D5d · Deployment.** [Packaging check](tests/build.mjs) covers a clean build, stale files and development exclusions. Wrangler 4.173.1 completed a production dry run and built the preview assets offline. Check the production branch and public version separately from preview builds. See [release steps](START_HERE.md#package-and-deploy).

- **D0 · Verified.** The isolated [Floor Walker](docs/floor.html) follows real routes. The v0.5 export from 6d5b7ca loads inside the old F2 burrow. Both depths stay legacy while H6 adopts the new shape. New progress uses cartridge format 2. Keep a format 1 export for v0.5 rollback.
- **D1 · Verified.** [Route tests](tests/digging.mjs) cover 4,960 floors across 2,025 addresses, including both sides of each brace. MAP and Atlas count traversable ground. Straight-line proof walks now take the tunnel.
- **D2 · Verified.** [Mobile checks](tests/digging.py) cover the Bayou water and bells. A nearer quiet source masks a more distant one on the same approach. Identical lines share a cooldown across wagons.
- **Batch A approved** at [009e892](https://github.com/jensen-117/Neon_Adventure/commit/009e892df3e06079d7b22ad30ff4806a25d02e4c).
- **D3 · Verified.** ACT, cancel, repeat, refill, rewind and export pass [state tests](tests/cypress.mjs). Format 3 accepts both previous formats. A Batch A save stays on its original layout. Retain old exports for rollback.
- **D4 · Verified.** Route checks cover 1,117 trees and 3,351 tiers. The [phone-sized journey](tests/cypress.py) asks a driver, rescues a minnow, opens the shortcut, refills the pool, reloads at the landing and reaches the crown.
- **Batch B approved** at [26e5b92](https://github.com/jensen-117/Neon_Adventure/commit/26e5b9208e95e8e9674dd9e6671ec937fcde3a0d). Keep the contrast with ordinary maps.
- **D5a · Verified.** [Survey and save checks](tests/home.mjs) cover 2,480 Warrens and 1,641 Camps. A [Batch B save](tests/fixtures/batch-b-camp.json) stays safe at a future tent. Format 4 reads the three previous formats. Keep earlier exports for rollback.
- **D5a · Phone-sized checks.** [Touch tests](tests/home.py) exercise cancel, both shortcuts, a traveling kettle, repeat visits to the sample list and Workshop isolation. [First natural-history entries](NATURAL_HISTORY.md) are in the repo.
- **D5a approved** at [5d6ab43](https://github.com/jensen-117/Neon_Adventure/commit/5d6ab430f8edcd31d6ba8f6e23b895de2f7b4b5d).
- **D5b · Verified.** [Forest tests](tests/forest-sites.mjs) cover 6,086 floors, six orders, resets, return trips, linked log mouths and four regional tales. Format 5 reads formats 1–4. The [D5a export](tests/fixtures/d5a-forest.json) stands safely where a fresh site has roots.
- **D5b · Phone-sized checks.** [Touch tests](tests/forest.py) exercise the Workshop, partial song reload, duet, silk, crawl and lighting at 320 and 390 pixels wide.
- **D5b approved** at [d334c47](https://github.com/jensen-117/Neon_Adventure/commit/d334c47651a28f60abad81c4d90ad67f47f99dc7).
- **D5c · Verified.** [Swamp checks](tests/marsh-sites.mjs) survey 6,148 floors, test both vent settings, separate crossings, local replies and the ferry. Format 6 retains formats 1–5 including a [D5b Fen](tests/fixtures/d5b-fen.json) with a visitor on a future water tile.
- **D5c · Phone-sized checks.** [Touch walks](tests/marsh.py) cover a cancelled action, a whistle, an emberback, two isolated Workshop jumps, a wet boot across reload and a passenger at 320 and 390 pixels wide.
- **D5d · Built.** [Local chart](compass.js) follows the live frame. [Route checks](tests/compass.mjs) cover fog, all eight landmark types and the sluice. [Phone checks](tests/compass.py) cover both orientations, classic mode, motion, reload and preview isolation. Format 6 is unchanged.
- **Open · D5d phone review.** Can you reach the sluice and read the changed passage without opening MAP? Try both orientations.
- **Open · D5c phone review.** Can the first light be read with the map closed? Does the second crossing feel distinct? Next comes D6, a fresh journey in each biome.
- **Deferred · Audio.** Keep pitch, order, progress and replies legible in text when adding sound in a dedicated pass.

## v0.5 play check

The player approved the feel after several trips. Unchecked device items below are optional field checks. Browser simulation used fallback fonts. A physical run with downloaded fonts is still useful.

- [x] W0 · Check 79 entries, all 2,025 addresses, invalid keys, label and order changes, and Random Attunement with small or exhausted pools. [Address tests](tests/addresses.mjs)
- [x] W1 · Check three biomes, long names, touch and keyboard input, list cancellation, spin, return trips, unique visit totals and reload at 320×568 and 390×844. [Gate checks](tests/gate.py). Console, navigation and both preview suites passed.
- [x] W1 approved on a phone. Map resizing reported during play.
- [x] W2–W3 · [Survey](tests/world.mjs) all 2,025 addresses, compare independent Cypress floors and restore chart history through withdrawal, recall and a Forest detour. Keyboard and touch checks cover Tier II recall.
- [x] W2–W3 return trip approved.
- [x] W4.0–W4.2 · [Cartridge checks](tests/cartridge.py) in Chromium. Resume on Tier II after process restart, withdraw, load earlier states, isolate three adventures and previews, cancel replacement, reject a stale tab, abort a write and protect unsupported data.
- [ ] Try the registry and all six states on a phone. Check quick saving with MENU → USE.
- [x] W4.3–W4.4 · [Transfer checks](tests/transfer.py) in Chromium. Six-state export, independent browser import, full shelf, cancellation, interrupted replacement, recovery, reload, large histories and a W4.2 profile upgrade. [File checks](tests/transfer.mjs) cover corruption and compatibility.
- [ ] Phone playtest · Confirm the browser downloads an adventure and the system file picker can select it. Try importing to an empty slot, then compare checkpoints.
- [x] W5.0–W5.2 · [Atlas checks](tests/atlas.mjs) and [browser journey](tests/atlas.py). Legacy records, discovery notice timing, independent floors, reloading and redialing, nested navigation and checkpoint rewind.
- [x] W5.0–W5.2 Atlas playtest approved on device.
- [x] W5.3–W5.5 · [Journal checks](tests/journal.mjs) and [mobile browser journey](tests/journal.py). Remote chart privacy, independent tree names, favorites, notes, discard protection, save rewind and transfer between simulated phones.
- [x] W5.3–W5.5 playtest approved.
- [x] W6.0–W6.1 Swamp · [Renderer checks](tests/atmosphere.mjs) cover all 648 addresses, panning, animation and interior lighting. [Browser checks](tests/atmosphere.py) compare the study with an actual crossing, check Atlas isolation and toggle reduced motion.
- [x] Swamp atmosphere approved in play.
- [x] W6.1 · Check all 2,025 addresses and 27 character panoramas. Verify turn continuity, visible motion, foreground travel, preview agreement and reduced motion.
- [x] W6.1 Plains and Forest approved in play.
- [x] W6.2a–b · Compared all 24,211 generated surface and interior frames against W6.1 (12beccf). Identical serialized frame digest. [Renderer tests](tests/atmosphere.mjs) cover scenery on return and 648 distinct Swamp views even with identical cell accents. [Phone simulation](tests/atmosphere.py) covers the workshop rings, coordinate reset, bounds, direct links and save isolation.
- [x] W6.2a–b Swamp workshop approved in play.
- [x] W6.2c–d · [Renderer checks](tests/atmosphere.mjs) cover 2,025 distinct north-facing views with cell details held equal, full turns and backtracking in each biome. [Phone simulation](tests/atmosphere.py) checks all nine biome and ring combinations. All 24,211 generated maps and the default F6 vistas at four headings over 20 ticks matched dc1936a.
- [x] W6.2d.1 · BUG-010. [Panorama tests](tests/atmosphere.mjs) check all four joins, an intermediate pan and a full turn for all 2,025 addresses. All 24,211 maps matched 25074da. Restless Dusty Reach facing north at F6 matched over 50 ticks.
- [x] W6.2d.1 panoramic continuity approved in play.
- [x] W6.2e.0–5 · [Renderer tests](tests/atmosphere.mjs) cover cross-biome terrain, six designs, distinct trees, ascent, descent, nicknaming, export and retreat. [Mobile simulation](tests/portraits.py) verifies scene filtering, links, save isolation and the live F3 climb through reload at 320×568 and 390×844. All 24,211 maps match 8f4921b.
- [x] Compare [Merchant Train](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rolling/prairie/merchant_train/1/0) across biomes and [Great Cypress](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/great_cypress/2/0) across tiers on a phone.
- [ ] Check [Blight Mire](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/noxious/peaty/mire/blight_mire/3/2) and [Wisp Fen](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/eerie/tangled/fen/wisp_fen/2/3) on a phone. Can you recognize the same site at each depth and still see the footing disappear?
- [x] W6.2e.3 · Walked into the clearing at E4 in Golden Rolling Prairie and through both depths of the Warrens at F2 in Sunlit Grassy Prairie and C1 in Verdant Canopied Woods in [automated tests](tests/atmosphere.mjs). Switching between Plains and Forest keeps the selected depth in the Workshop.
- [ ] Compare [Prairie](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/sunlit/grassy/prairie/warrens/3/0) and [Woods](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/verdant/canopied/woods/warrens/3/0) burrows on a phone. Can you pick out the same patched tent from inside [Wild Camp](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/golden/rolling/prairie/wild_camp/3/0)?
- [x] W6.2e.4–5 · Compared all eight portraits side by side. Automated routes now include Old Growth at H6 and Merchant Train at G3 in Verdant Canopied Woods and Enchanted Copse at F3 in Verdant Canopied Glade. Verified the two Forest entrances and both depths through Workshop reloads on simulated phones.
- [x] Reworked horizontal shelf marks on Great Cypress and Old Growth into tapered fungi. Across 1,487 Old Growth sites, 1,023 are wild, 97 fully lit, 111 partly lit, 134 spent and 122 carry a travelling flame. Tested wick timing and a return visit to H1 in Verdant Canopied Woods.
- [x] Shelf fungi and the travelling blue flame approved in play.
- [x] W6.2f · [Renderer and transfer checks](tests/atmosphere.mjs) passed for 693 one-ring groups, all four joins and fractional left turns. All 2,025 west-facing F5 views matched after a detour and a portable save, including 1,950 landscape views and 75 landmark entrances. The 24,211 generated maps match b60897a.
- [x] W6.2f · [Phone simulation](tests/transfer.py) matched the Workshop, walk, local resume and import across two Chromium profiles in Golden Rolling Prairie.
- [x] W6.3a–d · [Aperture checks](tests/atmosphere.mjs) compare both openings with F6 in all 2,025 regions at a fixed tick. [Gate](tests/gate.py) and [Atlas](tests/atlas.py) cover the Workshop, reduced motion, cancelled choices, rapid input and repeat visits. All 24,211 generated maps match aa5e624.
- [x] W6.3 · Stone iris approved in phone play.
- [x] W6.4a–b · [Arrival checks](tests/narration.mjs) cover 2,025 addresses × six visits, short passages, unknown visit counts and the Bayou frog through transfer and rewind. [Workshop checks](tests/atmosphere.py) compare previews with play and test shared visit links. All 24,211 generated maps match 5099a31.
- [x] W6.4a–b · Regional arrivals approved.
- [x] W6.4c · [Footstep checks](tests/footsteps.mjs) cover pacing, familiar paths, local details and repetition across all addresses and 15 floors. [Phone checks](tests/footsteps.py) cover practice walks, motion settings, LOOK, discovery and boundaries.
- [ ] Compare [new and familiar ground](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/walk/surface/0/1/new) in the Workshop, then walk north from F6 in the game. Check whether the compass pulse and tiny bob make quiet steps feel responsive.
- [x] W6.4d · [Observation checks](tests/observation.mjs) cover all addresses, six portrait designs, thirteen fine details, all floors, one-cell cues and read-only scouting. [Mobile checks](tests/observation.py) compare the Workshop and live game, including movement resets and map replies.
- [ ] At [Murky Humid Bayou](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#swamp/murky/humid/bayou/look/1), LOOK three times before moving. Try [the traveling flame](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/old_growth/6/0/look/2) and check the rhythm on a phone.
- [ ] Try [Old Growth](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/primeval/gnarled/grove/old_growth/3/0) and [Enchanted Copse](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#forest/hushed/mossy/glade/enchanted_copse/2/0) on a phone. Check the silk against daylight and watch where the motes come to rest.
- [x] W6.4e.1–3 · [Assignment and story checks](tests/peculiarities.mjs) pin 405 addresses, 27 stories, eligibility and quiet slots. [Mobile checks](tests/peculiarities.py) cover the Workshop, recognition on the map after walking past a hint and a second LOOK without an arrival hint.
- [x] W6.4e.1–3 · Batch A approved.
- [x] W6.4e.4–6 · [Field record checks](tests/field-records.mjs) cover the six phenomena, Gate isolation, grouped records, setting validation and older checkpoints. [Mobile checks](tests/field-records.py) compare the Workshop with the live panorama and exercise region nicknames, manual rewind and export to a second browser profile.
- [x] W6.4e · Both batches approved.
- [x] W6.4f F1 · [Route checks](tests/reading.mjs), [console comparison and storage isolation](tests/reading.py), [inventory and baseline](EDITORIAL.md) and [voice guide](VOICE.md).
- [x] F1 approved after sample readings.
- [x] F2–4 · [Voice, continuity and cadence](EDITORIAL.md#batch-b--the-red-pen) implemented. [Editorial checks](tests/editorial.mjs) cover full arrivals, floor details, one-off incidents and repeated ACT cues.
- [x] Batch B accepted in play. F5 and F6 passed the [final proof](RELEASE_0_5.md).
- [x] [Closing journey](tests/closing.py) passed across two browser restarts.
- [ ] Compare the six [Workshop samples](WORLD.md#w64e--peculiarities) on a phone. In Golden Parched Prairie, LOOK after arrival, then find The Procession in MENU → Atlas → Peculiarities. Try naming the region and revisiting it.

## v0.4 play check

[M1 housing](https://github.com/jensen-117/Neon_Adventure/commit/f8df895a5983b980f1b4f547a52be103a3261b65) approved on a phone after exploring the Peat Swamps. Physical design locked. M2 navigation checks below use Chromium with keyboard and simulated touch. [Repeat the test](tests/navigation.py).

- [x] Prototype a left D-pad, four staggered circular buttons on the right and four bars below. Compare visible lines and thumb reach against v0.3 on a phone.
- [x] Run Haven → Rune Gate → expedition → map → interaction → retreat → Haven with the deck alone. Repeat using only the keyboard. Check direct taps still work.
- [x] LOOK at the Return Rune, an entrance and an interior threshold without traveling. ACT crosses once. BACK cancels predictably. Try reserved buttons.
- [x] Check map, log and menus at 375×700, 375×667 and 390×844 with intended and fallback fonts. Check reduced motion. Verify the selected row stays visible.
- [x] Approach a merchant and scout from the live map. Read each response without hunting through the log. Resume charting with the same position and facing.
- [x] Stop and play for a few minutes. Are the controls comfortable? Does it still feel like our little handheld?

### M5 verification

All seven v0.4 bugs verified. BUG-003 closed in W5.2. [Integration notes](MACHINE.md#m5--integration-and-polish) include test coverage and the distinction between normal play and preview data.

### M3 component checks

- [x] Use the shared selection list for Haven, Rune Gate and expedition options, and formatted text for travel. Repeat M2 navigation checks.
- [x] Verify the [Haven Post sampler](MACHINE.md#m3--interface-vocabulary) with [component tests](tests/components.py) at 320×568, 375×667 and 390×844. Confirm letter scroll, anchored choices, disabled entries, quantity bounds, totals and reset.
- [x] M4 — [preview cartridge](MACHINE.md#m4--preview-cartridge) and [browser checks](tests/machine.py) compose the twelve example screens with disposable data. Keep the approved controls unchanged.

## Defects and rough edges

| ID | Priority | Target | Reproduction and expected result |
|---|---|---|---|
| BUG-001 | High | M2 verified | Open MAP on ordinary ground and scout. The answer goes to the hidden log. Show feedback in the active viewer. |
| BUG-002 | High | M1 verified in Chromium | At 375×700 open the overworld chart. The grid covers the heading and legend. Keep the full grid between both labels. |
| BUG-003 | High | W5.2 verified in Chromium | Explore an interior, withdraw and reenter. Timestamp seeds and discarded frames lose discovery and may move stairs. Restore each floor by instance across recall and reload. |
| BUG-004 | Medium | M1 verified with P | Try opening expedition MENU by keyboard. Add a binding and check every deck action is reachable. |
| BUG-005 | Medium | M5 verified | Read all three arrivals. Fix the Swamp sentence about earth yielding beneath the biome and clarify the Forest gate closing beside a glowing return rune. |
| BUG-006 | Medium | M2 verified | Activate the Forge, then move the cursor to the Inn. Clear or update the old location note. |
| BUG-007 | Low | M5 verified | Step off a charted upward passage in Great Cypress. Show ascent instead of the descent glyph and keep it distinct from the player arrow. |
| BUG-008 | Low | M2 verified | Merchant Train says “press ACT to speak” on the map. The driver silently tips a hat in the hidden log. Match the prompt to the encounter and show the reply. Related to BUG-001. |
| BUG-009 | Medium | W3 verified in Chromium | MAP changed size as replies wrapped. Reserve four lines, allow longer replies to scroll and compare board bounds at five phone sizes. |
| BUG-010 | Medium | W6.2d.1 verified | The Reach appeared twice while facing east or west. Remove the half-turn repeat from the coastline, ruts, Slough and sunbeams. Pause [Restless Dusty Reach](https://neon-adventure.joseph-jensen17.workers.dev/docs/swamp#plains/restless/dusty/reach) and turn through all four headings. |
| BUG-011 | Low | F5 verified | Uppercasing a 24-character nickname could overflow the travel log at 320 px. Wrap long headings. [Phone proof](tests/proof.py) covers case expansion. |

**Current fixture.** In Murky Humid Bayou the merchant is one step west and the Cypress is three north of arrival.

**Historical reproduction shortcut** — In the v0.3 browser check, fixing the clock to seed 117 puts a Merchant Train at (7, 2) in Peat Swamps. From arrival, move north three times, turn right, advance twice and press ACT with MAP open. To reach a Cypress from arrival, turn left, advance twice, turn left again and advance once. These are zero-based coordinates for the baseline generator.

## Technical debt

| ID | Revisit | Work and evidence of completion |
|---|---|---|
| TECH-001 | M5 verified | Isolate vista drawing when touching the renderers. Check all 13 existing scenes and reduced motion. |
| TECH-002 | Partial · carry into v0.6 | Ring and address traversal use data. Art and prose tables still need coordinated entries and landmark prose remains in engine.js. Add content coverage checks before expanding the vocabulary. |
| TECH-003 | W2–W3 verified | Stable region, landmark and floor identities. Two trees in one region retain their own layouts and histories. |
| TECH-004 | W4 verified in Chromium | Version saves and generation. Test browser restart, old saves and safe handling of unreadable data. |
| TECH-005 | F6 verified · v0.6 remaining | Identity, parent restoration and chart persistence passed. Add route and puzzle solvability checks with shaped interiors. |
| TECH-006 | v0.6 | Distinguish occupied cells and blocked edges. Movement, LOOK and the map agree about passage. |
| TECH-007 | M5 verified | Let arrivals use complete authored sentences with independent highlighting. Check BUG-005. |
| TECH-008 | v0.6 | Ordinary footsteps addressed in F4. Review repeated signals on short loops when adding interactive landmarks. Keep necessary prompts. |
| TECH-009 | M2 verified | Route input and visible responses consistently across viewers. Exercise BUG-001, BUG-004 and BUG-008. |
| TECH-010 | F6 verified | The six stones use biome identity. All three selections rendered identically after menu reversal. Ring order and independent rotation checks passed. |

## Design decisions

| ID | Status | Current direction and what remains |
|---|---|---|
| DESIGN-001 | Decided · M1 | Keep the approved 190px deck, tapered D-pad, staggered 54px face buttons and paired bars. |
| DESIGN-002 | Decided · v0.5 | Three biome-specific rings, 79 entries and 2,025 addresses. Test all words now. Starting vocabulary and borrowed addresses wait for Beat 1. |
| DESIGN-003 | Decided · v0.5 | Persist regions and interiors. Start with shared base geography and personal history. Physical travel between regions can wait. |
| DESIGN-004 | Open · Beat 1 | Fit quests to existing discoveries or seed unexplored content. Explain changes to known places in the fiction. |
| DESIGN-005 | Prototype · v0.6 | Passive distance cues plus directional LOOK. Tune reach, frequency and suppression in play. |
| DESIGN-006 | Prototype · v0.6 | Required routes need reachable solutions or a clear reason to return prepared. Try one optional gated reward. |
| DESIGN-007 | Open · Beat 1 | Decide which resources replenish and what causes that change. |
| DESIGN-008 | Open · Beat 1 | Ordinary newcomer. Let the first adventure identify necessary character state and possessions. |
| DESIGN-009 | Open · Beat 1 | Test consequences of voluntary Recall versus empty-handed rescue, Infirmary charges and payment timing. |
| DESIGN-010 | Open · whenever | The handheld is central to presentation. Its existence inside the fiction can remain a mystery. |
| DESIGN-011 | Prototype · v0.6 | Seed occasional persistent regional peculiarities. Compare ordinary and surprising regions without spoiling the Atlas. |

### Later ideas

- Weather and terrain mechanics · Revisit possible effects on visibility, encounters and travel someday. No milestone assigned.
- Travel chronicle · Consider a player-facing Atlas version of the Reading Room in the full game. Keep developer annotations and undiscovered locations private.
- Calendar · Consider time of day, actions that cost time, weeks and months, and how the monthly Infirmary Tab works. Keep the Atlas sequence independent of simulated time.
- Authored discoveries · A quest could reveal a proper name for a landmark the player already nicknamed. Preserve both names and the original identity.

## v0.5 coverage

[W series and proposed defaults](WORLD.md) · W0 through W6.4f F6 complete.

| Work | Ledger coverage |
|---|---|
| W0–W1 · Vocabulary and dial | TECH-002, TECH-010, DESIGN-002 |
| W2–W3 · Repeatable places and personal charts | TECH-003, TECH-005, DESIGN-003. Verify BUG-003 in memory. |
| W4–W5 · Local saves and Atlas | TECH-004. BUG-003 verified on reload and Atlas redial. |
| W6 · Regional atmosphere and integration | Compare single-word effects. Repeat the v0.4 checks and the two-tree journey. Leave route solvability for v0.6. |

## v0.6 planning

[Wilderness & Dressing](WILDERNESS.md) · Proposed D0–D6. [Frozen v0.5 source](https://github.com/jensen-117/Neon_Adventure/tree/6d5b7ca558b6ab460c47ed764bb1d17c860a0771)

- D0–D2 · Capture old saves and content coverage, prototype occupied cells and closed edges, prove one shaped Warrens and surface signals. TECH-002, TECH-005, TECH-006 and TECH-008.
- D3–D4 · Give one Cypress a persistent local puzzle, a shortcut and a reason to reach the crown. Verify independent trees, old saves and rewind.
- D5–D6 · Dress the remaining places in groups. Check reachability, then walk for pleasure. Pause before Beat 1.

## Milestone exits

- **v0.4** · Complete. M1 approved on device. [M5 checks](tests/console.py) passed in Chromium with simulated phone sizes.
- **v0.5** · Complete. [The World](RELEASE_0_5.md) passed the two-tree journey, historical saves and final regressions.
- **v0.6** · Try a fresh address for about fifteen minutes. Record what caught our attention, what we puzzled out and why we'd go back. Pause before Beat 1.
